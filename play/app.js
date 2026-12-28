import { GAMES, SKILLS, picture, shuffle, example, rulesAt, rangeAt, stepsFor } from './games.js';
import { day, overall, rank, nextRank, awards, recap } from './stats.js';
import { app, layer, esc, testing, whole, back, go, state, screen, showing, load, save, theme, sound, modal, closeModal, inModal, hideTip, hint, term, WORDS, findable, frame, streak, online, backup, restore, AGAIN } from './core.js';
import { learn, views, learning, content, pulled, nine, load as loadLearn, picture as mindNow, upNext, reading, article, review, img as pic, nextDue } from './learn.js';
import { subject, standing } from './levels.js';
import './drill.js';
import { exam, examining } from './exam.js';
import { backpack } from './pack.js';
import { controls } from './touch.js';

const IDS = Object.keys(GAMES);
const speed = testing ? +new URLSearchParams(location.search).get('speed') || 1 : 1;
const played = id => state.sessions.filter(s => s.g === id);
const levelOf = id => played(id).at(-1)?.to ?? 1;
const howTo = (id, skip = []) => `<ol class="how">${stepsFor(id, levelOf(id)).filter(s => !skip.some(a => a[1] === s)).map(s => `<li>${s}</li>`).join('')}</ol>`;
// Rules you haven't started a round with yet. They get explained before the round, never during it.
const newRules = id => {
  const s = played(id), fresh = s.length ? rulesAt(id, levelOf(id)).filter(a => !s.some(x => x.from >= a[0])) : [];
  return GAMES[id].practice ? fresh.slice(-1) : fresh;
};
const ago = t => { const n = Math.round((new Date(day(Date.now()) + 'T12:00') - new Date(day(t) + 'T12:00')) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`; };

// Decision: the plan depends only on sessions from before today, so it never changes while you're partway through it.
function workout() {
  const today = day(Date.now()), before = state.sessions.filter(s => day(s.t) < today);
  const last = id => before.filter(s => s.g === id).at(-1)?.t ?? 0;
  const turn = Math.floor(back(0) / 864e5);
  const plan = Object.keys(SKILLS).map(skill => {
    const ids = IDS.filter(id => GAMES[id].skill === skill);
    const order = ids.map((id, i) => [id, last(id), (i + turn) % ids.length]).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    return { id: order[0][0], recent: Math.max(...ids.map(last)) };
  });
  const keep = new Set([...plan].sort((a, b) => a.recent - b.recent).slice(0, state.settings.workout));
  return plan.filter(p => keep.has(p)).map(p => p.id);
}
const doneToday = id => state.sessions.some(s => s.g === id && day(s.t) === day(Date.now()));

/* Screens */
const paint = skill => `--k:${SKILLS[skill].color};--kd:${SKILLS[skill].deep};--ks:${SKILLS[skill].tint}`;
app.addEventListener('click', e => { const g = e.target.closest('[data-game]'), p = e.target.closest('[data-play]'), s = e.target.closest('[data-subject]'); if (g) intro(g.dataset.game); if (p) begin(p.dataset.play, !doneToday(p.dataset.play) && workout().includes(p.dataset.play)); if (s) subject(s.dataset.subject); });
// One line on each game, for the Games page and the find box.
const SAY = { grid: 'See which squares light up, then find them again.', nback: 'Say when a square flashes in the same place as before.', errands: 'Read a shopping list, do some sums, then recall it.', double: 'Track a flashing square and a spoken letter at once.', path: 'Repeat the squares in the order they lit up.', who: 'Meet a few people, then say who does what.', ink: 'Name the color of the ink, not the word.', rule: 'Each row asks its own question. Answer the lit one.', arrows: 'Say which way the middle arrow points.', track: 'A few balls are yours. Follow them while everything moves.', glance: 'Catch a letter and a star in the same flash.', numbers: 'Find 1, 2, 3, and on before the time runs out.', sums: 'Work it out in your head and type the answer.', close: 'Round the numbers and pick the nearest answer.', deal: 'Two offers. Pick the one that costs less.', signs: 'Fill in the signs so the sum comes out true.', total: 'Keep a running total as the steps flash by.', goal: 'Combine the numbers you\'re given to make the target.', tip: 'Read the meaning and type the word.', usage: 'Pick the word that belongs in the sentence.', trim: 'Swap a wordy phrase for one word.', scramble: 'Put the letters back in order.', five: 'Find the hidden word from the colors of your guesses.', sprint: 'Type words that all start the same way.', series: 'Work out the pattern and what comes next.', order: 'Use the clues to work out who finished where.', brief: 'Read a message once, then answer from memory.', turn: 'Decide whether a shape was turned or flipped.', pattern: 'Work out the missing piece of the grid.', code: 'Guess the code from the colors of your last try.' };
const levelText = id => played(id).length ? `Level ${whole(levelOf(id))}` : 'New';
// The game pictures are drawn for a pale ground. On a full color one, anything that sat straight on the ground turns white, pale, or deep.
function onColor(svg) {
  const tiles = [], all = [...svg.querySelectorAll('rect,circle,path,text,tspan')], whites = all.some(e => e.tagName !== 'text' && e.getAttribute('fill') === '#fff');
  for (const e of all) {
    const b = e.getBBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, host = e.parentNode, f = e.getAttribute('fill'), k = e.getAttribute('stroke');
    const inside = tiles.some(t => t.host === host && x > t.x && x < t.x + t.width && y > t.y && y < t.y + t.height), word = /text|tspan/.test(e.tagName);
    if (!inside) {
      if (f === 'var(--color)') e.setAttribute('fill', word || !whites ? '#fff' : 'var(--kd)');
      if (f === 'var(--deep)') e.setAttribute('fill', word || e.tagName === 'path' ? 'var(--ks)' : 'var(--kd)');
      if (f === '#d3212d') e.setAttribute('fill', '#ffd23f');
    }
    if (k === 'var(--color)' && !inside) e.setAttribute('stroke', '#fff');
    if (k === 'var(--deep)') e.setAttribute('stroke', inside ? '#fff' : 'var(--ks)');
    if (k === '#fff' && !whites) e.setAttribute('stroke', 'var(--k)');
    if (e.tagName === 'rect') tiles.push({ x: b.x, y: b.y, width: b.width, height: b.height, host });
  }
  const b = svg.getBBox(); svg.setAttribute('viewBox', `${b.x} ${b.y} ${b.width} ${b.height}`);
}
// Home's boards sit on a pale ground in light, which is what the pictures were drawn for, and on a deep one in dark.
const boards = () => app.querySelectorAll(`.act svg, .hero svg${document.documentElement.dataset.theme === 'dark' ? ', .stage svg' : ''}`).forEach(onColor);

/* Home: each kind of thing looks like what it is. The lesson is a photo, the article a page, review a stack of cards, the test a question with bubbles, the games their boards, and the subjects photos down the side. */
// Where a game goes back to: the screen it was started from.
let base = () => home();
let shelves = null, marked = {};
const gather = async () => { const [, bank] = await Promise.all([loadLearn().catch(() => null), fetch('test/math.json').then(r => r.json()).then(b => Array.isArray(b) ? b : []).catch(() => [])]); shelves = { pulled, nine, bank }; };
function home() {
  showing(home); base = home;
  if (!shelves) { frame('home', '<main class="home"></main>'); gather().then(() => { if (screen === home) home(); }); return; }
  const plan = workout(), left = plan.filter(id => !doneToday(id)), m = content && mindNow(), turn = Math.floor(back(0) / 864e5);
  const reads = reading(m);
  const up = m && upNext(m), from = a => a.pulled ? 'From Wikipedia' : esc(a.subject);
  // The big photo: the next lesson if there is one, else today's article, else the next game.
  let lead, tall = reads[0];
  if (up) lead = { ...up, where: `${esc(up.where)}${up.all > 1 ? `, ${up.skill ? 'skill' : 'lesson'} ${up.n + 1} of ${up.all}${up.unit ? `<span> in ${esc(up.unit)}</span>` : ''}` : ''}` };
  else if (tall) { lead = { photo: tall.photo, where: `Today's article, ${tall.pulled ? 'from Wikipedia' : esc(tall.subject)}`, title: tall.title, text: tall.hook, go: 'Read it', act: (a => () => article(a.id, null, home))(tall) }; tall = reads[1]; }
  else if (plan.length) { const id = left[0] || plan[0]; lead = { game: id, where: `${SKILLS[GAMES[id].skill].name}, ${levelText(id).toLowerCase()}`, title: GAMES[id].name, text: SAY[id], go: left.length ? 'Play' : 'Play again', act: () => begin(id, left.length > 0) }; }
  const due = m?.reviewsLeft, first = m?.queue[0], old = m?.memory.filter(c => !c.flagged).length;
  const made = p => hint('Photo', `${p.shows ? p.shows.replace(/\.$/, '') + '. ' : ''}${p.drawn ? 'Drawn, not a photo. ' : ''}By ${p.by}, ${p.license}.`);
  const by = p => !p.by ? '' : `<span class="credit" ${made(p)}>${esc(p.by.length > 34 ? p.by.split(/[,(/]/)[0].trim() : p.by)}</span>`;
  // One real test question, short enough to answer right here.
  const asks = shelves.bank.filter(q => q.options && !m?.flagged.has(q.id) && q.ask.length < 80 && q.why.length < 100 && !q.table && !q.chart && !q.passage && !/^Which/.test(q.ask) && q.options.join('').length < 13 && !q.ask.includes('^')), ask = asks[turn % (asks.length || 1)];
  const pile = !old ? '' : `<button class="pile" id="again" ${hint(...WORDS.review)}>${'<i></i>'.repeat(Math.min(due, 4) - 1 > 0 ? Math.min(due, 4) - 1 : 0)}<span class="face"><b>${due ? esc(first.q.ask) : `You're caught up. The next ones come back ${nextDue(m)}.`}</b><span>${due ? `${due} ${due === 1 ? 'card' : 'cards'} to go over` : 'What you\'ve learned'}${AGAIN}</span></span></button>`;
  frame('home', `<main class="home">
    <section class="hero ${lead?.game ? 'game' : ''}" ${lead?.game ? `style="${paint(GAMES[lead.game].skill)}"` : ''}>${lead?.game ? picture(lead.game) : lead?.photo?.by ? `${pic(lead.photo, '(max-width: 800px) 100vw, 50vw')}${by(lead.photo)}` : ''}
      ${lead ? `<div class="lead-words"><p class="lead-at" ${lead.unit ? hint(lead.unit, 'The unit this is part of.') : ''}>${lead.where}</p><h1 class="${lead.title.length > 34 ? 'wordy' : ''}">${esc(lead.title)}</h1><p class="hook">${esc(lead.text)}</p><button class="go" id="lead">${lead.go}</button></div>` : ''}</section>
    <div class="todo">${tall ? `<button class="tale ${tall.photo?.by ? '' : 'bare'}" id="read" aria-label="Keep reading: ${esc(tall.title)}">${tall.photo?.by ? `<span class="shot" ${made(tall.photo)}>${pic(tall.photo, '(max-width: 800px) 30vw, 12vw')}</span>` : ''}<span class="lines"><b>${esc(tall.title)}</b><span class="hook">${esc(tall.hook)}</span><span class="more"><u>Keep reading</u><i>${from(tall)}</i></span></span></button>` : ''}${pile}
      <section class="sheet"><button class="sheet-top" data-go="test">Test yourself<i>10 questions</i></button>${ask ? `<p>${esc(ask.ask)}</p><p class="why" role="status"></p><div class="bubbles">${ask.options.map((o, i) => `<button data-bubble="${i}"><i>${'ABCD'[i]}</i>${esc(o)}</button>`).join('')}</div>` : '<p>SAT and ACT style, with the reasons after.</p>'}</section></div>
    <section class="five"><div class="five-top"><h2>${left.length ? `Today's ${['', 'one', 'two', 'three', 'four', 'five'][plan.length]} games` : 'All done today'}</h2><p>${left.length === plan.length ? plan.length === 5 ? 'One for each skill' : '' : left.length ? `${plan.length - left.length} of ${plan.length} done` : 'New ones tomorrow'}</p>${left.length ? `<button id="start">${left.length === plan.length ? 'Play them all' : 'Keep going'}</button>` : '<button id="week">See your week</button>'}</div>
      <div class="stages">${plan.map(id => `<button class="stage ${doneToday(id) ? 'done' : ''}" style="${paint(GAMES[id].skill)}" data-play="${id}"><span class="ground">${picture(id)}</span><span class="lab">${GAMES[id].name}<i>${doneToday(id) ? 'Done' : levelText(id)}</i></span></button>`).join('')}</div></section>
    <nav class="nine" aria-label="Subjects">${shelves.nine.map(s => { const at = standing(s.id); return `<button class="sub" data-subject="${s.id}" style="--c:var(--${s.id})" ${hint(s.name, `${s.photo.shows}. Photo by ${s.photo.by}, ${s.photo.license}.`)}><span class="n"><b>${esc(s.name)}</b><i>${at.at}</i><span class="bands">${at.bands.map(v => `<u><i style="width:${v * 100}%"></i></u>`).join('')}</span></span><span class="pic">${pic(s.photo, '(max-width: 800px) 40vw, 10vw')}</span></button>`; }).join('')}</nav></main>`);
  boards();
  const on = (x, f) => { const b = document.getElementById(x); if (b) b.onclick = f; };
  on('lead', lead?.act); on('read', () => article(tall.id, null, home)); on('again', due ? review : () => views('learning')); on('start', () => begin(left[0])); on('week', progress);
  // Marking a bubble answers it on the spot. It's a taste of the test, so nothing is saved.
  const sheet = app.querySelector('.bubbles');
  const mark = n => {
    const ok = n === ask.answer; marked = { id: ask.id, n }; sheet.dataset.over = 1;
    sheet.querySelectorAll('button').forEach((x, i) => { x.disabled = true; x.classList.toggle('was-right', i === ask.answer); x.classList.toggle('was-wrong', i === n && !ok); });
    app.querySelector('.sheet .why').textContent = `${ok ? 'Right.' : `It's ${'ABCD'[ask.answer]}.`} ${ask.why}`;
  };
  if (sheet) { sheet.onclick = e => { const b = e.target.closest('[data-bubble]'); if (b && !b.disabled) mark(+b.dataset.bubble); }; if (marked.id === ask.id) mark(marked.n); }
}
// Light and dark set the boards differently. Only they get drawn again, so nothing you've marked or typed is lost.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (screen !== home) return; app.querySelectorAll('.stage').forEach(b => { b.querySelector('.ground').innerHTML = picture(b.dataset.play); if (document.documentElement.dataset.theme === 'dark') onColor(b.querySelector('svg')); }); });

/* Games: today's five on their skills' colors, and all 30 by skill. */
function games(show) {
  showing(games); base = games;
  const plan = workout(), next = plan.find(id => !doneToday(id)) || plan[0], keys = Object.keys(SKILLS);
  const inside = id => { const g = GAMES[id], over = doneToday(id); return `${picture(id)}<div class="tag">${SKILLS[g.skill].name}<i>${levelText(id)}</i></div><div class="gname"><b>${g.name}</b><i>${over ? 'Done' : SKILLS[g.skill].name}</i></div><div class="slab"><h1>${g.name}</h1><p>${SAY[id]}</p><button class="go" data-play="${id}">${over ? 'Play again' : 'Play'}</button></div>`; };
  frame('games', `<main class="gpage"><section class="acts">${plan.map(id => `<section class="act ${doneToday(id) ? 'done' : ''} ${id === next ? 'on' : ''}" style="${paint(GAMES[id].skill)}" data-act="${id}">${inside(id)}</section>`).join('')}</section>
    <div class="index">${keys.map(s => `<div class="col" style="${paint(s)}"><h2>${SKILLS[s].name}<i>${term('level')}</i></h2>${IDS.filter(id => GAMES[id].skill === s).map(id => `<button class="tile" data-game="${id}">${GAMES[id].name}<i>${played(id).length ? whole(levelOf(id)) : '<span class="nil">New</span>'}</i></button>`).join('')}</div>`).join('')}</div></main>`);
  boards();
  // Resting on a game in the list brings it on stage in its own skill's color. Leaving the list puts today's games back.
  const acts = [...app.querySelectorAll('.act')], light = el => acts.forEach(a => a.classList.toggle('on', a === el));
  let wait, shown = null;
  const put = (el, id) => { el.innerHTML = inside(id); onColor(el.querySelector('svg')); el.style.cssText = paint(GAMES[id].skill); };
  const stage = id => { if (shown) put(shown, shown.dataset.act); shown = null; if (!id) return light(acts.find(a => a.dataset.act === next)); const el = acts.find(a => GAMES[a.dataset.act].skill === GAMES[id].skill) || acts[0]; shown = el; put(el, id); light(el); };
  const list = app.querySelector('.index');
  if (matchMedia('(hover: hover)').matches) { list.addEventListener('mouseover', e => { const id = e.target.closest('.tile')?.dataset.game; if (!id) return; clearTimeout(wait); wait = setTimeout(() => stage(id), 140); }); list.addEventListener('mouseleave', () => { clearTimeout(wait); stage(null); }); }
  list.addEventListener('focusin', e => { const id = e.target.closest('.tile')?.dataset.game; if (id && e.target.matches(':focus-visible')) stage(id); });
  acts.forEach(a => a.addEventListener('click', e => { if (!e.target.closest('button')) light(a); }));
}
// The find box also lights up matching games on the Games page.
app.addEventListener('input', e => { if (!e.target.closest('.find')) return; const q = e.target.value.trim().toLowerCase(); app.querySelectorAll('.index .tile').forEach(b => { const hit = b.textContent.toLowerCase().includes(q); b.classList.toggle('miss', !!q && !hit); b.classList.toggle('hit', !!q && hit); }); });
findable.push(() => IDS.map(id => ({ name: GAMES[id].name, kind: `${SKILLS[GAMES[id].skill].name} game`, open: () => intro(id) })));

// A game you've never played, or one with a new rule, explains itself instead of dropping you in.
const begin = (id, fromWorkout = true) => played(id).length && !newRules(id).length ? play(id, fromWorkout) : intro(id, fromWorkout);

/* Feedback: kept with your progress, and a progress reset leaves it alone. */
const REASONS = ['I didn\'t get it', 'Too easy', 'Too hard', 'Too fast', 'Boring', 'Something\'s broken', 'I like it'];
function feedback(id, after = closeModal) {
  const picked = new Set();
  modal(`<h2>Feedback on ${GAMES[id].name}</h2><div class="reasons">${REASONS.map((r, i) => `<button data-do="pick" data-i="${i}" aria-pressed="false">${r}</button>`).join('')}</div><textarea rows="3" aria-label="Your note" placeholder="Anything else? What confused you, or what would you change?"></textarea><p class="told" role="status"></p><div class="actions"><button class="go" data-do="save">Save feedback</button><button data-do="cancel">Cancel</button></div>`, {
    pick: b => { const r = REASONS[b.dataset.i], on = !picked.has(r); on ? picked.add(r) : picked.delete(r); b.setAttribute('aria-pressed', on); layer.querySelector('.told').textContent = ''; },
    save: async () => {
      const note = layer.querySelector('textarea').value.trim();
      if (!picked.size && !note) { layer.querySelector('.told').textContent = 'Pick one or write a note first.'; return; }
      if (await save({ feedback: { g: id, t: Date.now(), level: +levelOf(id).toFixed(1), reasons: [...picked], note } })) {
        modal('<h2>Feedback saved</h2><p>It\'s kept with this game. You can see it on the game\'s page.</p><div class="actions"><button class="go" data-do="ok">OK</button></div>', { ok: after }, after);
      }
    },
    cancel: after,
  }, after);
  layer.querySelector('textarea').oninput = () => { layer.querySelector('.told').textContent = ''; };
  layer.querySelector('textarea').focus();
}
const feedbackList = id => { const f = state.feedback.filter(x => x.g === id); return f.length ? `<div class="notes"><h2>Your feedback</h2><ul>${f.map(x => `<li><span><b>${esc(x.reasons.join(', '))}</b>${x.reasons.length && x.note ? ': ' : ''}${esc(x.note)}</span><button data-drop="${x.t}">Remove</button></li>`).join('')}</ul></div>` : ''; };

function chart(id) {
  const s = played(id).slice(-30);
  if (s.length < 2) return '';
  const lo = Math.max(1, Math.floor(Math.min(...s.map(x => x.to))) - 1), hi = Math.min(20, Math.ceil(Math.max(...s.map(x => x.to))) + 1);
  const x = i => i / (s.length - 1) * 100, y = v => (hi - v) / (hi - lo) * 100;
  return `<div class="chart"><h2>Your level, last ${s.length} games</h2><div class="plot"><span class="hi">${hi}</span><span class="lo">${lo}</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${s.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.to)}`).join('')}" vector-effect="non-scaling-stroke"/></svg>${s.map((p, i) => `<i style="left:${x(i)}%;top:${y(p.to)}%" data-tip="${new Date(p.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: level ${p.to.toFixed(1)}"></i>`).join('')}</div></div>`;
}
function intro(id, fromWorkout = !doneToday(id) && workout().includes(id)) {
  showing(() => intro(id, fromWorkout));
  const g = GAMES[id], n = played(id).length, news = newRules(id);
  frame('games', `<main class="intro" style="${paint(g.skill)}"><div class="poster">${picture(id)}</div><div class="card"><h1>${g.name}</h1>${news.length ? `<div class="news"><b>New at your level</b>${news.map(a => `<p>${a[1]}</p>`).join('')}</div>` : ''}${howTo(id, news)}${example(id, levelOf(id))}<dl><div><dt>Controls</dt><dd>${controls(g.controls)}</dd></div><div><dt>${term('level')}</dt><dd>${whole(levelOf(id))}</dd></div><div><dt>Times played</dt><dd>${n}</dd></div></dl><div class="actions"><button class="go" id="start">Play</button><button id="fb">Give feedback</button><button id="back">Back</button></div>${feedbackList(id)}${chart(id)}</div></main>`);
  document.getElementById('start').onclick = () => play(id, fromWorkout);
  document.getElementById('fb').onclick = () => feedback(id, () => { closeModal(); intro(id, fromWorkout); });
  app.querySelectorAll('[data-drop]').forEach(b => b.onclick = async () => { if (await save({ dropFeedback: +b.dataset.drop })) intro(id, fromWorkout); });
  document.getElementById('back').onclick = () => base();
  document.getElementById('start').focus({ preventScroll: true });
}

const medal = a => `<span class="medal ${a.group} ${a.when ? '' : 'locked'}">${a.medal}</span>`;
function shelf() {
  showing(shelf);
  const all = awards(state.sessions), got = all.filter(a => a.when).length;
  const run = streak();
  frame('awards', `<main class="shelf"><h1>${got} of ${all.length} awards</h1>${run ? `<p class="mute">${run} day${run > 1 ? 's' : ''} in a row so far</p>` : ''}<ul>${all.map(a => `<li>${medal(a)}<div><b>${a.name}</b><p>${a.how}</p>${a.when ? `<p class="when">Earned ${new Date(a.when).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>` : `<div class="toward"><span><i style="width:${a.have / a.target * 100}%"></i></span>${a.have.toLocaleString('en-US')} of ${a.target.toLocaleString('en-US')}</div>`}</div></li>`).join('')}</ul></main>`);
}

let weekBack = 0;
function recapPanel() {
  const r = recap(state.sessions, weekBack), date = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const list = m => `<ul>${m.map(x => `<li style="${paint(GAMES[x.id].skill)}"><span class="dot"></span>${GAMES[x.id].name}<em class="${x.by > 0 ? 'up' : 'down'}">${x.by > 0 ? '+' : '−'}${Math.abs(x.by).toFixed(1)}</em></li>`).join('')}</ul>`;
  const low = r.weakest, shift = r.overall[1] - r.overall[0];
  return `<section class="panel recap"><div class="recap-top"><h2>${weekBack ? 'Last week' : 'This week'}, ${date(r.start)} to ${date(r.end)}</h2><div class="pick"><button data-week="0" aria-pressed="${!weekBack}">This week</button><button data-week="1" aria-pressed="${!!weekBack}">Last week</button></div></div>
    ${r.games ? `<p>${r.games} game${r.games > 1 ? 's' : ''} on ${r.days} day${r.days > 1 ? 's' : ''}, ${Math.round(r.right * 100)}% right. Overall level ${r.overall[1].toFixed(1)}, ${shift < 0 ? 'down' : 'up'} ${Math.abs(shift).toFixed(1)}.</p>
    <div class="recap-cols"><div><h3>Went up</h3>${r.up.length ? list(r.up) : '<p>Nothing yet. A game counts from your second play.</p>'}</div><div><h3>Slipped</h3>${r.down.length ? list(r.down) : '<p>Nothing</p>'}</div><div><h3>Work on</h3><p><button class="link" data-game="${low[0]}">${GAMES[low[0]].name}</button>, your lowest at level ${low[1].toFixed(1)}</p></div></div>`
    : `<p>${weekBack ? 'You didn\'t play last week.' : 'Nothing played yet this week. Your recap fills in as you go.'}</p>`}</section>`;
}

function levelPanel() {
  if (!state.sessions.length) return '';
  const v = whole(overall(state.sessions)), up = nextRank(v);
  return `<section class="panel overall"><b>${v}</b><div><h2>Overall level, out of 100</h2><p>It adds up your level in all 30 games. Your rank is ${rank(v)[1]}${up ? `, and ${up[1]} starts at ${up[0]}` : ', the top one'}.</p></div></section>`;
}

let sort = { key: 'skill', down: false };
function progress() {
  showing(progress);
  const month = back(30).getTime();
  const rows = IDS.map((id, i) => {
    const s = played(id), last = s.at(-1), older = s.filter(x => x.t < month).at(-1) ?? s[0];
    const recent = s.slice(-5);
    return { id, name: GAMES[id].name, skill: i, level: last?.to, best: s.length ? Math.max(...s.map(x => x.to)) : undefined, change: last && last.to - (s.some(x => x.t < month) ? older.to : older.from),
      right: recent.length ? recent.reduce((a, x) => a + x.right, 0) / recent.reduce((a, x) => a + x.n, 0) : undefined, ms: last?.ms ?? undefined, plays: s.length, last: last?.t };
  });
  rows.sort((a, b) => { const x = a[sort.key], y = b[sort.key]; if (x === undefined || y === undefined) return (x === undefined) - (y === undefined); return (x > y ? 1 : x < y ? -1 : 0) * (sort.down ? -1 : 1); });
  const cols = [['name', 'Game'], ['skill', 'Skill'], ['level', 'Level', WORDS.level[1]], ['best', 'Best level'], ['change', '30-day change', 'How far your level has moved in the last 30 days.'], ['right', 'Right answers', 'Across your last five plays.'], ['ms', 'Typical answer', 'Half your answers last time were faster than this.'], ['plays', 'Plays'], ['last', 'Last played']];
  const f = (v, g) => v === undefined ? '<span class="nil">–</span>' : g(v);
  const weeks = 16, first = back(0).getDay() + (weeks - 1) * 7, counts = {};
  state.sessions.forEach(s => counts[day(s.t)] = (counts[day(s.t)] || 0) + 1);
  const cells = [...Array(weeks * 7).keys()].map(i => { const d = back(first - i), n = counts[day(d)] || 0; return first - i < 0 ? '<i class="later"></i>' : `<i class="d${Math.min(4, Math.ceil(n / 2))}" data-tip="${d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}: ${n} game${n === 1 ? '' : 's'}"></i>`; }).join('');
  frame('progress', `<main class="progress">${views.tabs('games')}${levelPanel()}${recapPanel()}<section class="panel skills"><h2>Skill levels</h2>${Object.entries(SKILLS).map(([k, s]) => { const l = IDS.filter(id => GAMES[id].skill === k && played(id).length).map(levelOf), v = l.length ? l.reduce((a, b) => a + b) / l.length : 0; return `<div class="skill" style="${paint(k)}" data-tip="${l.length ? `Average of the ${l.length} ${s.name.toLowerCase()} game${l.length > 1 ? 's' : ''} you've played.` : 'Play one of these games to get a level.'}"><b>${s.name}</b><span class="bar"><i style="width:${v / 20 * 100}%"></i></span><em>${v ? v.toFixed(1) : '–'}</em></div>`; }).join('')}</section>
    <section class="panel"><h2>Last ${weeks} weeks</h2><div class="calendar"><div class="names"><span>Sun</span><span></span><span>Tue</span><span></span><span>Thu</span><span></span><span>Sat</span></div><div class="cells">${cells}</div></div></section>
    <section class="panel table"><table><thead><tr>${cols.map(([k, n, t]) => `<th aria-sort="${sort.key === k ? sort.down ? 'descending' : 'ascending' : 'none'}"><button data-sort="${k}" ${t ? `data-tip="${t}"` : ''}>${n}</button></th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr data-row="${r.id}" style="${paint(GAMES[r.id].skill)}"><td><button class="link">${r.name}</button></td><td><span class="dot"></span>${SKILLS[GAMES[r.id].skill].name}</td><td>${f(r.level, v => `<b>${v.toFixed(1)}</b>`)}</td><td>${f(r.best, v => v.toFixed(1))}</td><td>${f(r.change, v => `<span class="${v > 0.05 ? 'up' : v < -0.05 ? 'down' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}</span>`)}</td><td>${f(r.right, v => Math.round(v * 100) + '%')}</td><td>${f(r.ms, v => (v / 1000).toFixed(1) + ' s')}</td><td>${r.plays}</td><td>${f(r.last, ago)}</td></tr>`).join('')}</tbody></table></section></main>`);
  views.wire();
  app.querySelectorAll('[data-week]').forEach(b => b.onclick = () => { weekBack = +b.dataset.week; progress(); app.querySelector(`[data-week="${weekBack}"]`).focus(); });
  app.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { const k = b.dataset.sort; sort = { key: k, down: sort.key === k ? !sort.down : !['name', 'skill'].includes(k) }; progress(); app.querySelector(`[data-sort=${k}]`).focus(); });
  app.querySelectorAll('[data-row]').forEach(r => r.onclick = () => intro(r.dataset.row));
}

function settings() {
  const s = state.settings;
  const row = (key, label, options) => `<div class="setting"><span>${label}</span><div class="pick">${options.map(([v, n]) => `<button data-do="set" data-key="${key}" data-value='${JSON.stringify(v)}' aria-pressed="${(s[key] ?? 'auto') === v}">${n}</button>`).join('')}</div></div>`;
  modal(`<h2>Settings</h2>${row('workout', 'Games in a workout', [[3, '3'], [5, '5']])}${row('relaxed', 'Time limits', [[false, 'Normal'], [true, 'Double']])}${row('sound', 'Sound', [[true, 'On'], [false, 'Off']])}${row('theme', 'Colors', [['light', 'Light'], ['dark', 'Dark'], ['auto', online ? 'Match device' : 'Match Windows']])}<div class="setting"><span>Progress</span><div class="pick"><button data-do="backup">Save a backup</button><button data-do="restore">Restore…</button><button data-do="reset">Reset…</button></div></div><p class="where">${online ? 'Your progress is saved in this browser only, so clearing the browser\'s data clears it too. A backup file keeps it safe, and moves it to another device.' : 'Your progress is saved on this PC. A backup file moves it to another one.'}</p>${online ? '<p class="where">Adding Rewrinkle to your home screen? Save a backup first. The copy on the home screen starts empty, and you restore the backup there.</p>' : ''}<div class="actions"><button class="go" data-do="close">Done</button></div>`, {
    set: async b => { if (await save({ settings: { [b.dataset.key]: JSON.parse(b.dataset.value) } })) { theme(); screen?.(); settings(); } },
    backup,
    restore: () => {
      const pick = document.createElement('input'); pick.type = 'file'; pick.accept = '.json,application/json';
      pick.onchange = async () => {
        const text = await pick.files[0].text();
        modal('<h2>Restore this backup?</h2><p>It replaces the levels and scores that are here now.</p><div class="actions"><button data-do="yes">Restore it</button><button class="go" data-do="no">Keep what\'s here</button></div>', { no: settings, yes: async () => {
          try { await restore(text); closeModal(); home(); } catch (error) { modal(`<h2>Nothing was restored</h2><p>${esc(error.message)} Your progress is as it was.</p><div class="actions"><button class="go" data-do="no">OK</button></div>`, { no: settings }); }
        } });
      };
      pick.click();
    },
    reset: () => modal('<h2>Reset all progress?</h2><p>Every level, streak, award, and score goes back to zero, and so does what you\'ve learned. Your backpack stays. ' + (online ? 'There\'s no way back unless you save a backup first.' : 'A backup copy stays in the app\'s data folder.') + '</p><div class="actions"><button data-do="yes">Reset progress</button><button class="go" data-do="no">Keep it</button></div>', { yes: async () => { if (await save({ reset: true })) { closeModal(); home(); } }, no: settings }),
    close: closeModal,
  });
}

/* Running a game */
class Quit extends Error {}
let running = null, asked = 0;

async function play(id, fromWorkout) {
  const g = GAMES[id], history = played(id), from = levelOf(id);
  const slack = state.settings.relaxed ? 2 : 1;
  const run = { level: from, right: 0, n: 0, times: [], misses: [], items: {}, clean: !history.length, paused: false, tasks: new Set(), used: new Set() };
  running = run; showing(null); hideTip();
  document.body.className = 'playing';
  app.innerHTML = `<main class="play" style="${paint(g.skill)}"><div class="bar-top"><b>${g.name}</b><div class="ticks"></div><span id="lv">Level ${whole(from)}</span><button id="pause">Pause <kbd>esc</kbd></button></div><div class="board"><div class="limit"><i></i></div><div class="stagebox"></div></div></main>`;
  const stage = app.querySelector('.stagebox'), limitBar = app.querySelector('.limit i'), ticks = app.querySelector('.ticks');

  // All timing runs through this clock, so pausing or hiding the window freezes everything at once.
  // It ticks once per screen refresh, so motion is as smooth as the monitor, and a hiccup in the PC never costs more than a tenth of a second.
  let then = performance.now(), clock;
  const beat = () => { const now = performance.now(), dt = Math.min(now - then, 100) * speed; then = now; if (!run.paused) [...run.tasks].forEach(t => t.tick(dt)); clock = requestAnimationFrame(beat); };
  clock = requestAnimationFrame(beat);
  const task = start => new Promise((resolve, reject) => {
    const t = { tick() { }, reject, end(v) { run.tasks.delete(t); resolve(v); } };
    run.tasks.add(t); start(t);
  });
  run.quit = () => { window.speechSynthesis?.cancel(); [...run.tasks].forEach(t => t.reject(new Quit())); run.tasks.clear(); };
  run.pause = () => {
    if (run.paused || running !== run) return;
    run.paused = true; app.querySelector('.play').classList.add('paused');
    const resume = () => { closeModal(); run.paused = false; app.querySelector('.play').classList.remove('paused'); stage.querySelector('input')?.focus(); };
    const show = () => modal(`<h2>${g.name}, paused</h2>${howTo(id)}<p>Leaving now won't save this game.</p><div class="actions"><button class="go" data-do="resume">Resume</button><button data-do="restart">Start over</button><button data-do="feedback">Give feedback</button><button data-do="leave">Leave</button></div>`,
      { resume, feedback: () => feedback(id, show), restart: () => { closeModal(); run.next = () => play(id, fromWorkout); run.quit(); }, leave: () => { closeModal(); run.next = () => base(); run.quit(); } }, resume);
    show();
  };
  document.getElementById('pause').onclick = run.pause;

  // Decision: a round keeps the rules it started with. The level still moves, and a new rule waits for the next round.
  const [low, high] = rangeAt(id, from), ease = x => { limitBar.style.transform = `scaleX(${x})`; };
  const c = {
    get level() { return Math.max(low, Math.min(high - 0.01, run.level)); },
    // Practice comes back until a round with these rules has gone well.
    fresh: !history.some(s => s.from >= low && s.right / s.n >= 0.85),
    show(html) { stage.className = 'stagebox'; stage.innerHTML = html; ease(0); },
    one: s => stage.querySelector(s), all: s => [...stage.querySelectorAll(s)],
    expect(x) { if (testing) window.__expect = x && { ...x, id: ++asked }; },
    wait: ms => task(t => { let left = ms; t.tick = dt => { if ((left -= dt) <= 0) t.end(); }; }),
    animate: (ms, step) => task(t => { let left = ms; t.tick = dt => { step(dt); if ((left -= dt) <= 0) t.end(); }; }),
    // Only voices installed on this PC: the browser's online voices send the text away to be spoken.
    canSpeak: () => state.settings.sound && !testing && !!window.speechSynthesis?.getVoices().some(v => v.localService && v.lang.startsWith('en')),
    speak(text) {
      const voice = speechSynthesis.getVoices().find(v => v.localService && v.lang.startsWith('en'));
      if (!voice) return false;
      const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.rate = 1.1;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      return true;
    },
    listen(button, fn, key) {
      if (testing) button.dataset.press = key;
      const press = e => { if (run.paused || e.key.toLowerCase() !== key.toLowerCase() || e.repeat) return; e.preventDefault(); fn(); };
      const click = () => { if (!run.paused) fn(); };
      addEventListener('keydown', press); button.addEventListener('click', click);
      return () => { removeEventListener('keydown', press); button.removeEventListener('click', click); };
    },
    input(setup, { limit, every } = {}) {
      let cleanup, spent = 0, since = 0;
      return task(t => {
        const max = limit && limit * slack * speed;
        const done = (value, timeout = false) => t.end({ value, ms: spent, timeout });
        t.tick = dt => {
          spent += dt; since += dt;
          if (every && since >= every[0] * slack) { since = 0; every[1](); }
          if (max) { ease(Math.max(0, 1 - spent / max)); if (spent >= max) done(undefined, true); }
        };
        cleanup = setup(done);
      }).finally(() => { if (typeof cleanup === 'function') cleanup(); });
    },
    shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); },
    fromBank(bank, idAt) {
      // Missed items come back first after a day, then new ones, then whatever you saw longest ago.
      const tier = 1 + Math.min(3, Math.floor((run.level - 1) / 5)), seen = r => state.items[`${id}:${r[idAt]}`];
      const rank = r => { const s = seen(r); if (!s) return 1 + Math.abs(+r[0] - tier) * 0.3; if (s.miss && Date.now() - s.t > 72e6) return 0.5; return 10 + s.t / 1e13; };
      const open = shuffle(bank.filter(r => !run.used.has(r[idAt]) && +r[0] <= tier + 1)).sort((a, b) => rank(a) - rank(b));
      run.used.add(open[0][idAt]);
      return open[0];
    },
    async trials(n, fn) {
      ticks.innerHTML = '<i></i>'.repeat(n);
      for (let i = 0; i < n; i++) { ticks.children[i].className = 'now'; run.tick = ticks.children[i]; await fn(i); }
    },
    async choose({ html, options, plain = options, answer, keys, keyNames, limit, cls = '', ungraded, ...info }) {
      keys ||= options.map((_, i) => String(i + 1));
      keyNames ||= keys.map(k => ({ ArrowLeft: '←', ArrowRight: '→' }[k] || k));
      c.show(`${html}<div class="choices ${cls}">${options.map((o, i) => `<button class="choice"><span>${o}</span> <kbd>${keyNames[i]}</kbd></button>`).join('')}</div>`);
      c.expect({ key: keys[answer], wrong: keys[(answer + 1) % keys.length] });
      const buttons = c.all('.choice');
      const r = await c.input(done => { const off = buttons.map((b, i) => c.listen(b, () => done(i), keys[i])); return () => off.forEach(f => f()); }, { limit });
      c.expect(null);
      const ok = r.value === answer;
      if (ungraded) return { ok };
      buttons[answer].classList.add('right');
      if (!ok && !r.timeout) buttons[r.value].classList.add('wrong');
      await c.grade(ok, { ms: r.ms, answer: plain[answer], given: r.timeout ? 'Out of time' : plain[r.value], ...info });
      return { ok };
    },
    async type({ html, answer, check = v => v.replace(/[, $%]/g, '') === answer, shown = answer, limit, every, words, ungraded, ...info }) {
      c.show(`${html}<div class="typing"><input enterkeyhint="go" autocomplete="off" spellcheck="false" aria-label="Your answer" ${words ? '' : 'inputmode="numeric"'}><button class="go">Enter</button></div>`);
      c.expect({ type: answer });
      const field = c.one('input'), button = c.one('.typing .go');
      field.focus();
      const r = await c.input(done => {
        const send = () => field.value.trim() ? done(field.value.trim()) : c.shake(field);
        button.onclick = send;
        field.onkeydown = e => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); e.stopPropagation(); send(); } };
      }, { limit, every });
      c.expect(null);
      field.disabled = button.disabled = true;
      const ok = !r.timeout && check(r.value);
      if (ungraded) return ok;
      field.classList.add(ok ? 'right' : 'wrong');
      await c.grade(ok, { ms: r.ms, answer: shown, given: r.timeout ? 'Out of time' : r.value, ...info });
      return { ok };
    },
    async grade(ok, { ms, prompt, answer, given, note, item, credit = ok ? 1 : 0, neutral, hold, say } = {}) {
      run.n++; run.right += credit;
      if (ms !== undefined) run.times.push(ms);
      if (!ok) run.clean = false;
      // First time playing, levels climb faster until the first miss, so you don't grind through easy ones.
      const step = 0.35 * (g.step || 1);
      if (!neutral || ok) run.level = Math.max(1, Math.min(20, run.level + (ok ? step * (run.clean ? 2.2 : 1) : -2 * step)));
      if (item) run.items[`${id}:${item}`] = { t: Date.now(), miss: !ok };
      if (!ok && !g.noReview && prompt) run.misses.push({ prompt, answer, given, note });
      document.getElementById('lv').textContent = `Level ${whole(run.level)}`;
      run.tick.className = ok ? 'right' : 'wrong';
      sound(ok ? 'right' : 'wrong');
      stage.classList.add(ok ? 'was-right' : 'was-wrong');
      if (say) stage.insertAdjacentHTML('beforeend', `<p class="verdict">${say}</p>`);
      if (!ok && (note || answer) && !hold && !g.noReview) {
        stage.insertAdjacentHTML('beforeend', `<div class="verdict"><p><b>${esc(answer)}</b>${note ? `<span>${esc(note)}</span>` : ''}</p><button class="go" id="next">Continue <kbd>enter</kbd></button></div>`);
        ease(0);
        c.expect({ clicks: ['#next'] });
        await c.input(done => c.listen(c.one('#next'), () => done(), 'Enter'));
        c.expect(null);
      } else await c.wait(hold ?? (say ? 2200 : ok ? (g.noReview ? 160 : 380) : g.noReview ? 450 : 1300));
    },
  };

  const cleanUp = () => { cancelAnimationFrame(clock); c.expect(null); if (running === run) running = null; };
  try {
    for (const n of [3, 2, 1]) { c.show(`<p class="count">${n}</p>`); sound('tick'); await c.wait(testing ? 50 : 600); }
    await g.play(c);
  } catch (error) {
    cleanUp();
    if (error instanceof Quit) return run.next();
    console.error(error);
    base();
    return modal(`<h2>${g.name} hit a problem</h2><p>${esc(error.message)}</p><div class="actions"><button class="go" data-do="close">Back to games</button></div>`, { close: closeModal });
  }
  cleanUp();
  const sorted = run.times.sort((a, b) => a - b);
  const session = { g: id, t: Date.now(), from, to: run.level, right: run.right, n: run.n, ms: sorted.length ? Math.round(sorted[sorted.length >> 1]) : null };
  const best = Math.max(0, ...history.map(s => s.to));
  showing(() => results(id, session, run.misses, best, fromWorkout));
  sound('done');
  await save({ session, items: run.items });
  if (!inModal()) screen?.();
}

function results(id, s, misses, best, fromWorkout) {
  const had = awards(state.sessions.filter(x => !(x.t === s.t && x.g === id)));
  const won = awards(state.sessions).filter((a, i) => a.when && !had[i].when);
  showing(() => results(id, s, misses, best, fromWorkout));
  const g = GAMES[id], left = workout().filter(x => !doneToday(x)), next = fromWorkout && left[0];
  const move = s.to - s.from, headline = best && s.to > best ? 'New best level' : move > 2 ? 'Big jump' : move > 0.05 ? 'Moving up' : move < -0.05 ? 'Tough round' : 'Held steady';
  frame('games', `<main class="results" style="${paint(g.skill)}"><section class="score"><p>${g.name}</p><h1>${headline}</h1><div class="track" ${hint(...WORDS.level)}><i style="left:${(Math.min(s.from, s.to) - 1) / 19 * 100}%;width:${Math.abs(move) / 19 * 100}%" class="${move < 0 ? 'down' : ''}"></i><b style="left:${(s.to - 1) / 19 * 100}%"></b></div><p class="line">Level ${s.to.toFixed(1)}, ${move < 0 ? 'down' : 'up'} ${Math.abs(move).toFixed(1)}. ${Math.round(s.right / s.n * 100)}% right.${s.ms ? ` Typical answer ${(s.ms / 1000).toFixed(1)} seconds.` : ''}</p><div class="actions">${next ? `<button class="go" id="next">Next: ${GAMES[next].name}</button>` : fromWorkout ? '<button class="go" id="finish">Finish workout</button>' : ''}<button id="again" class="${fromWorkout ? '' : 'go'}">Play again</button><button id="fb">Give feedback</button><button id="done">All games</button></div></section>
    ${won.length ? `<section class="panel won"><h2>New award${won.length > 1 ? 's' : ''}</h2><ul>${won.map(a => `<li>${medal(a)}<div><b>${a.name}</b><p>${a.how}</p></div></li>`).join('')}</ul></section>` : ''}${misses.length ? `<section class="panel misses"><h2>Worth another look</h2><ul>${misses.map(m => `<li><p>${esc(m.prompt)}</p><p><b>${esc(m.answer)}</b><s>${esc(m.given)}</s></p>${m.note ? `<p class="note">${esc(m.note)}</p>` : ''}</li>`).join('')}</ul></section>` : ''}${played(id).length > 1 ? `<section class="panel">${chart(id)}</section>` : ''}</main>`);
  const on = (x, f) => { const b = document.getElementById(x); if (b) b.onclick = f; };
  on('next', () => begin(next)); on('fb', () => feedback(id)); on('finish', home); on('done', games); on('again', () => begin(id, fromWorkout));
  app.querySelector('.actions .go').focus();
}

addEventListener('keydown', e => {
  if (e.key !== 'Escape' || inModal()) return;
  if (running) running.pause(); else if (learning()) learning().leave(); else if (examining()) examining().leave(); else if (state) home();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !testing) running?.pause(); });

// Progress opens on what you've learned once there's something there, and on the games until then.
Object.assign(go, { home, games, progress: () => state.learn.some(e => e.k === 'answer') ? views('learning') : progress(), scores: progress, awards: shelf, settings, learn, test: exam, pack: backpack });
// Two different faults, said two different ways: the scores couldn't be read, or they could and the first screen wouldn't draw.
let read = false;
try { await load(); read = true; } catch (error) {
  console.error(error);
  app.innerHTML = online ? '<main class="stopped"><h1>This browser won\'t let Rewrinkle save</h1><p>Try reloading the page, or leave private browsing. Nothing saved before is lost.</p></main>' : '<main class="stopped"><h1>Rewrinkle needs a restart</h1><p>Close every Rewrinkle window and open the app again. Your progress is safe.</p></main>'
}
if (read) try { home(); } catch (error) {
  console.error(error);
  app.innerHTML = `<main class="stopped"><h1>That screen didn't open</h1><p>Your progress is safe. ${online ? 'Reload the page' : 'Close Rewrinkle and open it again'}. If it happens again, save a backup first.</p><div class="actions"><button class="go" id="reload">Reload</button><button id="keep">Save a backup</button></div></main>`;
  document.getElementById('reload').onclick = () => location.reload(); document.getElementById('keep').onclick = backup;
}
