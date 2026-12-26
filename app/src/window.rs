//! The window: Windows' own web view, with no server and no open port. The screens are read straight from the web folder.
use crate::site::Site;
use serde_json::json;
use std::{borrow::Cow, path::Path, sync::Arc};
use tao::{
    dpi::{LogicalSize, PhysicalPosition, PhysicalSize},
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    platform::windows::IconExtWindows,
    window::{Icon, WindowBuilder},
};
use windows_sys::Win32::{
    Foundation::{ERROR_ALREADY_EXISTS, GetLastError, HANDLE},
    System::Threading::{CreateEventW, INFINITE, SetEvent, WaitForSingleObject},
    UI::{
        Shell::{SetCurrentProcessExplicitAppUserModelID, ShellExecuteW},
        WindowsAndMessaging::{MB_ICONERROR, MessageBoxW, SW_SHOWNORMAL},
    },
};
use wry::{PageLoadEvent, WebContext, WebViewBuilder, WebViewBuilderExtWindows, http::Response};

/// The taskbar goes by this name. The shortcuts carry the same one, so a pinned Rewrinkle and the open one are the same button.
const ID: &str = "Rewrinkle";
const ROOM: (u8, u8, u8, u8) = (6, 37, 31, 255);

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain([0]).collect()
}
pub fn browse(url: &str) {
    unsafe { ShellExecuteW(std::ptr::null_mut(), wide("open").as_ptr(), wide(url).as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
}
pub fn complain(text: &str) {
    unsafe { MessageBoxW(std::ptr::null_mut(), wide(text).as_ptr(), wide("Rewrinkle").as_ptr(), MB_ICONERROR) };
}

/// One Rewrinkle at a time. A second one rings this bell and leaves, and the first one hears it and shows its own window.
pub struct Bell(HANDLE);
unsafe impl Send for Bell {}
impl Bell {
    pub fn ring_or_keep(data: &Path) -> Option<Bell> {
        let name = format!("Rewrinkle-{}", data.to_string_lossy().to_lowercase().replace(['\\', '/', ':'], "-"));
        unsafe {
            let bell = CreateEventW(std::ptr::null(), 0, 0, wide(&name).as_ptr());
            if GetLastError() == ERROR_ALREADY_EXISTS {
                SetEvent(bell);
                return None;
            }
            Some(Bell(bell))
        }
    }
    fn wait(&self) -> bool {
        unsafe { WaitForSingleObject(self.0, INFINITE) == 0 }
    }
}

pub fn run(site: Site, data: &Path, bell: Bell, hidden: bool) -> Result<(), Box<dyn std::error::Error>> {
    unsafe { SetCurrentProcessExplicitAppUserModelID(wide(ID).as_ptr()) };
    let site = Arc::new(site);
    let events = EventLoopBuilder::<()>::with_user_event().build();
    let mut window = WindowBuilder::new().with_title("Rewrinkle").with_visible(false).with_inner_size(LogicalSize::new(1240.0, 780.0)).with_min_inner_size(LogicalSize::new(420.0, 480.0)).with_background_color(ROOM);
    if let Ok(icon) = Icon::from_resource(1, None) {
        window = window.with_window_icon(Some(icon));
    }
    let window = Arc::new(window.build(&events)?);
    if let Some(was) = site.store().note("window") {
        let get = |k: &str| was[k].as_i64().unwrap_or(0) as i32;
        let (x, y, w, h) = (get("x"), get("y"), get("w"), get("h"));
        // Only if that spot is still on a screen.
        let seen = window.available_monitors().any(|m| {
            let (p, s) = (m.position(), m.size());
            x + w / 2 > p.x && x + w / 2 < p.x + s.width as i32 && y + 20 > p.y && y + 20 < p.y + s.height as i32
        });
        if seen && w > 200 && h > 200 {
            window.set_outer_position(PhysicalPosition::new(x, y));
            window.set_inner_size(PhysicalSize::new(w as u32, h as u32));
            window.set_maximized(was["max"] == true);
        }
    }
    let ring = events.create_proxy();
    std::thread::spawn(move || {
        let bell = bell;
        while bell.wait() && ring.send_event(()).is_ok() {}
    });
    let mut context = WebContext::new(Some(data.join("view")));
    let (pages, shown) = (site.clone(), window.clone());
    let view = WebViewBuilder::new_with_web_context(&mut context)
        .with_custom_protocol("rewrinkle".into(), move |_, ask| {
            let r = pages.answer(ask.method().as_str(), ask.uri().path(), ask.body());
            Response::builder().status(r.status).header("Content-Type", r.kind).header("Cache-Control", "no-store").body(Cow::from(r.body)).unwrap_or_default()
        })
        .with_url("rewrinkle://localhost/")
        .with_background_color(ROOM)
        // Nothing but Rewrinkle's own pages can ever load in here.
        .with_navigation_handler(|url| url.starts_with("http://rewrinkle.localhost/") || url.starts_with("rewrinkle://"))
        .with_new_window_req_handler(|_, _| wry::NewWindowResponse::Deny)
        .with_on_page_load_handler(move |event, _| {
            if matches!(event, PageLoadEvent::Finished) && !hidden {
                shown.set_visible(true);
                shown.set_focus();
            }
        })
        .with_additional_browser_args("--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --disable-background-networking --disable-component-update --disable-sync --disable-domain-reliability --no-pings --autoplay-policy=no-user-gesture-required")
        .build(&*window)?;
    let mut place = None;
    events.run(move |event, _, flow| {
        *flow = ControlFlow::Wait;
        let _ = (&view, &context);
        match event {
            Event::UserEvent(()) if !hidden => {
                window.set_minimized(false);
                window.set_focus();
            }
            Event::WindowEvent { event: WindowEvent::Moved(_) | WindowEvent::Resized(_), .. } if !window.is_maximized() && !window.is_minimized() => {
                if let Ok(at) = window.outer_position() {
                    place = Some((at, window.inner_size()));
                }
            }
            Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => {
                if let Some((at, size)) = place {
                    let _ = site.store().set_note("window", &json!({ "x": at.x, "y": at.y, "w": size.width, "h": size.height, "max": window.is_maximized() }));
                }
                *flow = ControlFlow::Exit;
            }
            _ => {}
        }
    });
}
