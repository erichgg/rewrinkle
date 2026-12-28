//! Rewrinkle. One program holds the window, the screens, and the database.
//!
//!   Rewrinkle.exe                       opens the app
//!   Rewrinkle.exe --serve PORT FOLDER   answers a browser instead, on a throwaway folder, for tests
#![windows_subsystem = "windows"]
mod site;
mod store;
mod window;

use site::Site;
use std::{error::Error, io::Write, path::PathBuf, sync::Arc};
use store::Store;

fn main() {
    if let Err(error) = start() {
        if std::env::args().any(|a| a == "--serve") {
            eprintln!("{error}");
        } else {
            window::complain(&format!("Rewrinkle couldn't open.\n\n{error}\n\nYour progress is safe. It's in the data folder."));
        }
        std::process::exit(1);
    }
}

fn start() -> Result<(), Box<dyn Error>> {
    // The web folder is beside the program, or a few folders up when it's run from where it was built.
    let exe = std::env::current_exe()?;
    let root = exe.ancestors().find(|p| p.join("web/index.html").exists()).ok_or("The web folder is missing.")?.to_path_buf();
    let args: Vec<String> = std::env::args().collect();
    if let Some(at) = args.iter().position(|a| a == "--serve") {
        let (port, folder) = (args.get(at + 1).ok_or("which port?")?, PathBuf::from(args.get(at + 2).ok_or("which folder?")?));
        return serve(port, Site::new(root, Store::open(&folder).map_err(|e| e.to_string())?, false));
    }
    let data = std::env::var_os("REWRINKLE_DATA").map_or_else(|| root.join("data"), PathBuf::from);
    let Some(bell) = window::Bell::ring_or_keep(&data) else { return Ok(()) };
    let store = Store::open(&data).map_err(|e| e.to_string())?;
    // The installed copy shows its own screens when it has them (install.ps1), so work in progress never reaches it.
    let own = root.join("installed");
    let shown = if exe.parent() == Some(root.as_path()) && own.join("web/index.html").exists() { own } else { root };
    window::run(Site::new(shown, store, true), &data, bell, std::env::var_os("REWRINKLE_HIDDEN").is_some())
}

/// For tests only. Other websites can't read or change anything through it.
fn serve(port: &str, site: Site) -> Result<(), Box<dyn Error>> {
    let (server, site) = (Arc::new(tiny_http::Server::http(format!("127.0.0.1:{port}")).map_err(|e| e.to_string())?), Arc::new(site));
    let hosts = [format!("127.0.0.1:{port}"), format!("localhost:{port}")];
    let workers: Vec<_> = (0..4)
        .map(|_| {
            let (server, site, hosts) = (server.clone(), site.clone(), hosts.clone());
            std::thread::spawn(move || {
                while let Ok(mut ask) = server.recv() {
                    let head = |name: &'static str| ask.headers().iter().find(|h| h.field.equiv(name)).map(|h| h.value.as_str().to_string());
                    let ours = head("Host").is_some_and(|h| hosts.contains(&h)) && head("Origin").is_none_or(|o| hosts.iter().any(|h| o == format!("http://{h}")));
                    let mut body = vec![];
                    let _ = ask.as_reader().read_to_end(&mut body);
                    let r = if ours { site.answer(ask.method().as_str(), ask.url(), &body) } else { site::Reply { status: 403, kind: "text/plain", body: vec![] } };
                    // Decision: every answer closes its connection. The library can leave a new connection waiting behind ones the
                    // browser keeps open, forever, when the PC is busy (tiny_http 0.12, task_pool.rs, `spawn`).
                    let top = format!("HTTP/1.1 {} -\r\nContent-Type: {}\r\nCache-Control: no-store\r\nContent-Length: {}\r\nConnection: close\r\n\r\n", r.status, r.kind, r.body.len());
                    let mut out = ask.into_writer();
                    let _ = out.write_all(top.as_bytes()).and_then(|()| out.write_all(&r.body)).and_then(|()| out.flush());
                }
            })
        })
        .collect();
    workers.into_iter().for_each(|w| drop(w.join()));
    Ok(())
}
