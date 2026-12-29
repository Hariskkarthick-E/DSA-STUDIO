use super::{process_tree, standard_flag, MAX_SOURCE};
use serde_json::{json, Value};
use std::{
    io::{self, BufRead, BufReader, Write},
    path::PathBuf,
    process::{Child, ChildStdin, Command, Stdio},
    sync::{
        mpsc::{sync_channel, Receiver},
        Mutex,
    },
    thread,
    time::Duration,
};

fn executable() -> Option<PathBuf> {
    let name = if cfg!(windows) {
        "clangd.exe"
    } else {
        "clangd"
    };
    std::env::split_paths(&std::env::var_os("PATH")?)
        .filter(|p| p.is_absolute())
        .map(|p| p.join(name))
        .find(|p| p.is_file())
}
pub fn available() -> bool {
    executable().is_some()
}

#[derive(Default)]
pub struct Assistant(Mutex<Option<Session>>);
impl Assistant {
    pub fn close(&self) {
        if let Ok(mut lock) = self.0.lock() {
            lock.take();
        }
    }
    pub fn request(
        &self,
        action: &str,
        code: &str,
        standard: &str,
        line: u32,
        character: u32,
    ) -> Result<String, String> {
        let flag = standard_flag(standard).ok_or("Invalid C++ standard")?;
        if code.len() > MAX_SOURCE {
            return Err("Draft exceeds 256 KiB".into());
        }
        let method = match action {
            "complete" => "textDocument/completion",
            "signature" => "textDocument/signatureHelp",
            "format" => "textDocument/formatting",
            _ => return Err("Unknown editor action".into()),
        };
        let mut lock = self.0.lock().map_err(|_| "Editor service unavailable")?;
        if lock.as_ref().map(|s| s.flag) != Some(flag) {
            lock.take();
            *lock = Some(Session::start(flag).map_err(|e| format!("Cannot start clangd: {e}"))?);
        }
        let result = lock.as_mut().unwrap().query(method, code, line, character);
        match result {
            Ok(v) => Ok(v.to_string()),
            Err(e) => {
                lock.take();
                Err(format!("clangd: {e}"))
            }
        }
    }
}
struct Session {
    child: Child,
    stdin: ChildStdin,
    replies: Receiver<Value>,
    _directory: tempfile::TempDir,
    uri: String,
    flag: &'static str,
    version: u32,
}
impl Drop for Session {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

fn read_message(reader: &mut impl BufRead) -> io::Result<Value> {
    let mut size = None;
    loop {
        let mut header = String::new();
        if reader.read_line(&mut header)? == 0 {
            return Err(io::ErrorKind::UnexpectedEof.into());
        }
        if header.trim().is_empty() {
            break;
        }
        if let Some(n) = header.strip_prefix("Content-Length:") {
            size = n.trim().parse::<usize>().ok()
        }
    }
    let len = size
        .filter(|n| *n <= 4 * 1024 * 1024)
        .ok_or(io::ErrorKind::InvalidData)?;
    let mut data = vec![0; len];
    reader.read_exact(&mut data)?;
    Ok(serde_json::from_slice(&data)?)
}
impl Session {
    fn start(flag: &'static str) -> io::Result<Self> {
        let dir = tempfile::tempdir()?;
        let path = dir.path().join("draft.cpp");
        std::fs::write(&path, "")?;
        let mut uri = String::from(if cfg!(windows) { "file:///" } else { "file://" });
        for b in path.to_string_lossy().replace('\\', "/").bytes() {
            if b.is_ascii_alphanumeric() || b"/._-:".contains(&b) {
                uri.push(b as char)
            } else {
                uri.push_str(&format!("%{b:02X}"))
            }
        }
        let mut cmd = Command::new(
            executable().ok_or_else(|| io::Error::other("Install clangd and add it to PATH"))?,
        );
        process_tree::configure(&mut cmd);
        let mut child = cmd
            .current_dir(dir.path())
            .args([
                "--background-index=false",
                "--enable-config=false",
                "--clang-tidy=false",
                "--header-insertion=never",
                "--limit-results=60",
                "--log=error",
                // Wait for parsing on first completion so clangd returns typed members.
                "--sync",
            ])
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .spawn()?;
        let stdin = child.stdin.take().unwrap();
        let mut reader = BufReader::new(child.stdout.take().unwrap());
        let (tx, replies) = sync_channel(4);
        thread::spawn(move || {
            while let Ok(msg) = read_message(&mut reader) {
                if msg.get("id").is_some() && tx.send(msg).is_err() {
                    break;
                }
            }
        });
        let mut s = Self {
            child,
            stdin,
            replies,
            _directory: dir,
            uri,
            flag,
            version: 0,
        };
        s.call(0,"initialize",json!({"processId":std::process::id(),"rootUri":null,"capabilities":{"textDocument":{"completion":{"completionItem":{"snippetSupport":false}}}},"initializationOptions":{"fallbackFlags":[flag,"-xc++"]}}))?;
        s.send(json!({"method":"initialized","params":{}}))?;
        Ok(s)
    }
    fn send(&mut self, mut message: Value) -> io::Result<()> {
        message["jsonrpc"] = json!("2.0");
        let data = message.to_string();
        write!(self.stdin, "Content-Length: {}\r\n\r\n{}", data.len(), data)?;
        self.stdin.flush()
    }
    fn call(&mut self, id: u32, method: &str, params: Value) -> io::Result<Value> {
        self.send(json!({"id":id,"method":method,"params":params}))?;
        let reply = self
            .replies
            .recv_timeout(Duration::from_secs(8))
            .map_err(|e| io::Error::other(e.to_string()))?;
        if reply["id"] != id {
            return Err(io::ErrorKind::InvalidData.into());
        }
        if let Some(e) = reply["error"]["message"].as_str() {
            return Err(io::Error::other(e.to_owned()));
        }
        Ok(reply["result"].clone())
    }
    fn query(&mut self, method: &str, code: &str, line: u32, character: u32) -> io::Result<Value> {
        self.version += 1;
        let mut doc = json!({"uri":self.uri,"version":self.version});
        if self.version == 1 {
            doc["languageId"] = json!("cpp");
            doc["text"] = json!(code);
            self.send(json!({"method":"textDocument/didOpen","params":{"textDocument":doc}}))?;
        } else {
            self.send(json!({"method":"textDocument/didChange","params":{"textDocument":doc,"contentChanges":[{"text":code}]}}))?;
        }
        let mut params = json!({"textDocument":{"uri":self.uri}});
        if method == "textDocument/formatting" {
            params["options"] = json!({"tabSize":4,"insertSpaces":true})
        } else {
            params["position"] = json!({"line":line,"character":character})
        }
        self.call(self.version, method, params)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_unknown_methods() {
        assert!(Assistant::default()
            .request("other", "", "C++17", 0, 0)
            .is_err())
    }
    #[test]
    #[ignore = "requires clangd on PATH"]
    fn clangd_roundtrip() {
        let a = Assistant::default();
        let code = "struct Box { int count; }; void f(){ Box b; b.";
        let result = a
            .request("complete", code, "C++17", 0, code.len() as u32)
            .unwrap();
        let response: Value = serde_json::from_str(&result).unwrap();
        assert!(
            response["items"]
                .as_array()
                .unwrap()
                .iter()
                .any(|v| v["insertText"] == "count" && v["detail"] == "int"),
            "{result}"
        );
        let code = "int sum(int x,int y); void f(){sum(";
        let result = a
            .request("signature", code, "C++17", 0, code.len() as u32)
            .unwrap();
        assert!(result.contains("int x"), "{result}");
        let result = a
            .request("format", "int main(){return 0;}", "C++20", 0, 0)
            .unwrap();
        assert!(result.contains("newText"), "{result}");
        a.close();
    }
}
