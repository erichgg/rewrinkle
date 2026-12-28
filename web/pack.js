// A notebook page stores positions and its own work. Highlights and questions
// still belong to Learn. Opening an older save never converts or rewrites it.
import { state, app, esc, frame, showing, hint, modal, closeModal, save, call, apply } from './core.js';
import { pad, preview } from './pad.js';
import { articleOf, article, load, pulled, picture, packReview } from './learn.js';

const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const photo = p => ({ k:'pic', src:(p.dir || 'learn/img/') + p.file, alt:p.alt || p.file, v:p.caption || p.shows || '' });
const label = p => p.name || p.origin?.title || p.origin?.name || p.doc.find(s => s.v)?.v || 'Untitled page';
const words = p => [label(p), p.origin?.title, p.origin?.name, ...p.doc.flatMap(s =>
  [s.v, s.alt, s.source?.text, s.source?.note, s.source?.ask, s.source?.answer, s.source?.why])].join(' ').toLowerCase();

function pages(m) {
  const all = new Map();
  function page(id) {
    if (!all.has(id)) all.set(id, { id, t:0, name:'', doc:[], links:new Map() });
    return all.get(id);
  }
  for (const [key, item] of Object.entries(state.kept)) {
    const q = item.type === 'question' ? m.home[key.slice('question-'.length)] : null;
    const a = item.in || q?.article?.id;
    const id = item.type === 'pad' ? key : a ? 'book-article-'+a : q?.lesson ? 'book-lesson-'+q.lesson.id : 'book-'+key;
    const p = page(id);
    p.t = Math.max(p.t, item.t || 0);
    if (item.type === 'pad') {
      p.name = item.name || ''; p.doc = structuredClone(item.page || []);
      p.origin ||= articleOf(item.article) || m.home[item.lessonQuestion]?.lesson;
    } else {
      p.origin ||= articleOf(a) || q?.lesson;
      p.links.set(key,item);
      if (!p.origin && !p.name) p.name = a || item.ask || 'Saved note';
    }
  }
  for (const p of all.values()) {
    const linked = new Set();
    p.doc = p.doc.filter(s => !s.ref || p.links.has(s.ref));
    for (const s of p.doc) if (s.ref) { s.source = p.links.get(s.ref); linked.add(s.ref); }
    for (const [ref, source] of p.links) if (!linked.has(ref) && source.type !== 'article') p.doc.push({ k:source.type, ref, source });
    if (!state.kept[p.id] && p.origin?.photo) {
      const before = p.doc.findIndex(s => s.k === 'question');
      p.doc.splice(before < 0 ? p.doc.length : before, 0, photo(p.origin.photo));
    }
  }
  return [...all.values()].sort((a,b) => b.t-a.t);
}

// Keep a synchronous recovery copy during the debounce and until the write
// actually succeeds. WebView can close without waiting for a fetch to finish.
const journal = 'rewrinkle.backpack.pending';
let pending, writing, timer, status;
// Replay before core loads the database, so an immediate backup includes the last edit.
try {
  pending = JSON.parse(localStorage.getItem(journal));
  if (pending?.kept) {
    await call('patch', { kept: pending.kept });
    localStorage.removeItem(journal);
    pending = null;
  }
} catch { /* Storage may be disabled, or the next attempt may need to retry. */ }
function report(text, error = false) {
  if (!status?.isConnected) return;
  status.toggleAttribute('data-error', error);
  status.textContent = text;
}
function schedule(change) {
  pending = change; clearTimeout(timer);
  try {
    localStorage.setItem(journal, JSON.stringify(change));
    timer = setTimeout(flush, 550);
  } catch {
    report('Keep this window open until the page saves.');
    flush(); return;
  }
  report('Saving...');
}
function flush() {
  clearTimeout(timer);
  if (!pending) return Promise.resolve(true);
  if (writing) return writing;
  writing = (async () => {
    while (pending) {
      const patch = pending;
      await call('patch', patch); apply(patch);
      if (pending === patch) {
        try { localStorage.removeItem(journal); } catch { /* unavailable */ }
        pending = null; report('');
      }
    }
    return true;
  })().catch(() => {
    report('Not saved. Try again', true);
    return false;
  }).finally(() => { writing = null; });
  return writing;
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
addEventListener('beforeunload', e => {
  if (!pending) return;
  try { if (localStorage.getItem(journal) === JSON.stringify(pending)) return; } catch { /* no recovery copy */ }
  e.preventDefault(); e.returnValue = true;
});
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-go],[data-pack],[data-hit]');
  if (!pending || !b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (await flush()) { if (b.isConnected) b.click(); }
  else if (!status?.isConnected) backpack();
}, true);

let last;
export async function backpack(open) {
  const content = await load();
  if (!await flush()) {
    modal('<h2>Your page hasn’t saved</h2><p>The changes are still here.</p><button data-do="retry">Try again</button>', {
      retry: () => { closeModal(); backpack(open); }
    });
    return;
  }
  const m = picture(), list = pages(m);
  const photos = [...new Map([...content.articles, ...content.courses.flatMap(c => c.lessons), ...pulled]
    .filter(a => a.photo?.file).map(a => [a.photo.file, photo(a.photo)])).values()];
  showing(() => backpack(last));
  frame('pack', `<main class="pack-book"><aside class="pack-index">
    <h1><span>Backpack</span><button data-new aria-label="New page" ${hint('New page', 'Start a blank page')}>${icon('M12 5v14M5 12h14')}</button></h1>
    <label>${icon('M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12M15 15l5 5')}<input type="search" placeholder="Find a page" aria-label="Find a page"></label>
    <div class="pack-list scrolls"></div></aside><section class="pack-desk"></section></main>`);
  const $ = sel => app.querySelector(sel), desk = $('.pack-desk'), leaves = $('.pack-list'), search = $('.pack-index input');
  const blank = !list.length;
  function index() {
    const q = search.value.trim().toLowerCase();
    leaves.innerHTML = list.filter(p => !q || words(p).includes(q)).map(p =>
      `<button data-page="${esc(p.id)}" ${p.id === last ? 'aria-current="page"' : ''}><span>${preview(p.doc)}</span><b>${esc(label(p))}</b></button>`).join('') || '<p>No matches</p>';
    if (blank && list.length < 2) leaves.insertAdjacentHTML('beforeend', '<p class="pack-empty">Highlight a passage or save a question while you learn, and it gets its own page here.</p>');
  }
  function show(p, fresh = false) {
    last = p?.id; index();
    const id = p.id, a = articleOf(p.origin?.id);
    desk.innerHTML = `<div class="pack-head">
      <input aria-label="Page name" placeholder="${esc(p.origin?.title || p.origin?.name || 'Untitled page')}" value="${esc(p.name)}" autocomplete="off">
      ${a ? '<button data-read>Open the article</button>' : ''}
      <button data-quiz>${icon('M8 4h11v13H8zM5 7v13h11')}Quiz me on this</button>
      <button data-tick aria-label="Tick list" ${hint('Tick list', 'Add an item. Press Enter for another.')}>${icon('M3 6l2 2 4-5M12 6h9M3 16l2 2 4-5M12 16h9')}</button>
      <button data-remove aria-label="Take out page" ${hint('Take out page', 'Remove this page and its contents')}>${icon('M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7')}</button>
      <button class="pack-status" aria-live="polite"></button>
    </div><div class="pack-sheet"></div>`;
    const title = $('.pack-head input'), quiz = $('[data-quiz]'), back = () => backpack(id);
    status = $('.pack-status'); status.onclick = flush;
    const questions = () => {
      const ids = p.doc.filter(s => s.k === 'question').map(s => s.ref.slice('question-'.length));
      return (ids.length ? ids : a?.questions.map(q => q.id) || []).filter(k => m.home[k] && !m.flagged.has(k));
    };
    const update = () => {
      quiz.hidden = !questions().length;
      title.style.width = Math.max(10, (title.value || title.placeholder).length + 1) + 'ch';
    };
    function changed() {
      p.name = title.value; update();
      const kept = {}, refs = new Map();
      const page = p.doc.filter(s => s.source || s.v?.trim() || s.k === 'pic' || s.v == null).map(({ source, ...s }) => {
        if (source) refs.set(s.ref,source);
        return s;
      });
      for (const [key, old] of p.links) {
        if (old.type === 'article') continue;
        const value = refs.get(key) || null;
        if (value !== state.kept[key] || pending?.kept?.[key] !== undefined) kept[key] = value;
      }
      kept[id] = { ...state.kept[id], type:'pad', name:p.name, t:p.t, page, article:a?.id,
        lessonQuestion: a ? undefined : p.origin?.questions?.[0]?.id };
      schedule({ kept }); index();
    }
    if (a) $('[data-read]').onclick = async () => { if (await flush()) article(a.id, p.doc.find(s => s.k === 'mark')?.ref || null, back); };
    quiz.onclick = async () => { if (await flush()) packReview(questions(), back); };
    $('[data-remove]').onclick = () => modal(`<h2>Take out this page?</h2><p>This also removes its highlights, notes and saved questions.</p>
      <div class="actions"><button data-do="yes">Take out</button><button data-do="no">Cancel</button></div>`, {
      no:closeModal, yes:async () => {
        if (!await flush()) return closeModal();
        const kept = Object.fromEntries([id,...p.links.keys()].map(k => [k,null]));
        if (await save({kept})) { closeModal(); backpack(); }
      }
    });
    update(); pad($('.pack-sheet'), p.doc, { changed, photos, title, tick:$('[data-tick]') });
    if (fresh) { changed(); title.focus(); }
    leaves.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  // An empty backpack opens on a page you can already use. It's kept once something's on it.
  if (blank) { const t = Date.now(); list.push({ id:'pad-'+t, name:'', t, doc:[], links:new Map() }); }
  search.oninput = () => {
    index();
    if (!search.value) leaves.querySelector('[aria-current]')?.scrollIntoView({ block:'nearest', inline:'nearest' });
  };
  search.onkeydown = e => { if (e.key === 'Enter') leaves.querySelector('button')?.click(); };
  leaves.onclick = async e => {
    const b = e.target.closest('[data-page]'); if (!b || b.dataset.page === last) return;
    if (await flush()) show(list.find(p => p.id === b.dataset.page));
  };
  $('[data-new]').onclick = async () => {
    if (!await flush()) return;
    search.value = '';
    const t = Date.now(), p = { id:'pad-'+t, name:'', t, doc:[], links:new Map() };
    list.unshift(p); show(p,true);
  };
  show(list.find(p => p.id === (typeof open === 'string' ? open : last)) || list[0]);
}
