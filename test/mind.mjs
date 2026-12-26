// Checks the learning brain: forgetting numbers against the published ts-fsrs package, then what it decides for made-up learners.
// node test/mind.mjs
import assert from 'node:assert';
import { createRequire } from 'node:module';
import { mind, nextMemory, recallAfter } from '../web/mind.js';
const lib = createRequire(import.meta.url)('./lib/ts-fsrs.cjs');

const algo = new lib.FSRS({ enable_short_term: false, enable_fuzz: false }).model.algorithm;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (let i = 0; i < 400; i++) {
  let mine = null, theirs = null;
  for (let j = 0; j < 8; j++) {
    const days = j ? 1 + Math.floor(rnd() * 40) : 0, g = 1 + Math.floor(rnd() * 3);
    mine = nextMemory(mine, days, g); theirs = algo.next_state(theirs, days, g);
    assert(Math.abs(mine.s - theirs.stability) < 1e-4 * Math.max(1, theirs.stability) && Math.abs(mine.d - theirs.difficulty) < 1e-4, `step ${j}: ${JSON.stringify([mine, theirs])}`);
  }
}
assert(Math.abs(recallAfter(10, 10) - .9) < 1e-9);

const DAY = 864e5, now = new Date(2027, 2, 1, 12).getTime(), names = ['Space', 'Life', 'Earth', 'Matter', 'Mind', 'Light'];
const content = {
  courses: [{ id: 'c', subject: 'Life', lessons: ['l1', 'l2'].map(id => ({ id, name: id, guess: id + 'q0', questions: Array.from({ length: 6 }, (_, i) => ({ id: `${id}q${i}` })) })) }],
  articles: names.flatMap(s => Array.from({ length: 20 }, (_, i) => ({ id: `${s}${i}`, title: s + i, subject: s, guess: `${s}${i}q0`, questions: [0, 1, 2].map(n => ({ id: `${s}${i}q${n}` })) }))),
};
const ans = (q, ago, ok, more = {}) => ({ k: 'answer', q, ok, t: now - ago * DAY, as: 'review', ...more });
const sorted = l => l.sort((a, b) => a.t - b.t), see = (log, set, at = now) => mind(content, sorted(log), set, at);

// Nothing yet: an article is offered, nothing is due, and nothing personal is claimed.
let m = see([]); assert(m.today && !m.queue.length && m.pace.you === 1 && m.trial.n === 0 && m.week.length === 7);
// A right answer waits about two days, a miss comes back tomorrow, and a flagged one stays away.
m = see([ans('l1q0', 1, true), ans('l1q1', 1, false), ans('l1q2', 9, true), { k: 'flag', q: 'l1q2', t: now }]);
assert.deepEqual(m.queue.map(c => c.id), ['l1q1']); assert.equal(m.memory.find(c => c.id === 'l1q0').wait, 2);
// Sure and wrong goes first.
m = see([ans('l1q0', 30, true), ans('l1q1', 1, false, { sure: true })]); assert.equal(m.queue[0].id, 'l1q1');
// Reviews are mixed: two from one lesson never come back to back while another is due.
m = see(['l1q0', 'l1q1', 'l1q2', 'l2q0', 'l2q1', 'Space0q0'].map((q, i) => ans(q, 30 - i, true)));
assert.equal(m.queue.length, 6); assert(m.queue.every((c, i) => !i || c.name !== m.queue[i - 1].name), m.queue.map(c => c.id).join());
// A miss in the starting check isn't scheduled, a hit is.
m = see([ans('l1q0', 5, false, { as: 'check' }), ans('l1q1', 5, true, { as: 'check' })]); assert.deepEqual(m.memory.map(c => c.id), ['l1q1']);
// Loving one subject never floods the week, and the others still turn up.
let log = Array.from({ length: 12 }, (_, i) => [{ k: 'read', id: `Space${i}`, t: now - (40 - i) * DAY }, { k: 'vote', id: `Space${i}`, v: 1, t: now - (40 - i) * DAY }]).flat();
const mix = {};
for (let d = 0; d < 60; d++) { const x = see(log, {}, now + d * DAY); const wk = x.week.map(a => a.subject); for (const s of names) assert(wk.filter(y => y === s).length <= 2, `flooded: ${wk}`); mix[x.today.subject] = (mix[x.today.subject] || 0) + 1; }
assert(mix.Space > 10 && Object.keys(mix).length === 6, JSON.stringify(mix));
// Off means off. Voting today doesn't swap today's article, and "Another one" does.
for (let d = 0; d < 40; d++) assert(see([], { subjects: { Space: 'off' } }, now + d * DAY).week.every(a => a.subject !== 'Space'));
const first = see([]).today; assert.equal(see([{ k: 'vote', id: 'Life3', v: 1, t: now }]).today, first); assert.notEqual(see([{ k: 'pass', id: first.id, t: now }]).today, first);
// Someone who forgets twice as fast gets a faster pace, and a typical person stays near 1.
const person = (pace, cardsN = 60) => { const out = []; for (let i = 0; i < cardsN; i++) { let mem = null, at = 90, prev = at; const q = `${names[i % 6]}${Math.floor(i / 6)}q0`; while (at > 0) { const days = mem ? prev - at : 0, ok = !mem || rnd() < recallAfter(days / pace, mem.s); out.push(ans(q, at, ok)); mem = nextMemory(mem, days / pace, ok ? 3 : 1); prev = at; at -= Math.max(1, ok ? Math.round(mem.s) : 1); } } return out; };
// Checked over many made-up people, since one person's answers are noisy.
const many = (pace, n) => Array.from({ length: 40 }, () => see(person(pace, n)).pace.you).sort((a, b) => a - b);
const quick = many(.45, 120), usual = many(1, 120);
assert(quick[20] < .75, `fast forgetters: ${quick[20]}`); assert(quick.filter(p => p < 1).length >= 25, `most fast forgetters are noticed: ${quick}`);
assert(usual.filter(p => p === 1).length >= 33, `typical people keep the usual pace: ${usual}`);
assert.equal(see(person(.45), { tailor: { timing: false } }).pace.you, 1);
// Taught again after a rough start, and no longer once it's been retaught.
log = [{ k: 'lesson', id: 'l1', t: now - 2 * DAY }, ...[0, 1, 2, 3, 4].map(i => ans(`l1q${i}`, 2, i < 1, { as: 'lesson' }))];
assert(see(log).lessonState(content.courses[0].lessons[0]).again); assert(!see([...log, { k: 'again', id: 'l1', t: now }]).lessonState(content.courses[0].lessons[0]).again);
// The guess experiment stays quiet until there's enough, then gives a range.
log = content.articles.flatMap((a, i) => [...(i % 2 ? [ans(a.guess, 10, false, { as: 'guess', t: now - 10 * DAY - 1e4 })] : []), ans(a.guess, 10, true), ans(a.guess, 5, true)]);
assert.equal(see(log).trial.n, 120); assert.equal(see(log).trial.by, undefined);
console.log('mind: all good', JSON.stringify({ quick: quick[20], usual: usual[20], mix }));
