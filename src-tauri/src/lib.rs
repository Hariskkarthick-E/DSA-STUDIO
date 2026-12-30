use san_dsa_runner::debug::{Debugger, Snapshot};
use san_dsa_runner::{Coordinator, RunResult};
use serde::Serialize;
use san_dsa_runner::assist::{self,Assistant};
use std::sync::Arc;
use tauri::Manager;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopStatus {
    platform: &'static str,
    version: &'static str,
    engine_ready: bool,
    clangd_available: bool,
    compiler_available: bool,
    compiler: Option<String>,
}

#[tauri::command]
fn desktop_status() -> DesktopStatus {
    let compiler = san_dsa_runner::find_compiler();
    DesktopStatus {
        platform: std::env::consts::OS,
        version: env!("CARGO_PKG_VERSION"),
        engine_ready: true,
        clangd_available: assist::available(),
        compiler_available: compiler.is_some(),
        compiler: compiler.map(|c| c.name),
    }
}

#[tauri::command]
async fn run_code(
    code: String,
    input: String,
    standard: String,
    compiler_preference: Option<String>,
    timeout_ms: Option<u64>,
    runner: tauri::State<'_, Coordinator>,
) -> Result<RunResult, String> {
    san_dsa_runner::validate_request(&code, &input, &standard)?;
    let preference = compiler_preference.unwrap_or_else(|| "auto".into());
    let timeout = timeout_ms.unwrap_or(5000);
    san_dsa_runner::validate_options(&preference, timeout)?;
    let lease = runner.begin()?;
    tauri::async_runtime::spawn_blocking(move || {
        let token = lease.cancellation();
        let output = san_dsa_runner::execute_configured(&code, &input, &standard, &preference, timeout, token);
        drop(lease);
        output
    })
    .await
    .map_err(|e| format!("Execution worker failed: {e}"))?
}

#[derive(Default)]
struct AnalysisState(Coordinator);

#[tauri::command]
async fn check_syntax(code: String, standard: String, compiler_preference: Option<String>,
    analysis: tauri::State<'_, AnalysisState>) -> Result<RunResult, String> {
    let preference = compiler_preference.unwrap_or_else(|| "auto".into());
    let lease = analysis.0.begin()?;
    tauri::async_runtime::spawn_blocking(move || {
        let result = san_dsa_runner::syntax_check(&code, &standard, &preference, lease.cancellation());
        drop(lease);
        result
    }).await.map_err(|e| format!("Syntax worker failed: {e}"))?
}

#[tauri::command]
fn stop_run(runner: tauri::State<'_, Coordinator>) -> bool {
    runner.stop()
}

#[tauri::command]
async fn editor_assist(
    action: String, code: String, standard: String, line: u32, character: u32,
    service: tauri::State<'_, Arc<Assistant>>,
) -> Result<String, String> {
    let service = Arc::clone(service.inner());
    tauri::async_runtime::spawn_blocking(move || {
        service.request(&action, &code, &standard, line, character)
    }).await.map_err(|e| format!("Editor worker failed: {e}"))?
}


#[tauri::command]
async fn debug_start(
    code: String, input: String, standard: String, compiler_preference: String,
    timeout_ms: u64, lines: Vec<u32>, runner: tauri::State<'_, Coordinator>,
    debugger: tauri::State<'_, Arc<Debugger>>,
) -> Result<Snapshot, String> {
    let lease = runner.begin()?;
    let service = Arc::clone(debugger.inner());
    tauri::async_runtime::spawn_blocking(move || {
        service.start(lease, code, input, standard, compiler_preference, timeout_ms, lines)
    }).await.map_err(|e| format!("Debugger worker failed: {e}"))?
}

#[tauri::command]
async fn debug_step(
    action: String, lines: Vec<u32>, debugger: tauri::State<'_, Arc<Debugger>>,
) -> Result<Snapshot, String> {
    let service = Arc::clone(debugger.inner());
    tauri::async_runtime::spawn_blocking(move || service.step(action, lines))
        .await.map_err(|e| format!("Debugger worker failed: {e}"))?
}

pub fn run() {
    tauri::Builder::default()
        .manage(Coordinator::default())
        .manage(Arc::new(Debugger::default()))
        .manage(AnalysisState::default())
        .manage(Arc::new(Assistant::default()))
        .invoke_handler(tauri::generate_handler![desktop_status, run_code, stop_run, debug_start, debug_step, check_syntax, editor_assist])
        .on_window_event(|window, event| {
            if matches!(event, tauri::WindowEvent::CloseRequested { .. }) {
                window.state::<Coordinator>().stop();
                window.state::<AnalysisState>().0.stop();
                window.state::<Arc<Assistant>>().close();
            }
        })
        .run(tauri::generate_context!())
        .expect("Unable to start SAN DSA Studio");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn status_reflects_engine_and_compiler_discovery() {
        let status = desktop_status();
        assert!(status.engine_ready);
        assert_eq!(status.compiler_available, status.compiler.is_some());
        assert!(!status.version.is_empty());
    }
}
