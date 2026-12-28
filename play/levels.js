// A subject's levels and units, finding your level, skipping a unit with a test, the mixed check that says you've kept it, and
// where you stand in each subject. The rules behind them are in path.js, and nothing here is stored twice.
import { state, app, esc, frame, showing, go as to, testing, term, hint, sound } from './core.js';
import { path, finder, passes, around, GAP, PASS } from './path.js';
import { content, nine, NINE, load, list, picture, run, lesson, learn, photo, add, shuffled, plural, when, playing } from './learn.js';
import { set as setMath } from './calc.js';
import { day } from './stats.js';

const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
export const SHORT = { 'k-2': 'Grades K to 2', '3-5': 'Grades 3 to 5', '6-8': 'Grades 6 to 8', '9-12': 'Grades 9 to 12', college: 'College' };

/* Math's questions are made by practice.js, which is big, so it's only fetched once math is opened. */
export let math = null, rules = null;
const drafts = testing && location.search.includes('drafts');
// A skill shows once every rule its working states has two sources and two readers, the same bar as a lesson. Anything less stays hidden.
const proven = r => drafts || (r?.sources?.length >= 2 && new Set((r.checked || []).map(c => c.by).filter(Boolean)).size >= 2);
let ready = new Set();
export async function openMath() {
  // Without a practice page (drill.js sets go.practice), no skill has anywhere to go. So none show, and the engine isn't asked for.
  if (math || !(to.practice || drafts)) return;
  const [m, r] = await Promise.all([import('./practice.js'), list('learn/math-rules.json')]);
  rules = Object.fromEntries((r?.rules || []).map(x => [x.id, x])); math = m;
  ready = new Set(m.skills.filter(s => s.rules.every(x => proven(rules[x]))).map(s => s.id));
  skillCourse = { id: 'math', name: 'Math', subject: 'Math', units: [], lessons: m.skills.filter(s => ready.has(s.id)).map(s => ({ id: `math:${s.id}`, name: s.name, photo: nine.find(x => x.id === 'math').photo, questions: [{ id: `math:${s.id}`, type: 'math', skill: s.id, ask: s.name }] })) };
}
// Each math skill is one card in review, so what you practiced comes back later the way a lesson's questions do.
let skillCourse = null;
export const withMath = c => skillCourse ? { ...c, courses: [...c.courses, skillCourse] } : c;
export const skillName = id => math.skills.find(s => s.id === id).name;
// Text with math inside { }, set the way you'd write it.
export const say = text => String(text).split(/[{}]/).map((p, i) => i % 2 ? setMath(p) : esc(p)).join('');
export const seed = () => testing ? `t${++seeds}` : Math.random().toString(36).slice(2); let seeds = 0;

/* Subject files. Each is read once, and only for a subject you've touched or opened, so the first screen stays light. */
const files = {};
export async function open(...ids) {
  await Promise.all(ids.map(async id => { if (!(id in files)) files[id] = await list(`learn/subjects/${id}.json`); if (id === 'math') await openMath(); }));
}
const subjectOf = e => e.k === 'placed' ? e.subject : e.k === 'unit' ? e.id.split('-')[0] : e.k === 'drill' || String(e.q).startsWith('math:') ? 'math' : e.k === 'lesson' ? NINE[content.courses.find(c => c.lessons.some(l => l.id === e.id))?.subject] : null;
export const openTouched = () => open(...new Set(state.learn.map(subjectOf).filter(id => nine.some(s => s.id === id))));
let kept = null;
export function way() {
  const key = [state.learn.length, state.learn.at(-1)?.t, Object.keys(files).length, ready.size, day(Date.now())].join();
  if (kept?.key !== key) kept = { key, p: path(Object.values(files).filter(Boolean), { ...content, skills: ready }, state.learn) };
  return kept.p;
}
const at = id => way().subjects.find(s => s.id === id);
const done = u => u.state === 'done' || u.state === 'mastered';
// Finding your level needs questions at most levels. Decision: five units over three levels is ours. Below that, you pick your own start.
const finds = s => s && s.rungs.length >= 5 && new Set(s.rungs.map(u => u.level)).size >= 3;
// What a subject's tile says, and how full each of its five levels is. A level counts every unit planned for it, so one finished lesson never fills it.
export function standing(id) {
  const s = at(id);
  // Before you start, it says what's really there. Math is measured by finding your level, and the rest by lessons.
  const lessons = content?.courses.filter(c => NINE[c.subject] === id).flatMap(c => c.lessons).length || 0;
  if (!s?.started) return { at: id === 'math' ? !(to.practice || drafts) || s && !finds(s) ? 'Coming' : 'Find your level' : lessons ? plural(lessons, 'lesson') : 'Coming', level: null, bands: [0, 0, 0, 0, 0] };
  const from = s.placed?.by === 'check' ? s.units.findIndex(u => u.unit.id === s.placed.unit) : 0;
  return { at: SHORT[s.level], level: s.level, bands: Object.keys(SHORT).map(l => { const all = s.units.map((u, n) => [u, n]).filter(([u]) => u.level === l); return all.filter(([u, n]) => done(u) || n < from).length / (all.length || 1); }) };
}

/* What to do next, for Home and Learn. The subject you were last in wins, and math has skills where the others have lessons. */
export function nextUp(m) {
  const last = state.learn.findLast(e => subjectOf(e)), s = last && at(subjectOf(last));
  if (!s?.at) return null;
  const n = s.at.parts.findIndex(p => !p.done), p = s.at.parts[n], about = nine.find(x => x.id === s.id), all = s.at.parts.length;
  const where = { where: about.name, unit: s.at.unit.name, n, all };
  if (p.lesson) { const l = lessonOf(p.lesson); return content.courses.some(c => m.want(c.subject) && c.lessons.includes(l)) ? { ...where, id: l.id, photo: l.photo, title: l.name, text: l.hook, go: 'Start the lesson', act: () => lesson(l.id) } : null; }
  return to.practice ? { ...where, skill: true, id: p.skill, photo: about.photo, title: skillName(p.skill), text: s.at.unit.about, go: p.t ? 'Carry on' : 'Start', act: () => to.practice(p.skill) } : null;
}

/* A subject: its five levels, the units in the one you're looking at, and beside them the unit you picked. */
const looking = {};
const WORD = { mastered: 'Mastered', done: 'Done', started: 'Started', new: 'Not started', coming: 'Not written yet' };
const ring = s => `<i class="ring ${{ mastered: 'full kept', done: 'full', started: 'half', coming: 'soon', likely: 'full likely' }[s] || ''}"></i>`;
export async function subject(id, level, unit) {
  await load(); playing(null);
  const about = nine.find(x => x.id === id); if (!about) return learn();
  await open(id);
  const s = at(id); if (!s) return learn();
  const was = looking[id] || {}, first = s.at || s.units[0];
  const inLevel = level && s.units.filter(u => u.level === level);
  const u = (unit && way().unit(unit)) || (inLevel && (inLevel.find(u => u.state !== 'coming' && !done(u)) || inLevel[0])) || way().unit(was.unit) || first;
  const on = u.level; looking[id] = { unit: u.unit.id }; showing(() => subject(id));
  const from = s.placed?.by === 'check' ? s.units.findIndex(x => x.unit.id === s.placed.unit) : 0, can = finds(s);
  const rung = l => {
    const mine = s.units.filter(x => x.level === l), got = mine.filter(x => done(x) || s.units.indexOf(x) < from).length, live = mine.filter(x => x.state !== 'coming').length, here = l === s.level;
    const names = mine.slice(0, 2).map(x => x.unit.name).join(', '), side = got === mine.length ? 'You know this' : got ? `${got} of ${mine.length} done` : live ? `${plural(mine.length, 'unit')}` : 'Coming';
    return `<section class="rung ${l === on ? 'here' : ''}"><button class="rung-top" data-level="${l}" aria-expanded="${l === on}"><b>${SHORT[l]}</b><span>${here ? s.started ? 'You\'re here' : live ? 'Start here' : esc(names) : esc(names)}</span><em>${side}</em></button>
      ${l === on ? `<div class="units">${mine.map(x => `<button data-unit="${x.unit.id}" class="${x === u ? 'on' : ''} ${x.state}" ${hint(x.unit.name, x.mixedDue ? 'Its mixed check is ready.' : x.likely ? 'You likely know this. Open it any time.' : `${WORD[x.state]}.`)}>${ring(x.likely ? 'likely' : x.state)}<span>${esc(x.unit.name)}</span>${x.mixedDue ? '<small>Check</small>' : ''}</button>`).join('')}</div>` : ''}</section>`;
  };
  const line = s.placed?.by === 'check' ? `Your check put you ${s.around}${s.placed.sure ? '' : ', give or take a level'}.` : s.started ? 'Carry on, or pick any unit. Nothing\'s locked.' : can ? 'From kindergarten to college. Find your level, or pick any unit.' : s.rungs.length ? 'From kindergarten to college. Pick any unit that\'s ready.' : 'From kindergarten to college. None of it\'s ready yet, so this is what\'s coming.';
  frame('learn', `<main class="learning course subj ${can && !s.started ? 'unplaced' : ''}" style="--c:var(--${id})"><section class="list"><h1>${esc(about.name)}</h1><p>${line}</p>
    <div class="ladder">${Object.keys(SHORT).map(rung).join('')}</div>
    <div class="row">${can ? `<button class="${s.started ? 'plain' : 'go'}" id="find">Find my level${s.placed?.by === 'check' ? ' again' : ''}</button>` : ''}<button class="plain" id="back">All subjects</button></div></section>${panel(s, u, about, can && !s.started)}</main>`);
  $$('[data-level]').forEach(b => b.onclick = () => subject(id, b.dataset.level));
  // On a phone the unit sits under the levels, so picking one brings it into view.
  $$('[data-unit]').forEach(b => b.onclick = async () => { await subject(id, null, b.dataset.unit); if (innerWidth <= 800) $('.about').scrollIntoView({ behavior: 'smooth' }); });
  $$('[data-need]').forEach(b => b.onclick = () => subject(b.dataset.need.split('-')[0], null, b.dataset.need));
  $$('[data-lesson]').forEach(b => b.onclick = () => lesson(b.dataset.lesson)); $$('[data-skill]').forEach(b => b.onclick = () => to.practice?.(b.dataset.skill));
  if ($('#find')) $('#find').onclick = () => find(id); $('#back').onclick = learn;
  const press = { go: () => carryOn(u), skip: () => skip(u.unit.id), mixed: () => mixed(u.unit.id), start: async () => { if (await add({ k: 'placed', subject: id, unit: u.unit.id, by: 'hand' })) subject(id, null, u.unit.id); } };
  $$('[data-act]').forEach(b => b.onclick = press[b.dataset.act]);
}
const carryOn = u => { const p = u.parts.find(p => !p.done) || u.parts[0]; p.lesson ? lesson(p.lesson) : to.practice?.(p.skill); };
const lessonOf = id => content.courses.flatMap(c => c.lessons).find(l => l.id === id);
export const sizeWord = p => p.done ? 'Done' : p.t ? `${['Easy', 'Middle', 'Hard'][p.size]} questions` : '';
// The unit you picked: what you'll be able to do, what's in it, and one button.
function panel(s, u, about, quiet) {
  const x = u.unit, m = picture(), next = u.parts.find(p => !p.done), l = next?.lesson && lessonOf(next.lesson), cover = l?.photo || (u.parts[0]?.lesson && lessonOf(u.parts[0].lesson).photo) || about.photo, needs = way().helps(x.id).filter(n => n.state !== 'coming');
  const right = l => { const st = m.lessonState(l); return st.again && st.done ? 'Go over it again' : st.done ? `${st.right} of ${st.tries} right` : ''; };
  const rows = u.parts.map(p => { const l = p.lesson && lessonOf(p.lesson); return `<button class="lesson" ${l ? `data-lesson="${l.id}"` : `data-skill="${p.skill}"`}>${ring(p.done ? 'done' : p.t ? 'started' : 'new')}<b>${esc(l ? l.name : skillName(p.skill))}</b><span>${l ? right(l) : sizeWord(p)}</span></button>`; }).join('');
  const amber = quiet ? 'plain' : 'go', test = tested(u);
  const buttons = u.state === 'coming' ? '' : [
    u.mixedDue ? `<button class="${amber}" data-act="mixed">Take the mixed check</button>` : `<button class="${amber}" data-act="go">${u.state === 'started' ? 'Carry on' : done(u) ? 'Go over it' : 'Start'}</button>`,
    !done(u) && test ? '<button class="plain" data-act="skip">Skip it with a test</button>' : '',
    u !== s.at && !done(u) ? '<button class="plain" data-act="start">Make this my start</button>' : ''].join('');
  const note = u.state === 'mastered' ? 'Mastered. Its questions still come back now and then.' : u.state === 'done' ? u.mixedDue ? 'It\'s been long enough to find out what stuck.' : `${u.skipped ? 'Skipped with a test' : 'Done'}. A mixed check opens ${when(u.mixedIn)}, to see what stuck.` : '';
  const example = next?.skill && math ? math.example(next.skill) : null;
  const body = `<h2>${esc(x.name)}</h2><p>${esc(x.about)}</p>${needs.length ? `<p class="mute">It helps to know ${needs.map(n => `<button class="src-link" data-need="${n.unit.id}">${esc(n.unit.name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()))}</button>`).join(' and ')} first.</p>` : ''}
    ${u.state === 'coming' ? `<p class="mute">This one isn't written yet. It'll cover:</p><ul class="plan">${x.plan.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : `<div class="parts">${rows}</div>`}${note ? `<p class="mute">${note}</p>` : ''}
    <div class="row">${buttons}</div>${example ? `<div class="taste"><p class="mute">${esc(skillName(next.skill))}, worked out</p><p class="ask-line">${say(example.ask)}</p>${example.picture ? math.draw(example.picture) : ''}<ol class="steps-in">${example.steps.map(t => `<li>${say(t)}</li>`).join('')}</ol></div>` : ''}`;
  return example || u.parts[0]?.skill ? `<section class="about chunk"><div>${body}</div></section>` : `<section class="about tall-panel">${photo(cover)}<div class="words">${body}</div></section>`;
}

/* Questions for a unit. Math makes new ones each time. Elsewhere they're the lessons' own. */
const flagged = () => picture().flagged;
const own = u => u.parts.filter(p => p.lesson).flatMap(p => lessonOf(p.lesson).questions).filter(q => !flagged().has(q.id));
const skillsIn = u => u.parts.filter(p => p.skill && !flagged().has(`math:${p.skill}`)).map(p => p.skill);
// Goes round the skills, so ten questions on four skills touch every one.
const around10 = (ids, n, size) => { const all = shuffled(ids); return Array.from({ length: all.length ? n : 0 }, (_, i) => ({ do: 'sum', skill: all[i % all.length], size, seed: seed() })); };
const TEN = 10;
// A skip test is marked by the app, not by you, so it leaves out the say-it-or-type-it questions you'd tick yourself.
const tested = u => skillsIn(u).length > 0 || own(u).filter(q => q.type === 'pick').length >= 3;

export function find(id) {
  const s = at(id), about = nine.find(x => x.id === id), rungs = s.rungs, sums = id === 'math', f = finder(rungs.length, { asks: sums ? 15 : 10, lucky: sums ? .03 : .25 }), used = new Set(), asked = [];
  let now = null;
  const more = () => {
    const r = f.next(); if (r === null) return null; now = r;
    const u = rungs[r], fresh = a => shuffled(a).find(x => !used.has(x.id || x)) || shuffled(a)[0];
    if (skillsIn(u).length) { const skill = fresh(skillsIn(u)); used.add(skill); return { do: 'sum', skill, size: 1, seed: seed() }; }
    const q = fresh(own(u).filter(q => q.type === 'pick')); used.add(q.id); return { do: 'check', q: q.id };
  };
  run({
    title: `Find my level: ${about.name}`, note: `About ${sums ? 15 : 10} questions, and no clock`, subject: id, steps: [more()], more, of: sums ? 15 : 10, questions: rungs.flatMap(own), as: 'check', photo: about.photo,
    under: 'Questions get harder or easier as you go. Missing some is how it finds the right spot.', leave: () => subject(id),
    scored: (_, ok) => { asked.push({ rung: now, ok }); f.answer(now, ok); },
    end: async () => { const r = f.result(), u = rungs[r.startAt]; if (await add({ k: 'placed', subject: id, unit: u.unit.id, by: 'check', sure: r.sure })) found(id, r, asked); },
  });
}
function found(id, r, asked) {
  playing(null);
  const s = at(id), about = nine.find(x => x.id === id), rungs = s.rungs, u = rungs[r.startAt], all = r.knows >= rungs.length, from = Math.max(0, Math.min(r.startAt - 3, rungs.length - 5));
  const say = (x, n) => { const mine = asked.filter(a => a.rung === n), hit = mine.filter(a => a.ok).length; return n === r.startAt ? 'Start here' : n < r.startAt ? !mine.length ? 'You likely know this' : hit === mine.length ? 'You know this' : 'Partly' : hit ? 'Partly' : 'New to you'; };
  showing(() => found(id, r, asked));
  const low = u.unit.name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
  frame('learn', `<main class="learning landing" style="--c:var(--${id})"><section><h1>Start with ${esc(low)}</h1><p class="lead">That's ${around(u.level)}. ${all ? 'You got the hardest ones, so this is the last unit there is.' : r.knows ? 'You seem to have what comes before it.' : 'That\'s the very beginning, and it builds from there.'}${r.sure ? '' : ' Your answers went both ways, so it\'s a rough guess.'}</p>
    <div class="skills">${rungs.slice(from, from + 5).map((x, k) => `<div class="skill ${from + k === r.startAt ? 'next' : ''}"><b>${esc(x.unit.name)}</b><span>${say(x, from + k)}</span></div>`).join('')}</div>
    <div class="row"><button class="go" id="go">Start</button><button class="plain" id="other">Pick a different spot</button></div></section>${photo(about.photo)}</main>`);
  sound('done'); $('#go').onclick = () => carryOn(way().unit(u.unit.id)); $('#other').onclick = () => subject(id, null, u.unit.id); $('#go').focus({ preventScroll: true });
}

/* A test on one unit: `skip` to get past it, and `mixed` to show it stuck. Both pass at 80%. */
const taken = (u, how, r) => add({ k: 'unit', id: u.unit.id, how, right: r.right, n: r.n });
const start = (u, how, steps, questions, extra) => {
  const about = nine.find(x => x.id === u.subject);
  run({ title: `${how === 'skip' ? 'Skip' : 'Mixed check'}: ${u.unit.name}`, note: `${steps.length} questions, and ${Math.ceil(steps.length * PASS)} right passes`, subject: u.subject, steps, questions, as: how, photo: about.photo, leave: () => subject(u.subject, null, u.unit.id), end: async r => { if (await taken(u, how, r)) result(u.unit.id, how, r); }, ...extra });
};
export async function skip(id) {
  await open(id.split('-')[0]); const u = way().unit(id), skills = skillsIn(u), picks = shuffled(own(u).filter(q => q.type === 'pick')).slice(0, TEN);
  start(u, 'skip', skills.length ? around10(skills, TEN, 1) : picks.map(q => ({ do: 'ask', q: q.id })), picks, { under: 'You\'ll see what you missed at the end.' });
}
// Mostly this unit, with a few from units you finished before, because telling kinds of problems apart is half of knowing them.
export async function mixed(id) {
  await open(id.split('-')[0]); const u = way().unit(id), old = at(u.subject).units.filter(x => done(x) && x !== u), skills = skillsIn(u);
  if (skills.length) { const older = shuffled(old.flatMap(skillsIn)).slice(0, 4); return start(u, 'mixed', shuffled([...around10(skills, TEN - older.length, 2), ...around10(older, older.length, 1)]), []); }
  const mine = shuffled(own(u)), older = shuffled(old.flatMap(own)).slice(0, 3), qs = shuffled([...mine.slice(0, TEN - older.length), ...older]);
  start(u, 'mixed', qs.map(q => ({ do: 'ask', q: q.id })), qs);
}
function result(id, how, r) {
  playing(null);
  const u = way().unit(id), s = at(u.subject), about = nine.find(x => x.id === u.subject), pass = passes(r.right, r.n), next = s.at, need = Math.ceil(r.n * PASS), misses = r.all.filter(x => !x.ok);
  const headline = pass ? how === 'skip' ? 'Skipped' : 'Mastered' : 'Not yet';
  const line = pass ? how === 'skip' ? `You can move past ${esc(u.unit.name)}. A mixed check opens ${when(GAP)}, to see that it stuck.` : `${esc(u.unit.name)} stuck. Its questions still come back now and then.` : how === 'skip' ? `It takes ${need} to skip. You already have some of this, so the unit should go quickly.` : `It takes ${need} to pass. Take it again once you've gone over what you missed.`;
  showing(() => result(id, how, r));
  frame('learn', `<main class="learning done" style="--c:var(--${u.subject})">${photo(about.photo)}<section class="words"><h1>${headline}</h1><p class="lead">${r.right} of ${r.n} right. ${line}</p>${misses.length ? `<h2>What you missed</h2><p class="mute">These come back in review.</p><div class="missed">${misses.map(x => `<details><summary>${x.ask}</summary><p><b>${x.answer}</b></p>${x.why}</details>`).join('')}</div>` : ''}
    <div class="row"><button class="go" id="go">${pass ? next ? `Next: ${esc(next.unit.name)}` : `Back to ${esc(about.name)}` : how === 'skip' ? 'Start the unit' : 'Go over it'}</button>${pass && !next ? '' : `<button class="plain" id="also">Back to ${esc(about.name)}</button>`}</div></section></main>`);
  sound('done'); $('#go').onclick = () => pass ? next ? subject(u.subject, null, next.unit.id) : subject(u.subject) : carryOn(u); if ($('#also')) $('#also').onclick = () => subject(u.subject, null, id); $('#go').focus({ preventScroll: true });
}

/* Progress by subject. Anything only kept in the background is one press away. */
export async function table() {
  await open(...nine.map(s => s.id));
  const rows = nine.map(n => { const s = at(n.id), w = standing(n.id), next = s?.at; return `<tr style="--c:var(--${n.id})"><td><button class="name" data-subject="${n.id}"><i class="lamp"></i><b>${esc(n.name)}</b></button></td><td>${s?.started ? w.at : '<span class="mute">Not started</span>'}</td><td><span class="steps5" role="img" aria-label="${w.bands.filter(v => v === 1).length} of 5 levels done">${w.bands.map(v => `<i style="--w:${v * 100}%"></i>`).join('')}</span></td><td>${s ? `${s.mastered} of ${s.units.length}` : ''}</td><td>${next ? esc(next.unit.name) : '<span class="mute">Coming</span>'}</td></tr>`; });
  return `<section class="panel"><table class="by-subject"><thead><tr><th>Subject</th><th>${term('grade', 'Where you are')}</th><th>K to college</th><th>${term('unitDone', 'Units mastered')}</th><th>Next</th></tr></thead><tbody>${rows.join('')}</tbody></table></section>
    <section class="panel quiet"><div><h2>Kept in the background</h2><p>What's coming back this week, what you missed, and how each lesson is sticking. Rewrinkle uses these to pick what comes next.</p></div><button class="plain" id="kept">Look at it</button></section>`;
}
table.wire = () => $$('[data-subject]').forEach(b => b.onclick = () => subject(b.dataset.subject));
