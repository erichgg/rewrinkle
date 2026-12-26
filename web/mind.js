// What Rewrinkle works out about how you learn. Everything here is computed from the list of learning events,
// so nothing is stored twice and nothing can drift from what you actually did. Nothing leaves this PC.
// The studies behind each rule are in mockups/learn/personal-research.md and lesson-research.md.
import { day } from './stats.js';

const DAY = 864e5;
const noon = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
export const daysBetween = (a, b) => Math.round((noon(day(b)) - noon(day(a))) / DAY);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* Forgetting. FSRS-6 with its default weights, whole days only: github.com/open-spaced-repetition (MIT, web/fsrs-LICENSE.txt).
   test/mind.mjs checks these numbers against the published ts-fsrs package. */
const W = [.212, 1.2931, 2.3065, 8.2956, 6.4133, .8334, 3.0194, .001, 1.8722, .1666, .796, 1.4835, .0614, .2629, 1.6483, .6014, 1.8729, .5425, .0912, .0658, .1542];
const FACTOR = .9 ** (-1 / W[20]) - 1;
const AIM = .9;
export const recallAfter = (days, s) => (1 + FACTOR * days / s) ** -W[20];
const startHard = g => W[4] - Math.exp((g - 1) * W[5]) + 1;
export function nextMemory(m, days, g) {
  if (!m) return { s: W[g - 1], d: clamp(startHard(g), 1, 10) };
  const r = recallAfter(days, m.s);
  const s = g === 1
    ? Math.min(m.s, W[11] * m.d ** -W[12] * ((m.s + 1) ** W[13] - 1) * Math.exp((1 - r) * W[14]))
    : m.s * (1 + Math.exp(W[8]) * (11 - m.d) * m.s ** -W[9] * (Math.exp((1 - r) * W[10]) - 1) * (g === 2 ? W[15] : 1));
  const moved = m.d - W[6] * (g - 3) * (10 - m.d) / 9;
  return { s: clamp(s, .001, 36500), d: clamp(W[7] * startHard(4) + (1 - W[7]) * moved, 1, 10) };
}
// 1 missed, 2 right but unsure, 3 right.
const grade = a => !a.ok ? 1 : a.sure === false ? 2 : 3;

/* One card per question. Only the first answer on a day counts, since a second look minutes later says little about memory. */
function cards(log) {
  const out = {};
  for (const e of log) {
    if (e.k !== 'answer' || e.as === 'guess') continue;
    const c = out[e.q];
    // A miss in the starting check means it hasn't been taught yet, so it isn't a memory to look after.
    if (!c && e.as === 'check' && !e.ok) continue;
    if (c && day(c.at(-1).t) === day(e.t)) continue;
    (out[e.q] ||= []).push(e);
  }
  return out;
}

/* Your own pace. One number per subject stretches or shrinks the usual timing: 1 is the usual, 0.5 means you forget twice as fast.
   Decision: fitting all 21 FSRS weights needs far more answers than one person gives, so this fits a single number that starts
   at 1 and only moves as evidence comes in. The spread below is ours, not from a study. */
const SPREAD = .35, STEPS = Array.from({ length: 47 }, (_, i) => Math.exp((i - 23) * .05));
function loss(histories, pace) {
  let sum = 0;
  for (const h of histories) {
    let m = null;
    h.forEach((e, i) => {
      const days = i ? daysBetween(h[i - 1].t, e.t) / pace : 0;
      if (i) { const r = clamp(recallAfter(days, m.s), .001, .999); sum -= Math.log(e.ok ? r : 1 - r); }
      m = nextMemory(m, days, grade(e));
    });
  }
  return sum;
}
// The pace moves off `centre` only when your answers favour the new one by more than 1.2. Measured on made-up people with 120
// questions: that notices 78% of people who forget twice as fast, and wrongly moves 8% of typical ones.
function fit(histories, centre) {
  const [, pace] = STEPS.map(p => [loss(histories, p) + (Math.log(p / centre) / SPREAD) ** 2 / 2, p]).sort((a, b) => a[0] - b[0])[0];
  return loss(histories, centre) - loss(histories, pace) > 1.2 ? pace : centre;
}
const ENOUGH = 20;
const delayed = hs => hs.reduce((n, h) => n + h.length - 1, 0);
function paces(log, subjectOf) {
  const all = Object.entries(cards(log)), hs = all.map(([, h]) => h), by = {};
  if (delayed(hs) < ENOUGH) return { you: 1, by };
  const you = fit(hs, 1), groups = {};
  for (const [q, h] of all) (groups[subjectOf(q)] ||= []).push(h);
  for (const [s, h] of Object.entries(groups)) if (delayed(h) >= ENOUGH) by[s] = fit(h, you);
  return { you, by };
}

export const REVIEWS_A_DAY = 10;
const ON = { timing: true, mix: true, again: true, sure: true, guess: true };

/* The whole picture. `content` is what /api/learn returns; `log` is state.learn. */
export function mind(content, log, settings = {}, now = Date.now()) {
  const on = { ...ON, ...settings.tailor }, wants = settings.subjects || {};
  const home = {}; // question id -> where it's taught
  for (const c of content.courses) for (const l of c.lessons) for (const q of l.questions) home[q.id] = { q, subject: c.subject, course: c, lesson: l, name: l.name, kind: 'Lesson' };
  for (const a of content.articles) for (const q of a.questions) home[q.id] = { q, subject: a.subject, article: a, name: a.title, kind: 'Article' };
  const known = log.filter(e => e.k !== 'answer' || home[e.q]);
  const flagged = new Set(); for (const e of log) if (e.k === 'flag') e.off ? flagged.delete(e.q) : flagged.add(e.q);

  const pace = on.timing ? paces(known, q => home[q].subject) : { you: 1, by: {} };
  const paceOf = subject => pace.by[subject] ?? pace.you;
  const memory = Object.entries(cards(known)).map(([id, h]) => {
    const p = paceOf(home[id].subject); let m = null;
    h.forEach((e, i) => { m = nextMemory(m, i ? daysBetween(h[i - 1].t, e.t) / p : 0, grade(e)); });
    const last = h.at(-1), since = daysBetween(last.t, now), days = new Set(h.filter(e => e.ok).map(e => day(e.t)));
    // A miss comes back tomorrow. FSRS's 90% point is its stability, so the wait is the stability itself, at your pace.
    const wait = last.ok ? clamp(Math.round(m.s * p), 1, 365) : 1;
    const right = h.filter(e => e.ok);
    return {
      id, ...home[id], history: h, stability: m.s * p, chance: recallAfter(since / p, m.s), wait, due: wait - since, ok: last.ok, sureMiss: !last.ok && last.sure === true,
      mastered: last.ok && days.size >= 3 && daysBetween(h[0].t, right.at(-1).t) >= 21, flagged: flagged.has(id),
    };
  });
  // Answers you were sure of and got wrong go first: corrections to those stick best (Metcalfe and Eich 2019).
  const urgent = memory.filter(c => c.due <= 0 && !c.flagged).sort((a, b) => (on.sure ? b.sureMiss - a.sureMiss : 0) || a.chance - b.chance);
  const reviewedToday = new Set(log.filter(e => e.k === 'answer' && e.as === 'review' && day(e.t) === day(now)).map(e => e.q)).size, reviewsLeft = Math.max(0, Math.min(urgent.length, REVIEWS_A_DAY - reviewedToday));
  // Today's batch is mixed, so two from the same lesson don't come back to back while something else is due (Brunmair and Richter 2019).
  const batch = urgent.slice(0, reviewsLeft), mixed = [], from = c => c.lesson || c.article;
  while (batch.length) mixed.push(...batch.splice(Math.max(0, batch.findIndex(c => !mixed.length || from(c) !== from(mixed.at(-1)))), 1));
  const queue = [...mixed, ...urgent.slice(reviewsLeft)];

  const done = {}; for (const e of log) if (e.k === 'lesson') done[e.id] = e;
  const checks = {}; for (const e of log) if (e.k === 'check') checks[e.course] = [...(checks[e.course] || []), e];
  const lessonState = l => {
    const mine = memory.filter(c => c.lesson === l), tries = known.filter(e => e.k === 'answer' && e.as !== 'guess' && e.as !== 'check' && home[e.q].lesson === l);
    const rate = (tries.filter(e => e.ok).length + 3) / (tries.length + 4), since = done[l.id] && !log.some(e => e.k === 'again' && e.id === l.id && e.t > done[l.id].t);
    const last = checks[Object.values(home).find(h => h.lesson === l)?.course.id]?.at(-1)?.by[l.id];
    return {
      done: !!done[l.id], rate, tries: tries.length, right: tries.filter(e => e.ok).length,
      mastered: !!done[l.id] && l.questions.every(q => flagged.has(q.id) || mine.some(c => c.id === q.id && c.mastered)),
      // Taught again, more simply, once you've had five tries and are under about 60%.
      again: on.again && !!since && tries.length >= 5 && rate < .6, knew: !done[l.id] && !!last && last[0] === last[1] && last[1] > 1,
    };
  };

  /* Articles: 70% what you like, 30% an even spread, then your own more/less setting. No subject gets more than its share of a week. */
  const subjects = [...new Set(content.articles.map(a => a.subject))].sort();
  const want = s => ({ more: 2, less: .5, off: 0 }[wants[s]] ?? 1), cap = s => wants[s] === 'more' ? 3 : 2;
  const article = Object.fromEntries(content.articles.map(a => [a.id, a]));
  const votes = {}; for (const e of log) if (e.k === 'vote') votes[e.id] = e;
  const weights = at => {
    const score = Object.fromEntries(subjects.map(s => [s, 2]));
    if (on.mix) for (const v of Object.values(votes)) if (article[v.id] && v.t < at) score[article[v.id].subject] += (v.v > 0 ? 1 : v.v < 0 ? -.6 : 0) * .5 ** ((at - v.t) / DAY / 90);
    const total = subjects.reduce((n, s) => n + Math.max(.2, score[s]), 0);
    return Object.fromEntries(subjects.map(s => [s, (.7 * Math.max(.2, score[s]) / total + .3 / subjects.length) * want(s)]));
  };
  const random = seed => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 2 ** 32; };
  const reads = log.filter(e => e.k === 'read' && article[e.id]);
  // Decision: a day's pick uses only what happened before that day, plus today's "Another one" clicks, so voting never swaps the page you're on.
  const pick = (t, before, passed) => {
    const today = day(t), used = new Set([...before.map(e => e.id), ...passed]), start = noon(today) - DAY / 2;
    const week = s => before.filter(e => article[e.id].subject === s && daysBetween(e.t, t) < 7).length;
    let open = content.articles.filter(a => !used.has(a.id) && !(votes[a.id]?.v < 0) && want(a.subject));
    const roomy = open.filter(a => week(a.subject) < cap(a.subject));
    if (roomy.length) open = roomy;
    if (!open.length) return null;
    const w = weights(start), left = subjects.filter(s => open.some(a => a.subject === s)), sum = left.reduce((n, s) => n + w[s], 0);
    let at = random(`${today}:${passed.length}`) * sum;
    const subject = left.find(s => (at -= w[s]) <= 0) ?? left.at(-1), mine = open.filter(a => a.subject === subject);
    return mine[Math.floor(random(`${today}:${subject}:${passed.length}`) * mine.length)];
  };
  const isToday = e => day(e.t) === day(now), readToday = reads.filter(isToday).at(-1), passed = log.filter(e => e.k === 'pass' && isToday(e)).map(e => e.id);
  const todays = (readToday && article[readToday.id]) || pick(now, reads.filter(e => !isToday(e)), passed);
  const week = [];
  if (todays) {
    const sim = [...reads.filter(e => !isToday(e)), { id: todays.id, t: now }]; week.push(todays);
    for (let i = 1; i < 7; i++) { const a = pick(noon(day(now)) + i * DAY, sim, []); if (!a) break; sim.push({ id: a.id, t: noon(day(now)) + i * DAY }); week.push(a); }
  }

  /* Trying it out: does guessing before reading help you? Half the lessons and articles, chosen by chance, start with a guess. */
  const guesses = id => !on.guess || random('guess:' + id) < .5;
  const arms = { guess: [0, 0], plain: [0, 0] };
  for (const c of memory) {
    const at = c.article || c.lesson; if (at.guess !== c.id || c.history.length < 2 || c.history[0].as === 'check') continue;
    const arm = log.some(e => e.k === 'answer' && e.as === 'guess' && e.q === c.id && e.t < c.history[0].t) ? arms.guess : arms.plain;
    arm[1]++; if (c.history[1].ok) arm[0]++;
  }
  const trial = (() => {
    const [a, b] = [arms.guess, arms.plain], n = a[1] + b[1];
    if (a[1] < 250 || b[1] < 250) return { n, need: 500 };
    const p = a[0] / a[1], q = b[0] / b[1], by = p - q, half = 1.96 * Math.sqrt(p * (1 - p) / a[1] + q * (1 - q) / b[1]);
    return { n, need: 500, by, low: by - half, high: by + half };
  })();

  return { on, home, memory, queue, reviewsLeft, reviewedToday, pace, paceOf, lessonState, checks, done, votes, flagged, subjects, weights: weights(now), want, today: todays, readToday: !!readToday, week, guesses, trial, reads };
}
