// The Learn screens: the page itself, a course, an article, the lesson player, reviews, and the starting check.
import { settle } from './marks.js';
import { state, save, app, esc, frame, modal, closeModal, inModal, sound, showing, go as to, openLink, testing, call, hideTip, term, findable } from './core.js';
import { mind } from './mind.js';
import { asRecall, drill } from './path.js';
import { pad } from './pad.js';
import { math, rules, say, seed, open, openTouched, way, standing, subject, nextUp, table, withMath } from './levels.js';
import { touch, W } from './touch.js';

export let content = null, pulled = [], nine = []; let player = null, spots = {};
export const playing = p => { player = p; };
export const list = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
// Lessons and our own articles, the articles pulled from Wikipedia, the nine subjects, and where each photo's subject sits in its frame.
export async function load() {
  if (content) return content;
  const [ours, read, subjects, focus] = await Promise.all([call('learn'), list('read/index.json'), list('learn/subjects.json'), list('learn/focus.json')]);
  // An article from Wikipedia is its words, not ours, and the page says so. It has no questions of ours.
  pulled = (read?.articles || []).map(a => ({ ...a, pulled: true, questions: [], photo: a.photo && { ...a.photo, dir: 'read/img/' } }));
  nine = subjects || []; spots = focus || {};
  content = ours;
  await openTouched();
  return content;
}
// A crop keeps the photo's subject in view: each photo's focus point is how far across and down it sits, from 0 to 1.
// A photo pulled from Wikipedia with no point saved leans to its upper third, where a face or a peak usually is.
export const focus = p => { const f = p?.focus || spots[(p?.dir ? 'read/' : '') + p?.file] || (p?.dir ? [.5, .3] : null); return f ? `object-position:${f[0] * 100}% ${f[1] * 100}%` : ''; };
// Which of the nine subjects a course or article belongs to.
export const NINE = { Space: 'space', Earth: 'space', Life: 'biology', Mind: 'biology', Light: 'physics', Matter: 'chemistry', Math: 'math', Physics: 'physics', Chemistry: 'chemistry', Biology: 'biology', History: 'history', Geography: 'geography', Reading: 'reading', Writing: 'writing' };
export const picture = () => mind(withMath(content), state.learn, state.settings.learn);
export const learning = () => player;
export const HUE = Object.fromEntries(['Space', 'Life', 'Earth', 'Light', 'Matter', 'Mind'].map(s => [s, `var(--${s})`]));
const hue = s => HUE[s] ? `--c:var(--${s});--on:var(--${s}-on)` : `--c:var(--${NINE[s] || (nine.some(x => x.id === s) ? s : 'space')});--on:var(--on-c)`;
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
export const add = (...events) => save({ learn: events.map((e, i) => ({ t: Date.now() + i, ...e })) });
const set = change => save({ settings: { learn: { ...state.settings.learn, ...change } } });
export const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const when = days => days <= 0 ? 'today' : days === 1 ? 'tomorrow' : days < 7 ? new Date(Date.now() + days * 864e5).toLocaleDateString('en-US', { weekday: 'long' }) : new Date(Date.now() + days * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

export const photo = (p, credit = true) => p ? `<figure class="photo"><img src="${p.dir || 'learn/img/'}${esc(p.file)}" alt="${esc(p.alt)}" style="${focus(p)}">${credit ? `<figcaption>${esc(p.caption || p.shows || '')}${p.drawn ? ' Drawn, not a photo.' : ''} <button class="src-link" data-open="${esc(p.url)}">${esc(p.by)}, ${esc(p.license)}</button></figcaption>` : ''}</figure>` : '';
// Decision: sources stay folded behind one small link, so they're there without getting in the way.
const backing = list => !list?.length ? '' : `<details class="from"><summary>Sources</summary><ul>${list.filter((x, n) => list.findIndex(y => y.url === x.url && y.quote === x.quote) === n).map(x => `<li><button class="src-link" data-open="${esc(x.url)}">${esc(x.name)}</button><q>${esc(x.quote)}</q></li>`).join('')}</ul></details>`;
const sources = (list, id) => !list?.length ? '' : `<div class="sources">${backing(list)}${id ? `<button class="src-link" data-keep="${esc(id)}">${state.kept[`question-${id}`] ? 'In your backpack' : 'Keep this'}</button><button class="src-link flag" data-flag="${esc(id)}">This looks wrong</button>` : ''}</div>`;
const thumb = up => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" ${up ? '' : 'style="rotate:180deg"'}><path d="M7 10.500 11 3c1.700 0 2.800 1.200 2.500 2.900L13 9.500h5.300c1.400 0 2.400 1.300 2 2.600l-1.900 6.400c-.3 1-1.100 1.500-2.100 1.500H7zM3 10.500h4V20H3z"/></svg>`;
const votes = (a, m) => [1, -1].map(v => `<button class="vote" data-vote="${v}" data-article="${a.id}" aria-pressed="${m.votes[a.id]?.v === v}" aria-label="${v > 0 ? 'More like this' : 'Less like this'}" data-tip="${v > 0 ? 'More like this' : 'Less like this'}">${thumb(v > 0)}</button>`).join('');

// Links open in your normal browser. "This looks wrong" takes a question out.
app.addEventListener('click', async e => {
  const link = e.target.closest('[data-open]'), flag = e.target.closest('[data-flag]'), keep = e.target.closest('[data-keep]'), vote = e.target.closest('[data-vote]');
  if (link) openLink(link.dataset.open);
  if (keep) { const id = keep.dataset.keep, q = [...content.courses.flatMap(c => c.lessons), ...content.articles].flatMap(x => x.questions).find(q => q.id === id), k = `question-${id}`, on = !state.kept[k]; if (q && await save({ kept: { [k]: on ? { type: 'question', in: picture().home[id]?.article?.id, ask: q.ask, answer: q.options ? q.options[q.answer] : q.answer, why: q.why, t: Date.now() } : null } })) keep.textContent = on ? 'In your backpack' : 'Keep this'; }
  // Lesson and article questions can be brought back from Progress. Test questions can't.
  const gone = flag && (content && [...content.courses.flatMap(c => c.lessons), ...content.articles].some(x => x.questions.some(q => q.id === flag.dataset.flag)) ? 'It won\'t come up again unless you bring it back.' : 'It won\'t come up again.');
  if (flag) modal(`<h2>What looks wrong?</h2><textarea rows="3" aria-label="What looks wrong" placeholder="Optional. What did you expect it to say?"></textarea><p>${gone}</p><div class="actions"><button class="go" data-do="yes">Take it out</button><button data-do="no">Cancel</button></div>`, {
    yes: async () => { const note = document.querySelector('#layer textarea').value.trim(); if (await add({ k: 'flag', q: flag.dataset.flag, note })) { closeModal(); flag.replaceWith(`Taken out. ${gone}`); } }, no: closeModal });
  if (vote) { const v = +vote.dataset.vote, now = vote.getAttribute('aria-pressed') === 'true' ? 0 : v; if (await add({ k: 'vote', id: vote.dataset.article, v: now })) $$(`[data-article="${vote.dataset.article}"]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset.vote === now)); }
});

/* The Learn page */
// The next lesson is the one you left halfway, then the next in the course you were last in, then the first course you've started or could.
function nextLesson(m) {
  const at = state.settings.learn?.at, open = c => c.lessons.find(l => { const s = m.lessonState(l); return s.again || (!s.done && !s.knew); });
  const half = at && content.courses.flatMap(c => c.lessons.map(l => [c, l])).find(([, l]) => l.id === at.lesson);
  if (half) return half;
  const last = Object.values(m.done).sort((a, b) => b.t - a.t).map(e => content.courses.find(c => c.lessons.some(l => l.id === e.id))).filter(Boolean);
  const c = [state.settings.learn?.course && content.courses.find(x => x.id === state.settings.learn.course), ...last, ...content.courses].find(c => c && m.want(c.subject) && open(c));
  return c ? [c, open(c)] : null;
}
// Said wherever a review starts, because recalling an answer does more than reading it again.
export const RECALL = 'Answer from memory before you look. That\'s what makes it stick.';
const bands = id => `<span class="bands">${standing(id).bands.map(v => `<u><i style="width:${v * 100}%"></i></u>`).join('')}</span>`;
// A photo with a small copy lets a phone take the small one. Ours are 360 and 1280 wide. A pulled one is 500, and its full copy says its own width.
export const img = (p, sizes) => { const d = p.dir || 'learn/img/'; return `<img src="${d}${esc(p.small || p.file)}" ${p.small ? `srcset="${d}${esc(p.small)} ${p.dir ? 500 : 360}w, ${d}${esc(p.file)} ${p.w || 1280}w" sizes="${sizes}"` : ''} alt="${esc(p.alt || '')}" style="${focus(p)}">`; };
// Today's reading, in order: one of ours if there is one, then the ones from Wikipedia, a new one each day. One you read on an earlier day goes to the back.
export const reading = m => {
  const on = t => new Date(t).toDateString(), today = on(Date.now()), turn = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), n = pulled.length;
  const old = new Set(state.learn.filter(e => e.k === 'read' && on(e.t) !== today).map(e => e.id));
  return [m?.today, ...pulled.map((a, i) => [a, (i - turn % n + n) % n]).sort((x, y) => old.has(x[0].id) - old.has(y[0].id) || x[1] - y[1]).map(x => x[0])].filter(Boolean);
};
// What comes next, as Home and Learn show it: a lesson you left halfway, then the next thing in the subject you were last in, then any lesson.
export const upNext = m => state.settings.learn?.at?.lesson ? lessonUp(m) : nextUp(m) || lessonUp(m);
function lessonUp(m) {
  const up = nextLesson(m); if (!up) return null;
  const [c, l] = up, s = m.lessonState(l), name = nine.find(x => x.id === NINE[c.subject])?.name || c.name;
  return { id: l.id, where: name, unit: c.name, n: c.lessons.indexOf(l), all: c.lessons.length, photo: l.photo, title: l.name, text: l.hook, go: state.settings.learn?.at?.lesson === l.id ? 'Carry on' : s.again && s.done ? 'Go over it again' : 'Start the lesson', act: () => lesson(l.id) };
}
export async function learn() {
  await load();
  player = null;
  const m = picture(), up = upNext(m), a = reading(m)[0], due = m.reviewsLeft;
  screenIs(learn);
  frame('learn', `<main class="learning shelf9"><div class="upnext">
      ${up ? `<button id="go"><small>${up.go === 'Carry on' ? 'Carry on' : `Next in ${esc(up.where)}`}</small><b>${esc(up.title)}</b></button>` : ''}${a ? `<button id="art"><small>${m.readToday ? 'Today\'s article, read' : 'Today\'s article'}</small><b>${esc(a.title)}</b></button>${a === m.today && !m.readToday ? '<button class="plain" id="pass">Another one</button>' : ''}` : ''}
      ${due ? `<button id="rev"><small>${term('review', 'Review', true)}</small><b>${plural(due, 'question')} due</b><span>${RECALL}</span></button>` : m.memory.length ? `<button id="rev"><small>${term('review', 'Review', true)}</small><b>Nothing due. Next ${nextDue(m)}</b></button>` : ''}<span class="gap"></span><button class="plain" id="topics">Choose what you learn</button></div>
    <div class="talls">${nine.map(s => `<button class="tall" data-subject="${s.id}" style="--c:var(--${s.id})">${img(s.photo, '(max-width: 800px) 110px, 45vw')}<span class="n"><b>${esc(s.name)}</b><i>${standing(s.id).at}</i>${bands(s.id)}</span></button>`).join('')}</div></main>`);
  if (up) $('#go').onclick = up.act;
  if (a) $('#art').onclick = () => article(a.id);
  if ($('#rev')) $('#rev').onclick = due ? review : () => views('learning');
  $('#topics').onclick = topics;
  if ($('#pass')) $('#pass').onclick = async () => { if (await add({ k: 'pass', id: a.id })) learn(); };
}
export const nextDue = m => when(Math.max(1, Math.min(...m.memory.filter(c => !c.flagged).map(c => c.due > 0 ? c.due : 1))));
const screenIs = showing;
addEventListener('keydown', e => { if (player && !inModal() && e.key !== 'Escape') player.key(e); });

findable.push(() => [...nine.map(s => ({ name: s.name, kind: 'Subject', open: () => subject(s.id) })), ...(content?.courses || []).flatMap(c => c.lessons.map(l => ({ name: l.name, kind: `Lesson in ${nine.find(x => x.id === NINE[c.subject])?.name || c.name}`, open: () => unitOf(l.id) }))), ...(math && to.practice ? way().subjects.find(x => x.id === 'math')?.units.flatMap(u => u.parts.map(p => ({ name: math.skills.find(k => k.id === p.skill).name, kind: 'Math practice', open: () => to.practice(p.skill) }))) || [] : []), ...[...(content?.articles || []), ...pulled].map(a => ({ name: a.title, kind: 'Article', open: () => article(a.id) }))]);

/* What you want more or less of, and what's missing */
export function topics() {
  const s = state.settings.learn || {}, subjects = [...new Set([...content.courses, ...content.articles].map(x => x.subject))].sort(), wishes = state.learn.filter(e => e.k === 'wish');
  modal(`<h2>Choose what you learn</h2>${subjects.map(x => `<div class="setting"><span><i class="lamp" style="${hue(x)}"></i> ${x}</span><div class="pick">${[['more', 'More'], ['', 'Normal'], ['less', 'Less'], ['off', 'Off']].map(([v, n]) => `<button data-do="set" data-s="${x}" data-v="${v}" aria-pressed="${(s.subjects?.[x] || '') === v}">${n}</button>`).join('')}</div></div>`).join('')}
    <div class="wish"><label for="wish">Something else you want to learn</label><div><input id="wish" autocomplete="off" placeholder="A topic, or a question you've always had"><button data-do="wish">Add</button></div>${wishes.length ? `<p>On your list: ${wishes.map(w => esc(w.text)).join(', ')}</p>` : '<p>It\'s saved to your list.</p>'}</div><div class="actions"><button class="go" data-do="done">Done</button></div>`, {
    set: async b => { if (await set({ subjects: { ...s.subjects, [b.dataset.s]: b.dataset.v } })) topics(); },
    wish: async () => { const text = document.getElementById('wish').value.trim(); if (text && await add({ k: 'wish', text })) topics(); },
    done: () => { closeModal(); learn(); },
  }, () => { closeModal(); learn(); });
}

/* The unit a lesson belongs to, open on its subject's page. */
export async function unitOf(id) {
  const c = content.courses.find(x => x.lessons.some(l => l.id === id)), at = NINE[c.subject];
  await open(at); const u = way().subjects.find(x => x.id === at)?.units.find(u => u.unit.lessons.includes(id));
  return subject(at, null, u?.unit.id);
}

/* An article. Select any words to highlight them, then add a note if you like. Both are kept in the backpack. */
export const articleOf = id => content?.articles.find(x => x.id === id) || pulled.find(x => x.id === id);
export async function article(id, at, back = learn) {
  await load();
  const a = articleOf(id); if (!a) return back();
  // A pulled article's words: its opening, then the sections kept. Older files are the sections alone.
  // Its own file also holds where it came from and the photo's full credit, which the list on Home leaves out to stay small.
  if (!a.body) { const b = await list(`read/a/${id}.json`) || []; a.body = Array.isArray(b) ? b : [{ text: b.intro || [] }, ...(b.rest || [])]; if (b.source) a.source = b.source; if (b.photo) a.photo = { ...a.photo, ...b.photo, dir: 'read/img/' }; }
  if (a.pulled && !a.source) return back();
  const m = picture(), q = a.questions.find(x => x.id === a.guess), read = state.learn.some(e => e.k === 'read' && e.id === id), box = `article-${id}`;
  // Decision: which articles open with a guess is settled by chance, so "How you learn" can tell whether guessing helps you.
  const guess = !a.pulled && !read && !at && back === learn && m.guesses(id), gloss = t => (Array.isArray(a.words) ? a.words : []).reduce((s, [w, x]) => s.replace(new RegExp(`\\b${w}\\b`, 'i'), k => `<span class="gloss" tabindex="0" data-tip="${esc(x)}">${k}</span>`), esc(t));
  const paras = a.body.flatMap(b => b.text); let n = 0;
  const page = () => {
    player = null; n = 0; screenIs(page);
    frame('learn', `<main class="learning reader ${a.photo ? '' : 'bare'}" style="${hue(a.subject)}"><article>${a.pulled ? '<p class="mute from-wiki">From Wikipedia</p>' : ''}<h1>${esc(a.title)}</h1>${a.body.map(b => `${b.h ? `<h2>${esc(b.h)}</h2>` : ''}${b.text.map(t => `<p data-p="${n++}">${gloss(t)}</p>`).join('')}${photo(b.photo)}`).join('')}
      <p class="mute">${a.pulled ? `From Wikipedia: <button class="src-link ${a.source.title.length < 3 ? 'wee' : ''}" data-open="${esc(a.source.version || a.source.url)}">${esc(a.source.title)}</button>, as it read on ${new Date(a.source.date + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}, and shortened. Written by Wikipedia's contributors, and shared under their license, CC BY-SA 4.0.` : `Adapted from <button class="src-link" data-open="${esc(a.source.url)}">${esc(a.source.title)}</button> by Wikipedia contributors, and shared under the same license, CC BY-SA 4.0.`}</p>${backing(a.body.flatMap(b => b.sources || []))}<div class="row"><button class="go" id="done">${read || a.pulled ? 'Done reading' : 'Done reading, ask me'}</button><button class="plain" id="keep">${state.kept[box] ? 'Saved' : 'Save it'}</button>${votes(a, picture())}</div></article><aside>${photo(a.photo)}<div class="margin"></div></aside></main><div class="bubble" hidden></div>`);
    $('#done').onclick = async () => { if (read) return back(); if (await add({ k: 'read', id })) a.pulled ? back() : run({ title: a.title, subject: a.subject, steps: a.questions.map(q => ({ do: 'ask', q: q.id })), questions: a.questions, as: 'article', photo: a.photo, leave: learn, end: r => finish({ title: a.title, subject: a.subject, r, photo: a.photo, next: learn }) }); };
    $('#keep').onclick = async e => { const on = !state.kept[box]; if (await save({ kept: { [box]: on ? { type: 'article', in: id, t: Date.now() } : null } })) e.target.textContent = on ? 'Saved' : 'Save it'; };
    marks(); scrollTo(0, 0); if (at) { $(`mark[data-mark="${at}"]`)?.scrollIntoView({ block: 'center' }); at = null; }
  };
  const mine = () => Object.entries(state.kept).filter(([, i]) => i.type === 'mark' && i.in === id).map(([k, i]) => [k, { ...i, at: settle(paras, i) }]).sort((x, y) => x[1].at[0] - y[1].at[0] || x[1].at[1] - y[1].at[1]);
  const marks = () => {
    n = 0; $$('[data-p]').forEach((p, i) => p.innerHTML = gloss(paras[i]));
    for (const [k, i] of mine()) paint($(`[data-p="${i.at[0]}"]`), i.at[1], i.at[2], k, i.note);
    $('.margin').innerHTML = mine().filter(([, i]) => i.note).map(([k, i]) => `<button data-note="${k}"><i>${esc(i.text.length > 60 ? i.text.slice(0, 58).trim() + '…' : i.text)}</i>${esc(i.note)}</button>`).join('') || '<p class="mute">Select any words to highlight them or write a note.</p>';
    $$('.margin [data-note]').forEach(b => b.onclick = () => { $(`mark[data-mark="${b.dataset.note}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); note(b.dataset.note); });
    $$('mark[data-mark]').forEach(x => x.onclick = e => { if (getSelection().isCollapsed) { e.stopPropagation(); bubble(x, x.dataset.mark); } });
  };
  // Wraps a stretch of a paragraph, even where it crosses a word that has an explanation.
  const paint = (p, from, to, k, noted) => {
    if (!p) return; const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), bits = []; let pos = 0;
    while (walk.nextNode()) { const t = walk.currentNode, l = t.length; if (pos < to && pos + l > from) bits.push([t, Math.max(0, from - pos), Math.min(l, to - pos)]); pos += l; }
    for (const [t, x, y] of bits) { const r = document.createRange(); r.setStart(t, x); r.setEnd(t, y); const e = document.createElement('mark'); e.dataset.mark = k; if (noted) e.dataset.tip = noted; r.surroundContents(e); }
  };
  const chosen = () => {
    const s = getSelection(); if (s.isCollapsed || !s.rangeCount) return null;
    const r = s.getRangeAt(0), p = e => (e.nodeType === 1 ? e : e.parentElement)?.closest('[data-p]'), a1 = p(r.startContainer), b1 = p(r.endContainer); if (!a1) return null;
    const pre = document.createRange(); pre.selectNodeContents(a1); pre.setEnd(r.startContainer, r.startOffset);
    const full = a1.textContent, letter = /[\p{L}\p{N}'’-]/u; let from = pre.toString().length, to = a1 === b1 ? from + r.toString().length : full.length; // One paragraph at a time, and whole words.
    while (from < to && !letter.test(full[from])) from++; while (from && letter.test(full[from - 1]) && letter.test(full[from])) from--; while (to < full.length && letter.test(full[to]) && letter.test(full[to - 1])) to++;
    const text = full.slice(from, to);
    const lead = text.length - text.trimStart().length; return text.trim() ? { at: [+a1.dataset.p, from + lead, from + text.trimEnd().length], text: text.trim(), rect: r.getBoundingClientRect() } : null;
  };
  const place = (b, r) => { b.hidden = false; b.style.left = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left + r.width / 2 - b.offsetWidth / 2)) + 'px'; b.style.top = Math.max(8, Math.min(innerHeight - b.offsetHeight - 80, r.top > 60 ? r.top - b.offsetHeight - 8 : r.bottom + 8)) + 'px'; };
  const bubble = (el, k) => { const b = $('.bubble'), i = state.kept[k]; b.innerHTML = `<button data-b="note">${i.note ? 'Change the note' : 'Add a note'}</button><button data-b="off">Remove</button>`; place(b, el.getBoundingClientRect()); b.onclick = async e => { const w = e.target.dataset.b; b.hidden = true; if (w === 'note') note(k); if (w === 'off' && await save({ kept: { [k]: null } })) marks(); }; };
  const pickUp = async withNote => {
    const c = chosen(); if (!c) return; let { at: [p, from, to2] } = c;
    // Touching highlights join into one, and keep every note.
    const touch = mine().filter(([, i]) => i.at[0] === p && i.at[1] <= to2 && i.at[2] >= from), notes = touch.map(([, i]) => i.note).filter(Boolean).join(' '); from = Math.min(from, ...touch.map(([, i]) => i.at[1])); to2 = Math.max(to2, ...touch.map(([, i]) => i.at[2]));
    const k = `mark-${Date.now()}`; getSelection().removeAllRanges(); $('.bubble').hidden = true;
    if (await save({ kept: { ...Object.fromEntries(touch.map(([o]) => [o, null])), [k]: { type: 'mark', in: id, at: [p, from, to2], text: $(`[data-p="${p}"]`).textContent.slice(from, to2), note: notes, t: Date.now() } } })) { marks(); if (withNote) note(k); }
  };
  const note = k => { const i = state.kept[k]; modal(`<h2>Your note</h2><blockquote>${esc(i.text)}</blockquote><textarea rows="4" aria-label="Your note">${esc(i.note || '')}</textarea><div class="actions"><button class="go" data-do="yes">Save</button><button data-do="no">Cancel</button></div>`, { yes: async () => { const text = document.querySelector('#layer textarea').value.trim(); if (await save({ kept: { [k]: { ...i, note: text } } })) { closeModal(); marks(); } }, no: closeModal }); document.querySelector('#layer textarea').focus(); };
  selecting = () => { const b = $('.bubble'); if (!b || !$('.reader')) return; const c = chosen(); if (!c) { b.hidden = true; return; } b.innerHTML = '<button data-b="mark">Highlight</button><button data-b="note">Write a note</button>'; b.onclick = e => { if (e.target.dataset.b) pickUp(e.target.dataset.b === 'note'); }; place(b, c.rect); };
  guess ? run({ title: a.title, subject: a.subject, steps: [{ do: 'guess', q: q.id }], questions: a.questions, as: 'article', photo: a.photo, leave: learn, end: page }) : page();
}
let selecting = () => {};
app.addEventListener('pointerdown', e => { if (e.target.closest('.bubble')) e.preventDefault(); });
app.addEventListener('pointerup', e => { if (!e.target.closest('.bubble')) setTimeout(selecting, 0); });
app.addEventListener('keyup', e => { if (e.shiftKey || e.key === 'Shift') selecting(); });

/* A lesson */
export function lesson(id) {
  const c = content.courses.find(x => x.lessons.some(l => l.id === id)), l = c.lessons.find(x => x.id === id), m = picture(), s = m.lessonState(l), at = state.settings.learn?.at;
  const again = s.again && s.done, first = l.steps[0], rest = l.steps.slice(1);
  const missed = l.questions.filter(q => { const h = m.memory.find(x => x.id === q.id); return h && !h.ok; });
  const steps = again ? [...l.again, ...(missed.length ? missed : l.questions.slice(0, 3)).map(q => ({ do: 'ask', q: q.id }))] : m.guesses(id) ? [first, ...rest] : rest;
  run({
    title: l.name, subject: c.subject, steps, questions: l.questions, as: 'lesson', photo: l.photo, from: !again && at?.lesson === id && at.n === steps.length ? at.step : 0,
    moved: step => set({ at: again ? null : { lesson: id, step, n: steps.length }, course: c.id }),
    leave: () => unitOf(id),
    end: async r => {
      await set({ at: null, course: c.id }); await add(again ? { k: 'again', id } : { k: 'lesson', id, right: r.right, n: r.n });
      const up = upNext(picture());
      finish({ title: l.name, subject: c.subject, r, photo: l.photo, next: up && up.id !== id ? up.act : learn, nextName: up && up.id !== id ? `Next: ${up.title}` : 'Back to Learn', also: () => unitOf(id) });
    },
  });
}

/* Reviews */
// A backpack review uses the same questions, history and grading as today's queue.
export function packReview(ids, back) {
  const m = picture(), list = ids.filter(id => m.home[id] && !m.flagged.has(id)).map(id =>
    ({ ...m.home[id], id, history: m.memory.find(c => c.id === id)?.history || [] }));
  if (list.length) askAgain(list, back);
  else back();
}
export function review() {
  const m = picture(), list = m.queue.slice(0, m.reviewsLeft);
  if (!list.length) return learn();
  askAgain(list, learn);
}
function askAgain(list, back) {
  run({ title: 'Review', subject: list[0].subject, steps: list.map(c => ({ do: 'ask', q: c.id, from: c.name, subject: c.subject, history: c.history, photo: (c.lesson || c.article).photo })), questions: list.map(c => c.q), as: 'review', leave: back, end: r => finish({ title: 'Review', subject: list[0].subject, r, photo: (list[0].lesson || list[0].article).photo, next: back, nextName: back === learn ? "Back to Learn" : "Back to the backpack" }) });
}

function finish({ title, subject, r, photo: p, next, nextName = 'Back to Learn', also }) {
  player = null;
  const m = picture(), mine = r.seen.map(id => m.memory.find(c => c.id === id)).filter(Boolean), groups = {};
  for (const c of mine) (groups[Math.max(1, c.due)] ||= []).push(c);
  screenIs(() => finish({ title, subject, r, photo: p, next, nextName, also }));
  frame('learn', `<main class="learning done" style="${hue(subject)}">${photo(p)}<section class="words"><h1>${r.n ? r.right === r.n ? 'All right' : `${r.right} of ${r.n} right` : 'Done'}</h1><p>${esc(title)}</p><dl>${Object.entries(groups).sort((a, b) => a[0] - b[0]).map(([d, list]) => `<div><dt>Back ${when(+d)}</dt><dd>${list.map(c => esc(c.q.ask)).join('<br>')}</dd></div>`).join('')}</dl><div class="row"><button class="go" id="go">${esc(nextName)}</button>${also ? '<button class="plain" id="also">See the unit</button>' : ''}</div></section></main>`);
  sound('done'); $('#go').onclick = next; if (also) $('#also').onclick = also; $('#go').focus();
}

/* The player. One step on screen at a time: something to look at, and a deck to answer in. */
// `more` makes the next step from the answers so far, and `of` is about how many there'll be. `event` replaces what's saved for a math answer.
export function run({ title, note = '', under = '', subject, steps, questions, as, photo: cover, from = 0, of = 0, more, moved, leave, end, scored, event, ticks }) {
  const find = id => questions.find(q => q.id === id), r = { right: 0, n: 0, seen: [], all: [] };
  // Finding your level and skipping a unit are tests, so nothing says right or wrong until the end.
  const silent = as === 'check' || as === 'skip', test = silent || as === 'mixed';
  let i = from, keys = {}, lastPhoto = cover;
  // A lesson keeps your place. A test doesn't, so leaving one partway asks first.
  const go = () => { player = null; leave(); };
  player = { leave: () => !test || !r.n ? go() : modal('<h2>Leave this test?</h2><p>Leaving now won\'t save it, and you can start again any time.</p><div class="actions"><button class="go" data-do="stay">Keep going</button><button data-do="off">Leave</button></div>', { stay: closeModal, off: () => { closeModal(); go(); } }), key: e => keys[e.key]?.(e) };
  let over = false; // The last step saves before the next screen shows, so a second press of Finish mustn't count.
  const next = async () => { if (over) return; i++; if (more && i >= steps.length) { const s = more(r); if (s) steps.push(s); } if (i >= steps.length) { over = true; player = null; return end(r); } moved?.(i); show(); };
  const onward = (name = 'Next') => `<button class="go" id="next">${name}</button>`;
  const ready = () => { const b = $('#next'); b.onclick = next; b.focus({ preventScroll: true }); keys = { Enter: e => { if (document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); next(); } } }; };
  const wire = () => { $('#leave').onclick = player.leave; };
  const shell = (view, deck, cls = '') => { hideTip(); document.body.className = ''; app.innerHTML = `<main class="learning player ${cls}" style="${hue(steps[i].subject || subject)}"><header><button class="plain" id="leave">Leave</button><h1>${esc(steps[i].from || title)}</h1>${note ? `<p class="mute">${esc(note)}</p>` : ''}${ticks ? ticks() : `<div class="ticks">${Array.from({ length: Math.max(of, steps.length) }, (_, n) => `<i class="${n < i ? 'past' : n === i ? 'now' : ''}"></i>`).join('')}</div>`}</header><section class="view">${view}</section><footer class="deck">${deck}</footer></main>`; wire(); };
  const count = (ok, s, ask, answer, why = '') => { r.n++; if (ok) r.right++; r.all.push({ ok, ask, answer, why }); scored?.(s, ok); };
  const told = (ok, headline, body, src, id) => `<div class="told ${ok ? 'yes' : ok === false ? 'no' : ''}"><h2>${headline}</h2>${body ? `<p>${esc(body)}</p>` : ''}</div><div class="row">${onward(!more && i === steps.length - 1 ? 'Finish' : 'Next')}</div>${sources(src, id)}`;

  const kinds = {
    read(s) {
      if (s.photo) lastPhoto = s.photo;
      const paper = `<div class="paper"><h1>${esc(s.title)}</h1>${s.text.map(t => `<p>${esc(t)}</p>`).join('')}<div class="row">${onward()}</div>${backing(s.sources)}</div>`;
      shell(`${s.figure ? curve(s.figure) : photo(s.photo || lastPhoto)}${paper}`, '', 'reading'); if (s.figure) liveCurve(s.figure); ready();
    },
    guess: s => pick(s, find(s.q), 'guess'), check: s => pick(s, find(s.q), 'check'), sum, example,
    ask(s) {
      const q = find(s.q); if (q.type === 'math') return sum({ ...s, skill: q.skill, size: drill(state.learn, q.skill).size, seed: seed() });
      if (q.type !== 'pick') return recall(s, q);
      // Take the choices away once they've made it easy: right on two days running, and it comes back to be said or typed (Rowland 2014).
      // A question that points at its own choices can't be asked without them.
      const easy = as === 'review' && asRecall(s.history || []) && !/\b(which|these|following)\b/i.test(q.ask);
      return easy ? recall(s, { ...q, ideas: [{ text: q.options[q.answer], words: ['$^'] }], answer: q.options[q.answer] }) : pick(s, q, as);
    },
    order(s) {
      const items = shuffled(s.items.map((x, n) => ({ ...x, n }))), taken = [];
      const draw = () => {
        shell(`<div class="ask"><h1>${esc(s.ask)}</h1><p class="ends"><span>${esc(s.first)}</span><span>${esc(s.last)}</span></p><div class="slots">${s.items.map((_, n) => `<div class="slot">${taken[n] ? `<button data-back="${n}">${esc(taken[n].name)}</button>` : n + 1}</div>`).join('')}</div><div class="pool">${items.map((x, n) => `<button data-take="${n}" ${taken.includes(x) ? 'disabled' : ''}>${esc(x.name)}</button>`).join('')}</div></div>`, `<div class="row"><button class="go" id="check" ${taken.length < items.length ? 'disabled' : ''}>Check the order</button></div>`);
        $$('[data-take]').forEach(b => b.onclick = () => { taken.push(items[b.dataset.take]); draw(); }); $$('[data-back]').forEach(b => b.onclick = () => { taken.splice(b.dataset.back, 1); draw(); });
        const done = () => { if (taken.length < items.length) return; const ok = taken.every((x, n) => x.n === n), good = taken.filter((x, n) => x.n === n).length; sound(ok ? 'right' : 'wrong'); shell(`<div class="ask"><h1>${esc(s.ask)}</h1><p class="ends"><span>${esc(s.first)}</span><span>${esc(s.last)}</span></p><div class="slots">${s.items.map((x, n) => `<div class="slot ${taken[n].n === n ? 'yes' : 'no'}"><b>${esc(x.name)}</b><span>${esc(x.value || '')}</span>${taken[n].n === n ? '' : `<small>You had ${esc(taken[n].name)}</small>`}</div>`).join('')}</div></div>`, told(ok, ok ? 'That\'s the order' : `${good} of ${items.length} in the right place`, s.why, s.sources)); ready(); };
        $('#check').onclick = done; keys = Object.fromEntries([...items.map((x, n) => [String(n + 1), () => { if (!taken.includes(x)) { taken.push(x); draw(); } }]), ['Backspace', () => { taken.pop(); draw(); }], ['Enter', done]]);
      };
      draw();
    },
    sort(s) {
      const items = shuffled(s.items), did = []; let wait = false;
      const draw = () => {
        const x = items[did.length], last = did.at(-1);
        const bin = b => `<button class="bin" data-bin="${b}" ${x && !wait ? '' : 'disabled'}><h2>${b ? '' : '← '}${esc(s.bins[b])}${b ? ' →' : ''}</h2>${did.map((d, n) => [d, items[n]]).filter(([, y]) => y.bin === b).map(([d, y]) => `<span class="${d === y.bin ? 'yes' : 'no'}">${esc(y.name)}</span>`).join('')}</button>`;
        const good = did.filter((d, n) => d === items[n].bin).length;
        shell(`<div class="ask"><h1>${esc(s.ask)}</h1><div class="bins">${bin(0)}<div class="card-now">${wait ? `<b class="${last === items[did.length - 1].bin ? 'yes' : 'no'}">${esc(items[did.length - 1].name)}</b><p>${esc(items[did.length - 1].why)}</p>` : x ? `<b>${esc(x.name)}</b><p class="mute">${did.length + 1} of ${items.length}</p>` : `<b>${good} of ${items.length}</b>`}</div>${bin(1)}</div></div>`,
          wait ? `<div class="row"><button class="go" id="on">${x ? 'Next one' : 'See why'}</button></div>` : x ? '' : told(good === items.length, good === items.length ? 'Every one right' : `${good} of ${items.length} right`, s.why, s.sources));
        const drop = b => { did.push(b); const ok = b === x.bin; sound(ok ? 'right' : 'wrong'); wait = true; draw(); };
        if (wait) { const on = () => { wait = false; draw(); }; $('#on').onclick = on; $('#on').focus(); keys = {}; }
        else if (x) { $$('[data-bin]').forEach(b => b.onclick = () => drop(+b.dataset.bin)); keys = { ArrowLeft: () => drop(0), ArrowRight: () => drop(1) }; } else ready();
      };
      draw();
    },
    bet(s) {
      const f = scale(s.low, s.high, s.log); let v = f.at(.5);
      const line = done => `<div class="ask"><h1>${esc(s.ask)}</h1><div class="line"><div class="track" id="track">${f.ticks.map(t => `<span style="left:${f.of(t) * 100}%">${amount(t)}</span>`).join('')}<div class="flag-mine" style="left:${f.of(v) * 100}%"><b>${amount(v)}</b></div>${done ? `<div class="truth" style="left:${f.of(s.answer) * 100}%"><b>${esc(s.shown)}</b></div>` : ''}</div><p class="unit">${esc(s.unit)}</p></div></div>`;
      shell(line(false), `<div class="row"><button class="go" id="bet">That's my guess</button><span class="mute">${touch ? 'Drag the flag' : 'Drag the flag, or use the arrow keys'}</span></div>`);
      const put = p => { v = f.at(p); $('.flag-mine').style.left = f.of(v) * 100 + '%'; $('.flag-mine b').textContent = amount(v); };
      drag($('#track'), put);
      const done = () => { const off = s.log ? Math.max(v / s.answer, s.answer / v) : 1 + Math.abs(v - s.answer) / (s.high - s.low) * 10, near = off <= 1.6; sound(near ? 'right' : 'wrong'); shell(line(true), told(near, near ? `Close. It's ${esc(s.shown)}` : s.log && off >= 3 ? `It's ${esc(s.shown)}. You were off by ${amount(+off.toPrecision(1))} times` : `It's ${esc(s.shown)}`, s.why, s.sources)); ready(); };
      $('#bet').onclick = done; keys = { ArrowLeft: () => put(Math.max(0, f.of(v) - .02)), ArrowRight: () => put(Math.min(1, f.of(v) + .02)), Enter: done };
    },
    place(s) {
      const f = scale(s.low, s.high, s.log), items = s.items, mine = items.map((_, n) => f.at((n + 1) / (items.length + 1) * .4 + .3)); let raf;
      const lanes = t => `<div class="ask wide"><h1>${esc(s.ask)}</h1><div class="lanes" style="--n:${items.length}">${items.map((x, n) => { const out = t !== undefined && x.value <= t; return `<div class="who ${out ? 'out' : ''}">${esc(x.name)}</div><div class="lane ${out ? 'out' : t !== undefined ? 'lit' : ''}" data-lane="${n}">${f.ticks.map(k => `<i class="tick" style="left:${f.of(k) * 100}%"></i>`).join('')}${t !== undefined ? `<i class="burn" style="width:${f.of(Math.min(x.value, t)) * 100}%"></i>` : ''}<i class="mine" style="left:${f.of(mine[n]) * 100}%"></i>${out ? `<b class="real" style="left:${f.of(x.value) * 100}%">${esc(x.shown)}</b>` : ''}</div>`; }).join('')}<div class="who"></div><div class="axis">${f.ticks.map(k => `<span style="left:${f.of(k) * 100}%">${amount(k)}</span>`).join('')}</div></div></div>`;
      shell(lanes(), `<div class="row"><button class="go" id="run">${esc(s.go || 'Run it')}</button><span class="mute">Drag each flag to where you think it belongs. ${esc(s.unit)}</span></div>`);
      $$('[data-lane]').forEach((l, n) => drag(l, p => { mine[n] = f.at(p); l.querySelector('.mine').style.left = f.of(mine[n]) * 100 + '%'; }));
      const start = () => {
        const top = Math.max(...items.map(x => x.value)), end = f.of(top), began = performance.now(), long = matchMedia('(prefers-reduced-motion: reduce)').matches || testing ? 1 : 4500; keys = {};
        const beat = now => { if (!player) return; const k = Math.min(1, (now - began) / long); $('.view').innerHTML = lanes(k === 1 ? top : f.exact(k * end)); if (k < 1) { raf = requestAnimationFrame(beat); return; } const good = items.filter((x, n) => (s.log ? Math.max(mine[n] / x.value, x.value / mine[n]) <= 2 : Math.abs(mine[n] - x.value) <= (s.high - s.low) * .1)).length; sound('done'); $('.deck').innerHTML = told(good === items.length ? true : good ? undefined : false, good === items.length ? 'Every flag was close' : `${good} of ${items.length} flags were close`, s.why, s.sources); ready(); };
        $('.deck').innerHTML = ''; raf = requestAnimationFrame(beat);
      };
      $('#run').onclick = start; keys = { Enter: start };
    },
    find(s) {
      // The answer is one or more marked places: a ring (x, y, r) or a box (x, y from its top left, w, h), all as shares of the picture. A tap in any of them is right.
      const places = [s, ...(s.also || [])], ring = (x, y, r, c) => `<i class="${c}" style="left:${x * 100}%;top:${y * 100}%;width:${r * 200}%"></i>`;
      const mark = p => p.w ? `<i class="truth-box" style="left:${p.x * 100}%;top:${p.y * 100}%;width:${p.w * 100}%;height:${p.h * 100}%"></i>` : ring(p.x, p.y, p.r, 'truth-ring');
      const view = marks => `<div class="hunt"><h1>${esc(s.ask)}</h1><div class="frame"><img src="learn/img/${esc(s.photo.file)}" alt="${esc(s.photo.alt)}">${marks}</div></div>`;
      shell(view(''), `<p class="mute">${W.Click} the spot on the picture. ${esc(s.photo.shows)}</p>`, 'hunting'); keys = {};
      $('.frame img').onclick = e => {
        const b = e.target.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, tall = b.height / b.width;
        // A little slack around each place, since a fingertip isn't a point.
        const ok = places.some(p => p.w ? x >= p.x - .01 && x <= p.x + p.w + .01 && y >= p.y - .01 / tall && y <= p.y + p.h + .01 / tall : Math.hypot(x - p.x, (y - p.y) * tall) <= p.r * 1.25);
        sound(ok ? 'right' : 'wrong'); shell(view(places.map(mark).join('') + ring(x, y, .012, 'mine-dot')), told(ok, ok ? 'That\'s it' : places.length > 1 || s.w ? 'Not there. It\'s marked on the picture now' : 'Not there. It\'s in the ring', s.why, s.sources), 'hunting'); ready();
      };
    },
  };

  // A math question: the sum, a box to type in, and paper beside it. The working opens by itself after a miss, and it's one press away after a right answer.
  function sum(s) {
    const q = math.make(s.skill, s.seed, s.size), began = performance.now(), doc = [], id = `math:${s.skill}`, name = math.skills.find(k => k.id === s.skill).name; let side = 'pad', told = null, sent = false;
    const from = q.rules.flatMap(x => rules[x]?.sources || []), long = q.ask.length > 90;
    const shown = /^[\d:,.$% ]+$/.test(q.answer) ? esc(q.answer) : say(`{${q.answer}}`), working = `<ol class="steps-in">${q.steps.map(t => `<li>${say(t)}</li>`).join('')}</ol>`;
    const beside = () => {
      const tabs = [['pad', 'Sketch pad'], ...(told ? [['how', 'Working']] : [])];
      $('.side').innerHTML = `<div class="swap" ${tabs.length > 1 ? 'role="tablist"' : ''}>${tabs.length > 1 ? tabs.map(([k, n]) => `<button role="tab" data-side="${k}" aria-selected="${side === k}">${n}</button>`).join('') : '<p>Sketch pad</p>'}</div><div class="tool">${side === 'how' ? `<div class="stuff">${working}</div>` : ''}</div>`;
      if (side === 'pad') pad($('.tool'), doc); $$('[data-side]').forEach(b => b.onclick = () => { side = b.dataset.side; beside(); });
    };
    const page = under => shell(`<section class="paper quiz sum"><small>${s.kick ? esc(s.kick) : ''}</small><h1 class="${long ? 'long' : ''}">${say(q.ask)}</h1>${q.picture ? `<div class="drawn">${math.draw(q.picture)}</div>` : ''}${under}</section><aside class="side"></aside>`, '', 'reading summing');
    const answer = async ok => {
      if (sent) return; sent = true; const said = $('#typed').value.trim(), ms = Math.round(performance.now() - began);
      if (!await add(event ? event(s, ok, ms) : { k: 'answer', q: id, as, how: 'type', ok, ms })) { sent = false; return; }
      count(ok, s, say(q.ask), shown, working); if (!event && !silent) r.seen.push(id); if (silent) return next();
      sound(ok ? 'right' : 'wrong'); told = true; if (!ok) side = 'how';
      page(`<div class="told ${ok ? 'yes' : said ? 'no' : ''}"><h2>${ok ? 'Right' : said ? 'Not quite' : 'Here\'s how'}</h2><p>${ok ? `${shown}` : `The answer is ${shown}.${said ? ` You had ${esc(said)}.` : ''}`}</p></div><div class="row">${onward(!more && i === steps.length - 1 ? 'Finish' : 'Next')}</div><div class="sources">${backing(from)}<button class="src-link flag" data-flag="${id}">This looks wrong</button></div>`); beside(); ready();
    };
    page(`<input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="Your answer"><p class="mute takes">${esc(q.takes)}</p><div class="row"><button class="go" id="sure">That's my answer</button><button class="plain" id="dunno">${silent ? 'I haven\'t learned this' : 'Show me how'}</button></div>${under ? `<p class="mute">${esc(under)}</p>` : ''}`); beside();
    const box = $('#typed'), send = () => box.value.trim() ? answer(q.accept(box.value)) : (box.classList.add('empty'), box.focus()); box.dataset.for = name;
    if (testing) box.dataset.answer = q.answer;
    box.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); send(); } }; box.oninput = () => box.classList.remove('empty'); $('#sure').onclick = send; $('#dunno').onclick = () => answer(false); keys = {}; box.focus({ preventScroll: true });
  }

  // A worked example, before you do one yourself (Barbieri 2023). It doesn't ask you to explain it, because that didn't help in math.
  function example(s) {
    const q = math.example(s.skill, s.size), doc = [];
    shell(`<section class="paper quiz sum worked"><small>${i ? 'Another worked example' : 'Worked example'}</small><h1 class="${q.ask.length > 90 ? 'long' : ''}">${say(q.ask)}</h1>${q.picture ? `<div class="drawn">${math.draw(q.picture)}</div>` : ''}<ol class="steps-in">${q.steps.map(t => `<li>${say(t)}</li>`).join('')}</ol><div class="row">${onward('Try one')}</div><div class="sources">${backing(q.rules.flatMap(x => rules[x]?.sources || []))}</div></section><aside class="side"><div class="swap"><p>Sketch pad</p></div><div class="tool"></div></aside>`, '', 'reading summing');
    pad($('.tool'), doc); ready();
  }

  const wants = () => state.settings.learn?.say;
  function pick(s, q, kind) {
    const order = shuffled(q.options.map((o, n) => n)); let on = null; const began = performance.now();
    const look = s.photo || lastPhoto;
    const draw = given => { shell(`${photo(look)}<div class="paper quiz"><small>${kind === 'guess' ? 'Take a guess before you know' : ''}</small><h1>${esc(q.ask)}</h1><div class="options">${order.map((n, k) => `<button data-n="${n}" class="${given === undefined ? n === on ? 'on' : '' : silent ? n === given ? 'on' : '' : n === q.answer ? 'yes' : n === given ? 'no' : 'dim'}" ${given === undefined ? '' : 'disabled'}><kbd>${k + 1}</kbd>${esc(q.options[n])}</button>`).join('')}</div>${given === undefined ? `<div class="row"><button class="go" id="sure" ${on === null ? 'disabled' : ''}>${kind === 'guess' ? 'That\'s my guess' : silent ? 'That\'s my answer' : 'I\'m sure'}</button>${kind === 'guess' ? '' : silent ? '<button class="plain" id="dunno">I haven\'t learned this</button>' : `<button class="plain" id="unsure" ${on === null ? 'disabled' : ''}>Not sure</button><button class="plain" id="dunno">I don't know</button>`}</div>${under ? `<p class="mute">${esc(under)}</p>` : ''}` : ''}</div>`, '', 'reading'); };
    let sent = false;
    const answer = async (given, sure) => {
      if (sent) return; sent = true;
      const ok = given === q.answer, e = { k: 'answer', q: q.id, as: kind, how: 'pick', ok, ms: Math.round(performance.now() - began) }; if (sure !== undefined) e.sure = sure; keys = {};
      if (!await add(e)) { sent = false; return; }
      if (silent) { count(ok, s, esc(q.ask), esc(q.options[q.answer]), `<p>${esc(q.why)}</p>`); return next(); }
      if (kind === 'guess') { $$('.options button').forEach(b => { b.disabled = true; }); $('.paper .row').innerHTML = `<p>${as === 'article' ? 'Read it and see.' : 'Hold on to that. You\'ll see if it holds up.'}</p>${onward(as === 'article' ? 'Start reading' : 'Next')}`; return ready(); }
      count(ok, s, esc(q.ask), esc(q.options[q.answer]), `<p>${esc(q.why)}</p>`); r.seen.push(q.id); sound(ok ? 'right' : 'wrong'); draw(given ?? -1);
      $('.paper').insertAdjacentHTML('beforeend', told(ok, ok ? 'Right' : given === null ? 'Here\'s the answer' : sure ? 'You were sure, and it\'s not that' : 'Not quite', q.why, q.sources, q.id)); ready();
    };
    const choose = n => { on = n; draw(); bind(); };
    const bind = () => { $$('[data-n]').forEach(b => b.onclick = () => choose(+b.dataset.n)); $('#sure').onclick = () => answer(on, kind === 'guess' || silent ? undefined : true); if ($('#unsure')) $('#unsure').onclick = () => answer(on, false); if ($('#dunno')) $('#dunno').onclick = () => answer(null, silent ? undefined : false); keys = { ...Object.fromEntries(order.map((n, k) => [String(k + 1), () => choose(n)])), Enter: e => { if (on !== null && !['unsure', 'dunno', 'leave'].includes(document.activeElement?.id)) { e.preventDefault(); answer(on, kind === 'guess' || silent ? undefined : true); } } }; };
    draw(); bind();
  }

  function recall(s, q) {
    let how = wants() === undefined ? (q.say ? 'say' : 'type') : wants() ? 'say' : 'type', text = ''; const began = performance.now(), look = s.photo || lastPhoto;
    const draw = () => {
      shell(`${photo(look)}<div class="paper quiz"><h1>${esc(q.ask)}</h1><div class="pick how"><button data-how="say" aria-pressed="${how === 'say'}">Say it</button><button data-how="type" aria-pressed="${how === 'type'}">Type it</button></div>${how === 'say' ? '<p class="aloud">Explain it out loud, the way you\'d tell a friend. Nothing\'s recorded.</p>' : `<textarea rows="3" aria-label="Your answer" placeholder="Your answer, in your own words">${esc(text)}</textarea>`}<div class="row"><button class="go" id="sure">${how === 'say' ? 'Said it, and I\'m sure' : 'I\'m sure'}</button><button class="plain" id="unsure">Not sure</button><button class="plain" id="dunno">I don't know</button></div></div>`, '', 'reading');
      const field = $('textarea'); if (field) { field.focus(); field.oninput = () => text = field.value; field.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); reveal(true); } }; } else $('#sure').focus({ preventScroll: true });
      $$('[data-how]').forEach(b => b.onclick = async () => { how = b.dataset.how; await set({ say: how === 'say' }); draw(); });
      $('#sure').onclick = () => reveal(true); $('#unsure').onclick = () => reveal(false); $('#dunno').onclick = () => reveal(null); keys = {};
    };
    const reveal = sure => {
      if (how === 'type' && sure !== null && !text.trim()) { $('textarea').focus(); $('textarea').classList.add('empty'); return; }
      const low = text.toLowerCase().replace(/[‘’]/g, '\''), had = q.ideas.map(x => sure !== null && how === 'type' && x.words.every(w => new RegExp(w).test(low))), ms = Math.round(performance.now() - began);
      const marks = () => {
        shell(`${photo(look)}<div class="paper quiz"><h1>${esc(q.ask)}</h1>${how === 'type' && text.trim() ? `<p class="said">${esc(text)}</p>` : ''}<p class="answer">${esc(q.answer)}</p>${sure === null ? '' : `<h2>Tick what you ${how === 'say' ? 'said' : 'had'}</h2><div class="ideas">${q.ideas.map((x, n) => `<button data-idea="${n}" aria-pressed="${had[n]}"><i></i>${esc(x.text)}</button>`).join('')}</div>`}${q.why ? `<p class="mute">${esc(q.why)}</p>` : ''}${sources(q.sources, q.id)}<div class="row"><button class="go" id="mark">${sure === null ? 'Got it now' : 'Done'}</button></div></div>`, '', 'reading');
        $$('[data-idea]').forEach(b => b.onclick = () => { had[b.dataset.idea] = !had[b.dataset.idea]; b.setAttribute('aria-pressed', had[b.dataset.idea]); });
        // Every idea is right. Some of them is right but shaky, so it comes back sooner. None is a miss.
        let sent = false;
        const done = async () => { if (sent) return; sent = true; const n = had.filter(Boolean).length, ok = n >= q.ideas.length / 2 && n > 0; if (!await add({ k: 'answer', q: q.id, as, how, ok, sure: ok && n < q.ideas.length ? false : !!sure, ideas: n, ms })) { sent = false; return; } count(ok, s, esc(q.ask), esc(q.answer), q.why ? `<p>${esc(q.why)}</p>` : ''); r.seen.push(q.id); sound(ok ? 'right' : 'wrong'); next(); };
        $('#mark').onclick = done; $('#mark').focus({ preventScroll: true }); keys = Object.fromEntries(q.ideas.map((_, n) => [String(n + 1), () => $(`[data-idea="${n}"]`)?.click()]));
      };
      marks();
    };
    draw();
  }
  const show = () => { keys = {}; scrollTo(0, 0); kinds[steps[i].do](steps[i]); };
  show();
}

/* Numbers and scales */
export function amount(v) {
  const a = Math.abs(v), big = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']].find(([n]) => a >= n * .9995);
  if (big) return `${+(v / big[0]).toPrecision(3)} ${big[1]}`;
  return a >= 1 || a === 0 ? (+v.toPrecision(3)).toLocaleString('en-US') : a >= .001 ? String(+v.toPrecision(2)) : `1/${amount(1 / v)}`;
}
function scale(low, high, log) {
  const L = v => log ? Math.log10(v) : v, a = L(low), b = L(high), round = v => { if (!v) return 0; const e = 10 ** (Math.floor(Math.log10(Math.abs(v))) - 1); return Math.round(v / e) * e; };
  const exact = p => log ? 10 ** (a + p * (b - a)) : a + p * (b - a);
  let ticks = [];
  if (log) { const every = Math.max(1, Math.ceil((b - a) / 5)); for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e += every) ticks.push(10 ** e); } else { const raw = (high - low) / 5, e = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].find(k => k * e >= raw) * e; for (let v = Math.ceil(low / step) * step; v <= high + 1e-9; v += step) ticks.push(v); }
  return { of: v => Math.min(1, Math.max(0, (L(v) - a) / (b - a))), at: p => Math.min(high, Math.max(low, round(exact(p)))), exact, ticks };
}
function drag(el, put) {
  const at = e => { const b = el.getBoundingClientRect(); put(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width))); };
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); at(e); el.onpointermove = at; }; el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
}
const curve = f => `<div class="figure"><div class="says"><b id="fx"></b><b id="fy"></b></div><svg viewBox="0 0 600 320" id="fig"></svg><input type="range" min="0" max="1000" value="500" aria-label="${esc(f.x)}" id="slide"><p>${esc(f.x)}</p>${sources(f.sources)}</div>`;
function liveCurve(f) {
  const pts = [...f.points].sort((a, b) => a[0] - b[0]), X = scale(pts[0][0], pts.at(-1)[0], f.logx), ys = pts.map(p => p[1]), Y = scale(Math.min(...ys), Math.max(...ys), f.logy), px = v => 60 + X.of(v) * 520, py = v => 280 - Y.of(v) * 240;
  const draw = p => {
    const x = X.exact(p), k = Math.max(1, pts.findIndex(q => q[0] >= x - 1e-12)), [a, b] = [pts[k - 1], pts[k] || pts.at(-1)], u = (X.of(x) - X.of(a[0])) / ((X.of(b[0]) - X.of(a[0])) || 1), y = Y.exact(Y.of(a[1]) + u * (Y.of(b[1]) - Y.of(a[1])));
    document.getElementById('fig').innerHTML = `${Y.ticks.map(t => `<path d="M60 ${py(t)}H580" stroke="var(--line)"/><text x="64" y="${py(t) - 6}">${amount(t)}</text>`).join('')}<path d="${pts.map((q, n) => `${n ? 'L' : 'M'}${px(q[0])} ${py(q[1])}`).join('')}" fill="none" stroke="var(--c)" stroke-width="3.5"/>${pts.map(q => `<circle cx="${px(q[0])}" cy="${py(q[1])}" r="5" fill="var(--text)"/>`).join('')}<path d="M${px(x)} 290V${py(y)}" stroke="var(--text)" stroke-dasharray="3 5"/><circle cx="${px(x)}" cy="${py(y)}" r="11" fill="var(--amber)"/><text x="320" y="312" text-anchor="middle">${esc(f.y)}</text>`;
    document.getElementById('fx').textContent = f.say[0].replace('{x}', amount(+x.toPrecision(2))); document.getElementById('fy').textContent = f.say[1].replace('{y}', amount(+y.toPrecision(2)));
  };
  const s = document.getElementById('slide'); s.oninput = () => draw(s.value / 1000); draw(.5);
}

/* Progress: what's stuck, and how you learn */
export async function views(which) {
  await load(); player = null;
  const m = picture(), by = which === 'learning' ? await table() : ''; screenIs(() => views(which));
  frame('progress', `<main class="learning stats">${views.tabs(which)}${!content.courses.length && !content.articles.length ? '<section class="panel lone"><h2>Nothing learned yet</h2><p>This fills in once you\'ve done a lesson, and the first ones are on the way.</p></section>' : which === 'you' ? you(m) : which === 'kept' ? `<div class="row back-row"><button class="plain" id="tables">Back to your subjects</button></div>${stuck(m)}` : by}</main>`);
  views.wire(); table.wire(); if ($('#kept')) $('#kept').onclick = () => views('kept'); if ($('#tables')) $('#tables').onclick = () => views('learning');
  $$('[data-switch]').forEach(b => b.onclick = async () => { const k = b.dataset.switch; if (await set({ tailor: { ...state.settings.learn?.tailor, [k]: !m.on[k] } })) views('you'); });
  $$('[data-unflag]').forEach(b => b.onclick = async () => { if (await add({ k: 'flag', q: b.dataset.unflag, off: true })) views('kept'); });
}
views.tabs = which => `<div class="views">${[['learning', 'Learning'], ['games', 'Games'], ['you', 'How you learn']].map(([k, n]) => `<button data-view="${k}" ${k === (which === 'kept' ? 'learning' : which) ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</div>`;
views.wire = () => $$('[data-view]').forEach(b => b.onclick = () => b.dataset.view === 'games' ? to.scores() : views(b.dataset.view));
function stuck(m) {
  const n = m.memory.length, got = m.memory.filter(c => c.mastered).length, missed = m.memory.filter(c => !c.ok).length, days = Array.from({ length: 7 }, (_, d) => m.memory.filter(c => !c.flagged && (d ? c.due === d : c.due <= 0)).length), top = Math.max(1, ...days);
  if (!n) return '<section class="panel lone"><h2>Nothing learned yet</h2><p>Finish a lesson or an article, and what sticks shows up here.</p></section>';
  const groups = Object.values(m.memory.reduce((g, c) => { const k = (c.lesson || c.article).id; (g[k] ||= { name: c.name, kind: c.kind, subject: c.subject, list: [] }).list.push(c); return g; }, {})).sort((a, b) => Math.min(...a.list.map(c => c.due)) - Math.min(...b.list.map(c => c.due)));
  return `<div class="two"><section class="panel"><h2>${got} of ${plural(n, 'answer')} mastered</h2><p class="mute">Mastered means right on three different days, one of them at least three weeks after the first.</p><div class="split"><i style="flex:${got};background:var(--mint)"></i><i style="flex:${n - got - missed};background:var(--half)"></i><i style="flex:${missed};background:var(--bad)"></i></div><p class="legend"><span><i style="background:var(--mint)"></i>Mastered ${got}</span><span><i style="background:var(--half)"></i>Learning ${n - got - missed}</span><span><i style="background:var(--bad)"></i>Missed last time ${missed}</span></p></section>
    <section class="panel"><h2>Coming back this week</h2><div class="bars">${days.map((v, d) => `<div><b>${v}</b><i style="height:${v / top * 5.4}rem"></i>${d ? new Date(Date.now() + d * 864e5).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'}</div>`).join('')}</div></section></div>
    <section class="panel"><table><thead><tr><th>Learned from</th><th>Subject</th><th>Questions</th><th>${term('mastered')}</th><th>${term('review', 'Next review')}</th></tr></thead><tbody>${groups.map(g => { const due = Math.min(...g.list.filter(c => !c.flagged).map(c => c.due)); return `<tr><td>${esc(g.name)}</td><td><i class="lamp" style="${hue(g.subject)}"></i> ${g.subject}</td><td>${g.list.length}</td><td>${g.list.filter(c => c.mastered).length}</td><td>${Number.isFinite(due) ? when(due).replace(/^t/, 'T') : 'Marked wrong'}</td></tr>`; }).join('')}</tbody></table></section>
    ${m.flagged.size ? `<section class="panel"><h2>Marked as wrong</h2>${[...m.flagged].filter(q => m.home[q]).map(q => `<p class="row"><span>${esc(m.home[q].q.ask)}</span><button class="plain" data-unflag="${q}">Bring it back</button></p>`).join('')}</section>` : ''}`;
}
function you(m) {
  const p = v => m.pace.by[v] ?? m.pace.you, kept = (d, s) => (1 + (.9 ** (-1 / .1542) - 1) * d / s) ** -.1542, base = 2.3065 * 3, X = d => 40 + d / 30 * 430, Y = r => 12 + (1 - r) / .5 * 170;
  const moved = Object.entries(m.pace.by).filter(([, v]) => Math.abs(Math.log(v)) > .15), lines = [...moved.map(([s, v]) => [s, v, HUE[s]]), ...(moved.length ? [] : m.pace.you !== 1 ? [['You', m.pace.you, 'var(--mint)']] : [])];
  const path = s => Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 2).toFixed(1)} ${Y(kept(i / 2, s)).toFixed(1)}`).join('');
  const graph = `<svg viewBox="0 0 560 215" class="forget">${[1, .9, .8, .7, .6, .5].map(r => `<path d="M40 ${Y(r)}H470" stroke="var(--line)"/><text x="34" y="${Y(r) + 4}" text-anchor="end">${r * 100}%</text>`).join('')}${[0, 7, 14, 21, 30].map(d => `<text x="${X(d)}" y="205" text-anchor="middle">${d || 'Today'}</text>`).join('')}<path d="${path(base)}" fill="none" stroke="var(--dim)" stroke-width="2" stroke-dasharray="5 5"/><text x="476" y="${Y(kept(30, base)) + 4}">Usual</text>${lines.map(([n, v, c]) => `<path d="${path(base * v)}" fill="none" stroke="${c}" stroke-width="3.5"/><text x="476" y="${Y(kept(30, base * v)) + 4}" style="fill:${c}">${n}</text>`).join('')}</svg>`;
  const answers = m.memory.reduce((n, c) => n + c.history.length - 1, 0), shaky = content.courses.flatMap(c => c.lessons).map(l => [l, m.lessonState(l)]).filter(([, s]) => s.again && s.done), sureMiss = m.memory.filter(c => c.sureMiss), liked = Object.values(m.votes).filter(v => v.v > 0).length, t = m.trial;
  const pct = v => Math.round(Math.abs(v) * 100);
  const row = (k, what, why, study, url) => `<tr><td>${what}</td><td>${why}</td><td><button class="src-link" data-open="${esc(content.studies[url])}">${study}</button></td><td><button class="switch" role="switch" aria-checked="${m.on[k]}" aria-label="${esc(what)}" data-switch="${k}"></button></td></tr>`;
  const rows = [
    row('timing', lines.length ? lines.map(([n, v]) => `${n === 'You' ? 'Questions come' : `${n} questions come`} back ${v < 1 ? 'sooner' : 'later'}, after ${Math.max(1, Math.round(2.3 * v))} ${Math.round(2.3 * v) > 1 ? 'days' : 'day'} at first, not 2`).join('. ') : 'Reviews use the usual timing', answers < 20 ? `${plural(answers, 'review answer')} so far, and it needs 20` : lines.length ? `From ${plural(answers, 'review answer')}` : `Your ${answers} review answers fit it`, 'Review timing benchmark, 10,000 people', 'srs'),
    row('mix', liked ? 'Articles lean toward what you like' : 'Articles are spread evenly', liked ? `${plural(liked, 'thumbs up')}, and two a week is the most one subject gets` : 'No thumbs up yet', 'Steck 2018', 'steck'),
    row('again', shaky.length ? `${shaky.map(([l]) => esc(l.name)).join(', ')}: taught a second, simpler way` : 'A lesson you struggle with gets taught a second way', shaky.length ? shaky.map(([, s]) => `${s.right} of ${s.tries} right`).join(', ') : 'None are under 60%', 'Rowland 2014', 'rowland'),
    row('sure', sureMiss.length ? `${plural(sureMiss.length, 'question')} moved to the front` : 'Sure and wrong goes to the front of review', sureMiss.length ? 'You were sure, and wrong' : 'None waiting', 'Metcalfe and Eich 2019', 'metcalfe'),
    row('guess', t.by === undefined ? 'Testing whether guessing first helps you' : t.low > 0 ? 'Guessing first helps you' : t.high < 0 ? 'Guessing first doesn\'t help you' : 'Guessing first makes no clear difference', t.by === undefined ? `Can't tell yet, ${t.n} of ${t.need} answers` : `${pct(t.by)} points ${t.by > 0 ? 'better' : 'worse'}, likely between ${Math.round(t.low * 100)} and ${Math.round(t.high * 100)}`, 'Wang and Schork 2019', 'wang'),
  ];
  return `<div class="two"><section class="panel"><h2>How long it stays with you</h2><p class="mute">Chance you'd still remember something, by days since you last saw it</p>${graph}</section><section class="panel"><h2>Your next ${m.week.length} articles</h2><p class="mute">They change as you vote and choose what you learn.</p><div class="week">${m.week.map((a, d) => `<div>${photo(a.photo, false)}<b>${a.subject}</b><span>${d ? new Date(Date.now() + d * 864e5).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'}</span></div>`).join('')}</div></section></div>
    <section class="panel"><table class="changes"><thead><tr><th>What it does for you</th><th>From your answers</th><th>The study behind it</th><th>On</th></tr></thead><tbody>${rows.join('')}</tbody></table><p class="mute">Left out: learning styles and best time of day. The studies don't support tailoring by either.</p></section>`;
}
