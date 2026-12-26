// Everything worked out from the list of finished games: overall level, awards, and the weekly recap.
// Nothing here is saved on its own, so it can't drift from what you actually played.
import { GAMES } from './games.js';

const IDS = Object.keys(GAMES);
export const day = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayBefore = key => { const [y, m, d] = key.split('-').map(Number); return day(new Date(y, m - 1, d - 1, 12)); };

// Decision: an unplayed game counts as level 1, so trying a new one can never pull the overall level down.
const fromLevels = levels => 1 + IDS.reduce((sum, id) => sum + (levels[id] ?? 1) - 1, 0) / (IDS.length * 19) * 99;
export const overall = sessions => fromLevels(Object.fromEntries(sessions.map(s => [s.g, s.to])));
export const RANKS = [[1, 'Rusty'], [8, 'Warming up'], [18, 'Steady'], [30, 'Sharp'], [42, 'Quick'], [55, 'Strong'], [68, 'Formidable'], [80, 'Elite'], [92, 'Unassisted']];
export const rank = level => RANKS.findLast(r => level >= r[0]);
export const nextRank = level => RANKS.find(r => level < r[0]);

// id, group, medal text, name, how to earn it, what counts, target
export const AWARDS = [
  ['first', 'habit', '1', 'First rep', 'Finish a game', s => s.count, 1],
  ['day', 'habit', '5/5', 'Full set', 'Play all five skills in one day', s => s.bestDay, 5],
  ['streak3', 'habit', '3', 'Three in a row', 'Play three days in a row', s => s.bestStreak, 3],
  ['streak7', 'habit', '7', 'Full week', 'Play seven days in a row', s => s.bestStreak, 7],
  ['streak30', 'habit', '30', 'Full month', 'Play 30 days in a row', s => s.bestStreak, 30],
  ['streak100', 'habit', '100', 'Hundred days', 'Play 100 days in a row', s => s.bestStreak, 100],
  ['games50', 'volume', '50', 'Fifty down', 'Finish 50 games', s => s.count, 50],
  ['games250', 'volume', '250', 'Regular', 'Finish 250 games', s => s.count, 250],
  ['games1000', 'volume', '1k', 'One thousand', 'Finish 1,000 games', s => s.count, 1000],
  ['all', 'volume', '30', 'Tried everything', 'Play all 30 games', s => s.games, IDS.length],
  ['clean', 'accuracy', '100%', 'Clean round', 'Get everything right in a game with at least eight questions', s => s.clean, 1],
  ['clean10', 'accuracy', '×10', 'No slips', 'Get a clean round in 10 different games', s => s.clean, 10],
  ['best10', 'accuracy', 'PB', 'Beating your best', 'Beat your own best level 10 times', s => s.bests, 10],
  ['bounce', 'accuracy', '↑', 'Bounce back', 'Drop in a game, then set a new best the next time you play it', s => s.bounces, 1],
  ['ten', 'level', '10', 'Double digits', 'Reach level 10 in any game', s => s.top, 10],
  ['fifteen', 'level', '15', 'Deep end', 'Reach level 15 in any game', s => s.top, 15],
  ['twenty', 'level', '20', 'Maxed out', 'Reach level 20 in any game', s => s.top, 20],
  ['round', 'level', '5×10', 'All-rounder', 'Reach level 10 in a game from every skill', s => s.skillsAtTen, 5],
  ['overall25', 'level', '25', 'A quarter of the way', 'Reach overall level 25', s => s.overall, 25],
  ['overall50', 'level', '50', 'Halfway there', 'Reach overall level 50', s => s.overall, 50],
].map(([id, group, medal, name, how, value, target]) => ({ id, group, medal, name, how, value, target }));

export function awards(sessions) {
  const s = { count: 0, bestDay: 0, bestStreak: 0, games: 0, clean: 0, bests: 0, bounces: 0, top: 0, skillsAtTen: 0, overall: 1 };
  const levels = {}, best = {}, dropped = {}, clean = new Set(), tens = new Set(), earned = {};
  let today = '', skills = new Set(), streak = 0;
  for (const x of [...sessions].sort((a, b) => a.t - b.t)) {
    const g = GAMES[x.g];
    if (!g) continue;
    const d = day(x.t);
    if (d !== today) { streak = dayBefore(d) === today ? streak + 1 : 1; today = d; skills = new Set(); }
    skills.add(g.skill);
    const seen = x.g in best, record = seen && x.to > best[x.g] + 0.001;
    if (record) { s.bests++; if (dropped[x.g]) s.bounces++; }
    dropped[x.g] = seen && x.to < x.from - 0.001;
    best[x.g] = Math.max(best[x.g] ?? 0, x.to); levels[x.g] = x.to;
    if (x.n >= 8 && x.right >= x.n) clean.add(x.g);
    if (x.to >= 10) tens.add(g.skill);
    s.count++; s.games = Object.keys(best).length; s.clean = clean.size; s.skillsAtTen = tens.size;
    s.bestDay = Math.max(s.bestDay, skills.size); s.bestStreak = Math.max(s.bestStreak, streak);
    s.top = Math.max(s.top, x.to); s.overall = Math.max(s.overall, fromLevels(levels));
    for (const a of AWARDS) if (!earned[a.id] && a.value(s) >= a.target) earned[a.id] = x.t;
  }
  return AWARDS.map(a => ({ ...a, have: Math.min(a.target, Math.floor(a.value(s))), when: earned[a.id] }));
}

// Weeks run Sunday to Saturday. `back` is how many weeks ago.
export function recap(sessions, back = 0, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - back * 7);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
  const inside = sessions.filter(s => s.t >= start.getTime() && s.t < end.getTime()), before = sessions.filter(s => s.t < start.getTime());
  const moves = [], levels = [];
  for (const id of IDS) {
    const plays = inside.filter(s => s.g === id);
    if (!plays.length) continue;
    const prior = before.filter(s => s.g === id).at(-1), last = plays.at(-1).to;
    levels.push([id, last]);
    // The first play of a game only finds your level, so it doesn't count as improvement.
    if (prior || plays.length > 1) moves.push({ id, by: last - (prior ? prior.to : plays[0].to) });
  }
  moves.sort((a, b) => b.by - a.by);
  const right = inside.reduce((n, s) => n + s.right, 0), asked = inside.reduce((n, s) => n + s.n, 0);
  return {
    start, end: new Date(end.getTime() - 1), games: inside.length, days: new Set(inside.map(s => day(s.t))).size, right: asked ? right / asked : 0,
    up: moves.filter(m => m.by > 0.05).slice(0, 3), down: moves.filter(m => m.by < -0.05).reverse().slice(0, 3),
    weakest: levels.sort((a, b) => a[1] - b[1])[0], overall: [overall(before), overall([...before, ...inside])],
  };
}
