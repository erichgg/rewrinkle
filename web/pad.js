// A sketch pad with four plain tools. The pen leaves exactly what you drew, a line is straight, and typed math is set the way you'd write it.
// Decision: it never guesses. It used to turn rough strokes into shapes and fill in answers, which got in the way (28 December 2026).
// Everything's measured in rem, so a pad looks the same at any window size.
import { esc, hint, hideTip, layer, modal, closeModal } from './core.js';
import { set, show, work, plot } from './calc.js';
import { touch, W } from './touch.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const symbol = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const T = {
  type: '<svg viewBox="0 0 48 100"><path d="M9 10h30a5 5 0 0 1 5 5v90H4V15a5 5 0 0 1 5-5z" fill="#fff" stroke="#0b2f28" stroke-width="2"/><path d="M14 44L24 20L34 44M17.500 36h13" fill="none" stroke="#0b2f28" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pen: '<svg viewBox="0 0 48 130"><path d="M13 44h22v100H13z" fill="#15332d"/><path d="M13 44h6v100h-6z" fill="#2b524a"/><path d="M13 60h22v3H13z" fill="#c7a25a"/><path d="M13 44l4-14h14l4 14z" fill="#0c211c"/><path d="M18 30l5.200-24h1.600L30 30z" fill="#c9d1ce"/><path d="M24 8v13" stroke="#15332d" stroke-width="1.200"/><circle cx="24" cy="22" r="1.500" fill="#15332d"/><path d="M22.600 9L24 2l1.400 7z" fill="#b4481c"/></svg>',
  line: '<svg viewBox="0 0 48 130"><path d="M10 8h28v130H10z" fill="#d3dad7"/><path d="M10 8h5v130h-5z" fill="#e8eceb"/><path d="M10 8h28v130H10z" fill="none" stroke="#93a39d" stroke-width="1.200"/>' + Array.from({ length: 13 }, (_, i) => `<path d="M38 ${16 + i * 7}H${i % 5 ? 32 : 25}" stroke="#15332d" stroke-width="1.400"/>`).join('') + '</svg>',
  erase: '<svg viewBox="0 0 48 130"><path d="M10 22a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v28H10z" fill="#fff" stroke="#93a39d" stroke-width="1.200"/><path d="M8 40h32v96H8z" fill="#15332d"/><path d="M8 50h32v3H8z" fill="#c7a25a"/></svg>',
  sum: '<svg viewBox="0 0 48 60"><rect x="4" y="2" width="40" height="56" rx="6" fill="#0b2f28"/><rect x="9" y="7" width="30" height="13" rx="2" fill="#cfe9dc"/><path d="M29 10.500v6M33.500 10.500v6" stroke="#0b2f28" stroke-width="2"/>' + [0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<rect x="${9 + c * 11}" y="${25 + r * 10}" width="8" height="7" rx="1.500" fill="${c === 2 && r === 2 ? '#d9a441' : '#e8eceb'}"/>`)).join('') + '</svg>',
  pic: '<svg viewBox="0 0 66 60"><rect x="1" y="2" width="64" height="56" fill="#fff" stroke="#b7c9c2"/><path d="M6 7h54v38H6z" fill="#cfe0e6"/><circle cx="47" cy="17" r="4.500" fill="#d9a441"/><path d="M6 45V37L22 20L35 34L42 28L60 42V45z" fill="#0b5c4c"/></svg>',
  graph: '<svg viewBox="0 0 66 60"><rect x="1" y="2" width="64" height="56" fill="#fff" stroke="#b7c9c2"/><path d="M12 2v56M23 2v56M34 2v56M45 2v56M56 2v56M1 13h64M1 24h64M1 35h64M1 46h64" stroke="#d5e2dc"/><path d="M12 8v38h48" fill="none" stroke="#0b2f28" stroke-width="2.400"/><path d="M14 14C24 18 28 38 57 41" fill="none" stroke="#0b5c4c" stroke-width="3.600" stroke-linecap="round"/></svg>',
};
// The undo arrow is Lucide's (ISC license).
const UNDO = symbol('M9 14L4 9l5-5M4 9h10.500a5.500 5.500 0 0 1 0 11H11', 2);

const tools = {
  type: ['Type', 'Write on the page, or drag a piece to move it'],
  pen: ['Pen', 'Draw freehand in the selected ink'],
  line: ['Ruler', 'Drag from one end of a straight line to the other'],
  erase: ['Eraser', `${W.Click} or drag over anything to remove it`],
};
const button = (attr, name, help, art) => `<button ${attr} aria-label="${name}" ${hint(name, help)}>${art}</button>`;
function tray(book) {
  const group = Object.entries(tools).map(([k, [name, help]]) => button(`class="pack-tool" data-use="${k}"`, name, help, T[k])).join('');
  const inks = ['Green', 'Orange', 'Blue', 'Black or white'].map((name, i) =>
    button(`data-ink="${i}" style="--color:var(--pack-${i})"`, name, 'Choose an ink for the pen or ruler', '<i></i>')).join('');
  const put = book ? `<div class="pack-put">${button('data-tool="sum"', 'Calculator', 'Keep a sum and its answer here', T.sum)}
    ${button('data-tool="graph"', 'Graph', 'Plot a function of x', T.graph)}
    ${button('data-tool="pic"', 'Picture', 'Add a photo from Learn or your device', T.pic)}</div>` : '<button data-tool="clear">Clear</button>';
  return `<div class="pack-tray">${group}<div class="pack-inks">${inks}</div>${put}<div class="pack-back">
    ${button('data-tool="undo"', 'Undo', 'Take back the last change', UNDO)}
    ${button('data-tool="redo"', 'Redo', 'Repeat the change you took back', UNDO)}</div></div>`;
}

const drawing = s => ['free', 'poly', 'oval'].includes(s.k);
const point = p => [+p[0], +p[1]].join(' ');
const stroke = s => s.k === 'oval'
  ? `<ellipse cx="${+s.c[0]}" cy="${+s.c[1]}" rx="${+s.r[0]}" ry="${+s.r[1]}"/>`
  : `<path d="M${s.pts.map(point).join('L')}${s.shut ? 'Z' : ''}"/>`;
const inkOf = s => `var(--pack-${+s.ink || 0})`;
const extent = s => s.k === 'oval' ? [s.c.map((v,i) => v - s.r[i]), s.c.map((v,i) => v + s.r[i])] : s.pts;
function bounds(items) {
  let l = Infinity, t = Infinity, r = 0, b = 0;
  for (const s of items) for (const [x, y] of extent(s)) {
    l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x); b = Math.max(b, y);
  }
  return { l, t, r, b };
}
const photoSrc = s => /^(?:(?:learn|read)\/img\/[\w.-]+|data:image\/(?:jpeg|webp|png);base64,[\w+/=]+)$/.test(s.src) ? s.src : '';
const image = s => `<img src="${photoSrc(s)}" alt="${esc(s.alt || '')}" draggable="false">`;
export function preview(doc) {
  const strokes = doc.filter(drawing);
  if (strokes.length) {
    const { l, t, r, b } = bounds(strokes);
    return `<svg viewBox="${l-1} ${t-1} ${r-l+2} ${b-t+2}" fill="none">${strokes.map(s => `<g stroke="${inkOf(s)}">${stroke(s)}</g>`).join('')}</svg>`;
  }
  const pic = doc.find(s => s.k === 'pic');
  if (pic) return image(pic);
  return doc.map(s => s.k === 'mark' ? `<mark>${esc(s.source.text)}</mark> ${esc(s.source.note || '')}` : esc(s.source?.ask || s.v || '')).join(' ');
}
function choose(photos, accept) {
  modal(`<h2>Add a picture</h2><input type="file" accept="image/*" aria-label="From this device"><p role="alert"></p>
    <div class="pack-photos">${photos.map((s,i) => `<button data-photo="${i}" ${hint(s.alt || 'Picture', 'Put this picture on the page')}><img loading="lazy" src="${photoSrc(s)}" alt="${esc(s.alt)}"></button>`).join('')}</div>
    <button data-do="cancel">Cancel</button>`, { cancel: closeModal });
  const file = layer.querySelector('input');
  const add = pic => { if (file.isConnected) { closeModal(); accept({ ...pic, k: 'pic' }); } };
  layer.querySelector('.pack-photos').onclick = e => {
    const b = e.target.closest('button'); if (b) add(photos[b.dataset.photo]);
  };
  file.onchange = async () => {
    if (!file.files.length) return;
    try {
      const bitmap = await createImageBitmap(file.files[0]), canvas = document.createElement('canvas');
      const scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
      add({ src: canvas.toDataURL('image/webp', .78), alt: file.files[0].name, v: '' });
    } catch { if (file.isConnected) layer.querySelector('[role=alert]').textContent = 'That picture couldn’t open. Try a different one.'; }
  };
}
function piece(s) {
  const v = esc(s.v || '');
  switch (s.k) {
    case 'text': return set(s.v);
    case 'mark': return `<mark>${esc(s.source.text)}</mark><p>${esc(s.source.note || '')}</p>`;
    case 'question': return `<b>${esc(s.source.ask)}</b><span class="pack-show">Show answer</span><div class="pack-why"><p>${esc(s.source.answer)}</p>${esc(s.source.why || '')}</div>`;
    case 'tick': return `${button('data-check aria-pressed="'+!!s.checked+'"', 'Tick item', 'Mark this done or undo the tick', symbol('M3 3h18v18H3z'+(s.checked?'M6 12l4 4 8-9':'')))}<span>${v}</span>`;
    case 'pic': return `${image(s)}<p>${v}</p>`;
    case 'sum': return `<span>${v}</span><output></output>`;
    case 'graph': return `<svg></svg><span>${set(s.v)}</span>`;
  }
}
function calculate(node, s) {
  if (s.k === 'sum') {
    let answer = '';
    try { answer = '= ' + show(work(s.v.replace(/=\s*$/, ''))); } catch { if (s.v) answer = 'Incomplete sum'; }
    node.querySelector('output').textContent = answer;
  }
  if (s.k === 'graph') plot(node.querySelector('svg'), { lines: [/^\s*y\s*=/i.test(s.v) ? s.v : 'y='+s.v], view: { x:0, y:0, wide:12 } });
}
const round = n => +n.toFixed(3);
const labels = { text: 'Line on the page', tick: 'List item', pic: 'Caption', mark: 'Your note', graph: 'Equation', sum: 'Sum' };

// Lessons and tests use the same paper with the insert tools left out.
export function pad(el, doc, { changed = () => {}, photos, title, tick } = {}) {
  const book = !!photos, undo = [], redo = [];
  let tool, ink = 0, rem, editing, selected;
  el.innerHTML = `<div class="pad"><div class="paper-area" tabindex="0" aria-label="${book ? 'Backpack page' : 'Sketch pad'}">
    <svg class="pack-strokes"></svg><div class="words-on"></div><p class="hint"></p></div>${tray(book)}</div>`;
  const $ = sel => el.querySelector(sel), area = $('.paper-area'), svg = $('.pack-strokes'), words = $('.words-on');
  const current = () => ({ name: title?.value, items: doc.map(s => ({ ...s })) });
  function snap() {
    undo.push(current()); if (undo.length > 60) undo.shift(); redo.length = 0;
  }
  function history(from, to) {
    leave(); if (!from.length) return;
    to.push(current()); const { items, name } = from.pop();
    doc.splice(0, doc.length, ...items); if (title) title.value = name;
    done();
  }
  function pick(k) {
    tool = k; area.dataset.using = k;
    el.querySelectorAll('[data-use]').forEach(b => b.setAttribute('aria-pressed', b.dataset.use === k));
    el.querySelectorAll('[data-ink]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ink === ink));
    $('.hint').textContent = tools[k][1] + '.';
  }
  function dirty() {
    $('[data-tool=undo]').setAttribute('aria-disabled', !undo.length);
    $('[data-tool=redo]').setAttribute('aria-disabled', !redo.length);
    changed(doc);
  }
  function done() { selected = null; render(); dirty(); }
  function layout() {
    rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const w = area.clientWidth / rem, h = area.clientHeight / rem, box = bounds(doc.filter(drawing));
    let right = Math.max(w, box.r + (book ? 1 : 0)), bottom = Math.max(h, box.b + (book ? 1 : 0));
    // Pieces without coordinates flow into columns until they're dragged into place.
    const lanes = w > 48 ? [1.9, w * .48, w * .73] : w > 32 ? [1, w * .54] : [1];
    const ends = lanes.map(() => .7);
    for (const node of words.children) {
      const s = doc[node.dataset.i];
      const lane = ['question','pic'].includes(s.k) ? lanes.length-1 : ['sum','graph','tick'].includes(s.k) ? Math.min(1, lanes.length-1) : 0;
      const x = s.x ?? lanes[lane], y = s.y ?? ends[lane];
      node.style.left = x + 'rem'; node.style.top = y + 'rem';
      // By touch, each piece keeps room beside it for the handle that moves it.
      const free = book && touch && s.k !== 'text' ? 2 : 0;
      node.style.maxWidth = (s.x == null ? (lanes[lane+1] ?? w) - x - 1.2 - free : Math.max(12, w-x-1-free)) + 'rem';
      const end = y + node.offsetHeight / rem + (s.k === 'tick' ? 0 : 1);
      ends[lane] = Math.max(ends[lane], end);
      right = Math.max(right, x + node.offsetWidth / rem + .5);
      bottom = Math.max(bottom, end);
      calculate(node, s);
    }
    svg.style.width = right+'rem'; svg.style.height = bottom+'rem';
    svg.setAttribute('viewBox', `0 0 ${right} ${bottom}`);
  }
  function render() {
    $('.hint').hidden = !!doc.length;
    svg.innerHTML = doc.map((s,i) => drawing(s) ? `<g data-i="${i}" stroke="${inkOf(s)}">${stroke(s)}</g>` : '').join('');
    words.innerHTML = doc.map((s,i) => drawing(s) ? '' :
      `<div class="line pack-${esc(s.k)}" data-i="${i}">${piece(s)}</div>`).join('');
    if (book && touch) for (const node of words.children) {
      if (!node.classList.contains('pack-text')) node.insertAdjacentHTML('beforeend',
        button('class="pack-grip"', 'Move', 'Drag this piece across the page', symbol('M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4')));
    }
    layout();
  }
  const drop = s => doc.splice(doc.indexOf(s), 1);
  function leave() {
    if (!editing) return;
    const s = editing; editing = null;
    if (['text', 'tick', 'sum', 'graph'].includes(s.k) && !s.v.trim()) drop(s);
    done();
  }
  function edit(s, fresh = false) {
    if (drawing(s)) { selected = s; svg.querySelector(`[data-i="${doc.indexOf(s)}"]`).classList.add('pack-selected'); return; }
    const node = words.querySelector(`[data-i="${doc.indexOf(s)}"]`);
    if (s.k === 'question') { node.classList.toggle('pack-answer'); layout(); return; }
    editing = s; node.classList.add('editing');
    const f = document.createElement(s.k === 'mark' ? 'textarea' : 'input');
    f.value = s.k === 'mark' ? s.source.note || '' : s.v; f.setAttribute('aria-label', labels[s.k]);
    f.placeholder = ({ graph:'y = x^2', sum:'Type a sum', pic:'Caption', mark:'Add a note', tick:'List item' })[s.k] || '';
    f.size = Math.max(6, f.value.length + 1); f.autocomplete = 'off';
    if (s.k === 'text') node.replaceChildren(f);
    else node.querySelector('p, span').replaceWith(f);
    f.oninput = () => {
      if (!fresh) { snap(); fresh = true; }
      if (s.k === 'mark') s.source = { ...s.source, note: f.value };
      else s.v = f.value;
      f.size = Math.max(6, f.value.length + 1);
      calculate(node,s); dirty();
    };
    f.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); leave(); area.focus({preventScroll:true}); }
      if (e.key === 'Enter' && s.k !== 'mark') {
        e.preventDefault(); leave();
        if (s.k === 'tick' && s.v.trim()) insert({ k:'tick', v:'', x:s.x, y:s.y == null ? undefined : s.y+2.4 });
        if (s.k === 'text' && s.v.trim()) {
          const h = words.querySelector(`[data-i="${doc.indexOf(s)}"]`).offsetHeight/rem;
          insert({k:'text', x:s.x, y:s.y+Math.max(2.55,h+.65), v:''});
        }
      }
      if (s.k === 'text' && ['ArrowUp','ArrowDown','Backspace'].includes(e.key) && (e.key !== 'Backspace' || !f.value)) {
        const way = e.key === 'ArrowDown' ? 1 : -1;
        const near = doc.filter(o => o.k === 'text' && (o.y-s.y)*way > 0).sort((a,b) => (a.y-b.y)*way)[0];
        if (near) { e.preventDefault(); leave(); edit(near); }
      }
    };
    f.onblur = () => { if (editing === s) leave(); };
    layout(); f.focus({preventScroll:true}); f.setSelectionRange(f.value.length, f.value.length);
    f.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  function insert(s) {
    leave(); pick('type'); snap(); doc.push(s); render(); edit(s, true);
    if (s.k === 'pic') dirty();
  }
  const at = e => {
    const b = area.getBoundingClientRect();
    return [round((e.clientX-b.left+area.scrollLeft)/rem), round((e.clientY-b.top+area.scrollTop)/rem)];
  };
  area.onpointerdown = e => {
    if (e.button || !e.isPrimary || e.target.closest('input, textarea') || area.onpointerup) return;
    svg.querySelector('.pack-selected')?.classList.remove('pack-selected');
    const hit = e.target.closest('[data-i]'), item = hit && doc[+hit.dataset.i], check = e.target.closest('[data-check]');
    const p = at(e), mode = tool;
    const grip = e.target.closest('.pack-grip');
    const scrolling = book && touch && e.pointerType === 'touch' && !grip && !drawing(item || {}) && item?.k !== 'text';
    e.preventDefault(); hideTip(); leave(); selected = null;
    area.focus({preventScroll:true}); area.setPointerCapture(e.pointerId);
    let moved = false, pts = [p], finish = () => {};
    const once = () => { if (!moved) { snap(); moved = true; } };
    if (mode === 'erase') {
      const rub = m => {
        const found = document.elementFromPoint(m.clientX,m.clientY)?.closest('[data-i]');
        if (found && area.contains(found)) { once(); doc.splice(+found.dataset.i,1); done(); }
      };
      rub(e); area.onpointermove = rub;
    } else if (mode === 'type' && item) {
      const node = area.querySelector(`[data-i="${doc.indexOf(item)}"]`), original = { ...item };
      const box = drawing(item) ? bounds([item]) : { l:node.offsetLeft/rem, t:node.offsetTop/rem };
      area.onpointermove = m => {
        if (scrolling) return;
        const q = at(m); if (!moved && dist(p,q)<.35) return;
        once();
        const dx = Math.max(-box.l,q[0]-p[0]), dy = Math.max(-box.t,q[1]-p[1]);
        const shift = ([x,y]) => [round(x+dx),round(y+dy)];
        if (drawing(item)) {
          if (item.c) item.c = shift(original.c); else item.pts = original.pts.map(shift);
          node.setAttribute('transform',`translate(${dx} ${dy})`);
        } else {
          [item.x,item.y] = shift([box.l,box.t]);
          node.style.left = item.x+'rem'; node.style.top = item.y+'rem';
        }
      };
      finish = () => {
        if (moved) done();
        else if (check) { snap(); item.checked = !item.checked; done(); }
        else if (!grip) edit(item);
      };
    } else if (mode === 'type') {
      finish = m => { if (dist(p,at(m))<.35) insert({ k:'text', x:Math.max(.4,p[0]), y:Math.max(.2,p[1]-1), v:'' }); };
    } else {
      svg.insertAdjacentHTML('beforeend', `<g class="live" stroke="var(--pack-${ink})"><path/></g>`);
      area.onpointermove = m => {
        const samples = m.getCoalescedEvents?.();
        for (const c of samples?.length ? samples : [m]) {
          const q = at(c);
          if (mode === 'line') pts = [p,q]; else if (dist(q,pts.at(-1))) pts.push(q);
        }
        svg.querySelector('.live path').setAttribute('d', 'M'+pts.map(point).join('L'));
      };
      finish = () => {
        if (pts.length < 2 && mode === 'line') return render();
        if (pts.length === 1) pts.push(p);
        snap(); doc.push({ k:mode === 'line' ? 'poly' : 'free', pts, ink }); done();
      };
    }
    area.onpointerup = area.onpointercancel = m => {
      area.onpointermove = area.onpointerup = area.onpointercancel = null;
      if (m.type !== 'pointercancel' || moved || mode !== 'type') finish(m);
    };
  };
  area.onkeydown = e => {
    if (e.target !== area || tool !== 'type' || e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault(); e.stopPropagation();
    const last = doc.filter(s => s.k === 'text').sort((a,b) => b.y-a.y)[0];
    insert({ k:'text', x:last?.x || 1.2, y:last ? last.y+2.2 : 1, v:e.key }); dirty();
  };
  el.onkeydown = e => {
    if (!(e.ctrlKey || e.metaKey) || !['z','y'].includes(e.key.toLowerCase())) return;
    e.preventDefault(); e.stopPropagation();
    if (e.shiftKey || e.key.toLowerCase()==='y') history(redo,undo); else history(undo,redo);
  };
  $('.pack-tray').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    leave();
    const {use, tool:action, ink:color} = b.dataset;
    if (use) { selected = null; pick(use); area.focus({preventScroll:true}); }
    if (color != null) {
      ink = +color;
      if (selected) { snap(); selected.ink = ink; done(); }
      pick(tool === 'line' ? tool : 'pen');
    }
    if (action === 'undo') history(undo,redo);
    if (action === 'redo') history(redo,undo);
    if (action === 'clear' && doc.length) { snap(); doc.length = 0; done(); }
    if (action === 'sum' || action === 'graph') insert({ k:action, v:'' });
    if (action === 'pic') choose(photos, insert);
  };
  if (tick) tick.onclick = () => insert({ k:'tick', v:'' });
  if (title) {
    let first = true;
    title.onbeforeinput = () => { if (first) { snap(); first = false; } };
    title.oninput = dirty; title.onblur = () => { first = true; };
  }
  pick(touch && !book ? 'pen' : 'type'); render();
  for (const b of el.querySelectorAll('.pack-back button')) b.setAttribute('aria-disabled', true);
  const watch = new ResizeObserver(() => area.isConnected ? layout() : watch.disconnect()); watch.observe(area);
}
