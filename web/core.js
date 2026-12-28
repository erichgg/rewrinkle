// What every screen shares: saved progress, the frame around a page, dialogs, tooltips, sound, and light or dark.
import { day } from './stats.js';
import { GAMES } from './games.js';

export const app = document.getElementById('app'), layer = document.getElementById('layer');
export const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
export const testing = location.search.includes('test');
export const whole = l => Math.floor(l);
export const back = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
// Where the menu leads. Each screen's own file fills in its part.
export const go = {};
export let state, screen = null;
export const showing = f => { screen = f; };

/* Saved progress */
// On a PC the Windows program answers these four calls: state, patch, learn, and open. On the website, browser.js does.
export const online = document.documentElement.hasAttribute('data-online');
export const call = online ? (await import('./browser.js')).call : async (name, body) => {
  const r = await fetch(`/api/${name}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), answer = await r.json();
  if (!r.ok) throw new Error(answer.error);
  return answer;
};
if (testing) Object.assign(window, { __call: call, __backup: backup, __restore: restore, __reread: reread, __state: () => state });
export async function load() {
  await reread();
  theme();
}
// Another tab, or the Windows app on the same scores, may have saved since this page last read them. So they're read again when
// the page comes back into view, and before a backup. If something is saving here at that moment, it waits and reads once more.
let saving = 0, saves = 0;
async function reread() {
  for (;;) {
    const n = saves, now = await call('state');
    if (!now.learn || !now.kept) throw new Error('an older copy of the app is still running');
    if (!saving && n === saves) { state = now; return; }
    await new Promise(r => setTimeout(r, 50));
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && state) reread().then(theme, () => {}); });
// The server answers with "ok" and nothing else, and the same change is made here, so an answer never sends your whole history back and forth.
export function apply(change) {
  if (change.reset) Object.assign(state, { sessions: [], items: {}, learn: [], tests: [] });
  if (change.session) state.sessions.push(change.session);
  if (change.test) state.tests.push(change.test);
  if (change.feedback) state.feedback.push(change.feedback);
  if (change.dropFeedback) state.feedback = state.feedback.filter(f => f.t !== change.dropFeedback);
  if (change.learn) state.learn.push(...change.learn);
  Object.assign(state.items, change.items); Object.assign(state.settings, change.settings);
  for (const [id, item] of Object.entries(change.kept || {})) if (item) state.kept[id] = item; else delete state.kept[id];
}
export async function save(change) {
  saving++;
  try {
    await call('patch', change);
    apply(change); saves++;
    return true;
  } catch (error) {
    modal(`<h2>That didn't save</h2><p>${esc(error.message === 'Failed to fetch' ? 'Rewrinkle\'s background process has stopped. Close this window and open the app again.' : error.message)}</p><div class="actions"><button class="go" data-do="retry">Try again</button><button data-do="close">Carry on without saving</button></div>`,
      { retry: async () => { closeModal(); if (await save(change)) screen?.(); }, close: closeModal });
    return false;
  } finally { saving--; }
}
export const openLink = url => call('open', { url }).catch?.(() => {});

/* A backup is one file that opens on the website and in the Windows app, so it also moves your scores between them. */
export async function backup() {
  await reread().catch(() => {});  // if they can't be read again, what's on the page is still worth keeping
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ backup: 1, saved: Date.now(), ...state })], { type: 'application/json' }));
  a.download = `rewrinkle-backup-${new Date().toLocaleDateString('en-CA')}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
// Everything in the file is looked at before anything here changes. One thing it doesn't know, or one bad row, and the whole file is
// turned away. What it does take goes in as one change, so it's all restored or none of it is.
const isSet = v => !!v && typeof v === 'object' && !Array.isArray(v), isNumber = Number.isFinite, isSwitch = v => typeof v === 'boolean';
const PARTS = ['backup', 'saved', 'sessions', 'learn', 'tests', 'feedback', 'items', 'kept', 'settings'];
const ROWS = { sessions: s => typeof s.g === 'string' && [s.t, s.from, s.to, s.right, s.n].every(isNumber), learn: e => typeof e.k === 'string' && isNumber(e.t), tests: t => isNumber(t.t), feedback: f => isNumber(f.t) };
const SETTINGS = { workout: v => v === 3 || v === 5, sound: isSwitch, relaxed: isSwitch, paced: isSwitch, theme: v => ['auto', 'light', 'dark'].includes(v), learn: isSet };
export async function restore(text) {
  const no = why => { throw new Error(why); };
  let old; try { old = JSON.parse(text); } catch { /* not a backup */ }
  if (!isSet(old) || !['sessions', 'learn', 'tests'].every(k => Array.isArray(old[k]))) no('That file isn\'t a Rewrinkle backup.');
  const bad = Object.keys(ROWS).find(k => !Array.isArray(old[k] ?? []) || !(old[k] || []).every(r => isSet(r) && ROWS[k](r)))
    || ['items', 'kept', 'settings'].find(k => !isSet(old[k] ?? {})) || ['items', 'kept'].find(k => !Object.values(old[k] || {}).every(isSet));
  if (bad) no(`That backup is damaged, in its ${bad}.`);
  const strange = Object.keys(old).find(k => !PARTS.includes(k)) || Object.keys(old.settings || {}).find(k => !SETTINGS[k]) || old.sessions.find(s => !GAMES[s.g])?.g;
  if (strange) no(`That backup has something this version doesn't know, "${strange}". It may be from a newer Rewrinkle.`);
  const wrong = Object.keys(old.settings || {}).find(k => !SETTINGS[k](old.settings[k]));
  if (wrong) no(`That backup is damaged, in its ${wrong} setting.`);
  const told = new Set(state.feedback.map(f => f.t));
  await call('patch', { reset: true, session: old.sessions, learn: old.learn, test: old.tests, feedback: (old.feedback || []).filter(f => !told.has(f.t)), items: old.items || {}, kept: old.kept || {}, settings: old.settings || {} });
  await load();
}

/* Light or dark. "Match Windows" follows the PC, even while the app is open. */
const dark = matchMedia('(prefers-color-scheme: dark)');
export function theme() { const want = state?.settings.theme || 'auto'; document.documentElement.dataset.theme = want === 'auto' ? dark.matches ? 'dark' : 'light' : want; }
dark.addEventListener('change', theme); theme();

/* Sound */
let audio;
export function sound(kind) {
  if (!state.settings.sound || testing) return;
  audio ||= new AudioContext();
  const notes = { right: [660, 880], wrong: [200], tick: [440], done: [523, 659, 784, 1047] }[kind];
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.07;
    o.type = kind === 'wrong' ? 'triangle' : 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.18);
  });
}

/* Dialogs and tooltips */
let escape = null;
export const inModal = () => !!escape;
export function modal(html, actions, onEscape = closeModal, cls = '') {
  layer.innerHTML = `<div class="shade ${cls}"><div class="dialog" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`;
  escape = onEscape;
  layer.querySelectorAll('[data-do]').forEach(b => b.onclick = () => actions[b.dataset.do](b));
  (layer.querySelector('.go') || layer.querySelector('.dialog')).focus();
}
export function closeModal() { layer.innerHTML = ''; escape = null; }
addEventListener('keydown', e => {
  if (!escape) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); escape(); }
  if (e.key === 'Tab') {
    const f = [...layer.querySelectorAll('button,input,textarea')], i = f.indexOf(document.activeElement);
    e.preventDefault(); f.at((i + (e.shiftKey ? -1 : 1)) % f.length)?.focus();
  }
}, true);
/* The tip: one for the whole app. Rest the mouse on something for a third of a second, tab to it, or hold a finger on it. */
export const tip = document.getElementById('tip');
// What goes on anything that needs explaining: its name in bold, and one line on what it does.
export const hint = (name, does) => `data-what="${esc(name)}" data-tip="${esc(does)}"`;
// Words a newcomer might not know. Each one explains itself wherever it shows.
export const WORDS = {
  level: ['Level', 'Levels run from 1 to 20. Right answers raise your level and wrong ones lower it.'],
  due: ['Due', 'Time to answer it again. A question comes back just before you\'d likely forget it.'],
  mastered: ['Mastered', 'Right on three different days, one of them at least three weeks after the first.'],
  unitDone: ['Units mastered', 'You finished the unit, and passed its mixed check two days or more after.'],
  review: ['Review', 'Questions from what you\'ve learned, asked again from memory so they stick.'],
  grade: ['Grades', 'The school years this level matches. Each subject runs from kindergarten to college.'],
};
export const term = (key, shown = WORDS[key][0], inButton) => `<span class="term" ${inButton ? '' : 'tabindex="0"'} ${hint(...WORDS[key])}>${shown}</span>`;
let tipWait, tipFor = null, held = false, mouse = { x: 0, y: 0 }, down = mouse;
export function hideTip() { clearTimeout(tipWait); tip.hidden = true; tipFor?.removeAttribute('aria-describedby'); tipFor = null; }
function showTip(el) {
  if (!el.isConnected) return;
  tip.innerHTML = `${el.dataset.what ? `<b>${esc(el.dataset.what)}</b>` : ''}${esc(el.dataset.tip)}`;
  tip.hidden = false; el.setAttribute('aria-describedby', 'tip');
  // Above it when there's room, else below, so it never covers what you're pointing at. Next to something as tall as the window, it sits under the pointer.
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, big = r.height > innerHeight * .5;
  const top = big ? Math.min(innerHeight - h - 6, mouse.y + 22) : r.top - h - 8 >= 4 ? r.top - h - 8 : Math.min(innerHeight - h - 4, r.bottom + 8);
  tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, (big ? mouse.x : r.left + r.width / 2) - w / 2)) + 'px'; tip.style.top = top + 'px';
}
const soon = (el, ms = 333) => { if (el === tipFor) return; hideTip(); if (el) { tipFor = el; tipWait = setTimeout(() => showTip(el), ms); } };
addEventListener('pointerover', e => { if (e.pointerType !== 'touch') { mouse = { x: e.clientX, y: e.clientY }; soon(e.target.closest?.('[data-tip]')); } });
addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'touch' && tip.hidden && Math.hypot(mouse.x - down.x, mouse.y - down.y) > 10) hideTip(); }, { passive: true });
addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el?.matches(':focus-visible')) soon(el); });
addEventListener('focusout', hideTip);
addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
addEventListener('scroll', hideTip, true);
// A finger held still on something shows its tip, and letting go doesn't press it.
addEventListener('pointerdown', e => { held = false; const el = e.pointerType === 'touch' && e.target.closest?.('[data-tip]'); hideTip(); if (el) { mouse = down = { x: e.clientX, y: e.clientY }; tipFor = el; tipWait = setTimeout(() => { held = true; showTip(el); }, 450); } });
addEventListener('pointerup', e => { if (e.pointerType === 'touch' && tip.hidden) hideTip(); });
addEventListener('pointercancel', () => { if (tip.hidden) hideTip(); });
addEventListener('click', e => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('contextmenu', e => { if (matchMedia('(pointer: coarse)').matches && e.target.closest?.('[data-tip]')) e.preventDefault(); });

/* The frame: one line across the top, with the backpack and settings as two symbols at the right. On a phone the menu is a bar under the thumb. */
// Decision: the day count shows in Awards only. Our research says a streak on every screen adds pressure, not learning.
export function streak() {
  const days = new Set([...state.sessions, ...state.tests, ...state.learn.filter(e => ['lesson', 'read', 'again'].includes(e.k))].map(s => day(s.t)));
  let n = 0, i = days.has(day(back(0))) ? 0 : 1;
  while (days.has(day(back(i)))) { n++; i++; }
  return n;
}
const TABS = [['home', 'Home', 'What to do next, and today\'s games.'], ['learn', 'Learn', 'Nine subjects, from the basics to college.'], ['games', 'Games', 'All 30 games, by skill.'], ['test', 'Test', 'Ten questions, with the reasons after.'], ['progress', 'Progress', 'How you\'re doing in your subjects and games.'], ['awards', 'Awards', 'What you\'ve earned, and what\'s next.']];
const symbol = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
// The menu's pictures and the turning arrows are Lucide's (icons-LICENSE.txt).
const ICONS = Object.fromEntries(Object.entries({
  home: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  learn: 'M12 5v16M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z',
  games: 'M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z',
  test: 'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4',
  progress: 'M5 21v-6M12 21V3M19 21V9',
  awards: 'M7.21 15L2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15M11 12L5.12 2.2M13 12l5.88-9.8M8 7h8M7 17a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 18v-2h-.5',
}).map(([k, d]) => [k, symbol(d)]));
export const AGAIN = symbol('M3 12a9 9 0 0 1 9-9 9.750 9.750 0 0 1 6.740 2.740L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.750 9.750 0 0 1-6.740-2.740L3 16M8 16H3v5');
const PACK = symbol('M8 7V5.500a4 4 0 0 1 8 0V7M5 20.500V12a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v8.500zM8.500 20.500V15h7v5.500M9.500 11h5');
const GEAR = symbol(`M${Array.from({ length: 8 }, (_, k) => [[-13, 6.9], [-8, 9.6], [8, 9.6], [13, 6.9]].map(([d, r]) => { const a = (k * 45 + d) * Math.PI / 180; return `${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`; }).join('L')).join('L')}zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z`);
// Everything the find box can open. Each screen's file adds its own: { name, kind, open }.
export const findable = [];
export function frame(tab, body) {
  hideTip();
  document.body.className = '';
  const was = app.querySelector('main')?.className;
  const nav = icons => TABS.map(([k, name, does]) => `<button data-go="${k}" ${icons ? hint(name, does) : ''} ${tab === k ? 'aria-current="page"' : ''}>${icons ? ICONS[k] : ''}${name}</button>`).join('');
  app.innerHTML = `<header class="top"><button class="logo" data-go="home" aria-label="Rewrinkle, home"><img src="logo.png" alt="">Rewrinkle</button><nav>${nav()}</nav><div class="find"><input type="search" placeholder="Find a lesson or game" aria-label="Find a lesson or game" autocomplete="off" spellcheck="false"><div class="hits" hidden></div></div><button class="sym" data-pack aria-label="Backpack" ${hint('Backpack', 'Your pages, highlights, notes, calculations, and drawings.')}>${PACK}</button><button class="sym" data-go="settings" aria-label="Settings" ${hint('Settings', 'Sound, colors, time limits, and backups of your progress.')}>${GEAR}</button></header>${body}<nav class="thumb">${nav(true)}</nav>`;
  // A different screen starts at its top. The same screen drawn again stays where you were.
  if (app.querySelector('main')?.className !== was) scrollTo(0, 0);
  // On a phone each table row becomes a small list, so every cell carries its column's name.
  for (const t of app.querySelectorAll('table')) { const names = [...t.querySelectorAll('thead th')].map(h => h.textContent.trim()); for (const r of t.querySelectorAll('tbody tr')) [...r.cells].forEach((c, k) => { if (names[k]) c.dataset.name = names[k]; }); }
  const box = app.querySelector('.find input'), found = app.querySelector('.hits');
  let hits = [];
  box.oninput = () => {
    const q = box.value.trim().toLowerCase(), all = findable.flatMap(f => f());
    hits = q ? [...all.filter(x => x.name.toLowerCase().startsWith(q)), ...all.filter(x => !x.name.toLowerCase().startsWith(q) && `${x.name} ${x.kind}`.toLowerCase().includes(q))].slice(0, 7) : [];
    found.hidden = !q; found.innerHTML = hits.map((x, i) => `<button data-hit="${i}"><b>${esc(x.name)}</b><i>${esc(x.kind)}</i></button>`).join('') || '<p>Nothing by that name.</p>';
  };
  box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && hits[0]) hits[0].open(); if (e.key === 'Escape') { box.value = ''; found.hidden = true; box.blur(); } if (e.key === 'ArrowDown') { e.preventDefault(); found.querySelector('button')?.focus(); } };
  found.onclick = e => { const b = e.target.closest('[data-hit]'); if (b) hits[b.dataset.hit].open(); };
  found.onkeydown = e => { const b = e.target.closest('[data-hit]'); if (!b || !e.key.startsWith('Arrow')) return; e.preventDefault(); (e.key === 'ArrowDown' ? b.nextElementSibling : b.previousElementSibling || box)?.focus(); };
  app.querySelector('.find').addEventListener('focusout', e => { if (!e.currentTarget.contains(e.relatedTarget)) found.hidden = true; });
}
app.addEventListener('click', e => { const tab = e.target.closest('[data-go]'); if (tab) go[tab.dataset.go](); if (e.target.closest('[data-pack]')) go.pack(); });
