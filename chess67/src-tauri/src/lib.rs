use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::Mutex;

use tauri::ipc::Channel;
use tauri::{Manager, State};

/// Native Stockfish 19 (full NNUE) as a sidecar: the desktop app's engine for Analysis and Game Review.
/// The page starts a process with `sf_start` (its output lines arrive on the channel), sends UCI commands with
/// `sf_send` and ends it with `sf_stop`. Tauri bundles the binary next to the app as `stockfish[.exe]`.
#[derive(Default)]
struct Engines {
    next: AtomicU32,
    procs: Mutex<HashMap<u32, (Child, ChildStdin)>>,
}

fn engine_path() -> Result<PathBuf, String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let dir = exe.parent().ok_or("no exe dir")?;
    let name = if cfg!(windows) { "stockfish.exe" } else { "stockfish" };
    let p = dir.join(name);
    if p.exists() {
        Ok(p)
    } else {
        Err(format!("Stockfish not found at {}", p.display()))
    }
}

#[tauri::command]
fn sf_available() -> bool {
    engine_path().is_ok()
}

#[tauri::command]
fn sf_start(state: State<Engines>, on_line: Channel<String>) -> Result<u32, String> {
    let mut cmd = Command::new(engine_path()?);
    cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW: no console window
    }
    let mut child = cmd.spawn().map_err(|e| e.to_string())?;
    let stdin = child.stdin.take().ok_or("no stdin")?;
    let stdout = child.stdout.take().ok_or("no stdout")?;
    let id = state.next.fetch_add(1, Ordering::SeqCst) + 1;
    std::thread::spawn(move || {
        for line in BufReader::new(stdout).lines() {
            let Ok(line) = line else { break };
            if on_line.send(line).is_err() {
                break;
            }
        }
    });
    state.procs.lock().map_err(|e| e.to_string())?.insert(id, (child, stdin));
    Ok(id)
}

#[tauri::command]
fn sf_send(state: State<Engines>, id: u32, cmd: String) -> Result<(), String> {
    let mut procs = state.procs.lock().map_err(|e| e.to_string())?;
    let (_, stdin) = procs.get_mut(&id).ok_or("no such engine")?;
    stdin.write_all(cmd.as_bytes()).map_err(|e| e.to_string())?;
    stdin.write_all(b"\n").map_err(|e| e.to_string())?;
    stdin.flush().map_err(|e| e.to_string())
}

#[tauri::command]
fn sf_stop(state: State<Engines>, id: u32) -> Result<(), String> {
    let removed = state.procs.lock().map_err(|e| e.to_string())?.remove(&id);
    if let Some((mut child, mut stdin)) = removed {
        let _ = stdin.write_all(b"quit\n");
        let _ = stdin.flush();
        drop(stdin);
        std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_millis(300));
            let _ = child.kill();
            let _ = child.wait();
        });
    }
    Ok(())
}

/// v1.10.2: stop every engine before an update replaces the program files
#[tauri::command]
fn sf_stop_all(state: State<Engines>) {
    if let Ok(mut procs) = state.procs.lock() {
        for (_, (mut child, _)) in procs.drain() {
            let _ = child.kill();
            let _ = child.wait();
        }
    }
}

/// v1.10.2: how this copy was installed (decides how it can update itself; a .deb can't)
#[tauri::command]
fn install_kind() -> &'static str {
    if cfg!(windows) {
        "windows"
    } else if cfg!(target_os = "macos") {
        "mac"
    } else if std::env::var_os("APPIMAGE").is_some() {
        "appimage"
    } else {
        "deb"
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // v1.8.1: the page owns decorations + fullscreen (Settings > Display > Window mode, src/lib/windowMode.ts);
        // the plugin only restores size, position and maximized
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(
                    tauri_plugin_window_state::StateFlags::SIZE
                        | tauri_plugin_window_state::StateFlags::POSITION
                        | tauri_plugin_window_state::StateFlags::MAXIMIZED
                        | tauri_plugin_window_state::StateFlags::VISIBLE,
                )
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .manage(Engines::default())
        .invoke_handler(tauri::generate_handler![sf_available, sf_start, sf_send, sf_stop, sf_stop_all, install_kind, secret_get, secret_set, secret_delete])
        .build(tauri::generate_context!())
        .expect("error while building Chess 67")
        .run(|app, event| {
            // engines must not outlive the app
            if let tauri::RunEvent::Exit = event {
                if let Some(state) = app.try_state::<Engines>() {
                    if let Ok(mut procs) = state.procs.lock() {
                        for (_, (mut child, _)) in procs.drain() {
                            let _ = child.kill();
                        }
                    }
                }
            }
        });
}

// v1.9.0: small secrets (the Lichess token) in the OS keychain (Windows Credential Manager, macOS Keychain,
// Linux Secret Service). Never on our server. Keys are limited to a fixed list.
const SECRET_SERVICE: &str = "com.chess67.app";
fn secret_entry(key: &str) -> Result<keyring::Entry, String> {
    if key != "lichess" {
        return Err("unknown key".into());
    }
    keyring::Entry::new(SECRET_SERVICE, key).map_err(|e| e.to_string())
}
#[tauri::command]
fn secret_get(key: String) -> Result<Option<String>, String> {
    match secret_entry(&key)?.get_password() {
        Ok(v) => Ok(Some(v)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}
#[tauri::command]
fn secret_set(key: String, value: String) -> Result<(), String> {
    secret_entry(&key)?.set_password(&value).map_err(|e| e.to_string())
}
#[tauri::command]
fn secret_delete(key: String) -> Result<(), String> {
    match secret_entry(&key)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(e) => Err(e.to_string()),
    }
}
