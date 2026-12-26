// The backpack: highlights, notes, saved articles and questions, and sketch pads, in one drawer you can open from any screen.
import { state, save, app, layer, esc, modal, closeModal, go } from './core.js';
import { pad } from './pad.js';
import { articleOf, article, load } from './learn.js';

const KINDS = [['all', 'Everything'], ['mark', 'Highlights'], ['article', 'Articles'], ['question', 'Questions'], ['pad', 'Sketch pads']];
let kind = 'all', find = '';
export const keep = (id, item) => save({ kept: { [id]: item } });
const date = t => new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
const from = articleOf;
const words = i => [i.text, i.note, i.name, i.ask, i.answer, from(i.in)?.title, ...(i.page || []).map(s => s.v)].join(' ').toLowerCase();

export async function backpack(open) {
  await load();
  if (typeof open === 'string' && state.kept[open]) return page(open);
  const all = Object.entries(state.kept).sort((a, b) => b[1].t - a[1].t), count = k => all.filter(([, i]) => k === 'all' || i.type === k).length;
  const row = ([id, i]) => {
    const a = from(i.in), b = { mark: `<blockquote>${esc(i.text)}</blockquote>${i.note ? `<p>${esc(i.note)}</p>` : ''}`, article: `<h3>${esc(a?.title || 'An article')}</h3><p>${esc(a?.hook || '')}</p>`, question: `<h3>${esc(i.ask)}</h3><p>${esc(i.answer)}</p>`, pad: `<h3>${esc(i.name || 'Sketch pad')}</h3><p>${esc((i.page || []).filter(s => s.v).map(s => s.v).join(', ').slice(0, 90))}</p>` }[i.type];
    return `<li><button class="open" data-do="open" data-id="${esc(id)}">${b}<small>${a && i.type === 'mark' ? `${esc(a.title)}, ` : ''}${date(i.t)}</small></button><button class="cross" data-do="drop" data-id="${esc(id)}" aria-label="Take it out">Take out</button></li>`;
  };
  const show = () => all.filter(([, i]) => (kind === 'all' || i.type === kind) && words(i).includes(find.toLowerCase()));
  const list = () => show().map(row).join('') || `<li class="none">${all.length ? 'Nothing matches.' : 'Highlight a line in an article, save an article or a question, or start a sketch pad, and it\'s kept here.'}</li>`;
  modal(`<div class="pack-top"><h2>Backpack</h2><button class="plain" data-do="pad">New sketch pad</button><button class="plain" data-do="shut">Close</button></div>${all.length ? `<div class="chips">${KINDS.filter(([k]) => k === 'all' || count(k)).map(([k, n]) => `<button data-do="kind" data-k="${k}" aria-pressed="${k === kind}">${n} ${count(k)}</button>`).join('')}</div>${all.length > 6 ? `<input id="look" placeholder="Search your backpack" aria-label="Search your backpack" value="${esc(find)}" autocomplete="off">` : ''}` : ''}<ul class="kept">${list()}</ul>`, {
    shut: closeModal, kind: b => { kind = b.dataset.k; backpack(); },
    pad: () => page(`pad-${Date.now()}`),
    open: b => act(b), drop: b => act(b),
  }, closeModal, 'drawer');
  const act = async b => {
    const id = b.dataset.id, i = state.kept[id]; if (!i) return;
    if (b.dataset.do === 'drop') { if (await save({ kept: { [id]: null } })) { backpack(); undo(id, i); } return; }
    if (i.type === 'pad') return page(id);
    if (i.type === 'question') return modal(`<h2>${esc(i.ask)}</h2><p class="lead">${esc(i.answer)}</p><p>${esc(i.why || '')}</p><div class="actions"><button class="go" data-do="back">Back to the backpack</button></div>`, { back: () => backpack() }, () => backpack(), 'drawer');
    closeModal(); article(i.in, i.type === 'mark' ? id : null);
  };
  const look = document.getElementById('look');
  if (look) look.oninput = () => { find = look.value; const ul = layer.querySelector('.kept'); ul.innerHTML = list(); ul.querySelectorAll('[data-do]').forEach(b => b.onclick = () => act(b)); };
}
function undo(id, item) {
  layer.querySelector('.dialog').insertAdjacentHTML('beforeend', '<p class="undo">Taken out. <button class="src-link">Put it back</button></p>');
  layer.querySelector('.undo button').onclick = async () => { if (await save({ kept: { [id]: item } })) backpack(); };
}
// A sketch pad by itself, saved a moment after you stop.
function page(id) {
  const old = state.kept[id], doc = JSON.parse(JSON.stringify(old?.page || [])); let wait, last = JSON.stringify(doc), name = old?.name || '';
  const put = async () => { clearTimeout(wait); const now = JSON.stringify(doc) + name; if (now === last || (!doc.length && !old && !name)) return; last = now; await save({ kept: { [id]: { type: 'pad', name, ...(old?.from && { from: old.from }), page: JSON.parse(JSON.stringify(doc)), t: old?.t || Date.now() } } }); };
  const out = async () => { await put(); backpack(); };
  modal(`<div class="pack-top"><input id="name" aria-label="Name" placeholder="Name this pad" value="${esc(name)}" autocomplete="off"><button class="plain" data-do="out">Back to the backpack</button></div><div class="big-pad"></div>`, { out }, out, 'drawer wide');
  pad(layer.querySelector('.big-pad'), doc, { changed: () => { clearTimeout(wait); wait = setTimeout(put, 700); } });
  document.getElementById('name').oninput = e => { name = e.target.value; clearTimeout(wait); wait = setTimeout(put, 700); };
}
