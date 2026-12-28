// The math behind the calculator and the sketch pad: working out a line, setting it the way you'd write it, and drawing graphs.
import { esc, hint } from './core.js';

const FN = { '√': Math.sqrt, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, ln: Math.log, log: Math.log10, abs: Math.abs };
const NAMES = Object.keys(FN).sort((a, b) => b.length - a.length).join('|');
const TOKEN = new RegExp(`\\d+\\.?\\d*|\\.\\d+|${NAMES}|pi|[a-z]|[-+×÷*/^()√π%°!]|\\S`, 'g');
// Works out one line. Letters come from `vars`, and anything it can't read throws, so half a sum never shows a wrong answer.
export function work(text, vars = {}) {
  const t = text.toLowerCase().replace(/(\d),(?=\d{3}(\D|$))/g, '$1').replace(/−/g, '-').match(TOKEN) || []; let i = 0;
  const bad = () => { throw new Error('Not finished'); };
  const atom = () => {
    const k = t[i++];
    if (k === undefined) bad();
    if (k === '(') { const v = sum(); if (t[i] === ')') i++; return v; }
    if (k === 'π' || k === 'pi') return Math.PI;
    if (FN[k]) { const v = t[i] === '(' ? atom() : power(); return FN[k](v); }
    if (/^[a-z]$/.test(k)) return k in vars ? vars[k] : k === 'e' ? Math.E : bad();
    return isNaN(k) ? bad() : +k;
  };
  const post = () => { let v = atom(); for (;; i++) { if (t[i] === '%') v /= 100; else if (t[i] === '°') v *= Math.PI / 180; else if (t[i] === '!' && Number.isInteger(v) && v >= 0 && v < 171) { let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; } else return v; } };
  const power = () => { const v = post(); if (t[i] !== '^') return v; i++; return v ** signed(); };
  const signed = () => t[i] === '-' ? (i++, -signed()) : t[i] === '+' ? (i++, signed()) : power();
  const product = () => { let v = signed(); for (;;) { const k = t[i]; if (k === '×' || k === '*') { i++; v *= signed(); } else if (k === '÷' || k === '/') { i++; v /= signed(); } else if (k && /^(\d|\.|\(|π|√|[a-z])/.test(k)) v *= power(); else return v; } };
  const sum = () => { let v = product(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + product() : v - product(); return v; };
  const v = sum();
  if (i < t.length) bad();
  return Math.abs(v) < 1e-13 ? 0 : v;
}
export const show = v => Number.isNaN(v) || !Number.isFinite(v) ? 'No answer' : String(+v.toPrecision(10)).replace('-', '−').replace(/e\+?(.+)/, '×10^$1');

/* A typed line, set the way you'd write it: 3/4 stacks, x^2 lifts, sqrt(2) gets its roof. Plain words stay words. */
const SIGNS = { '*': '×', '-': '−', '<=': '≤', '>=': '≥', '!=': '≠', '->': '→', '+-': '±' }, SHORT = new Set('so is if it in of or to at as be by no we an on up do he me my us go am'.split(' '));
export function set(text) {
  const t = text.match(/\s+|\d+(?:[.,]\d+)*|\.\d+|[a-z]+|[^\W\d_]+|<=|>=|!=|->|\+-|[^\s]/gi) || []; let i = 0;
  const space = () => { while (t[i] !== undefined && !t[i].trim()) i++; };
  const bare = m => m.startsWith('<mrow class="par">') ? m.replace(/^<mrow class="par"><mo[^>]*>\(<\/mo>/, '<mrow>').replace(/<mo[^>]*>\)<\/mo><\/mrow>$/, '</mrow>') : m;
  const atom = () => {
    const k = t[i++];
    if (k === undefined) return '<mspace width=".5em"/>';
    // Brackets only grow around something tall. The growing kind leave a gap on the inside.
    if (k === '(') { const inner = row(true); if (t[i] === ')') { i++; const s = /<m(frac|sup|sqrt)/.test(inner) ? '' : ' stretchy="false"'; return `<mrow class="par"><mo${s}>(</mo>${inner}<mo${s}>)</mo></mrow>`; } return `<mrow><mo>(</mo>${inner}</mrow>`; }
    if (/^[\d.]/.test(k)) return `<mn>${k}</mn>`;
    const low = k.toLowerCase();
    if (low === 'sqrt' || k === '√') { space(); return `<msqrt>${t[i] === undefined ? '<mspace width=".5em"/>' : bare(raised())}</msqrt>`; }
    if (low === 'pi' || low === 'theta') return `<mi>${low === 'pi' ? 'π' : 'θ'}</mi>`;
    if (/^(a?sin|a?cos|a?tan|ln|log)$/.test(low)) return `<mi mathvariant="normal">${low}</mi><mspace width=".12em"/>`;
    if (/^[^\W\d_]+$/.test(k)) return k.length === 1 ? `<mi>${k}</mi>` : k.length === 2 && !SHORT.has(low) ? [...k].map(c => `<mi>${c}</mi>`).join('') : `<mtext>${esc(k)}</mtext>`;
    return `<mo>${esc(SIGNS[k] || k)}</mo>`;
  };
  const raised = () => { let m = atom(); while (t[i] === '^') { i++; const neg = t[i] === '-' ? (i++, '<mo>−</mo>') : ''; m = `<msup><mrow>${m}</mrow><mrow>${neg}${bare(atom())}</mrow></msup>`; } return m; };
  const row = inside => {
    // A sign like + or = already carries its own space, so a typed space beside one isn't added to it. A minus with nothing before it, as in (−4, hugs its number.
    const infix = k => k !== undefined && /^([-+=×÷*<>≤≥≠±−→]|<=|>=|!=|->|\+-)$/.test(k); let out = '', after = 'start';
    while (i < t.length && !(inside && t[i] === ')')) {
      if (!t[i].trim()) { i++; if (after !== 'sign' && after !== 'start' && !infix(t[i])) out += '<mspace width=".3em"/>'; continue; }
      const sign = infix(t[i]); if (sign && after !== 'thing' && /^[-+−±]$|^\+-$/.test(t[i])) { out += `<mo form="prefix" lspace="0" rspace="0">${SIGNS[t[i]] || t[i]}</mo>`; i++; after = 'sign'; continue; }
      after = sign ? 'sign' : t[i] === '|' && after !== 'thing' ? 'start' : t[i] === ',' ? 'comma' : 'thing'; let m = raised();
      // A fraction is a slash right after a number, letter, or bracket. "and/or" keeps its slash.
      for (;;) { const at = i; space(); if (t[i] === '/' && !/^<m(o|text)>/.test(m)) { i++; space(); m = `<mfrac><mrow>${bare(m)}</mrow><mrow>${bare(raised())}</mrow></mfrac>`; } else { i = at; break; } }
      out += m;
    }
    return out;
  };
  return `<math>${row(false)}</math>`;
}

/* The calculator: type a sum for its answer, or use x to draw a line. */
const keys = { '√(': 'Square root', '^': 'Power', 'π': 'Pi', '(': 'Open bracket', ')': 'Close bracket', '÷': 'Divide', '×': 'Multiply', 'x': 'Variable x', '°': 'Degrees' };
const HUES = ['--g1', '--g2', '--g3', '--g4', '--g5'];
const drawn = s => { const m = s.trim().match(/^(?:y|f\(x\))\s*=\s*(.+)$/i), rule = m ? m[1] : s; return s.trim() && (m || /x/i.test(s.replace(/max/gi, ''))) && !/=/.test(rule) ? rule : null; };
export function plot(svg, memo, known = {}) {
  const w = svg.clientWidth, h = svg.clientHeight, v = memo.view; if (!w) return;
  const per = w / v.wide, X = x => w / 2 + (x - v.x) * per, Y = y => h / 2 - (y - v.y) * per, tall = h / per, rough = v.wide / 7, e = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].find(k => k * e >= rough) * e, rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const line = (lo, hi) => { const a = []; for (let k = Math.ceil(lo / step); k * step <= hi; k++) a.push(+(k * step).toPrecision(8)); return a; }, xs = line(v.x - v.wide / 2, v.x + v.wide / 2), ys = line(v.y - tall / 2, v.y + tall / 2);
  const fns = memo.lines.map((s, i) => ({ s: drawn(s), i })).filter(f => f.s).map(f => ({ i: f.i, f: x => { try { return work(f.s, { ...known, x }); } catch { return NaN; } } }));
  const N = 300, px = Array.from({ length: N + 1 }, (_, k) => v.x - v.wide / 2 + k / N * v.wide), dots = [];
  const zero = (g, a, b) => { for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (Math.sign(g(m)) === Math.sign(g(a))) a = m; else b = m; } return Math.abs((a + b) / 2) < 1e-9 ? 0 : (a + b) / 2; };
  const cross = (g, y) => px.slice(1).forEach((x, k) => { const a = g(px[k]), b = g(x); if (Number.isFinite(a) && Number.isFinite(b) && a * b <= 0 && (a || b) && a !== 0) { const z = zero(g, px[k], x); if (Math.abs(g(z)) < 1e-5 * (1 + Math.abs(y(z)))) dots.push([z, y(z)]); } });
  fns.forEach(({ f }, n) => { cross(f, () => 0); fns.slice(n + 1).forEach(o => cross(x => f(x) - o.f(x), f)); });
  svg.innerHTML = `<g class="grid">${xs.map(x => `<path d="M${X(x)} 0V${h}"/>`).join('')}${ys.map(y => `<path d="M0 ${Y(y)}H${w}"/>`).join('')}</g><g class="axes"><path d="M${X(0)} 0V${h}M0 ${Y(0)}H${w}"/>${xs.filter(x => x && X(x) > rem && X(x) < w-rem).map(x => `<text x="${X(x)}" y="${Math.max(rem, Math.min(h - 6, Y(0) + rem * 1.05))}" text-anchor="middle">${show(x)}</text>`).join('')}${ys.filter(y => y && Y(y) > rem*.5 && Y(y) < h-rem*.5).map(y => `<text x="${Math.max(rem * 2, Math.min(w - 6, X(0) - 6))}" y="${Y(y) + rem * .3}" text-anchor="end">${show(y)}</text>`).join('')}</g>${fns.map(({ f, i }) => { let d = '', on = false, last = 0; for (const x of px) { const y = f(x), py = Y(y); if (!Number.isFinite(y) || Math.abs(py) > h * 40 || (on && Math.abs(py - last) > h * 3)) { on = false; continue; } d += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${py.toFixed(1)}`; on = true; last = py; } return `<path class="fn" d="${d}" style="stroke:var(${HUES[i % 5]})"/>`; }).join('')}${dots.slice(0, 24).map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${rem * .3}" data-x="${show(+x.toPrecision(5))}" data-y="${show(+y.toPrecision(5))}"/>`).join('')}`;
}

export function calculator(el, memo) {
  memo.lines ||= ['', '', '']; memo.view ||= { x: 0, y: 0, wide: 20 };
  el.innerHTML = `<div class="calc"><div class="rows"></div><div class="keypad">${['√(', '^', 'π', '(', ')', '÷', '×', 'x', '°'].map(k => `<button data-key="${k}" ${hint(keys[k], "Insert it in this line")} tabindex="-1">${k.replace('(', k.length > 1 ? '' : '(')}</button>`).join('')}</div><div class="plot"><svg></svg><p class="at" hidden></p><div class="zoom"><button data-zoom=".5" ${hint("Zoom in", "Show a smaller part of the graph")} aria-label="Zoom in">+</button><button data-zoom="2" ${hint("Zoom out", "Show more of the graph")} aria-label="Zoom out">−</button><button data-zoom="0" aria-label="Back to the middle" data-tip="Back to the middle">0</button></div></div></div>`;
  const rows = el.querySelector('.rows'), svg = el.querySelector('svg'), at = el.querySelector('.at'); let field = null;
  const vars = () => { const v = {}; for (const s of memo.lines) { const m = s.match(/^\s*([a-wz])\s*=\s*(.+)$/i); if (m) try { v[m[1].toLowerCase()] = work(m[2], v); } catch { /* a half-typed value isn't one yet */ } } return v; };
  const value = s => { if (!s.trim() || drawn(s)) return ''; const m = s.match(/^\s*[a-wz]\s*=\s*(.+)$/i), rule = m ? m[1] : s.replace(/=\s*$/, ''); if (/^\s*[\d.]+\s*$/.test(rule)) return ''; try { return '= ' + show(work(rule, vars())); } catch { return ''; } };
  const draw = () => plot(svg, memo, vars());
  const lines = () => {
    rows.innerHTML = memo.lines.map((s, i) => `<label><i style="background:var(${HUES[i % 5]})" ${drawn(s) ? '' : 'class="off"'}></i><input value="${esc(s)}" data-line="${i}" aria-label="Line ${i + 1}" spellcheck="false" autocomplete="off" placeholder="${i ? '' : 'Type a sum, or use x to draw a line'}"><output>${value(s)}</output></label>`).join('');
  };
  rows.oninput = e => {
    const f = e.target, i = +f.dataset.line, caret = f.selectionStart;
    memo.lines[i] = f.value.replace(/\*/g, '×').replace(/\//g, '÷').replace(/sqrt/gi, '√'); if (memo.lines[i] !== f.value) { const less = f.value.length - memo.lines[i].length; f.value = memo.lines[i]; f.setSelectionRange(caret - less, caret - less); }
    rows.querySelectorAll('output').forEach((o, k) => { o.textContent = value(memo.lines[k]); o.parentElement.querySelector('i').classList.toggle('off', !drawn(memo.lines[k])); });
    draw(); memo.changed?.();
  };
  rows.onfocusin = e => { field = e.target; };
  rows.onkeydown = e => { const i = +e.target.dataset.line; if (['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); const n = i + (e.key === 'ArrowUp' ? -1 : 1); if (n >= memo.lines.length && memo.lines.length < 5 && e.key === 'Enter') { memo.lines.push(''); lines(); draw(); } rows.querySelector(`[data-line="${n}"]`)?.focus(); } else if (e.key !== 'Escape') e.stopPropagation(); };
  el.querySelector('.keypad').onpointerdown = e => { const k = e.target.closest('[data-key]')?.dataset.key; if (!k) return; e.preventDefault(); field = rows.contains(field) ? field : rows.querySelector('input'); field.focus(); field.setRangeText(k, field.selectionStart, field.selectionEnd, 'end'); field.dispatchEvent(new Event('input', { bubbles: true })); };
  const chart = el.querySelector('.plot');
  const zoom = (by, px = .5, py = .5) => { const v = memo.view; if (!by) Object.assign(v, { x: 0, y: 0, wide: 20 }); else { const tall = v.wide * svg.clientHeight / svg.clientWidth, wide = Math.max(1e-3, Math.min(1e7, v.wide * by)), k = 1 - wide / v.wide; v.x += (px - .5) * v.wide * k; v.y -= (py - .5) * tall * k; v.wide = wide; } draw(); };
  chart.onclick = e => { const z = e.target.closest('[data-zoom]'); if (z) zoom(+z.dataset.zoom); };
  svg.onwheel = e => { e.preventDefault(); const b = svg.getBoundingClientRect(); zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); };
  svg.onpointerdown = e => { const v = memo.view, per = v.wide / svg.clientWidth, x = e.clientX, y = e.clientY, from = { ...v }; svg.setPointerCapture(e.pointerId); svg.onpointermove = m => { v.x = from.x - (m.clientX - x) * per; v.y = from.y + (m.clientY - y) * per; draw(); }; svg.onpointerup = svg.onpointercancel = () => { svg.onpointermove = hover; }; };
  const hover = e => { const c = e.target.closest?.('circle'); at.hidden = !c; if (c) { at.textContent = `(${c.dataset.x}, ${c.dataset.y})`; at.style.left = c.getAttribute('cx') + 'px'; at.style.top = c.getAttribute('cy') + 'px'; } };
  svg.onpointermove = hover;
  lines(); draw(); new ResizeObserver(draw).observe(svg);
}
