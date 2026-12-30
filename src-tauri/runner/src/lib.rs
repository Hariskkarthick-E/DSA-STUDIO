pub mod debug;
pub mod assist;
mod process_tree;

use serde::Serialize;
use std::{
    io::{Read, Write},
    path::PathBuf,
    process::{Command, ExitStatus, Stdio},
    sync::{
        atomic::{AtomicBool, AtomicUsize, Ordering},
        Arc, Mutex,
    },
    thread::{self, JoinHandle},
    time::{Duration, Instant},
};

const MAX_SOURCE: usize = 256 * 1024;
const MAX_INPUT: usize = 128 * 1024;
const MAX_OUTPUT: usize = 256 * 1024;
const COMPILE_TIMEOUT: Duration = Duration::from_secs(30);
const RUN_TIMEOUT: Duration = Duration::from_secs(5);
const REAP_TIMEOUT: Duration = Duration::from_secs(2);

#[derive(Clone, Debug)]
pub struct Compiler {
    pub name: String,
    path: PathBuf,
}

/// Use only known compiler executable names in absolute PATH directories.
pub fn find_compiler() -> Option<Compiler> {
    find_selected_compiler("auto")
}

pub fn find_selected_compiler(preference: &str) -> Option<Compiler> {
    let path = std::env::var_os("PATH")?;
    #[cfg(windows)]
    let names = ["g++.exe", "clang++.exe"];
    #[cfg(not(windows))]
    let names = ["g++", "clang++"];
    for directory in std::env::split_paths(&path).filter(|p| p.is_absolute()) {
        for name in names {
            if (preference == "gcc" && !name.starts_with("g++"))
                || (preference == "clang" && !name.starts_with("clang++"))
                || !matches!(preference, "auto" | "gcc" | "clang") {
                continue;
            }
            let candidate = directory.join(name);
            if candidate.is_file() {
                // Retain the original executable name: clang++ selects C++ behavior
                // based partly on argv[0], so canonicalizing a symlink can break linking.
                return Some(Compiler {
                    name: name.to_string(),
                    path: candidate,
                });
            }
        }
    }
    None
}

#[derive(Clone, Default)]
pub struct Coordinator {
    active: Arc<Mutex<Option<Arc<AtomicBool>>>>,
}

pub struct RunLease {
    active: Arc<Mutex<Option<Arc<AtomicBool>>>>,
    token: Arc<AtomicBool>,
}

impl Coordinator {
    pub fn begin(&self) -> Result<RunLease, String> {
        let mut active = self.active.lock().map_err(|_| "Runner state unavailable")?;
        if active.is_some() {
            return Err("A compilation or run is already active.".into());
        }
        let token = Arc::new(AtomicBool::new(false));
        *active = Some(token.clone());
        Ok(RunLease {
            active: self.active.clone(),
            token,
        })
    }

    pub fn stop(&self) -> bool {
        if let Ok(active) = self.active.lock() {
            if let Some(token) = active.as_ref() {
                token.store(true, Ordering::SeqCst);
                return true;
            }
        }
        false
    }
}
impl RunLease {
    pub fn cancellation(&self) -> Arc<AtomicBool> {
        self.token.clone()
    }
}
impl Drop for RunLease {
    fn drop(&mut self) {
        if let Ok(mut active) = self.active.lock() {
            if active
                .as_ref()
                .is_some_and(|token| Arc::ptr_eq(token, &self.token))
            {
                *active = None;
            }
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Verdict {
    Completed,
    CompileError,
    RuntimeError,
    TimedOut,
    OutputLimit,
    Cancelled,
    CompilerMissing,
    InfrastructureError,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RunResult {
    pub status: Verdict,
    pub phase: &'static str,
    pub message: String,
    pub compiler: Option<String>,
    pub compile_stdout: String,
    pub compile_stderr: String,
    pub stdout: String,
    pub stderr: String,
    pub exit_code: Option<i32>,
    pub compile_ms: Option<u64>,
    pub run_ms: Option<u64>,
}
impl RunResult {
    fn new(compiler: Option<String>) -> Self {
        Self {
            status: Verdict::InfrastructureError,
            phase: "setup",
            message: String::new(),
            compiler,
            compile_stdout: String::new(),
            compile_stderr: String::new(),
            stdout: String::new(),
            stderr: String::new(),
            exit_code: None,
            compile_ms: None,
            run_ms: None,
        }
    }
    fn finish(mut self, status: Verdict, phase: &'static str, message: impl Into<String>) -> Self {
        self.status = status;
        self.phase = phase;
        self.message = message.into();
        self
    }
}

fn standard_flag(standard: &str) -> Option<&'static str> {
    match standard {
        "C++17" => Some("-std=c++17"),
        "C++20" => Some("-std=c++20"),
        "C++23" => Some("-std=c++23"),
        _ => None,
    }
}

pub fn validate_request(code: &str, input: &str, standard: &str) -> Result<(), String> {
    if code.trim().is_empty() {
        return Err("Type some C++ code first.".into());
    }
    if code.len() > MAX_SOURCE {
        return Err("Source exceeds 256 KiB.".into());
    }
    if input.len() > MAX_INPUT {
        return Err("Input exceeds 128 KiB.".into());
    }
    if standard_flag(standard).is_none() {
        return Err("Unsupported C++ standard.".into());
    }
    Ok(())
}

pub fn execute(
    code: &str,
    input: &str,
    standard: &str,
    cancel: Arc<AtomicBool>,
) -> Result<RunResult, String> {
    execute_configured(code, input, standard, "auto", RUN_TIMEOUT.as_millis() as u64, cancel)
}

pub fn validate_options(preference: &str, timeout_ms: u64) -> Result<(), String> {
    if !matches!(preference, "auto" | "gcc" | "clang") {
        return Err("Unsupported compiler preference.".into());
    }
    if !(1000..=15000).contains(&timeout_ms) {
        return Err("Execution time limit must be 1–15 seconds.".into());
    }
    Ok(())
}

pub fn execute_configured(code: &str, input: &str, standard: &str, preference: &str,
    timeout_ms: u64, cancel: Arc<AtomicBool>) -> Result<RunResult, String> {
    validate_request(code, input, standard)?;
    validate_options(preference, timeout_ms)?;
    let Some(compiler) = find_selected_compiler(preference) else {
        return Ok(RunResult::new(None).finish(
            Verdict::CompilerMissing, "setup",
            "Selected C++ compiler not found on PATH. Install it or choose Auto in Workspace settings.",
        ));
    };
    Ok(execute_with(
        &compiler,
        code,
        input,
        standard,
        &cancel,
        COMPILE_TIMEOUT,
        Duration::from_millis(timeout_ms),
        MAX_OUTPUT,
    ))
}

/// Compile for diagnostics only; never link or execute the draft.
pub fn syntax_check(code: &str, standard: &str, preference: &str,
    cancel: Arc<AtomicBool>) -> Result<RunResult, String> {
    validate_request(code, "", standard)?;
    validate_options(preference, 5000)?;
    let Some(compiler) = find_selected_compiler(preference) else {
        return Ok(RunResult::new(None).finish(Verdict::CompilerMissing, "check", "Selected compiler not found on PATH."));
    };
    let mut result = RunResult::new(Some(compiler.name.clone()));
    let directory = tempfile::Builder::new().prefix("san-dsa-check-").tempdir()
        .map_err(|e| format!("Cannot create check directory: {e}"))?;
    let source = directory.path().join("main.cpp");
    std::fs::write(&source, code).map_err(|e| format!("Cannot write source: {e}"))?;
    let mut command = Command::new(&compiler.path);
    command.args([standard_flag(standard).unwrap(), "-fsyntax-only", "-Wall", "-Wextra", "-fdiagnostics-color=never"])
        .arg("main.cpp").current_dir(directory.path()).env("LC_ALL", "C");
    let stage = match run_stage(command, "", Duration::from_secs(8), MAX_OUTPUT, &cancel) {
        Ok(stage) => stage,
        Err(e) => return Ok(result.finish(Verdict::InfrastructureError, "check", e)),
    };
    result.compile_ms = Some(stage.ms);
    result.compile_stdout = stage.stdout;
    result.compile_stderr = stage.stderr;
    result.exit_code = stage.exit.and_then(|x| x.code());
    if let Some((status, message)) = stage.interrupted {
        return Ok(result.finish(status, "check", message));
    }
    if stage.exit.is_some_and(|x| x.success()) {
        Ok(result.finish(Verdict::Completed, "check", "Syntax check completed. No program was executed."))
    } else {
        Ok(result.finish(Verdict::CompileError, "check", "Syntax check found errors."))
    }
}

fn execute_with(
    compiler: &Compiler,
    code: &str,
    input: &str,
    standard: &str,
    cancel: &AtomicBool,
    compile_timeout: Duration,
    run_timeout: Duration,
    output_cap: usize,
) -> RunResult {
    let mut result = RunResult::new(Some(compiler.name.clone()));
    if cancel.load(Ordering::SeqCst) {
        return result.finish(Verdict::Cancelled, "setup", "Cancelled before compilation.");
    }
    let directory = match tempfile::Builder::new().prefix("san-dsa-").tempdir() {
        Ok(dir) => dir,
        Err(e) => {
            return result.finish(
                Verdict::InfrastructureError,
                "setup",
                format!("Cannot create build directory: {e}"),
            )
        }
    };
    let source = directory.path().join("main.cpp");
    #[cfg(windows)]
    let binary = directory.path().join("program.exe");
    #[cfg(not(windows))]
    let binary = directory.path().join("program");
    if let Err(e) = std::fs::write(&source, code) {
        return result.finish(
            Verdict::InfrastructureError,
            "setup",
            format!("Cannot write source: {e}"),
        );
    }
    let mut compile = Command::new(&compiler.path);
    compile
        .args([standard_flag(standard).unwrap(), "-O0", "-Wall", "-Wextra"])
        .arg(&source)
        .arg("-o")
        .arg(&binary)
        .current_dir(directory.path());
    let compiled = match run_stage(compile, "", compile_timeout, output_cap, cancel) {
        Ok(stage) => stage,
        Err(e) => return result.finish(Verdict::InfrastructureError, "compile", e),
    };
    result.compile_ms = Some(compiled.ms);
    result.compile_stdout = compiled.stdout;
    result.compile_stderr = compiled.stderr;
    result.exit_code = compiled.exit.and_then(|x| x.code());
    if let Some((status, message)) = compiled.interrupted {
        return result.finish(status, "compile", message);
    }
    if !compiled.exit.is_some_and(|x| x.success()) {
        return result.finish(Verdict::CompileError, "compile", "Compilation failed.");
    }
    if cancel.load(Ordering::SeqCst) {
        return result.finish(Verdict::Cancelled, "run", "Cancelled before execution.");
    }

    let mut run = Command::new(&binary);
    run.current_dir(directory.path());
    let ran = match run_stage(run, input, run_timeout, output_cap, cancel) {
        Ok(stage) => stage,
        Err(e) => return result.finish(Verdict::InfrastructureError, "run", e),
    };
    result.run_ms = Some(ran.ms);
    result.stdout = ran.stdout;
    result.stderr = ran.stderr;
    result.exit_code = ran.exit.and_then(|x| x.code());
    if let Some((status, message)) = ran.interrupted {
        return result.finish(status, "run", message);
    }
    if ran.exit.is_some_and(|x| x.success()) {
        result.finish(
            Verdict::Completed,
            "run",
            "Execution completed. Output is not an automatic grading verdict.",
        )
    } else {
        result.finish(
            Verdict::RuntimeError,
            "run",
            "Program returned a nonzero exit status.",
        )
    }
}

struct Stage {
    stdout: String,
    stderr: String,
    exit: Option<ExitStatus>,
    interrupted: Option<(Verdict, &'static str)>,
    ms: u64,
}

fn pump<R: Read + Send + 'static>(
    mut source: R,
    total: Arc<AtomicUsize>,
    overflow: Arc<AtomicBool>,
    cap: usize,
) -> JoinHandle<Result<Vec<u8>, String>> {
    thread::spawn(move || {
        let mut output = Vec::new();
        let mut buffer = [0u8; 8192];
        loop {
            match source.read(&mut buffer) {
                Ok(0) => break,
                Ok(n) => {
                    let old = total.fetch_add(n, Ordering::SeqCst);
                    let allowed = cap.saturating_sub(old).min(n);
                    output.extend_from_slice(&buffer[..allowed]);
                    if allowed < n {
                        overflow.store(true, Ordering::SeqCst);
                        break;
                    }
                }
                Err(e) if e.kind() == std::io::ErrorKind::Interrupted => continue,
                Err(e) => return Err(format!("Unable to read process output: {e}")),
            }
        }
        Ok(output)
    })
}

fn join_bounded<T>(handle: JoinHandle<T>, deadline: Instant) -> Result<T, String> {
    while !handle.is_finished() {
        if Instant::now() >= deadline {
            return Err("Process I/O did not close after termination.".into());
        }
        thread::sleep(Duration::from_millis(10));
    }
    handle
        .join()
        .map_err(|_| "Process I/O worker failed.".into())
}

fn run_stage(
    mut command: Command,
    input: &str,
    timeout: Duration,
    cap: usize,
    cancel: &AtomicBool,
) -> Result<Stage, String> {
    if cancel.load(Ordering::SeqCst) {
        return Ok(Stage {
            stdout: String::new(),
            stderr: String::new(),
            exit: None,
            interrupted: Some((Verdict::Cancelled, "Cancelled.")),
            ms: 0,
        });
    }
    command
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    process_tree::configure(&mut command);
    let start = Instant::now();
    let (mut child, tree) = process_tree::Tree::spawn(&mut command)
        .map_err(|e| format!("Unable to start process with tree management: {e}"))?;
    let overflow = Arc::new(AtomicBool::new(false));
    let total = Arc::new(AtomicUsize::new(0));
    let stdout = pump(
        child.stdout.take().expect("piped stdout"),
        total.clone(),
        overflow.clone(),
        cap,
    );
    let stderr = pump(
        child.stderr.take().expect("piped stderr"),
        total,
        overflow.clone(),
        cap,
    );
    let mut stdin = child.stdin.take().expect("piped stdin");
    let bytes = input.as_bytes().to_vec();
    let writer = thread::spawn(move || {
        let _ = stdin.write_all(&bytes);
        // Closing the pipe signals EOF, including for programs that read until EOF.
    });
    let mut interrupted = None;
    let mut exit;
    loop {
        if cancel.load(Ordering::SeqCst) {
            interrupted = Some((Verdict::Cancelled, "Cancelled by user."));
        } else if overflow.load(Ordering::SeqCst) {
            interrupted = Some((
                Verdict::OutputLimit,
                "Output exceeded the configured limit.",
            ));
        } else if start.elapsed() >= timeout {
            interrupted = Some((Verdict::TimedOut, "Time limit exceeded."));
        }
        match child.try_wait() {
            Ok(status) => exit = status,
            Err(e) => {
                tree.terminate();
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("Unable to observe child process: {e}"));
            }
        }
        if interrupted.is_some() || exit.is_some() {
            break;
        }
        thread::sleep(Duration::from_millis(10));
    }
    // Even on natural exit, close descendants that may still hold inherited pipes.
    tree.terminate();
    if exit.is_none() {
        let _ = child.kill();
    }
    let deadline = Instant::now() + REAP_TIMEOUT;
    while exit.is_none() && Instant::now() < deadline {
        exit = child
            .try_wait()
            .map_err(|e| format!("Unable to reap process: {e}"))?;
        if exit.is_none() {
            thread::sleep(Duration::from_millis(10));
        }
    }
    drop(tree);
    if exit.is_none() {
        return Err("Process could not be reaped within the cleanup deadline.".into());
    }
    let elapsed = start.elapsed().as_millis().min(u64::MAX as u128) as u64;
    let out = join_bounded(stdout, deadline)??;
    let err = join_bounded(stderr, deadline)??;
    join_bounded(writer, deadline)?;
    if interrupted.is_none() && overflow.load(Ordering::SeqCst) {
        interrupted = Some((
            Verdict::OutputLimit,
            "Output exceeded the configured limit.",
        ));
    }
    Ok(Stage {
        stdout: String::from_utf8_lossy(&out).into_owned(),
        stderr: String::from_utf8_lossy(&err).into_owned(),
        exit,
        interrupted,
        ms: elapsed,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    fn compiler() -> Compiler {
        find_compiler().expect("Install g++ or clang++ on PATH for runner tests")
    }
    fn run(code: &str, input: &str, duration: Duration, cap: usize) -> RunResult {
        execute_with(
            &compiler(),
            code,
            input,
            "C++17",
            &AtomicBool::new(false),
            COMPILE_TIMEOUT,
            duration,
            cap,
        )
    }
    #[test]
    fn syntax_check_does_not_require_main_and_reports_errors() {
        let token = || Arc::new(AtomicBool::new(false));
        let valid = syntax_check("int add(int a, int b) { return a+b; }", "C++17", "auto", token()).unwrap();
        assert_eq!(valid.status, Verdict::Completed);
        assert!(valid.run_ms.is_none());
        let bad = syntax_check("int main() { return missing; }", "C++17", "auto", token()).unwrap();
        assert_eq!(bad.status, Verdict::CompileError);
        assert!(bad.compile_stderr.contains("main.cpp:"));
        assert!(bad.run_ms.is_none());
    }
    #[test]
    fn validates_workspace_options() {
        assert!(validate_options("auto", 5000).is_ok());
        assert!(validate_options("gcc", 1000).is_ok());
        assert!(validate_options("clang", 15000).is_ok());
        assert!(validate_options("custom.exe", 5000).is_err());
        assert!(validate_options("auto", 999).is_err());
        assert!(validate_options("auto", 15001).is_err());
    }

    #[test]
    fn runs_stdin_stdout_and_stderr() {
        let r = run("#include <iostream>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b<<'\\n';std::cerr<<\"diagnostic\";}", "3 4\n", RUN_TIMEOUT, MAX_OUTPUT);
        assert_eq!(r.status, Verdict::Completed, "{r:?}");
        assert_eq!(r.stdout.trim(), "7");
        assert_eq!(r.stderr, "diagnostic");
    }
    #[test]
    fn supported_standards() {
        for standard in ["C++17", "C++20", "C++23"] {
            let r = execute(
                "int main(){return 0;}",
                "",
                standard,
                Arc::new(AtomicBool::new(false)),
            )
            .unwrap();
            assert_eq!(r.status, Verdict::Completed, "{standard}: {r:?}");
        }
    }
    #[test]
    fn compile_failure_is_not_run() {
        let r = run("int main( {", "", RUN_TIMEOUT, MAX_OUTPUT);
        assert_eq!(r.status, Verdict::CompileError, "{r:?}");
        assert!(!r.compile_stderr.is_empty());
        assert!(r.run_ms.is_none());
    }
    #[test]
    fn reports_runtime_error() {
        let r = run("int main(){return 9;}", "", RUN_TIMEOUT, MAX_OUTPUT);
        assert_eq!(r.status, Verdict::RuntimeError, "{r:?}");
        assert_eq!(r.exit_code, Some(9));
    }
    #[test]
    fn timeout_terminates_program() {
        let r = run(
            "int main(){volatile int n=0;while(true){n=0;}}",
            "",
            Duration::from_millis(150),
            MAX_OUTPUT,
        );
        assert_eq!(r.status, Verdict::TimedOut, "{r:?}");
        assert_eq!(r.phase, "run");
    }
    #[test]
    fn limits_output() {
        let r = run(
            "#include <iostream>\nint main(){while(true)std::cout<<\"1234567890\\n\";}",
            "",
            RUN_TIMEOUT,
            8192,
        );
        assert_eq!(r.status, Verdict::OutputLimit, "{r:?}");
        assert!(r.stdout.len() + r.stderr.len() <= 8192);
    }
    #[test]
    fn cancellation_of_active_process() {
        let dir = tempfile::tempdir().unwrap();
        let source = dir.path().join("cancel.cpp");
        let binary = dir.path().join(if cfg!(windows) {
            "cancel.exe"
        } else {
            "cancel"
        });
        std::fs::write(&source, "int main(){volatile int n=0;while(true){n=0;}}").unwrap();
        let mut compile = Command::new(compiler().path);
        compile.arg(&source).arg("-o").arg(&binary);
        let built = run_stage(
            compile,
            "",
            COMPILE_TIMEOUT,
            MAX_OUTPUT,
            &AtomicBool::new(false),
        )
        .unwrap();
        assert!(built.exit.unwrap().success());
        let token = Arc::new(AtomicBool::new(false));
        let signal = token.clone();
        let sender = thread::spawn(move || {
            thread::sleep(Duration::from_millis(150));
            signal.store(true, Ordering::SeqCst);
        });
        let stage = run_stage(Command::new(&binary), "", RUN_TIMEOUT, MAX_OUTPUT, &token).unwrap();
        sender.join().unwrap();
        assert_eq!(stage.interrupted.unwrap().0, Verdict::Cancelled);
    }
    #[cfg(unix)]
    #[test]
    fn descendant_pipes_are_closed_on_parent_exit() {
        let r = run(
            "#include <unistd.h>\nint main(){if(fork()==0){while(true){sleep(1);}}return 0;}",
            "",
            RUN_TIMEOUT,
            MAX_OUTPUT,
        );
        assert_eq!(r.status, Verdict::Completed, "{r:?}");
    }
    #[test]
    fn cancellation_and_busy_coordinator() {
        let runner = Coordinator::default();
        let lease = runner.begin().unwrap();
        assert!(runner.begin().is_err());
        assert!(runner.stop());
        let r = execute("int main(){}", "", "C++17", lease.cancellation()).unwrap();
        assert_eq!(r.status, Verdict::Cancelled);
        drop(lease);
        assert!(!runner.stop());
        assert!(runner.begin().is_ok());
    }
    #[test]
    fn rejects_invalid_or_oversized_inputs() {
        assert!(validate_request("int main(){}", "", "-std=c++17; arbitrary").is_err());
        assert!(validate_request(" ", "", "C++17").is_err());
        assert!(validate_request(&"x".repeat(MAX_SOURCE + 1), "", "C++17").is_err());
        assert!(validate_request("int main(){}", &"x".repeat(MAX_INPUT + 1), "C++17").is_err());
    }
}
