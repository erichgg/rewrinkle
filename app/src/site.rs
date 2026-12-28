//! Everything the screens ask for: their own files, the lessons, and saved progress. The window and the tests both come through here.
use crate::store::Store;
use serde_json::{Value, json};
use std::{
    error::Error,
    fs,
    path::{Path, PathBuf},
    sync::{Mutex, MutexGuard},
};

type Res<T> = Result<T, Box<dyn Error + Send + Sync>>;

pub struct Site {
    root: PathBuf,
    store: Mutex<Store>,
    /// Shows lessons nobody has checked yet. Only for tests.
    drafts: bool,
    opens: bool,
}
pub struct Reply {
    pub status: u16,
    pub kind: &'static str,
    pub body: Vec<u8>,
}
fn reply(status: u16, body: Value) -> Reply {
    Reply { status, kind: "application/json; charset=utf-8", body: body.to_string().into_bytes() }
}

impl Site {
    pub fn new(root: PathBuf, store: Store, opens: bool) -> Self {
        Site { root, store: Mutex::new(store), drafts: std::env::var_os("REWRINKLE_DRAFTS").is_some(), opens }
    }
    pub fn store(&self) -> MutexGuard<'_, Store> {
        self.store.lock().unwrap_or_else(|e| e.into_inner())
    }

    pub fn answer(&self, method: &str, path: &str, body: &[u8]) -> Reply {
        let path = path.split(['?', '#']).next().unwrap_or("/");
        let ok = || reply(200, json!({ "ok": true }));
        let done = match (method, path) {
            ("GET", "/api/state") => self.store().state().map(|s| reply(200, s)),
            ("GET", "/api/learn") => lessons(&self.root, self.drafts).map(|s| reply(200, s)),
            ("POST", "/api/patch") => serde_json::from_slice(body).map_err(Into::into).and_then(|c| self.store().save(&c)).map(|()| ok()),
            ("POST", "/api/open") => self.open(body).map(|()| ok()),
            ("GET", _) => Ok(self.file(path)),
            _ => Ok(reply(404, json!({ "error": "There's nothing here" }))),
        };
        done.unwrap_or_else(|error| reply(500, json!({ "error": error.to_string() })))
    }

    fn file(&self, path: &str) -> Reply {
        let name = if path == "/" { "index.html" } else { path.trim_start_matches('/') };
        let kind = match name.rsplit('.').next().unwrap_or("") {
            "html" => "text/html; charset=utf-8",
            "js" => "text/javascript; charset=utf-8",
            "css" => "text/css; charset=utf-8",
            "json" => "application/json; charset=utf-8",
            "txt" => "text/plain; charset=utf-8",
            "woff2" => "font/woff2",
            "png" => "image/png",
            "jpg" => "image/jpeg",
            "ico" => "image/x-icon",
            "svg" => "image/svg+xml",
            _ => "",
        };
        // Plain names only, so nothing outside the web folder can be asked for.
        let plain = !kind.is_empty() && name.split('/').all(|part| !part.is_empty() && !part.starts_with('.') && part.chars().all(|c| c.is_ascii_alphanumeric() || "-_.".contains(c)));
        match plain.then(|| fs::read(self.root.join("web").join(name))) {
            Some(Ok(body)) => Reply { status: 200, kind, body },
            _ => reply(404, json!({ "error": "There's nothing here" })),
        }
    }

    /// Only a link that's written in a lesson, a math rule, a subject's photo credit, or a pulled article can be opened, in the normal browser.
    /// This is Rewrinkle's one door to the internet.
    fn open(&self, body: &[u8]) -> Res<()> {
        let ask: Value = serde_json::from_slice(body)?;
        let url = ask["url"].as_str().filter(|u| u.starts_with("https://") || u.starts_with("http://")).ok_or("That isn't a link")?;
        if !holds(&lessons(&self.root, true)?, url) && !written(&self.root.join("web"), url) {
            return Err("That isn't one of the sources".into());
        }
        if self.opens {
            crate::window::browse(url);
        }
        Ok(())
    }
}

fn holds(v: &Value, url: &str) -> bool {
    match v {
        Value::String(s) => s == url,
        Value::Array(a) => a.iter().any(|v| holds(v, url)),
        Value::Object(o) => o.values().any(|v| holds(v, url)),
        _ => false,
    }
}

/// Whether a link is written in the subjects file, a math rule's sources, or a pulled article. A file that's missing or broken holds nothing.
fn written(web: &Path, url: &str) -> bool {
    let file = |p: std::path::PathBuf| fs::read(p).ok().and_then(|b| serde_json::from_slice::<Value>(&b).ok());
    file(web.join("learn/subjects.json")).is_some_and(|v| holds(&v, url))
        || file(web.join("learn/math-rules.json")).is_some_and(|v| holds(&v, url))
        || file(web.join("read/index.json")).is_some_and(|v| holds(&v, url))
        || fs::read_dir(web.join("read/a")).into_iter().flatten().flatten().any(|f| file(f.path()).is_some_and(|v| holds(&v, url)))
}

fn read_all(folder: &Path) -> Res<Vec<Value>> {
    let mut files: Vec<_> = fs::read_dir(folder).into_iter().flatten().flatten().map(|f| f.path()).filter(|p| p.extension().is_some_and(|e| e == "json")).collect();
    files.sort();
    files.iter().map(|p| serde_json::from_slice(&fs::read(p)?).map_err(|e| format!("{}: {e}", p.display()).into())).collect()
}

/// Every course and article. It stays hidden until two separate readers who didn't write it have each checked it against its sources.
fn lessons(root: &Path, drafts: bool) -> Res<Value> {
    let learn = root.join("web/learn");
    let ready = |v: &Value| {
        let by: std::collections::HashSet<&str> = v["checked"].as_array().into_iter().flatten().filter_map(|c| c["by"].as_str()).collect();
        drafts || by.len() >= 2
    };
    let mut folders: Vec<_> = fs::read_dir(learn.join("courses")).into_iter().flatten().flatten().map(|f| f.path()).filter(|p| p.join("course.json").exists()).collect();
    folders.sort();
    let mut courses = vec![];
    for folder in folders {
        let (mut course, written): (Vec<_>, Vec<_>) = read_all(&folder)?.into_iter().partition(|v| v.get("units").is_some());
        let Some(mut course) = course.pop() else { continue };
        let order: Vec<Value> = course["units"].as_array().into_iter().flatten().flat_map(|u| u["lessons"].as_array().cloned().unwrap_or_default()).collect();
        let shown: Vec<Value> = order.iter().filter_map(|id| written.iter().find(|l| &l["id"] == id && ready(l)).cloned()).collect();
        if !shown.is_empty() {
            course["lessons"] = Value::Array(shown);
            courses.push(course);
        }
    }
    courses.sort_by_key(|c| c["order"].as_i64().unwrap_or(99));
    let articles: Vec<Value> = read_all(&learn.join("articles"))?.into_iter().filter(ready).collect();
    let studies: Value = serde_json::from_slice(&fs::read(learn.join("studies.json"))?)?;
    Ok(json!({ "courses": courses, "articles": articles, "studies": studies }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_link_thats_written_down_counts_as_a_source() {
        let web = std::env::temp_dir().join(format!("rewrinkle-test-links-{}", std::process::id()));
        let _ = fs::remove_dir_all(&web);
        fs::create_dir_all(web.join("learn")).unwrap();
        fs::create_dir_all(web.join("read/a")).unwrap();
        fs::write(web.join("learn/math-rules.json"), r#"{ "rules": [{ "id": "a", "sources": [{ "url": "https://example.org/rule" }] }] }"#).unwrap();
        fs::write(web.join("learn/subjects.json"), r#"[{ "photo": { "url": "https://example.org/photo" } }]"#).unwrap();
        fs::write(web.join("read/index.json"), r#"{ "articles": [{ "photo": { "by": "Someone" } }] }"#).unwrap();
        fs::write(web.join("read/a/w1.json"), r#"{ "source": { "url": "https://example.org/article" } }"#).unwrap();
        fs::write(web.join("read/a/w2.json"), "not json").unwrap();
        assert!(written(&web, "https://example.org/photo"));
        assert!(written(&web, "https://example.org/article"));
        assert!(written(&web, "https://example.org/rule"));
        assert!(!written(&web, "https://example.org/"));
        assert!(!written(&web.join("nowhere"), "https://example.org/photo"));
        let _ = fs::remove_dir_all(&web);
    }
}
