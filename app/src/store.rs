//! Saved progress. An answer adds one row, in one transaction, so nothing is ever half saved and nothing old gets rewritten.
use rusqlite::{Connection, Transaction, params};
use serde_json::{Map, Value, json};
use std::{
    error::Error,
    fs,
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

type Res<T> = Result<T, Box<dyn Error + Send + Sync>>;
/// Things that happen once and never change. The first name is the one in a change, the second is the list it joins.
const LISTS: [(&str, &str); 4] = [("session", "sessions"), ("learn", "learn"), ("test", "tests"), ("feedback", "feedback")];
/// Things with a name that can be replaced.
const NAMED: [&str; 3] = ["items", "settings", "kept"];
const COPIES: usize = 7;

pub struct Store {
    db: Connection,
    folder: PathBuf,
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs())
}

impl Store {
    pub fn open(folder: &Path) -> Res<Self> {
        fs::create_dir_all(folder)?;
        let path = folder.join("rewrinkle.db");
        let fresh = !path.exists();
        let db = Connection::open(&path)?;
        db.busy_timeout(std::time::Duration::from_secs(5))?;
        // WAL makes a save quick, and FULL means a power cut can't lose one that was confirmed.
        db.pragma_update(None, "journal_mode", "WAL")?;
        db.pragma_update(None, "synchronous", "FULL")?;
        db.execute_batch(
            "CREATE TABLE IF NOT EXISTS happened (n INTEGER PRIMARY KEY, list TEXT NOT NULL, body TEXT NOT NULL);
             CREATE TABLE IF NOT EXISTS named (list TEXT NOT NULL, name TEXT NOT NULL, body TEXT NOT NULL, PRIMARY KEY (list, name)) WITHOUT ROWID;",
        )?;
        let mut store = Store { db, folder: folder.into() };
        if fresh {
            if let Err(error) = store.bring_in() {
                // Nothing's been saved yet, so start over next time instead of keeping half an import.
                drop(store);
                for end in ["", "-wal", "-shm"] {
                    let _ = fs::remove_file(folder.join(format!("rewrinkle.db{end}")));
                }
                return Err(error);
            }
        } else {
            store.copy_daily();
        }
        Ok(store)
    }

    /// Reads the old progress.json once. The file itself stays as it was.
    fn bring_in(&mut self) -> Res<()> {
        let path = self.folder.join("progress.json");
        if !path.exists() {
            return Ok(());
        }
        let old: Value = serde_json::from_slice(&fs::read(path)?)?;
        let tx = self.db.transaction()?;
        for (_, list) in LISTS {
            for row in old[list].as_array().into_iter().flatten() {
                add(&tx, list, row)?;
            }
        }
        for list in NAMED {
            for (name, body) in old[list].as_object().into_iter().flatten() {
                put(&tx, list, name, body)?;
            }
        }
        tx.commit()?;
        let new = self.state()?;
        for list in LISTS.iter().map(|l| l.1).chain(NAMED) {
            let (was, is) = (&old[list], &new[list]);
            let same = match was {
                Value::Null => true,
                Value::Object(o) => o.iter().all(|(k, v)| is.get(k) == Some(v)),
                _ => was == is,
            };
            if !same {
                return Err(format!("the old progress didn't come across whole ({list})").into());
            }
        }
        Ok(())
    }

    pub fn state(&self) -> Res<Value> {
        let mut all = json!({ "sessions": [], "learn": [], "tests": [], "feedback": [], "items": {}, "kept": {}, "settings": { "workout": 5, "sound": true, "relaxed": false } });
        let mut read = self.db.prepare("SELECT list, body FROM happened ORDER BY n")?;
        let mut rows = read.query([])?;
        while let Some(row) = rows.next()? {
            if let Some(Value::Array(list)) = all.get_mut(row.get_ref(0)?.as_str()?) {
                list.push(serde_json::from_str(row.get_ref(1)?.as_str()?)?);
            }
        }
        let mut read = self.db.prepare("SELECT list, name, body FROM named")?;
        let mut rows = read.query([])?;
        while let Some(row) = rows.next()? {
            if let Some(Value::Object(list)) = all.get_mut(row.get_ref(0)?.as_str()?) {
                list.insert(row.get(1)?, serde_json::from_str(row.get_ref(2)?.as_str()?)?);
            }
        }
        Ok(all)
    }

    /// Saves one change, all of it or none of it.
    pub fn save(&mut self, change: &Value) -> Res<()> {
        let change = change.as_object().ok_or("that isn't a change")?;
        let reset = change.get("reset").is_some_and(|v| v == true);
        if reset {
            self.copy_to(&format!("before-reset-{}", now()))?;
        }
        let tx = self.db.transaction()?;
        if reset {
            tx.execute("DELETE FROM happened WHERE list IN ('sessions', 'learn', 'tests')", [])?;
            tx.execute("DELETE FROM named WHERE list = 'items'", [])?;
        }
        for (name, list) in LISTS {
            match change.get(name) {
                Some(Value::Array(rows)) => rows.iter().try_for_each(|row| add(&tx, list, row))?,
                Some(row @ Value::Object(_)) => add(&tx, list, row)?,
                _ => {}
            }
        }
        if let Some(t) = change.get("dropFeedback").and_then(Value::as_i64) {
            tx.execute("DELETE FROM happened WHERE list = 'feedback' AND json_extract(body, '$.t') = ?", [t])?;
        }
        let none = Map::new();
        for list in NAMED {
            for (name, body) in change.get(list).and_then(Value::as_object).unwrap_or(&none) {
                put(&tx, list, name, body)?;
            }
        }
        tx.commit()?;
        Ok(())
    }

    /// The window's own notes, such as where it was.
    pub fn note(&self, name: &str) -> Option<Value> {
        self.db.query_row("SELECT body FROM named WHERE list = 'app' AND name = ?", [name], |r| r.get::<_, String>(0)).ok().and_then(|s| serde_json::from_str(&s).ok())
    }
    pub fn set_note(&mut self, name: &str, body: &Value) -> Res<()> {
        let tx = self.db.transaction()?;
        put(&tx, "app", name, body)?;
        Ok(tx.commit()?)
    }

    fn copy_to(&self, name: &str) -> Res<()> {
        let folder = self.folder.join("copies");
        fs::create_dir_all(&folder)?;
        let path = folder.join(format!("{name}.db"));
        if !path.exists() {
            self.db.execute("VACUUM INTO ?", [path.to_string_lossy()])?;
        }
        Ok(())
    }
    /// One whole copy for each day the app's opened, and the last seven are kept.
    fn copy_daily(&self) {
        if self.copy_to(&format!("day-{}", now() / 86400)).is_err() {
            return;
        }
        let mut days: Vec<_> = fs::read_dir(self.folder.join("copies")).into_iter().flatten().flatten().map(|f| f.path()).filter(|p| p.file_name().is_some_and(|n| n.to_string_lossy().starts_with("day-"))).collect();
        days.sort();
        for old in days.iter().rev().skip(COPIES) {
            let _ = fs::remove_file(old);
        }
    }
}

fn add(tx: &Transaction, list: &str, body: &Value) -> Res<()> {
    tx.prepare_cached("INSERT INTO happened (list, body) VALUES (?, ?)")?.execute(params![list, body.to_string()])?;
    Ok(())
}
fn put(tx: &Transaction, list: &str, name: &str, body: &Value) -> Res<()> {
    if body.is_null() {
        tx.prepare_cached("DELETE FROM named WHERE list = ? AND name = ?")?.execute(params![list, name])?;
    } else {
        tx.prepare_cached("INSERT INTO named (list, name, body) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET body = excluded.body")?.execute(params![list, name, body.to_string()])?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn folder(name: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("rewrinkle-test-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&path);
        fs::create_dir_all(&path).unwrap();
        path
    }

    #[test]
    fn old_progress_comes_across_whole_and_stays_put() {
        let at = folder("old");
        let old = json!({ "sessions": [{ "g": "grid", "t": 1, "to": 6.4879999999999995, "ms": null }, { "g": "ink", "t": 2, "to": 1.1 }], "items": { "tip:x": { "t": 5, "miss": true } }, "feedback": [{ "t": 9, "note": "<b>\u{201c}é\u{201d}" }], "settings": { "workout": 3, "sound": false, "relaxed": true } });
        fs::write(at.join("progress.json"), old.to_string()).unwrap();
        let before = fs::read(at.join("progress.json")).unwrap();
        let new = Store::open(&at).unwrap().state().unwrap();
        // Numbers come back to the last digit.
        assert!(new.to_string().contains("6.4879999999999995"));
        for part in ["sessions", "items", "feedback", "settings"] {
            assert_eq!(new[part], old[part]);
        }
        assert_eq!(fs::read(at.join("progress.json")).unwrap(), before);
        // Opened again, it doesn't come in twice.
        assert_eq!(Store::open(&at).unwrap().state().unwrap(), new);
        fs::remove_dir_all(at).unwrap();
    }

    #[test]
    fn a_damaged_file_stops_it_and_leaves_nothing_behind() {
        let at = folder("bad");
        fs::write(at.join("progress.json"), "{\"sessions\": [").unwrap();
        assert!(Store::open(&at).is_err());
        assert!(!at.join("rewrinkle.db").exists());
        fs::remove_dir_all(at).unwrap();
    }

    #[test]
    fn changes_reset_and_copies() {
        let at = folder("save");
        let mut s = Store::open(&at).unwrap();
        s.save(&json!({ "learn": [{ "k": "read", "id": "a", "t": 1 }, { "k": "vote", "id": "a", "v": 1, "t": 2 }], "kept": { "mark-1": { "type": "mark" }, "pad-1": { "page": [] } }, "session": { "g": "grid", "t": 3 }, "feedback": { "t": 4 }, "settings": { "learn": { "say": true } } })).unwrap();
        s.save(&json!({ "kept": { "mark-1": null }, "dropFeedback": 4, "settings": { "sound": false } })).unwrap();
        let now = s.state().unwrap();
        assert_eq!(now["learn"].as_array().unwrap().len(), 2);
        assert_eq!(now["kept"], json!({ "pad-1": { "page": [] } }));
        assert_eq!(now["feedback"], json!([]));
        assert_eq!(now["settings"], json!({ "workout": 5, "sound": false, "relaxed": false, "learn": { "say": true } }));
        s.save(&json!({ "reset": true })).unwrap();
        let after = s.state().unwrap();
        assert_eq!((&after["sessions"], &after["learn"], &after["kept"]), (&json!([]), &json!([]), &json!({ "pad-1": { "page": [] } })));
        let copy = fs::read_dir(at.join("copies")).unwrap().flatten().next().unwrap().path();
        let kept: i64 = Connection::open(copy).unwrap().query_row("SELECT count(*) FROM happened", [], |r| r.get(0)).unwrap();
        assert_eq!(kept, 3);
        assert!(s.save(&json!("nonsense")).is_err());
        drop(s);
        fs::remove_dir_all(at).unwrap();
    }
}
