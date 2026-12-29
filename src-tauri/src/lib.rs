use serde::Serialize;

/// A read-only handshake. Execution is intentionally unavailable in this milestone.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopStatus {
    platform: &'static str,
    version: &'static str,
    engine_ready: bool,
}

#[tauri::command]
fn desktop_status() -> DesktopStatus {
    DesktopStatus {
        platform: std::env::consts::OS,
        version: env!("CARGO_PKG_VERSION"),
        engine_ready: false,
    }
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![desktop_status])
        .run(tauri::generate_context!())
        .expect("Unable to start SAN DSA Studio");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn foundation_does_not_claim_execution() {
        let status = desktop_status();
        assert!(!status.engine_ready);
        assert!(!status.version.is_empty());
    }
}
