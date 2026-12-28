// Math practice that never runs out. Every question is made here from a seed, so the same seed gives the same question.
//   make(id, seed, size)   one question. Size 0 is easy, 1 is middle, and 2 is hard.
//   example(id)            the worked example a skill opens with: an easy question and its steps.
//   parts(text)            splits ask or a step into words and math, so the math can go through the calculator's display.
//   draw(picture)          the picture some questions carry, as SVG in the page's own text color.
// A question has ask, answer (the model answer, typed the way you'd type it), accept(text), takes (in words, the forms
// accept takes), steps (the working), rules (ids for web/learn/math-rules.json), and sometimes picture.
// In ask and steps, math sits inside { }. Everything outside is plain words.
// The skills are in web/practice/, one file a level, each one after everything it needs. web/learn/subjects/math.json has
// the units and the order they're taught in. The order is our own. On 28 December 2026 each skill's level and needs were
// compared with the Math Coherence Map (Student Achievement Partners, by way of Learning Commons), and 15 skills changed.
// The map has links for 100 of the 128. It has none for the other 28, which include all of college but z-scores, and it
// gives no single grade in high school. The skill
// names and every generator are our own, and no text is copied from any curriculum or textbook.
// `level` is the US school grade where we teach the skill: 0 is kindergarten and 13 is first-year college.
// Before a release, 500 of every skill at every size are checked by a second method that reads the question.
import k2 from './practice/k2.js';
import g35 from './practice/g35.js';
import g68 from './practice/g68.js';
import g912 from './practice/g912.js';
import college from './practice/college.js';

/* Reading typed math, like 3x^2 - sin(2x), as something that can be worked out for any x */
const FNS = { sqrt: Math.sqrt, ln: Math.log, sin: Math.sin, cos: Math.cos, tan: Math.tan };
export function read(text) {
  const src = String(text).toLowerCase().replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3');
  const t = src.match(/\d+\.?\d*|\.\d+|sqrt|sin|cos|tan|ln|pi|\S/g) || [];
  let i = 0;
  const fail = () => { throw new Error('unreadable'); };
  const atom = () => {
    const k = t[i++];
    if (k === '(') { const f = sum(); if (t[i++] !== ')') fail(); return f; }
    if (/^[\d.]/.test(k || '')) { const n = Number(k); return Number.isNaN(n) ? fail() : () => n; }
    if (k === 'pi') return () => Math.PI;
    if (k === 'e') return () => Math.E;
    if (k === 'x') return v => v;
    if (FNS[k]) { const f = power(); return v => FNS[k](f(v)); }
    return fail();
  };
  const power = () => { const b = atom(); if (t[i] !== '^') return b; i++; const p = signed(); return v => b(v) ** p(v); };
  const signed = () => { if (t[i] === '-') { i++; const f = signed(); return v => -f(v); } if (t[i] === '+') { i++; return signed(); } return power(); };
  const product = () => {
    let f = signed();
    for (;;) {
      const a = f, k = t[i];
      if (k === '*' || k === '/') { i++; const b = signed(); f = k === '*' ? v => a(v) * b(v) : v => a(v) / b(v); }
      else if (k && /^(\(|x|e|pi|sqrt|sin|cos|tan|ln)$/.test(k)) { const b = power(); f = v => a(v) * b(v); }
      else return f;
    }
  };
  const sum = () => { let f = product(); while (t[i] === '+' || t[i] === '-') { const a = f, k = t[i++], b = product(); f = k === '+' ? v => a(v) + b(v) : v => a(v) - b(v); } return f; };
  try { const f = sum(); return i === t.length ? f : null; } catch { return null; }
}

/* Reading a typed answer */
const lower = s => String(s).trim().toLowerCase().replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/\s+/g, ' ');
const bare = s => lower(s).replace(/^[a-z] ?= ?/, '');
const near = (a, b, tol = 1e-9) => Number.isFinite(a) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
// What may follow a number: a unit, a percent sign, or nothing. Never more math, so "3x" and "2pi" aren't 3 and 2.
const TAIL = /^(?: ?[%°¢]| ?(?!pi|sqrt|x\b)[a-z]{2,}[a-z ]*(?: ?\^? ?[23])?| [a-wz])?$/;
// One number the way people type it: 12, +12, -3.5, .5, 12.0, 1,200, $4.50, 3/4, 1 1/2, "x = 4", "40%", or "12 feet".
function typed(s) {
  const m = bare(s).replace(/^(-?)\$ ?/, '$1').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').match(/^([+-]?) ?(?:(\d+) (\d+) ?\/ ?(\d+)|(\d+) ?\/ ?(\d+)|(\d+\.?\d*|\.\d+))(.*)$/);
  if (!m || !TAIL.test(m[8])) return null;
  const sign = m[1] === '-' ? -1 : 1, tail = m[8].trim();
  if (m[7]) return { v: sign * +m[7], places: (m[7].split('.')[1] || '').length, tail };
  const whole = +(m[2] || 0), top = +(m[3] || m[5]), bottom = +(m[4] || m[6]);
  return bottom ? { v: sign * (whole + top / bottom), places: -1, mixed: !!m[2], whole, top, bottom, tail } : null;
}
// Right when it's the same number. A decimal rounded properly to two or more places is right too, if the real one never ends.
const hits = (t, v) => !!t && (near(t.v, v) || (t.places >= 2 && Math.abs(+v.toFixed(4) - v) > 1e-9 && Math.abs(t.v - v) <= 0.5 * 10 ** -t.places + 1e-12));
// A multiple of pi: 5pi/6, (5/6)pi, 5π/6, 5*pi/6, pi/2, or 2 pi.
function piTyped(s) {
  const m = bare(s).replace(/ ?(radians?|square [a-z]+|cubic [a-z]+|feet|inches|centimeters|meters|units)$/, '').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').replace(/[ *×()]/g, '').match(/^([+-]?)(\d+(?:\.\d+)?)?(?:\/(\d+))?pi(?:\/(\d+))?$/);
  return m && !(m[3] && m[4]) ? (m[1] === '-' ? -1 : 1) * +(m[2] || 1) / +(m[3] || m[4] || 1) * Math.PI : NaN;
}
// A square root with a whole number in front: 3sqrt(2), 3√2, 3*sqrt(2), or sqrt(7). Gives [3, 2].
function rootTyped(s) {
  const m = bare(s).replace(/ ?(feet|inches|centimeters|meters|units)$/, '').replace(/[ *×]/g, '').match(/^(-?\d*)sqrt\(?(\d+)\)?$/);
  return m ? [m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], +m[2]] : null;
}
// A number that may be written with a root, a fraction, or pi, such as (3 + sqrt(5))/2. It has no x in it.
const worked = s => { const t = bare(s); if (/x/.test(t)) return NaN; const f = read(t); return f ? f(NaN) : NaN; };
const loose = (s, v) => hits(typed(s), v) || near(worked(s), v, 1e-7);

/* Numbers and how they're written */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const tidy = n => String(+n.toFixed(4));
const big = n => Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(n);
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const par = n => n < 0 ? `(${n})` : String(n);
// "an 8-foot post" and "an 18% tip", but "a 12-foot post".
const an = n => /^(8\d*|1[18])$/.test(String(n)) ? 'an' : 'a';
const frac = (n, d) => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; n = s * n / g; d = s * d / g; return d === 1 ? String(n) : `${n}/${d}`; };
// The last step for a fraction, without saying a fraction turns into itself.
const low = (n, d) => frac(n, d) === `${n}/${d}` ? `{${n}/${d}} is already in lowest terms.` : `Divide the top and bottom by ${gcd(n, d)}, the biggest number that goes into both, to get {${frac(n, d)}}.`;
const plus = n => n < 0 ? `- ${tidy(-n)}` : `+ ${tidy(n)}`;
const mixedText = (n, d) => { const w = Math.floor(n / d), r = n - w * d; return r ? w ? `${w} ${frac(r, d)}` : frac(r, d) : String(w); };
// poly([3, -1, 4]) is 3x^2 - x + 4, highest power first.
function poly(cs, x = 'x') {
  let out = '';
  cs.forEach((c, i) => {
    if (!c) return;
    const p = cs.length - 1 - i, v = p === 0 ? '' : p === 1 ? x : `${x}^${p}`, a = Math.abs(c), body = (a === 1 && v ? '' : tidy(a)) + v;
    out += out ? (c < 0 ? ` - ${body}` : ` + ${body}`) : (c < 0 ? '-' : '') + body;
  });
  return out || '0';
}

/* Kinds of answers. Each one says, in `takes`, which ways of typing it are right. */
const PLAIN = 'A plus sign in front, spaces, an ending like .0, and "x = " in front are all fine.';
// A number. A fraction with the same value is fine unless the question is itself a division, where it would only repeat the question.
const num = (v, shown = tidy(v), fractions = !Number.isInteger(v)) => ({ answer: shown, takes: fractions ? `A number, like 2.5. A fraction with the same value, like 5/2, is right too. ${PLAIN}` : `A number, like ${Number.isInteger(v) ? '12' : '2.5'}. ${PLAIN}`, accept: s => { const t = typed(s); return hits(t, v) && (fractions || t.places >= 0); } });
const dec = v => num(v, tidy(v), false);
const cash = v => ({ answer: money(v), takes: 'An amount of money, like $4.50. The dollar sign is optional, and 4.5 is the same as 4.50.', accept: s => { const t = typed(s); return !!t && t.places >= 0 && near(/cent|¢/.test(t.tail) ? t.v / 100 : t.v, v); } });
const percent = v => ({ answer: `${tidy(v)}%`, takes: 'A percent, like 40%. The percent sign is optional.', accept: s => { const t = typed(s); return hits(t, v) && t.places >= 0; } });
const fraction = (n, d, shown = frac(n, d)) => ({ answer: shown, takes: 'A fraction, like 3/4. It doesn\'t have to be in lowest terms. A mixed number or a decimal with the same value is right too.', accept: s => hits(typed(s), n / d) });
const lowest = (n, d) => ({ answer: frac(n, d), takes: 'A fraction in lowest terms, like 3/4. A fraction that could still be made simpler isn\'t taken.', accept: s => { const t = typed(s); return !!t && near(t.v, n / d) && !t.mixed && (t.places === -1 ? gcd(t.top, t.bottom) === 1 : t.places === 0); } });
const mixedNum = (n, d) => ({ answer: mixedText(n, d), takes: 'A mixed number, like 2 1/3: the whole number, a space, and then the fraction.', accept: s => { const t = typed(s); return !!t && near(t.v, n / d) && (n % d ? !!t.mixed && t.top < t.bottom : t.places === 0); } });
const improper = (n, d) => ({ answer: `${n}/${d}`, takes: 'One fraction, like 7/3. It doesn\'t have to be in lowest terms.', accept: s => { const t = typed(s); return !!t && near(t.v, n / d) && t.places === -1 && !t.mixed; } });
const piNum = (n, d = 1) => { const g = gcd(n, d), a = n / g, b = d / g, v = a / b * Math.PI; return { answer: `${a === 1 ? '' : a === -1 ? '-' : big(a)}pi${b === 1 ? '' : `/${b}`}`, takes: 'An exact answer with pi, like 5pi/6. You can type pi or π. A decimal rounded to two or more places is right too.', accept: s => near(piTyped(s), v) || hits(typed(s), v) }; };
// The simplest form of a square root, such as 3sqrt(2). Used when simplifying is the point.
const root = (k, m) => ({ answer: `${k === 1 ? '' : k}sqrt(${m})`, takes: 'The simplest form, like 3sqrt(2). You can type sqrt or √, with or without brackets.', accept: s => { const t = rootTyped(s); return !!t && t[0] === k && t[1] === m; } });
// The square root of a whole number, where any exact form or a rounded decimal will do. `simple` shows the model answer simplified.
const surd = (sq, simple = true) => { const r = Math.sqrt(sq); let k = 1; for (let i = 2; simple && i * i <= sq; i++) if (sq % (i * i) === 0) k = i; const shown = Number.isInteger(r) ? String(r) : `${k === 1 ? '' : k}sqrt(${sq / k / k})`;
  return { answer: shown, takes: 'An exact answer, like sqrt(13) or 2sqrt(5). You can type sqrt or √. A decimal rounded to two or more places is right too.', accept: s => { const t = rootTyped(s); return (!!t && t[0] > 0 && t[0] * t[0] * t[1] === sq) || hits(typed(s), r); } }; };
const POINTS = [-2.317, -1.123, 0.431, 1.709, 2.911];
// A point where the right answer has no value, such as ln of a negative number, is left out.
const same = (f, g) => POINTS.every(p => { const want = g(p); return !Number.isFinite(want) || near(f(p), want, 1e-7); });
// An expression in x. Any form with the same value everywhere is right. `flat` turns down brackets and like terms left apart, for when
// multiplying out or collecting is the point, and `factored` turns down a power of x, for when factoring is.
const collected = t => { const seen = new Set(); return t.replace(/\s/g, '').replace(/^[+-]/, '').split(/[+-]/).every(term => { const k = /x\^(\d+)/.exec(term)?.[1] ?? (/x/.test(term) ? '1' : '0'); return !seen.has(k) && !!seen.add(k); }); };
const expr = (shown, how = '') => { const want = read(shown); return { answer: shown, takes: how === 'flat' ? 'An expression with the brackets multiplied out and like terms put together, like 6x + 8. The terms can be in any order.' : how === 'factored' ? 'The factored form, like (x + 2)(x + 3). The brackets can be in either order.' : 'An expression, like 6x^2 - 5. Any form that means the same thing is right, and "y =" or "f\'(x) =" in front is fine.',
  accept: s => { const t = lower(s).replace(/^(y|f'?\(x\)) ?= ?/, ''), got = read(t); return !!got && same(got, want) && (how !== 'flat' || (!/[()]/.test(t) && collected(t))) && (how !== 'factored' || (/\(/.test(t) && !/x ?\^|x ?\*? ?x/.test(t))); } }; };
// Any constant is fine, so compare how far each one climbs from one point to the next.
const anti = shown => { const want = read(shown); return { answer: `${shown} + C`, takes: 'An expression, like x^3 + 2x + C. The "+ C" is optional, and any form that means the same thing is right.', accept: s => { const got = read(lower(s).replace(/^(y|f\(x\)) ?= ?/, '').replace(/ ?\+ ?c$/, '')); return !!got && POINTS.every(p => near(got(p) - got(0.9), want(p) - want(0.9), 1e-7)); } }; };
// Several numbers in order, such as a point or a vector.
const tuple = (...vs) => ({ answer: `(${vs.map(tidy).join(', ')})`, takes: `${vs.length === 2 ? 'Both' : `All ${vs.length}`} numbers in order with commas between them, like ${vs.length === 2 ? '(3, -2)' : '(3, -2, 5)'}. The brackets are optional.`, accept: s => { const p = lower(s).replace(/[()[\]<>]|[a-z] ?= ?/g, '').split(/ ?, ?| and /); return p.length === vs.length && p.every((x, i) => hits(typed(x), vs[i])); } });
// Two solutions, in either order: "x = 2 or x = 5", "2, 5", or "5 and 2". With a root in them, "3 ± sqrt(2)" works too.
const both = (a, b, shown = `x = ${tidy(Math.min(a, b))} or x = ${tidy(Math.max(a, b))}`) => ({ answer: shown, takes: 'Both answers, in either order, like "x = 2 or x = 5" or "2, 5". Fractions and decimals are both right.', accept: s => { let t = lower(s).replace(/[a-z] ?= ?/g, ''); if (/±|\+-|\+\/-/.test(t)) t = ['+', '-'].map(k => t.replace(/±|\+-|\+\/-/, k)).join(','); const p = t.split(/ ?(?:,|;|\bor\b|\band\b) ?/).filter(Boolean); return p.length === 2 && ((loose(p[0], a) && loose(p[1], b)) || (loose(p[0], b) && loose(p[1], a))); } });
const FLIP = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' };
const ineq = (sign, v) => ({ answer: `x ${sign} ${tidy(v)}`, takes: 'An inequality, like x > 3 or x <= -2. You can type ≥ as >=, and "3 < x" means the same as "x > 3".', accept: s => { const t = lower(s).replace(/≥|=>/g, '>=').replace(/≤|=</g, '<='), m = t.match(/^x ?(>=|<=|>|<) ?(.+)$/), w = t.match(/^(.+?) ?(>=|<=|>|<) ?x$/); return m ? m[1] === sign && hits(typed(m[2]), v) : !!w && FLIP[w[2]] === sign && hits(typed(w[1]), v); } });
const WORDS = { '<': ['<', 'less', 'less than', 'smaller'], '>': ['>', 'greater', 'greater than', 'more', 'more than', 'bigger'], '=': ['=', 'equal', 'equals', 'same', 'the same'] };
const sign = c => ({ answer: c, takes: 'One sign: <, >, or =. The words "less", "greater", and "equal" work too.', accept: s => WORDS[c].includes(lower(s)) });
const clock = (h, m) => ({ answer: `${h}:${String(m).padStart(2, '0')}`, takes: 'A time, like 3:45. A dot or a space in place of the colon is fine.', accept: s => { const t = lower(s).replace(/ ?([ap]\.?m\.?|o'?clock)$/, '').match(/^(\d{1,2})(?:[:. ](\d{2}))?$/); return !!t && +t[1] === h && +(t[2] || 0) === m; } });
const ratio = (a, b) => ({ answer: `${a}:${b}`, takes: 'A ratio in lowest terms, like 2:3. You can also type "2 to 3".', accept: s => { const t = lower(s).match(/^(\d+) ?(?::|to) ?(\d+)$/); return !!t && +t[1] === a && +t[2] === b; } });
// Scientific notation: one digit that isn't zero before the point, times a power of ten.
const sci = (m, e) => ({ answer: `${tidy(m)} × 10^${e}`, takes: 'Scientific notation, like 3.2 × 10^5. You can type x or * for the times sign, or 3.2e5.', accept: s => { const t = lower(s).replace(/ /g, '').match(/^(\d(?:\.\d+)?)(?:(?:×|x|\*)10\^\(?(-?\d+)\)?|e(-?\d+))$/); return !!t && near(+t[1], m) && +(t[2] ?? t[3]) === e && +t[1] >= 1; } });
// Numbers from 10,000 up get commas wherever they're shown, in words and in math alike.
const commas = s => s.replace(/(?<![\d.,])\d{5,}(?!\d)/g, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
// A negative number in the words is math too, so it gets marked and is set with a real minus sign.
const minus = s => s.split(/[{}]/).map((p, i) => i % 2 ? `{${p}}` : p.replace(/(^|\s)-(\d+(?:,\d{3})*(?:\.\d+)?)/g, '$1{-$2}')).join('');
const said = s => minus(commas(s));
const q = (ask, ans, ...steps) => ({ ask: said(ask), ...ans, answer: /^-?\$?[\d.]+%?$/.test(ans.answer) ? commas(ans.answer) : ans.answer, steps: steps.filter(Boolean).map(said) });
const pic = (picture, question) => ({ ...question, picture });

/* The skills */
export const SIZES = ['easy', 'middle', 'hard'];
export const GROUPS = [];
export const skills = [];
let now = '';
const group = name => { now = name; if (!GROUPS.includes(name)) GROUPS.push(name); };
const skill = (id, name, level, needs, rules, gen) => skills.push({ id, name, group: now, level, needs: needs ? needs.split(' ') : [], rules: rules ? rules.split(' ') : [], gen });
const NAMES = ['Ana', 'Ben', 'Carla', 'Dev', 'Emi', 'Farid', 'Grace', 'Hugo', 'Ines', 'Jamal', 'Kira', 'Luis', 'Mei', 'Noor', 'Omar', 'Priya'];
const kit = { group, skill, q, pic, num, dec, cash, percent, fraction, lowest, mixedNum, improper, piNum, root, surd, expr, anti, tuple, both, ineq, sign, clock, ratio, sci, read,
  gcd, tidy, big, money, par, an, frac, low, plus, mixedText, poly, NAMES,
  by: (z, ...sizes) => sizes[z], total: a => a.reduce((s, x) => s + x, 0), sorted: a => [...a].sort((x, y) => x - y), list: (r, n, lo, hi) => Array.from({ length: n }, () => r.int(lo, hi)),
  and: a => a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')}, and ${a.at(-1)}` };
for (const level of [k2, g35, g68, g912, college]) level(kit);

/* Making one */
function seeded(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  // Stir it once more, so that seeds one letter apart, like s1 and s2, don't start out alike.
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  const r = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.nz = (a, b) => r.int(a, b) || (b > 0 ? b : a);
  r.pick = a => a[Math.floor(r() * a.length)];
  r.mix = a => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  return r;
}
const byId = new Map(skills.map(s => [s.id, s]));
export function make(id, seed, size = 1) {
  const s = byId.get(id);
  if (!s) throw new Error(`No skill called ${id}`);
  if (![0, 1, 2].includes(size)) throw new Error('Size is 0 for easy, 1 for middle, or 2 for hard');
  return { id, seed, size, rules: s.rules, ...s.gen(seeded(`${id}:${size}:${seed}`), size) };
}
export const example = (id, size = 0) => make(id, 'example', size);
// Even pieces are words and odd pieces are math: parts('What is {3/4 + 1/6}?') is ['What is ', '3/4 + 1/6', '?'].
export const parts = text => String(text).split(/[{}]/);

/* Pictures. A question that needs one carries plain numbers, and this draws them. Nothing here gives the answer away in its label. */
export function draw(p) {
  const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${body}</svg>`;
  const text = (x, y, s, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="11" fill="currentColor" stroke="none">${s}</text>`;
  const turn = (deg, len, cx = 60, cy = 60) => [cx + len * Math.sin(deg * Math.PI / 180), cy - len * Math.cos(deg * Math.PI / 180)].map(v => +v.toFixed(1));
  if (p.kind === 'dots') {
    const wide = Math.max(...p.rows), x = c => 12 + c * 20 + (wide > 5 && c >= 5 ? 8 : 0);
    return svg(x(wide - 1) + 12, p.rows.length * 20 + 4, 'Dots to count', p.rows.map((n, r) => Array.from({ length: n }, (_, c) => `<circle cx="${x(c)}" cy="${12 + r * 20}" r="7" fill="currentColor" stroke="none"/>`).join('')).join(''));
  }
  if (p.kind === 'clock') {
    const marks = Array.from({ length: 60 }, (_, i) => { const [a, b] = turn(i * 6, 50), [c, d] = turn(i * 6, i % 5 ? 47 : 44); return `<path d="M${a} ${b}L${c} ${d}"${i % 5 ? ' stroke-width=".8"' : ''}/>`; }).join('');
    const numbers = Array.from({ length: 12 }, (_, i) => { const [a, b] = turn((i + 1) * 30, 36); return text(a, b + 4, i + 1); }).join('');
    const [hx, hy] = turn((p.hour % 12 + p.minute / 60) * 30, 22), [mx, my] = turn(p.minute * 6, 40);
    return svg(120, 120, 'A clock', `<circle cx="60" cy="60" r="54"/>${marks}${numbers}<path d="M60 60L${hx} ${hy}" stroke-width="3.5"/><path d="M60 60L${mx} ${my}" stroke-width="2"/><circle cx="60" cy="60" r="2.5" fill="currentColor"/>`);
  }
  if (p.kind === 'parts') {
    const bars = Math.ceil(p.shaded / p.of) || 1, w = 200 / p.of;
    return svg(204, bars * 34 + 2, 'A bar cut into equal parts, with some shaded', Array.from({ length: bars }, (_, b) => Array.from({ length: p.of }, (_, i) => `<rect x="${+(2 + i * w).toFixed(1)}" y="${2 + b * 34}" width="${+w.toFixed(1)}" height="26"${b * p.of + i < p.shaded ? ' fill="currentColor" fill-opacity=".35"' : ''}/>`).join('')).join(''));
  }
  if (p.kind === 'shape') {
    const pts = Array.from({ length: p.sides }, (_, i) => turn(i * 360 / p.sides + (p.sides % 2 ? 0 : 180 / p.sides), 50).join(' ')).join('L');
    return svg(120, 120, 'A shape with straight sides', `<path d="M${pts}Z"/>`);
  }
  if (p.kind === 'bars') {
    const top = Math.ceil(Math.max(...p.values) / p.step) * p.step, y = v => 130 - v / top * 110, w = 220 / p.values.length;
    let body = '';
    for (let v = 0; v <= top; v += p.step) body += `<path d="M34 ${y(v)}H258" stroke-width="${v ? '.5' : '1.5'}"/>${text(28, y(v) + 4, v, 'end')}`;
    p.values.forEach((v, i) => { body += `<rect x="${+(40 + i * w + w * .15).toFixed(1)}" y="${+y(v).toFixed(1)}" width="${+(w * .7).toFixed(1)}" height="${+(130 - y(v)).toFixed(1)}" fill="currentColor" fill-opacity=".35"/>${text(+(40 + i * w + w / 2).toFixed(1), 145, p.labels[i])}`; });
    return svg(262, 152, `A bar graph: ${p.title}`, text(146, 12, p.title) + body);
  }
  if (p.kind === 'grid') {
    const { lo, hi } = p, n = hi - lo, s = 200 / n, X = v => +(24 + (v - lo) * s).toFixed(1), Y = v => +(212 - (v - lo) * s).toFixed(1);
    let body = '';
    for (let v = lo; v <= hi; v++) body += `<path d="M${X(v)} ${Y(lo)}V${Y(hi)}M${X(lo)} ${Y(v)}H${X(hi)}" stroke-width="${v ? '.4' : '1.5'}"/>` + (v && (n <= 12 || v % 2 === 0) ? text(X(v), Y(Math.max(lo, 0)) + 13, v) + text(X(Math.max(lo, 0)) - 5, Y(v) + 4, v, 'end') : '');
    if (p.line) { const [[a, b], [c, d]] = p.line, m = (d - b) / (c - a), ends = [lo, hi].map(v => [v, b + m * (v - a)]).map(([u, v]) => v > hi ? [a + (hi - b) / m, hi] : v < lo ? [a + (lo - b) / m, lo] : [u, v]); body += `<path d="M${X(ends[0][0])} ${Y(ends[0][1])}L${X(ends[1][0])} ${Y(ends[1][1])}" stroke-width="2"/>`; }
    for (const [x, y, name] of p.points || []) body += `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="currentColor" stroke="none"/>` + (name ? text(X(x) + 7, Y(y) - 6, name, 'start') : '');
    return svg(232, 232, 'A grid with numbered lines', body);
  }
  return '';
}
