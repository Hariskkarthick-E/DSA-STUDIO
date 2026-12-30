// Interactive source debugging for trusted local C++ programs. Only fixed
// debugger commands and validated numeric line numbers cross the bridge.
use super::*;
use std::{
    fs,
    path::Path,
    sync::mpsc::{self, Receiver, RecvTimeoutError, Sender},
};

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    pub paused: bool,
    pub line: Option<u32>,
    pub message: String,
    pub variables: String,
    pub stack: String,
    pub stdout: String,
    pub stderr: String,
    pub breakpoints: String,
}

type Reply = Result<Snapshot, String>;
type Request = (String, Vec<u32>, Sender<Reply>);
#[derive(Default)]
pub struct Debugger(Mutex<Option<Sender<Request>>>);

pub fn find_gdb() -> Option<PathBuf> {
    let path = std::env::var_os("PATH")?;
    std::env::split_paths(&path)
        .filter(|p| p.is_absolute())
        .map(|p| p.join(if cfg!(windows) { "gdb.exe" } else { "gdb" }))
        .find(|p| p.is_file())
}

fn validate_lines(lines: &[u32], size: usize) -> Result<(), String> {
    if lines.len() > 64 || lines.iter().any(|&n| n == 0 || n as usize > size) {
        return Err("Choose up to 64 breakpoints within the draft.".into());
    }
    Ok(())
}

impl Debugger {
    pub fn start(
        &self,
        lease: RunLease,
        code: String,
        input: String,
        standard: String,
        preference: String,
        timeout: u64,
        lines: Vec<u32>,
    ) -> Reply {
        validate_request(&code, &input, &standard)?;
        validate_options(&preference, timeout)?;
        let size = code.lines().count();
        validate_lines(&lines, size)?;
        let (tx, rx) = mpsc::channel::<Request>();
        let (send, first) = mpsc::channel();
        *self.0.lock().map_err(|_| "Debugger state unavailable")? = Some(tx);
        // The worker owns the process tree (including the Windows job handle),
        // temporary directory and run lease throughout all stops.
        let worker = move || {
            let cancel = lease.cancellation();
            let mut respond = send;
            let session = || -> Reply {
                let gdb = find_gdb().ok_or(
                    "GDB missing. Add the MinGW bin directory containing gdb.exe to PATH and restart Studio."
                )?;
                let compiler = find_selected_compiler(&preference)
                    .ok_or("Selected C++ compiler not found.")?;
                let dir = tempfile::Builder::new()
                    .prefix("studio-debug-")
                    .tempdir()
                    .map_err(|e| e.to_string())?;
                let diagnostics = build(&compiler, dir.path(), &code, &input, &standard, &cancel)?;
                let mut process = Process::launch(&gdb, dir.path())?;
                let mut action = String::from("start");
                let mut points = lines;
                loop {
                    let mut frame = process.run(
                        &action,
                        &points,
                        dir.path(),
                        &cancel,
                        Duration::from_millis(timeout),
                    )?;
                    if action == "start" && !diagnostics.is_empty() {
                        frame.message = format!("{}\n{}", frame.message, diagnostics);
                    }
                    if !frame.paused {
                        return Ok(frame);
                    }
                    respond.send(Ok(frame)).map_err(|_| "Debugger closed.")?;
                    let idle = Instant::now();
                    loop {
                        if cancel.load(Ordering::SeqCst)
                            || idle.elapsed() > Duration::from_secs(1200)
                        {
                            return Err("Debugging stopped.".into());
                        }
                        match rx.recv_timeout(Duration::from_millis(50)) {
                            Ok((a, p, reply)) => {
                                respond = reply;
                                action = a;
                                points = p;
                                validate_lines(&points, size)?;
                                break;
                            }
                            Err(RecvTimeoutError::Timeout) => continue,
                            Err(_) => return Err("Debugger closed.".into()),
                        }
                    }
                }
            };
            let result = session();
            drop(rx);
            drop(lease);
            let _ = respond.send(result);
        };
        thread::Builder::new()
            .name("studio-gdb".into())
            .spawn(worker)
            .map_err(|e| e.to_string())?;
        first.recv().map_err(|_| "Debug worker closed.")?
    }
    pub fn step(&self, action: String, lines: Vec<u32>) -> Reply {
        if !matches!(action.as_str(), "next" | "step" | "finish" | "continue") {
            return Err("Unsupported debugger action.".into());
        }
        let (tx, rx) = mpsc::channel();
        self.0
            .lock()
            .map_err(|_| "Debugger state unavailable")?
            .as_ref()
            .ok_or("Start debugging first.")?
            .send((action, lines, tx))
            .map_err(|_| "Debug session ended.")?;
        rx.recv().map_err(|_| "Debug session ended.")?
    }
}

fn build(
    compiler: &Compiler,
    dir: &Path,
    code: &str,
    input: &str,
    standard: &str,
    cancel: &AtomicBool,
) -> Result<String, String> {
    fs::write(dir.join("main.cpp"), code).map_err(|e| e.to_string())?;
    fs::write(dir.join("input.txt"), input).map_err(|e| e.to_string())?;
    // Keep user I/O separate from GDB's control channel on Windows and Unix.
    // A forced header preserves the original main.cpp line numbers.
    fs::write(
        dir.join("studio_io.hpp"),
        r#"#include <cstdio>
#include <cstdlib>
namespace { struct StudioStreams {
 StudioStreams() {
  if(!std::freopen("input.txt","r",stdin) ||
     !std::freopen("stdout.txt","w",stdout) ||
     !std::freopen("stderr.txt","w",stderr)) std::abort();
 }
} studio_streams; }
"#,
    )
    .map_err(|e| e.to_string())?;
    let mut cmd = Command::new(&compiler.path);
    cmd.current_dir(dir).args([
        standard_flag(standard).ok_or("Unsupported standard")?,
        "-g",
        "-gdwarf-4",
        "-O0",
        "-fno-omit-frame-pointer",
        "-Wall",
        "-Wextra",
        "-include",
        "studio_io.hpp",
        "main.cpp",
        "-o",
        "draft.exe",
    ]);
    let compiled = run_stage(cmd, "", COMPILE_TIMEOUT, MAX_OUTPUT, cancel)?;
    if let Some((_, reason)) = compiled.interrupted {
        return Err(reason.into());
    }
    if !compiled.exit.is_some_and(|s| s.success()) {
        return Err(format!(
            "Debug build failed. Use a complete program with main().\n{}",
            compiled.stderr
        ));
    }
    Ok(compiled.stderr)
}

struct Process {
    child: std::process::Child,
    tree: process_tree::Tree,
    output: Receiver<Vec<u8>>,
    points: Vec<u32>,
    errors: Arc<Mutex<Vec<u8>>>,
}
impl Drop for Process {
    fn drop(&mut self) {
        self.tree.terminate();
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

const END: &str = "__STUDIO_END__";
const SECTIONS: [&str; 4] = [
    "__STUDIO_STACK__",
    "__STUDIO_ARGS__",
    "__STUDIO_LOCALS__",
    "__STUDIO_BREAKS__",
];
fn commands(action: &str, lines: &[u32], update: bool) -> String {
    let mut cmd = String::new();
    if action == "start" {
        cmd.push_str("set prompt\nset confirm off\nset pagination off\nset width 0\nset style enabled off\nset breakpoint pending off\nset print elements 32\nset print repeats 8\nset print pretty off\nset print thread-events off\n");
    } else if update {
        cmd.push_str("delete breakpoints\n")
    }
    if update {
        for line in lines {
            cmd.push_str(&format!("break main.cpp:{line}\n"))
        }
    }
    cmd.push_str(match action {
        "start" => "tbreak main\nrun\n",
        "next" => "next\n",
        "step" => "step\n",
        "finish" => "finish\n",
        _ => "continue\n",
    });
    for (tag, command) in SECTIONS.iter().zip([
        "backtrace 32",
        "info args",
        "info locals",
        "info breakpoints",
    ]) {
        cmd.push_str(&format!("echo \\n{tag}\\n\n{command}\n"));
    }
    cmd.push_str(&format!("echo \\n{END}\\n\n"));
    cmd
}

fn section<'a>(s: &'a str, marker: &str) -> Result<(&'a str, &'a str), String> {
    s.split_once(&format!("\n{marker}\n"))
        .ok_or_else(|| "Incomplete GDB response.".into())
}
fn parse(raw: &str) -> Reply {
    let (msg, raw) = section(raw, SECTIONS[0])?;
    let (stack, raw) = section(raw, SECTIONS[1])?;
    let (args, raw) = section(raw, SECTIONS[2])?;
    let (locals, points) = section(raw, SECTIONS[3])?;
    let stack = stack.trim();
    let line = stack
        .lines()
        .next()
        .and_then(|s| s.rsplit_once("main.cpp:"))
        .and_then(|(_, n)| n.split_whitespace().next()?.parse().ok());
    Ok(Snapshot {
        paused: stack.starts_with("#0"),
        line,
        message: msg.trim().to_owned(),
        stack: stack.to_owned(),
        variables: format!("{}\n{}", args.trim(), locals.trim())
            .trim()
            .to_owned(),
        breakpoints: points.trim().to_owned(),
        stdout: String::new(),
        stderr: String::new(),
    })
}
impl Process {
    fn launch(gdb: &Path, dir: &Path) -> Result<Self, String> {
        let mut cmd = Command::new(gdb);
        cmd.current_dir(dir)
            .args(["-nx", "-q", "draft.exe"])
            .env("LC_ALL", "C")
            .env("DEBUGINFOD_URLS", "")
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());
        process_tree::configure(&mut cmd);
        let (mut child, tree) =
            process_tree::Tree::spawn(&mut cmd).map_err(|e| format!("Cannot launch GDB: {e}"))?;
        let mut stdout = child.stdout.take().unwrap();
        let mut stderr = child.stderr.take().unwrap();
        let (tx, output) = mpsc::sync_channel(16);
        let errors = Arc::new(Mutex::new(Vec::new()));
        let log = errors.clone();
        thread::spawn(move || {
            let mut buf = [0; 4096];
            while let Ok(n) = stdout.read(&mut buf) {
                if n == 0 || tx.send(buf[..n].to_vec()).is_err() {
                    break;
                }
            }
        });
        thread::spawn(move || {
            let mut buf = [0; 2048];
            while let Ok(n) = stderr.read(&mut buf) {
                if n == 0 {
                    break;
                }
                let mut bytes = log.lock().unwrap();
                if bytes.len() < MAX_OUTPUT {
                    bytes.extend_from_slice(&buf[..n])
                }
            }
        });
        Ok(Self {
            child,
            tree,
            output,
            points: vec![],
            errors,
        })
    }
    fn run(
        &mut self,
        action: &str,
        lines: &[u32],
        dir: &Path,
        cancel: &AtomicBool,
        timeout: Duration,
    ) -> Reply {
        let start = Instant::now();
        let mut bytes = Vec::new();
        self.child
            .stdin
            .as_mut()
            .unwrap()
            .write_all(commands(action, lines, self.points != lines).as_bytes())
            .map_err(|e| format!("Cannot send GDB request: {e}"))?;
        self.points = lines.to_vec();
        loop {
            if cancel.load(Ordering::SeqCst) {
                return Err("Debugging stopped.".into());
            }
            if start.elapsed() > timeout {
                return Err(
                    "Debug step timed out. Increase the execution limit in Workspace settings."
                        .into(),
                );
            }
            let size: u64 = ["stdout.txt", "stderr.txt"]
                .iter()
                .filter_map(|p| fs::metadata(dir.join(p)).ok())
                .map(|m| m.len())
                .sum();
            if size > MAX_OUTPUT as u64 || bytes.len() > MAX_OUTPUT {
                return Err("Debug output exceeded 256 KiB.".into());
            }
            match self.output.recv_timeout(Duration::from_millis(20)) {
                Ok(chunk) => bytes.extend_from_slice(&chunk),
                Err(RecvTimeoutError::Timeout) => continue,
                Err(_) => {
                    return Err(format!(
                        "GDB closed unexpectedly. {}",
                        String::from_utf8_lossy(&self.errors.lock().unwrap())
                    ))
                }
            }
            if !bytes.ends_with(b"__STUDIO_END__\n") && !bytes.ends_with(b"__STUDIO_END__\r\n") {
                continue;
            }
            let text = String::from_utf8_lossy(&bytes).replace("\r\n", "\n");
            let mut frame = parse(section(&text, END)?.0)?;
            let mut errors = self.errors.lock().unwrap();
            if !errors.is_empty() {
                let extra = String::from_utf8_lossy(&errors);
                for line in extra.lines().filter(|s| {
                    !matches!(
                        *s,
                        "No stack." | "No frame selected." | "No symbol table info available."
                    )
                }) {
                    frame.message.push('\n');
                    frame.message.push_str(line);
                }
                errors.clear();
            }
            let read = |name: &str| {
                let mut buf = Vec::new();
                if let Ok(file) = fs::File::open(dir.join(name)) {
                    let _ = file.take(MAX_OUTPUT as u64).read_to_end(&mut buf);
                }
                String::from_utf8_lossy(&buf).into_owned()
            };
            frame.stdout = read("stdout.txt");
            frame.stderr = read("stderr.txt");
            return Ok(frame);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn safe_controls_and_stack() {
        assert!(validate_lines(&[0], 8).is_err());
        assert!(validate_lines(&[9], 8).is_err());
        assert!(validate_lines(&[1; 65], 8).is_err());
        assert!(Debugger::default().step("shell".into(), vec![]).is_err());
        let text="Breakpoint 2, rec (n=3)\n__STUDIO_STACK__\n#0  rec (n=3) at C:\\temp\\main.cpp:3\n#1  main () at main.cpp:9\n__STUDIO_ARGS__\nn = 3\n__STUDIO_LOCALS__\nx = 4\n__STUDIO_BREAKS__\n2 break";
        let frame = parse(text).unwrap();
        assert!(frame.paused);
        assert_eq!(frame.line, Some(3));
        assert_eq!(frame.variables, "n = 3\nx = 4");
        assert!(frame.stack.contains("#1"));
        assert!(!parse(&text.replace("#0", "")).unwrap().paused);
        assert!(parse("bad").is_err());
    }
    const SOURCE:&str="#include <iostream>\nint rec(int n){\n if(n<=1)return 1;\n return n*rec(n-1);\n}\nint main(){\n int n=0;\n std::cin>>n;\n int answer=rec(n);\n std::cout<<answer;\n}\n";
    #[test]
    fn build_preserves_stdin_and_stdout() {
        let Some(c) = find_compiler() else { return };
        let d = tempfile::tempdir().unwrap();
        let token = AtomicBool::new(false);
        build(&c, d.path(), SOURCE, "4\n", "C++17", &token).unwrap();
        let mut cmd = Command::new(d.path().join("draft.exe"));
        cmd.current_dir(d.path());
        let stage = run_stage(cmd, "", RUN_TIMEOUT, MAX_OUTPUT, &token).unwrap();
        assert!(stage.exit.unwrap().success());
        assert_eq!(
            fs::read_to_string(d.path().join("stdout.txt")).unwrap(),
            "24"
        );
    }
    #[test]
    fn gdb_resolves_source_breakpoint() {
        let (Some(gdb), Some(c)) = (find_gdb(), find_compiler()) else {
            return;
        };
        let d = tempfile::tempdir().unwrap();
        let token = AtomicBool::new(false);
        build(&c, d.path(), SOURCE, "4\n", "C++17", &token).unwrap();
        let mut cmd = Command::new(gdb);
        cmd.current_dir(d.path()).args([
            "-nx",
            "-q",
            "-batch",
            "-ex",
            "break main.cpp:3",
            "-ex",
            "info breakpoints",
            "draft.exe",
        ]);
        let stage = run_stage(cmd, "", RUN_TIMEOUT, MAX_OUTPUT, &token).unwrap();
        assert!(
            stage.stdout.contains("main.cpp:3"),
            "{} {}",
            stage.stdout,
            stage.stderr
        );
    }
    #[test]
    #[ignore = "requires GDB and permission to debug a child process"]
    fn live_recursive_debug() {
        let coordinator = Coordinator::default();
        let service = Debugger::default();
        let start = service
            .start(
                coordinator.begin().unwrap(),
                SOURCE.into(),
                "4\n".into(),
                "C++17".into(),
                "auto".into(),
                10000,
                vec![3],
            )
            .unwrap();
        assert!(start.paused, "{}", start.message);
        assert!(coordinator.begin().is_err());
        let next = service.step("next".into(), vec![3]).unwrap();
        assert!(next.paused);
        let hit = service.step("continue".into(), vec![3]).unwrap();
        assert_eq!(hit.line, Some(3));
        assert!(hit.variables.contains("n = 4"));
        let advance = service.step("next".into(), vec![3]).unwrap();
        assert_eq!(advance.line, Some(4));
        let recursive = service.step("step".into(), vec![3]).unwrap();
        assert!(recursive.variables.contains("n = 3"));
        assert!(recursive.stack.contains("#2"));
        let caller = service.step("finish".into(), vec![]).unwrap();
        assert!(caller.stack.contains("rec"));
        let exit = service.step("continue".into(), vec![]).unwrap();
        assert!(!exit.paused);
        assert_eq!(exit.stdout, "24");
        assert!(coordinator.begin().is_ok());
    }
}
