// Checks the calculator, the way a typed line is set, and what a rough stroke turns into.   node test/tools.mjs
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
// The page parts need a page, so they get the smallest one that will do.
const el = { addEventListener() {}, dataset: {}, hasAttribute: () => false };
Object.assign(globalThis, { document: { addEventListener() {}, getElementById: () => el, documentElement: el }, location: { search: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} });
const { work, show, set } = await import('../web/calc.js'), { clean } = await import('../web/pad.js');
const near = (a, b) => assert(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

for (const [line, want] of [['1+2×3', 7], ['2^3^2', 512], ['-3^2', -9], ['(-3)^2', 9], ['100×0.81^(9÷6)', 72.9], ['2(3+4)', 14], ['3/4/2', .375], ['√9+1', 4], ['√(16)', 4], ['2√9', 6], ['20%×50', 10], ['sin(30°)', .5], ['cos(π)', -1], ['1,250,000/2', 625000], ['5!', 120], ['4^-1', .25], ['6÷2(1+2)', 9], ['10−4−3', 3], ['ln(e)', 1], ['log 1000', 3], ['abs(-4)', 4], ['2π', 2 * Math.PI], ['.5+.5', 1]]) near(work(line), want);
near(work('3x+2y', { x: 2, y: 5 }), 16); near(work('xy', { x: 2, y: 5 }), 10);
for (const half of ['', '3+', '(', '3x', '4..', '2)', 'hello', '3 = 3']) assert.throws(() => work(half), undefined, `"${half}" should wait, not answer`);
assert.equal(show(1 / 3), '0.3333333333'); assert.equal(show(-2), '−2'); assert.equal(show(1 / 0), 'No answer'); assert.equal(show(.1 + .2), '0.3');

const has = (line, ...parts) => { const m = set(line); parts.forEach(p => assert(m.includes(p), `${line}: no ${p} in ${m}`)); const open = (m.match(/<[a-z]+/g) || []).length, shut = (m.match(/<\/|\/>/g) || []).length; assert.equal(open, shut, `${line} isn't closed: ${m}`); return m; };
has('3/4', '<mfrac><mrow><mn>3</mn></mrow><mrow><mn>4</mn></mrow></mfrac>'); has('(x+1)/(2x)', '<mfrac>'); assert(!has('(x+1)/2', '<mfrac>').includes('<mo>(</mo>'), 'a fraction drops the brackets it no longer needs');
has('x^2', '<msup>'); has('x^-2', '<msup>', '−'); has('sqrt(x^2+1)', '<msqrt>', '<msup>'); has('x <= 5', '≤'); has('so x is small', '<mtext>so</mtext>', '<mi>x</mi>', '<mtext>is</mtext>'); has('2xy', '<mi>x</mi><mi>y</mi>'); has('sqrt', '<msqrt>'); has('3/', '<mfrac>'); has('((', '<mo>(</mo>'); has('<script>alert(1)</script>'); assert(!set('<img src=x>').includes('<img')); has('and/or', '<mtext>and</mtext><mo>/</mo>');

// Rough strokes, with a hand that shakes a little, in many sizes and directions.
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, shake = s => (rnd() - .5) * s;
const along = (pts, wob) => pts.slice(1).flatMap((b, i) => { const a = pts[i], n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 5)); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n + shake(wob), a[1] + (b[1] - a[1]) * k / n + shake(wob)]); }).concat([pts.at(-1)]);
const score = { line: [0, 0], round: [0, 0], triangle: [0, 0], box: [0, 0] }, tally = (k, ok) => { score[k][1]++; if (ok) score[k][0]++; };
for (let i = 0; i < 300; i++) {
  const s = 2 + rnd() * 10, a = rnd() * 6.283, x = 12, y = 12, w = s * .05;
  let c = clean(along([[x, y], [x + s * Math.cos(a), y + s * Math.sin(a)]], w)); tally('line', c.k === 'poly' && c.pts.length === 2);
  c = clean(Array.from({ length: 40 }, (_, k) => [x + s * Math.cos(a + k / 39 * 6.2) + shake(w * 1.5), y + s * (.8 + .2 * (i % 2)) * Math.sin(a + k / 39 * 6.2) + shake(w * 1.5)])); tally('round', c.k === 'oval');
  const p = [0, 1, 2].map(k => [x + s * Math.cos(a + k * 2.094 + shake(.5)), y + s * Math.sin(a + k * 2.094 + shake(.5))]); c = clean(along([...p, [p[0][0] + shake(s * .1), p[0][1] + shake(s * .1)]], w)); tally('triangle', c.k === 'poly' && c.shut && c.pts.length === 3);
  const h = s * (.4 + rnd()); c = clean(along([[x, y], [x + s, y + shake(w)], [x + s, y + h], [x + shake(w), y + h], [x + shake(w), y + shake(w)]], w)); tally('box', c.k === 'poly' && c.shut && c.pts.length === 4);
}
for (const [k, [ok, n]] of Object.entries(score)) { console.log(`${k}: ${Math.round(ok / n * 100)}% of ${n} rough strokes read right`); assert(ok / n > .9, `${k} strokes are misread too often`); }
console.log('all good');
