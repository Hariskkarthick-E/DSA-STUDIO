use san_dsa_runner::{Coordinator, RunResult};
use serde::Serialize;
use tauri::Manager;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopStatus {
    platform: &'static str,
    version: &'static str,
    engine_ready: bool,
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
        compiler_available: compiler.is_some(),
        compiler: compiler.map(|c| c.name),
    }
}

#[tauri::command]
async fn run_code(
    code: String,
    input: String,
    standard: String,
    runner: tauri::State<'_, Coordinator>,
) -> Result<RunResult, String> {
    san_dsa_runner::validate_request(&code, &input, &standard)?;
    let lease = runner.begin()?;
    tauri::async_runtime::spawn_blocking(move || {
        let token = lease.cancellation();
        let output = san_dsa_runner::execute(&code, &input, &standard, token);
        drop(lease);
        output
    })
    .await
    .map_err(|e| format!("Execution worker failed: {e}"))?
}

#[tauri::command]
fn stop_run(runner: tauri::State<'_, Coordinator>) -> bool {
    runner.stop()
}

pub fn run() {
    tauri::Builder::default()
        .manage(Coordinator::default())
        .invoke_handler(tauri::generate_handler![desktop_status, run_code, stop_run])
        .on_window_event(|window, event| {
            if matches!(event, tauri::WindowEvent::CloseRequested { .. }) {
                window.state::<Coordinator>().stop();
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
