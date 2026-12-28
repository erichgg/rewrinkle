// Where you are in each subject: the level you start at, which units are done or mastered, and what comes next.
// Like mind.js, everything here is worked out from the list of learning events, so nothing is stored twice.
// The rules are in PLAN.md, step 3. The numbers that are ours, with no study behind them, say so.
import { daysBetween } from './mind.js';

export const LEVELS = { 'k-2': 'Grades K to 2', '3-5': 'Grades 3 to 5', '6-8': 'Grades 6 to 8', '9-12': 'Grades 9 to 12', college: 'College' };
const MIDDLE = { 'k-2': 1, '3-5': 4, '6-8': 7, '9-12': 10, college: 13 };
// "Around grade 5", never "you're at a grade 5 level": nothing here is measured against real students.
export const around = level => level === 'college' ? 'around the first year of college' : level === 'k-2' ? 'around grades K to 2' : `around grade ${MIDDLE[level]}`;

/* Passing a skip test or a mixed check. Decision: 80% is ours. */
export const PASS = .8;
export const passes = (right, n) => n > 0 && right / n >= PASS;
/* A mixed check counts only if it's taken at least this many days after the unit's last lesson (Rowland 2014: a test after a gap). */
export const GAP = 2;

/* Math practice. Each skill comes in three sizes. Five right in a row moves up a size, and two misses in a row step back to an
   easier one. A skill is done after five in a row at the hardest size. The events are { k: 'drill', skill, size, ok, t }. */
export const SIZES = ['easy', 'middle', 'hard'], UP = 5, BACK = 2;
export function drill(log, skill, start = 0) {
  let size = start, run = 0, missed = 0, done = false, tries = 0;
  for (const e of log) {
    if (e.k !== 'drill' || e.skill !== skill) continue;
    tries++;
    if (e.ok) { missed = 0; if (++run >= UP) { run = 0; if (size === SIZES.length - 1) done = true; else size++; } }
    else { run = 0; if (++missed >= BACK) { missed = 0; size = Math.max(0, size - 1); } }
  }
  return { size, name: SIZES[size], run, left: UP - run, done, tries };
}

/* The older skills mixed into practice on `id`, from the subject `s` that path() makes. They're there so you have to work out which kind
   of question you're looking at, and only a skill close to this one makes you think about that. A dot count beside vectors doesn't.
   So it looks at the nearest skills you know, going back in unit order, and takes the ones you've shown you can do before the ones a
   check only placed you past. When fewer than a set's worth come before it, the nearest ones after it fill in.
   Decision: these numbers are ours, with no study behind them.
   - MIX, 6: a set of practice asks 3 older questions, so two sets in a row needn't repeat one. A unit has about 4 skills, so 6 reaches back a unit or two.
   - NEAR, 12: about three units. A skill you finished comes first only inside that, so one from years ago never pushes out a close one.
   - Never more than two levels away. Someone who jumps ahead still gets a mix, and college never gets kindergarten. */
export const MIX = 6, NEAR = 12, ASKED = 3;
export function mix(s, id, flagged = new Set()) {
  const passed = u => u.state === 'done' || u.state === 'mastered', from = s.placed?.by === 'check' ? s.units.findIndex(u => u.unit.id === s.placed.unit) : 0, levels = Object.keys(LEVELS);
  const all = s.units.flatMap((u, n) => u.parts.filter(p => p.skill).map(p => ({ id: p.skill, level: levels.indexOf(u.level), shown: p.done || passed(u), known: p.done || passed(u) || n < from })));
  const here = all.findIndex(p => p.id === id), fits = p => p.known && !flagged.has(`math:${p.id}`) && Math.abs(p.level - all[here].level) <= 2;
  const before = all.slice(0, here).reverse().filter(fits).slice(0, NEAR), after = all.slice(here + 1).filter(fits);
  const near = [...before.filter(p => p.shown), ...before.filter(p => !p.shown)].slice(0, MIX);
  return [...near, ...after.slice(0, Math.max(0, ASKED - near.length))].map(p => p.id);
}

/* Once a pick-one question is easy, it comes back as "say it or type it" (Rowland 2014: recalling beats recognizing).
   Decision: "easy" is right on two different days in a row. That number is ours. */
export const asRecall = history => { const last = history.slice(-2); return last.length === 2 && last.every(e => e.ok && e.how === 'pick'); };

/* Find my level. The rungs are a subject's units in order, and each question comes from one rung. It keeps a guess of how likely
   each rung is to be the last one you know, asks at the middle of that guess, and moves up after a right answer and down after a
   miss. "I haven't learned this" is a miss, so nobody has to guess. It allows for a slip on something you know, and for a lucky
   answer on something you don't (`lucky`: about 0 for a typed answer, 1 in 4 for a pick from four).
   Decision: the slip rate of 1 in 10, and calling it sure at 80%, are ours. */
const SLIP = .1;
export function finder(rungs, { asks = 15, lucky = .03, start = null } = {}) {
  // belief[k] is the chance that the first k rungs are known. k runs from 0 (none) to rungs (all of them).
  let belief = Array.from({ length: rungs + 1 }, (_, k) => start === null ? 1 : Math.exp(-Math.abs(k - start) / (rungs / 2)));
  const asked = [], total = () => belief.reduce((a, b) => a + b, 0);
  const middle = () => { let at = total() / 2, k = 0; while ((at -= belief[k]) > 0) k++; return k; };
  return {
    asked,
    // The rung to ask about next, or null when it's done. It never asks the same rung three times.
    next() {
      if (asked.length >= asks) return null;
      const want = Math.min(rungs - 1, middle()), count = r => asked.filter(a => a.rung === r).length;
      for (let d = 0; d < rungs; d++) for (const r of [want + d, want - d]) if (r >= 0 && r < rungs && count(r) < 2) return r;
      return null;
    },
    answer(rung, ok) {
      asked.push({ rung, ok: !!ok });
      belief = belief.map((b, k) => b * (k > rung ? (ok ? 1 - SLIP : SLIP) : (ok ? lucky : 1 - lucky)));
    },
    // `knows` is how many rungs, from the bottom, you seem to know. The unit to start on is the next one.
    result() {
      const knows = middle(), sum = total(), near = belief.reduce((n, b, k) => n + (Math.abs(k - knows) <= 1 ? b : 0), 0) / sum;
      return { knows, startAt: Math.min(knows, rungs - 1), sure: near >= .8, asked: asked.length };
    },
  };
}

/* The whole path. `subjects` is the list of subject files, `content` is what the app's lessons call returns, and `log` is state.learn.
   `content.skills` is the math skills ready to show. Left out, every one counts.
   Events it reads: { k: 'lesson', id }, { k: 'drill', skill, ok }, { k: 'placed', subject, unit, by: 'check' | 'hand', sure },
   and { k: 'unit', id, how: 'skip' | 'mixed', right, n }. */
export function path(subjects, content, log, now = Date.now()) {
  const ready = new Set(content.courses.flatMap(c => c.lessons.map(l => l.id)));
  const finished = {}; for (const e of log) if (e.k === 'lesson') finished[e.id] = e.t;
  const checks = {}; for (const e of log) if (e.k === 'unit') (checks[e.id] ||= []).push(e);
  const placed = {}; for (const e of log) if (e.k === 'placed') placed[e.subject] = e;
  const lastDrill = {}; for (const e of log) if (e.k === 'drill') lastDrill[e.skill] = e.t;
  const byId = {};

  const out = subjects.map(s => {
    const units = s.levels.flatMap(level => level.units.map(u => {
      const lessons = u.lessons.filter(id => ready.has(id)), skills = (u.skills || []).filter(id => !content.skills || content.skills.has(id));
      const parts = [...lessons.map(id => ({ lesson: id, done: id in finished, t: finished[id] })), ...skills.map(id => { const d = drill(log, id); return { skill: id, done: d.done, t: lastDrill[id], size: d.size }; })];
      const made = parts.filter(p => p.done).length, tests = checks[u.id] || [];
      const skipped = tests.find(e => e.how === 'skip' && passes(e.right, e.n));
      const all = parts.length > 0 && made === parts.length;
      const doneAt = all ? Math.max(...parts.map(p => p.t)) : skipped?.t;
      // A skip gets you past a unit, and only a mixed check after a gap says you've kept it.
      const mastered = doneAt !== undefined && tests.some(e => e.how === 'mixed' && passes(e.right, e.n) && daysBetween(doneAt, e.t) >= GAP);
      const state = mastered ? 'mastered' : doneAt !== undefined ? 'done' : !parts.length ? 'coming' : made || parts.some(p => p.t) ? 'started' : 'new';
      return byId[u.id] = {
        unit: u, subject: s.id, level: level.id, state, parts, made, doneAt, skipped: !!skipped,
        mixedDue: state === 'done' && daysBetween(doneAt, now) >= GAP, mixedIn: state === 'done' ? Math.max(0, GAP - daysBetween(doneAt, now)) : null,
      };
    }));
    const from = Math.max(0, units.findIndex(u => u.unit.id === placed[s.id]?.unit));
    // Finding your level says you likely know what comes before your start. Picking a start by hand says nothing about it.
    if (placed[s.id]?.by === 'check') units.slice(0, from).forEach(u => { u.likely = u.doneAt === undefined && u.state !== 'coming'; });
    // Where to carry on: the first unit, from where you were placed, that has something to do and isn't done.
    const open = u => u.state === 'new' || u.state === 'started';
    const at = units.slice(from).find(open) || units.find(open) || null;
    // With everything here done, you're at the last unit you finished, not back at the start.
    const level = (at || units.findLast(u => u.doneAt !== undefined) || units[from]).level, inLevel = units.filter(u => u.level === level && u.state !== 'coming');
    return {
      id: s.id, name: s.name, units, placed: placed[s.id] || null, started: !!placed[s.id] || units.some(u => u.state !== 'new' && u.state !== 'coming'),
      at, level, around: around(level),
      // How far through the level you're in: done or mastered units over the ones that have something in them.
      share: inLevel.length ? inLevel.filter(u => u.state === 'done' || u.state === 'mastered').length / inLevel.length : 0,
      mastered: units.filter(u => u.state === 'mastered').length, due: units.filter(u => u.mixedDue),
      // Find my level needs rungs with questions in them. Without enough, you pick your own start.
      rungs: units.filter(u => u.parts.length),
    };
  });
  // Nothing is locked. A unit only says what helps to know first, and leaves out what you've already done.
  const helps = id => (byId[id]?.unit.needs || []).map(n => byId[n]).filter(u => u && u.state !== 'done' && u.state !== 'mastered' && !u.likely);
  return { subjects: out, unit: id => byId[id], helps };
}
