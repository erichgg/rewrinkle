// The 10-question test: a calculator where the real exams allow one, and a sketch pad beside every question.
// Decision: no clock and no limit unless exam pace is on. Time is always kept, but it only shows where speed is the point.
// A limit measures speed as well as knowledge (Gernsbacher 2020). With exam pace on, the clock is always in view. The time spent is kept either way.
const paced = () => !!state.settings.paced, timed = t => t.paced !== false;
import { app, state, save, esc, frame, modal, closeModal, sound, showing, go, hideTip } from './core.js';
import { calculator } from './calc.js';
import { pad } from './pad.js';

let bank = null, run = null;
export const examining = () => run;
// Seconds a question, from the SAT's published timing (math, reading) and the ACT's (science).
const KINDS = {
  mix: { name: 'Mixed', about: '4 math, 3 reading and writing, 3 data', plan: { math: 4, words: 3, data: 3 } },
  math: { name: 'Math', about: 'Algebra, functions, geometry, and statistics', plan: { math: 10 } },
  words: { name: 'Reading and writing', about: 'Short passages, word choice, and grammar', plan: { words: 10 } },
  data: { name: 'Data and science', about: 'Read a table or a chart, and judge an experiment', plan: { data: 10 } },
};
const PACE = { math: 95, words: 71, data: 60 };
const long = k => Object.entries(KINDS[k].plan).reduce((s, [a, n]) => s + PACE[a] * n, 0) * (state.settings.relaxed ? 2 : 1);
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const mark = '<svg viewBox="0 0 16 20" class="bm" aria-hidden="true"><path d="M2 2h12v16l-6-5-6 5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const load = async () => { bank ||= (await Promise.all(['math', 'words', 'data'].map(f => fetch(`test/${f}.json`).then(r => r.ok ? r.json() : Promise.reject(Error(r.status)))))).flat(); return bank; };

// New questions first, then the ones you saw longest ago. Topics spread out, and it gets harder as you go.
function choose(kind) {
  const seen = {}, flagged = new Set(); state.tests.forEach(t => t.qs.forEach(q => { seen[q.id] = t.t; }));
  state.learn.filter(e => e.k === 'flag').forEach(e => e.off ? flagged.delete(e.q) : flagged.add(e.q));
  const out = [];
  for (const [area, n] of Object.entries(KINDS[kind].plan)) {
    const open = bank.filter(q => q.area === area && !flagged.has(q.id)).map(q => ({ q, s: (seen[q.id] || 0) / 1e13 * 10 + (seen[q.id] ? 10 : 0) + Math.random() })).sort((a, b) => a.s - b.s).map(x => x.q);
    const want = Array.from({ length: n }, (_, i) => 1 + Math.min(2, Math.floor(i / n * 3 + .15))), topics = {}, got = [];
    for (const level of want) {
      const fresh = q => seen[q.id] ? 0 : 4, best = open.filter(q => !got.includes(q)).map((q, i) => ({ q, s: fresh(q) - Math.abs(q.level - level) * 1.5 - (topics[q.topic] || 0) * 2 - i / open.length })).sort((a, b) => b.s - a.s)[0].q;
      got.push(best); topics[best.topic] = (topics[best.topic] || 0) + 1;
    }
    out.push(...got.sort((a, b) => a.level - b.level));
  }
  return out;
}

export async function exam() {
  const ready = await load().catch(() => null); stop();
  showing(exam);
  if (!ready) { frame('test', '<main class="page"><h1>The questions didn\'t load</h1><div class="actions"><button class="go" id="retry">Try again</button></div></main>'); app.querySelector('#retry').onclick = exam; return; }
  const past = [...state.tests].reverse(), date = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  frame('test', `<main class="page exam-start"><section><h1>Ten questions</h1><p class="lead">SAT and ACT style. Pick what kind.</p><div class="kinds">${Object.entries(KINDS).map(([k, v]) => { const best = Math.max(-1, ...past.filter(t => t.kind === k).map(t => t.right)); return `<button data-kind="${k}"><h2>${v.name}</h2><p>${v.about}</p>${paced() ? `<span>${Math.round(long(k) / 60)} minutes</span>` : ''}${best >= 0 ? `<b>Best ${best} of 10</b>` : ''}</button>`; }).join('')}</div><div class="setting"><span>Exam pace<small>${paced() ? 'There\'s a time limit, and the clock\'s in view' : 'Off, so there\'s no clock and no time limit'}</small></span><button class="switch" role="switch" id="paced" aria-checked="${paced()}" aria-label="Exam pace"></button></div><p class="mute">None of these are copied from a real test. The math and data answers are checked by a program, and the reading and writing ones were also solved without the answer key. There's no SAT or ACT score, because these questions haven't been tried against the real tests.</p></section>
    <section class="panel history"><h2>${past.length ? 'Your tests' : 'No tests yet'}</h2>${past.length ? `<ul>${past.slice(0, 12).map((t, i) => `<li><button data-past="${past.length - 1 - i}"><b>${t.right}</b><span>${KINDS[t.kind].name}<small>${date(t.t)}${timed(t) ? `, ${clock(t.seconds)}` : ''}</small></span><i class="pips">${t.qs.map(q => `<i class="${q.ok ? 'yes' : ''}"></i>`).join('')}</i></button></li>`).join('')}</ul>` : '<p class="mute">Your scores show up here, and you can look back over any test.</p>'}</section></main>`);
  app.querySelector('#paced').onclick = async () => { if (await save({ settings: { paced: !paced() } })) exam(); };
  app.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => begin(b.dataset.kind));
  app.querySelectorAll('[data-past]').forEach(b => b.onclick = () => result(state.tests[+b.dataset.past]));
}
function stop() { if (run) clearInterval(run.beat); run = null; }

function begin(kind, qs = choose(kind)) {
  stop();
  run = { kind, qs, paced: paced(), at: 0, given: {}, marked: {}, crossed: {}, spent: {}, pads: {}, calc: {}, side: 'calc', left: long(kind), then: performance.now(), leave };
  run.beat = setInterval(() => {
    const now = performance.now(), dt = Math.min(2, (now - run.then) / 1000); run.then = now;
    if (run.paused) return;
    run.left -= dt; run.spent[run.at] = (run.spent[run.at] || 0) + dt;
    const c = document.getElementById('clock'); if (c) { c.textContent = clock(Math.max(0, run.left)); c.classList.toggle('low', run.left < 60); }
    if (run.paced && run.left <= 0) { closeModal(); finish(true); }
  }, 250);
  showing(ask); ask();
}
function leave() {
  run.paused = true; const stay = () => { run.paused = false; closeModal(); };
  modal('<h2>Leave the test?</h2><p>Leaving now won\'t save this one.</p><div class="actions"><button class="go" data-do="stay">Keep going</button><button data-do="off">Leave</button></div>', { stay, off: () => { closeModal(); exam(); } }, stay);
}
const num = i => `<b>${i + 1}</b>${run.marked[i] ? mark : ''}`;
// What the calculator's keys put in.
const KEYS = { '√(': ['Square root', 'Type what goes under it, then close the bracket.'], '^': ['To the power of', '2^3 is 2 times 2 times 2.'], 'π': ['Pi', 'About 3.14159, a circle\'s edge divided by its width.'], '(': ['Open bracket', 'What\'s inside brackets is worked out first.'], ')': ['Close bracket', 'Ends what an open bracket started.'], '÷': ['Divide', 'The left side divided by the right.'], '×': ['Multiply', 'The two sides multiplied together.'], x: ['x', 'A line with x in it gets drawn as a graph.'], '°': ['Degrees', 'Marks an angle as degrees, as in sin(30°).'] };
const answered = i => run.given[i] !== undefined && run.given[i] !== '';
const right = (q, g) => q.options ? g === q.answer : g !== undefined && g !== '' && Math.abs(number(g) - q.number) <= (q.within || 0) + 1e-9;
const number = s => { const t = String(s).replace(/−/g, '-').replace(/[,\s$]/g, ''), f = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/); return f ? f[1] / f[2] : t === '' ? NaN : +t; };

const table = t => `<table class="given"><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const picture = q => q.table ? table(q.table) : q.chart ? chart(q.chart) : '';

function ask() {
  const q = run.qs[run.at], math = q.area === 'math', given = !!(q.passage || q.table || q.chart), first = math ? 'calc' : 'given', side = run.side === 'pad' || (!math && !given) ? 'pad' : first;
  document.body.className = ''; hideTip();
  // The question is the page. Above it there's only where you are, and the clock when exam pace is on.
  app.innerHTML = `<div class="testing"><header class="exam-top"><button class="plain" id="leave">Leave the test</button><div class="nums">${run.qs.map((_, i) => `<button data-at="${i}" ${i === run.at ? 'aria-current="step"' : ''}>${num(i)}</button>`).join('')}</div>${run.paced ? `<span class="clock" id="clock">${clock(Math.max(0, run.left))}</span>` : ''}</header>
    <main class="exam"><section class="quest"><p class="text ${q.ask.length > 150 ? 'long' : ''}">${esc(q.ask)}</p>${q.options ? `<div class="opts ${q.options.some(o => o.length > 60) ? 'wordy' : ''}">${q.options.map((o, i) => { const x = run.crossed[run.at]?.[i]; return `<div class="opt ${x ? 'out' : ''} ${run.given[run.at] === i ? 'in' : ''}"><button class="choose" data-pick="${i}"><i>${'ABCD'[i]}</i><span>${esc(o)}</span></button><button class="cross" data-cross="${i}">${x ? 'Put back' : 'Cross out'}</button></div>`; }).join('')}</div>` : `<label class="own"><span>Your answer</span><input id="own" autocomplete="off" value="${esc(run.given[run.at] ?? '')}"><small>A number. Fractions like 3/4 are fine.</small></label>`}
      <div class="row"><button class="plain mark ${run.marked[run.at] ? 'on' : ''}" id="mark">${mark}Come back to it</button><span class="gap"></span>${run.at ? '<button class="plain" id="prev">Back</button>' : ''}<button class="go" id="next">${run.at < run.qs.length - 1 ? 'Next question' : 'Finish'}</button></div></section>
    <aside class="side"><div class="swap" role="tablist">${math || given ? `<button role="tab" data-side="calc" aria-selected="${side !== 'pad'}">${math ? 'Calculator' : q.table ? 'Table' : q.chart ? 'Chart' : 'Passage'}</button>` : ''}<button role="tab" data-side="pad" aria-selected="${side === 'pad'}">Sketch pad</button></div><div class="tool"></div></aside></main></div>`; light();
  const tool = app.querySelector('.tool'), $ = id => document.getElementById(id);
  // The passage stays readable while you use the pad, because the pad sits under it.
  if (side === 'given') tool.innerHTML = `<div class="stuff">${q.passage ? `<p class="passage">${esc(q.passage)}</p>` : ''}${picture(q)}</div>`;
  else if (side === 'calc') { calculator(tool, run.calc); tool.querySelectorAll('[data-key]').forEach(b => { const k = KEYS[b.dataset.key]; if (k) { b.dataset.what = k[0]; b.dataset.tip = k[1]; } }); tool.querySelectorAll('[data-zoom]').forEach(b => { b.dataset.what = b.ariaLabel; b.dataset.tip = b.dataset.zoom < 1 ? 'Shows less of the graph, bigger.' : 'Shows more of the graph, smaller.'; }); }
  else { if (!math && given) tool.innerHTML = `<div class="stuff brief">${q.passage ? `<p class="passage">${esc(q.passage)}</p>` : ''}${picture(q)}</div><div class="under"></div>`; pad(tool.querySelector('.under') || tool, run.pads[run.at] ||= []); }
  app.querySelectorAll('[data-at]').forEach(b => b.onclick = () => { run.at = +b.dataset.at; ask(); });
  app.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { run.side = b.dataset.side; ask(); });
  app.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const i = +b.dataset.pick; run.given[run.at] = run.given[run.at] === i ? undefined : i; if (run.crossed[run.at]) delete run.crossed[run.at][i]; light(); });
  app.querySelectorAll('[data-cross]').forEach(b => b.onclick = () => { const i = +b.dataset.cross, c = run.crossed[run.at] ||= {}; if (c[i]) delete c[i]; else { c[i] = 1; if (run.given[run.at] === i) run.given[run.at] = undefined; } light(); });
  $('mark').onclick = () => { run.marked[run.at] = !run.marked[run.at]; light(); };
  $('leave').onclick = leave; if ($('prev')) $('prev').onclick = () => { run.at--; ask(); };
  $('next').onclick = () => { if (run.at < run.qs.length - 1) { run.at++; return ask(); } check(); };
  if ($('own')) $('own').oninput = e => { run.given[run.at] = e.target.value; light(); };
}
// Changes the marks on the page without rebuilding it, so the calculator and the pad keep what you were typing.
function light() {
  app.querySelectorAll('.opt').forEach((o, i) => { const x = run.crossed[run.at]?.[i]; o.classList.toggle('out', !!x); o.classList.toggle('in', run.given[run.at] === i); o.querySelector('.cross').textContent = x ? 'Put back' : 'Cross out'; });
  document.getElementById('mark').classList.toggle('on', !!run.marked[run.at]);
  app.querySelectorAll('[data-at]').forEach((b, i) => { b.toggleAttribute('data-done', answered(i)); b.innerHTML = num(i); b.dataset.what = `Question ${i + 1}`; b.dataset.tip = `${answered(i) ? 'Answered.' : 'Not answered yet.'}${run.marked[i] ? ' You marked it to come back to.' : ''}`; });
}
function check() {
  const open = run.qs.map((_, i) => i).filter(i => !answered(i)), back = run.qs.map((_, i) => i).filter(i => run.marked[i]);
  if (!open.length && !back.length) return finish();
  const list = a => a.map(i => i + 1).join(', ').replace(/, (\d+)$/, a.length > 2 ? ', and $1' : ' and $1');
  modal(`<h2>Finish the test?</h2>${open.length ? `<p>You haven't answered ${list(open)}. A guess doesn't cost anything.</p>` : ''}${back.length ? `<p>You wanted to come back to ${list(back)}.</p>` : ''}<div class="actions"><button class="go" data-do="back">Go back</button><button data-do="end">Finish</button></div>`, { back: () => { closeModal(); run.at = open[0] ?? back[0]; ask(); }, end: () => { closeModal(); finish(); } });
}
async function finish(late) {
  const r = run, seconds = Math.round(Object.values(r.spent).reduce((a, s) => a + s, 0)); clearInterval(r.beat);
  const test = { t: Date.now(), kind: r.kind, seconds, paced: r.paced, late: !!late, right: 0, qs: r.qs.map((q, i) => ({ id: q.id, given: r.given[i] ?? null, ok: right(q, r.given[i]), s: Math.round(r.spent[i] || 0) })) };
  test.right = test.qs.filter(q => q.ok).length;
  const pads = Object.entries(r.pads).filter(([, p]) => p.length), kept = Object.fromEntries(pads.map(([i, p]) => [`pad-${test.t}-${i}`, { type: 'pad', name: r.qs[i].ask, from: r.qs[i].id, page: p, t: test.t }]));
  run = null; sound('done');
  await save({ test, kept }); result(test);
}
export async function result(t) {
  await load(); stop(); showing(() => result(t));
  const qs = t.qs.map(x => ({ ...x, q: bank.find(q => q.id === x.id) })).filter(x => x.q), slow = [...qs].sort((a, b) => b.s - a.s)[0];
  const say = (q, g) => g === null || g === undefined || g === '' ? 'No answer' : q.options ? q.options[g] : g;
  frame('test', `<main class="page exam-end"><section class="tally"><h1>${t.right} of 10</h1><p>${KINDS[t.kind].name}${timed(t) ? `, ${clock(t.seconds)}` : ''}${t.late ? '. Time ran out' : ''}</p>${timed(t) ? `<p class="mute">Your longest was question ${t.qs.findIndex(x => x.id === slow?.id) + 1}, at ${clock(slow?.s || 0)}.</p>` : ''}<div class="row"><button class="go" id="more">Another ten</button><button class="plain" id="out">All tests</button></div></section>
    <ol class="look">${qs.map(({ q, given, ok, s }, i) => `<li class="${ok ? 'yes' : 'no'}"><details ${ok ? '' : 'open'}><summary><b>${i + 1}</b><span>${esc(q.ask)}</span><em>${ok ? 'Right' : given === null ? 'Skipped' : 'Missed'}</em><small>${timed(t) ? clock(s) : ''}</small></summary><div class="inside">${q.passage ? `<p class="passage">${esc(q.passage)}</p>` : ''}${picture(q)}<p class="said"><b class="good">${esc(q.options ? q.options[q.answer] : String(q.number).replace('-', '−'))}</b>${ok ? '' : `<s>${esc(say(q, given))}</s>`}</p><p>${esc(q.why)}</p>${!ok && q.traps?.[given] ? `<p class="mute">What the wrong one was after: ${esc(q.traps[given].replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()))}</p>` : ''}<p class="tail">${state.kept[`pad-${t.t}-${i}`] ? `<button class="src-link" data-pad="pad-${t.t}-${i}">See your sketch pad</button>` : ''}<button class="src-link flag" data-flag="${q.id}">This looks wrong</button></p></div></details></li>`).join('')}</ol></main>`);
  document.getElementById('more').onclick = () => begin(t.kind); document.getElementById('out').onclick = exam;
  app.querySelectorAll('[data-pad]').forEach(b => b.onclick = () => go.pack(b.dataset.pad));
}

/* Charts in the data questions: plain lines or bars, straight from the numbers in the question. */
function chart(c) {
  const all = c.series.flatMap(s => s.points.map(p => p[1])), top = Math.max(...all), low = Math.min(0, ...all), raw = (top - low) / 4, e = 10 ** Math.floor(Math.log10(raw || 1)), step = [1, 2, 2.5, 5, 10].find(k => k * e >= raw) * e, high = Math.ceil(top / step - 1e-9) * step, ys = []; for (let y = Math.floor(low / step) * step; y <= high + 1e-9; y += step) ys.push(+y.toPrecision(6));
  const xs = [...new Set(c.series.flatMap(s => s.points.map(p => p[0])))], numeric = xs.every(x => typeof x === 'number') && c.kind !== 'bar'; if (numeric) xs.sort((a, b) => a - b);
  const X = x => numeric ? 58 + (x - xs[0]) / (xs.at(-1) - xs[0] || 1) * 400 : 58 + (xs.indexOf(x) + .5) / xs.length * 420, Y = y => 236 - (y - ys[0]) / (ys.at(-1) - ys[0]) * 210, w = 420 / xs.length / (c.series.length + .7);
  return `<figure class="chart-in"><figcaption>${esc(c.y)}${c.series.length > 1 ? `<span>${c.series.map((s, i) => `<i style="background:var(--g${i + 1})"></i>${esc(s.name)}`).join(' ')}</span>` : ''}</figcaption><svg viewBox="0 0 490 290" role="img" aria-label="${esc(c.y)} by ${esc(c.x)}">${ys.map(y => `<path class="gridline" d="M58 ${Y(y)}H480"/><text x="50" y="${Y(y) + 5}" text-anchor="end">${y.toLocaleString('en-US')}</text>`).join('')}${xs.map(x => `<text x="${X(x)}" y="256" text-anchor="middle">${esc(x)}</text>`).join('')}<text x="268" y="282" text-anchor="middle">${esc(c.x)}</text>${c.series.map((s, i) => c.kind === 'bar' ? s.points.map(([x, y]) => `<rect x="${X(x) - w * c.series.length / 2 + i * w + 1}" y="${Math.min(Y(y), Y(0))}" width="${w - 2}" height="${Math.abs(Y(y) - Y(0))}" style="fill:var(--g${i + 1})"/>`).join('') : `${c.kind === 'scatter' ? '' : `<path class="fn" d="M${s.points.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}" style="stroke:var(--g${i + 1})"/>`}${s.points.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4.500" style="fill:var(--g${i + 1})"/>`).join('')}`).join('')}</svg></figure>`;
}
