// A sketch pad for someone with a mouse and a keyboard. Click and type, and the math sets itself. Drag, and rough shapes come out clean.
// Everything's measured in rem, so a pad looks the same at any window size.
import { esc, tip } from './core.js';
import { work, show, set } from './calc.js';
import { touch, W } from './touch.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const off = (p, a, b) => { const l = dist(a, b) || 1e-9; return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; };
// Ramer, Douglas, and Peucker's way of finding the few corners that matter in a wobbly line.
const corners = (pts, eps) => { if (pts.length < 3) return pts; let far = 0, at = 0; for (let i = 1; i < pts.length - 1; i++) { const d = off(pts[i], pts[0], pts.at(-1)); if (d > far) { far = d; at = i; } } return far <= eps ? [pts[0], pts.at(-1)] : [...corners(pts.slice(0, at + 1), eps).slice(0, -1), ...corners(pts.slice(at), eps)]; };
const round = p => p.map(v => +v.toFixed(2));

// What a stroke was meant to be.
export function clean(pts, ends = []) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys), size = Math.hypot(r - l, b - t);
  const stick = p => ends.find(e => dist(e, p) < .7) || p;
  const level = (a, p) => Math.abs(p[1] - a[1]) < Math.abs(p[0] - a[0]) * .09 ? [p[0], a[1]] : Math.abs(p[0] - a[0]) < Math.abs(p[1] - a[1]) * .09 ? [a[0], p[1]] : p;
  if (dist(pts[0], pts.at(-1)) < size * .22 && size > .9) {
    const cx = (l + r) / 2, cy = (t + b) / 2, rx = (r - l) / 2 || .01, ry = (b - t) / 2 || .01, rad = pts.map(p => Math.hypot((p[0] - cx) / rx, (p[1] - cy) / ry)), mean = rad.reduce((s, v) => s + v, 0) / rad.length, wobble = Math.sqrt(rad.reduce((s, v) => s + (v - mean) ** 2, 0) / rad.length);
    // Split the loop at its farthest point first, since a closed line has no two ends to measure from.
    const far = pts.reduce((m, p, i) => dist(p, pts[0]) > dist(pts[m], pts[0]) ? i : m, 0), loop = [...corners(pts.slice(0, far + 1), size * .11).slice(0, -1), ...corners([...pts.slice(far), pts[0]], size * .11).slice(0, -1)];
    let c = loop.filter((p, i) => { const a = loop.at(i - 1), z = loop[(i + 1) % loop.length]; return off(p, a, z) > size * .07; });
    if (wobble > .075 && c.length === 3) return { k: 'poly', shut: 1, pts: c.map((p, i) => round(stick(i ? level(c[0], p) : p))) };
    if (wobble > .075 && c.length === 4) { const slant = c.map((p, i) => { const q = c[(i + 1) % 4], a = Math.abs(Math.atan2(q[1] - p[1], q[0] - p[0])) % (Math.PI / 2); return Math.min(a, Math.PI / 2 - a); }); return { k: 'poly', shut: 1, pts: Math.max(...slant) < .3 ? [[l, t], [r, t], [r, b], [l, b]].map(round) : c.map(round) }; }
    if (wobble < .16) { const same = Math.abs(rx - ry) < .22 * Math.max(rx, ry), m = (rx + ry) / 2; return { k: 'oval', c: round([cx, cy]), r: round(same ? [m, m] : [rx, ry]) }; }
  }
  const c = corners(pts, size * .1);
  if (c.length === 2) { const a = stick(pts[0]); let z = stick(pts.at(-1)); if (z === pts.at(-1)) z = level(a, z); return { k: 'poly', pts: [round(a), round(z)] }; }
  if (c.length <= 4 && corners(pts, size * .06).length === c.length) return { k: 'poly', pts: c.map((p, i) => round(i === 0 || i === c.length - 1 ? stick(p) : p)) };
  return { k: 'free', pts: corners(pts, .05).map(round) };
}
const path = s => s.k === 'oval' ? `<ellipse cx="${s.c[0]}" cy="${s.c[1]}" rx="${s.r[0]}" ry="${s.r[1]}"/>` : s.k === 'poly' ? `<path d="M${s.pts.map(p => p.join(' ')).join('L')}${s.shut ? 'Z' : ''}"/>` : `<path d="M${s.pts[0].join(' ')}${s.pts.slice(1).map((p, i, a) => i < a.length - 1 ? `Q${p.join(' ')} ${(p[0] + a[i + 1][0]) / 2} ${(p[1] + a[i + 1][1]) / 2}` : `L${p.join(' ')}`).join('')}"/>`;

// `doc` is a list of things on the page. `sums` lets a line ending in = fill in its own answer.
export function pad(el, doc, { sums = true, changed = () => {} } = {}) {
  let undo = [], editing = null, erasing = false, rem = 16;
  el.innerHTML = `<div class="pad"><div class="paper-area" tabindex="0" aria-label="Sketch pad"><svg></svg><div class="words-on"></div><p class="hint">${W.Click} anywhere and type. Drag to draw.</p></div><div class="tools"><button data-tool="undo" data-tip="Undo${touch ? '' : ' (Ctrl+Z)'}">Undo</button><button data-tool="erase" aria-pressed="false" data-tip="Then ${W.click} or drag over what should go">Erase</button><button data-tool="clear">Clear</button><span>${sums ? 'End a line with = for its answer' : touch ? 'Rough shapes come out clean' : 'Hold Shift to draw freely'}</span></div></div>`;
  const area = el.querySelector('.paper-area'), svg = el.querySelector('svg'), words = el.querySelector('.words-on'), hint = el.querySelector('.hint');
  const snap = () => { undo.push(JSON.stringify(doc)); if (undo.length > 60) undo.shift(); };
  const done = () => { changed(doc); render(); };
  const ends = () => doc.flatMap(s => s.k === 'poly' ? s.pts : []);
  // Letters you've given a value on this page, from top to bottom.
  const vars = upto => { const v = {}; for (const s of doc.filter(s => s.k === 'text' && s !== upto).sort((a, b) => a.y - b.y)) { const m = s.v.match(/^\s*([a-z])\s*=\s*([^=]+?)=?\s*$/i); if (m) try { v[m[1].toLowerCase()] = work(m[2], v); } catch { /* not a plain value */ } } return v; };
  const answer = s => { if (!sums || !/=\s*$/.test(s.v)) return ''; const part = s.v.replace(/=\s*$/, '').split('=').at(-1); if (/^\s*[a-z]?\s*$/i.test(part) && !(part.trim().toLowerCase() in vars(s))) return ''; try { return show(work(part, vars(s))); } catch { return ''; } };
  const set2 = s => set(s.v) + (answer(s) ? `<b class="ans">${answer(s).replace(/×10\^(.+)/, '×10<sup>$1</sup>')}</b>` : '');
  function render() {
    rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    svg.setAttribute('viewBox', `0 0 ${area.clientWidth / rem || 1} ${area.clientHeight / rem || 1}`);
    svg.innerHTML = doc.map((s, i) => s.k === 'text' ? '' : `<g data-i="${i}">${path(s)}</g>`).join('');
    words.innerHTML = doc.map((s, i) => s.k !== 'text' ? '' : `<div class="line ${s === editing ? 'editing' : ''}" data-i="${i}" style="left:${s.x}rem;top:${s.y}rem">${s === editing ? `<span class="set">${set2(s)}</span><input value="${esc(s.v)}" spellcheck="false" autocomplete="off" aria-label="Line on the sketch pad" size="${Math.max(6, s.v.length + 1)}">` : set2(s)}</div>`).join('');
    hint.hidden = !!doc.length;
    const f = words.querySelector('input');
    if (!f) return;
    f.oninput = () => { editing.v = f.value; f.size = Math.max(6, f.value.length + 1); f.previousElementSibling.innerHTML = set2(editing); changed(doc); };
    f.onkeydown = e => {
      if (e.key !== 'Escape') e.stopPropagation();
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); leave(); }
      else if (e.key === 'Enter') { e.preventDefault(); const s = editing, h = f.previousElementSibling.offsetHeight / rem; if (!s.v.trim()) return leave(); start(s.x, s.y + Math.max(2, h + .35)); }
      else if (e.key === 'Backspace' && !f.value) { e.preventDefault(); const s = editing, up = doc.filter(o => o.k === 'text' && o !== s && o.y < s.y && Math.abs(o.x - s.x) < 1).sort((a, b) => b.y - a.y)[0]; leave(); if (up) edit(up); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const way = e.key === 'ArrowUp' ? -1 : 1, s = editing, near = doc.filter(o => o.k === 'text' && (o.y - s.y) * way > 0).sort((a, b) => (a.y - b.y) * way)[0]; if (near) { e.preventDefault(); leave(); edit(near); } }
      else if (e.key.toLowerCase() === 'z' && e.ctrlKey && !f.value) { e.preventDefault(); leave(); back(); }
    };
    f.focus(); f.setSelectionRange(f.value.length, f.value.length);
  }
  const drop = s => { const i = doc.indexOf(s); if (i >= 0) doc.splice(i, 1); };
  const leave = () => { if (!editing) return; if (!editing.v.trim()) drop(editing); editing = null; done(); };
  const edit = s => { if (editing && editing !== s) leave(); snap(); editing = s; render(); };
  const start = (x, y) => { leave(); snap(); editing = { k: 'text', x: +Math.max(.4, x).toFixed(2), y: +Math.max(.2, y).toFixed(2), v: '' }; doc.push(editing); render(); };
  const back = () => { if (!undo.length) return; doc.splice(0, doc.length, ...JSON.parse(undo.pop())); editing = null; done(); };
  const at = e => { const b = area.getBoundingClientRect(); return [(e.clientX - b.left + area.scrollLeft) / rem, (e.clientY - b.top + area.scrollTop) / rem]; };
  const rub = e => { const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-i]'); if (hit && el.contains(hit)) { snap(); doc.splice(+hit.dataset.i, 1); done(); } };
  area.onpointerdown = e => {
    if (e.button || e.target.closest('input')) return;
    e.preventDefault(); tip.hidden = true;
    const p = at(e), hit = e.target.closest('.line'), item = hit && doc[+hit.dataset.i]; let pts = [p], moved = false;
    area.setPointerCapture(e.pointerId);
    if (erasing) { rub(e); area.onpointermove = rub; }
    else if (item) { const from = [item.x, item.y]; area.onpointermove = m => { const q = at(m); if (!moved && dist(p, q) < .4) return; if (!moved) { snap(); moved = true; } item.x = +Math.max(0, from[0] + q[0] - p[0]).toFixed(2); item.y = +Math.max(0, from[1] + q[1] - p[1]).toFixed(2); hit.style.left = item.x + 'rem'; hit.style.top = item.y + 'rem'; }; }
    else area.onpointermove = m => { for (const c of m.getCoalescedEvents?.() || [m]) { const q = at(c); if (dist(q, pts.at(-1)) > .08) pts.push(q); } if (!moved && dist(p, pts.at(-1)) > .35) { moved = true; if (editing) leave(); svg.insertAdjacentHTML('beforeend', '<g class="live"><path/></g>'); } if (moved) svg.querySelector('.live path').setAttribute('d', 'M' + pts.map(q => q.join(' ')).join('L')); };
    area.onpointerup = u => {
      area.onpointermove = area.onpointerup = null;
      if (erasing) return;
      if (item) return moved ? done() : edit(item);
      if (!moved) return editing ? leave() : start(p[0], p[1] - 1);
      snap(); doc.push(u.shiftKey ? { k: 'free', pts: corners(pts, .04).map(round) } : clean(pts, ends())); done();
    };
    area.onpointercancel = () => { area.onpointermove = area.onpointerup = null; render(); };
  };
  // Start typing without clicking first, and the line goes under the last one.
  area.onkeydown = e => {
    if (e.target !== area) return;
    if (e.ctrlKey && e.key.toLowerCase() === 'z') { e.preventDefault(); return back(); }
    if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault(); e.stopPropagation(); const last = doc.filter(s => s.k === 'text').sort((a, b) => b.y - a.y)[0]; start(last ? last.x : 1.2, last ? last.y + 2.2 : 1); editing.v = e.key; changed(doc); render();
  };
  el.querySelector('.tools').onclick = e => { const b = e.target.closest('[data-tool]'); if (!b) return; if (b.dataset.tool === 'undo') { leave(); back(); } if (b.dataset.tool === 'erase') { leave(); erasing = !erasing; b.setAttribute('aria-pressed', erasing); area.classList.toggle('erasing', erasing); } if (b.dataset.tool === 'clear' && doc.length) { snap(); editing = null; doc.length = 0; done(); } };
  render(); area.focus({ preventScroll: true });
  const watch = new ResizeObserver(() => { if (area.isConnected) { if (!editing) render(); } else watch.disconnect(); }); watch.observe(area);
}
