// Checks every generated puzzle has one correct answer, at every level. Run: node test/puzzles.mjs
import assert from 'node:assert';
import { makeSum, makeEstimate, makeDeal, makeSeries, makeOrder, makeBriefing, makeSigns, calculate, makeRun, makeGoal, makePattern, makeShape, markGuess, GAMES, SKILLS, picture, stepsFor, rulesAt, rangeAt, example, stepsBack, doubleSteps } from '../web/games.js';
import { TIP, USAGE, TRIM, ERRANDS } from '../web/banks.js';
for (let level = 1; level <= 20; level++) for (let i = 0; i < 150; i++) {
  const [q, a] = makeSum(level);
  const js = q.replace(/(\d+)% of (\d+)/, '$1*$2/100').replace('×', '*').replace('÷', '/').replace('−', '-');
  assert.equal(eval(js), a, q); assert(Number.isInteger(a) && a >= 0, `${q} = ${a}`);
  const e = makeEstimate(level); const d = e.options.map(o => Math.abs(o - e.v)).sort((x, y) => x - y);
  assert(new Set(e.options).size === 4 && d[0] < d[1] && Math.abs(e.options[e.answer] - e.v) === d[0], JSON.stringify(e));
  const b = makeDeal(level); assert(b.offers[b.answer].value < b.offers[1 - b.answer].value * 0.985);
  const s = makeSeries(level); assert(Number.isInteger(s.answer) && s.answer >= 0 && s.shown.length >= 4, JSON.stringify(s));
  if (i < 25) { const o = makeOrder(level); const fits = o.all.filter(p => o.checks.every(k => k[1](p))); assert.equal(fits.length, 1); assert.deepEqual(fits[0], o.order); }
  const g = makeSigns(level); assert.equal(calculate(g.nums, g.ops), g.goal);
  const t = makeRun(level); let v = t.start; for (const s of t.steps) { const [o, x] = s.split(' '); v = calculate([v, +x], [o]); } assert.equal(v, t.answer); assert(Number.isInteger(v) && v > 0);
  const h = makeGoal(level); const pool = [...h.nums]; for (const [a, o, b, x] of h.moves) { for (const y of [a, b]) { assert(pool.includes(y)); pool.splice(pool.indexOf(y), 1); } assert.equal(calculate([a, b], [o]), x); pool.push(x); } assert.deepEqual(pool, [h.goal]);
  const m = makePattern(level); assert.equal(new Set(m.ids).size, m.options.length); for (const k of ['shape', 'count', 'fill']) { const last = m.cells.slice(6, 8).map(x => x[k]), row = m.cells.slice(0, 3).map(x => x[k]); const want = new Set(row).size === 1 ? row[0] : row.find(x => !last.includes(x)); assert.equal(m.options[m.answer][k], want); }
  makeShape(4 + i % 4);
  const r = makeBriefing(level); r.questions.forEach(x => assert(new Set(x.options).size === 4, JSON.stringify(x)));
}
assert.deepEqual(markGuess('eerie', 'there'), ['near', 'none', 'near', 'none', 'spot']);
for (const s in SKILLS) assert.equal(Object.values(GAMES).filter(g => g.skill === s).length, 6);
// Every level has full instructions, and the number of steps back never changes inside a range of levels.
for (const id in GAMES) for (let l = 1; l <= 20; l += 0.25) {
  const steps = stepsFor(id, l), [low, high] = rangeAt(id, l), top = Math.min(20, high - 0.01);
  assert(steps.length >= 2 && !(steps.join() + example(id, l)).match(/undefined|NaN/), id); assert(low <= l && l < high, id);
  for (const [g, f] of [['nback', stepsBack], ['double', doubleSteps]]) if (g === id) { assert.equal(f(low), f(top)); assert.equal(f(l), rulesAt(id, l).length + 1); }
}
for (const id in GAMES) assert(!picture(id).includes('undefined'), id);
for (const r of TIP) assert(r.length === 3 && +r[0] && /^[a-z]+$/.test(r[1]), r);
for (const r of USAGE) assert(r.length === 5 && r[1].split('___').length === 2, r);
for (const r of TRIM) assert(r.length === 3 && /\[.+\]/.test(r[1]), r);
for (const b of [TIP.map(r => r[1]), USAGE.map(r => r[1]), TRIM.map(r => r[1]), ERRANDS]) assert.equal(new Set(b).size, b.length);
const tiers = b => [1, 2, 3, 4].map(t => b.filter(r => +r[0] === t).length).join('/');
const { awards, overall, recap, AWARDS, rank } = await import('../web/stats.js');
const on = (d, g, from, to, right = 5, n = 10) => ({ g, t: new Date(2026, 5, d, 12).getTime(), from, to, right, n, ms: 1 }), has = l => awards(l).filter(a => a.when).map(a => a.id);
assert.deepEqual(has([]), []); assert.equal(overall([]), 1); assert.equal(rank(1)[1], 'Rusty'); assert.equal(new Set(AWARDS.map(a => a.id)).size, 20);
assert.equal(Math.round(overall(Object.keys(GAMES).map(g => on(1, g, 1, 20)))), 100);
assert(overall([on(1, 'grid', 1, 5), on(2, 'ink', 1, 1)]) >= overall([on(1, 'grid', 1, 5)]));
assert(!has([1, 2, 3, 4, 5, 6, 8].map(d => on(d, 'grid', 1, 1))).includes('streak7')); assert(has([1, 2, 3, 4, 5, 6, 7].map(d => on(d, 'grid', 1, 1))).includes('streak7'));
assert(has(['grid', 'ink', 'sums', 'tip', 'order'].map(g => on(1, g, 1, 1))).includes('day')); assert(!has(['grid', 'ink', 'sums', 'tip'].map(g => on(1, g, 1, 1))).includes('day'));
assert(has([on(1, 'sums', 1, 3, 12, 12)]).includes('clean')); assert(!has([on(1, 'nback', 1, 3, 2, 2)]).includes('clean'));
assert(has([on(1, 'grid', 1, 5), on(2, 'grid', 5, 4), on(3, 'grid', 4, 6)]).includes('bounce')); assert(!has([on(1, 'grid', 1, 5), on(2, 'grid', 5, 4), on(3, 'grid', 4, 5)]).includes('bounce'));
const w = recap([on(1, 'grid', 1, 5), on(9, 'grid', 5, 7), on(10, 'ink', 1, 9), on(11, 'order', 1, 4), on(12, 'order', 4, 3)], 0, new Date(2026, 5, 12));
assert.deepEqual([w.start.getDay(), w.games, w.days, w.up.map(x => x.id), w.down.map(x => x.id), w.weakest[0]], [0, 4, 4, ['grid'], ['order'], 'order']);
console.log('puzzles ok', { tip: TIP.length, usage: USAGE.length, trim: TRIM.length, tiers: [TIP, USAGE, TRIM].map(tiers) });
