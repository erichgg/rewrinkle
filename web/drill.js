// Practice on one math skill: a worked example, five of the same kind, then a mix with skills you already have. Five right in a row
// moves you up a size, and two misses in a row steps back to an easier one with another example. The counting is in path.js.
import { state, app, esc, frame, showing, go as to, sound } from './core.js';
import { drill, mix, UP } from './path.js';
import { run, playing, picture, add, photo, nine, shuffled, when } from './learn.js';
import { math, open, way, subject, seed, skillName } from './levels.js';

const $ = s => app.querySelector(s), SIZE = ['Easy', 'Middle', 'Hard'], SET = 5;
const known = u => u.state === 'done' || u.state === 'mastered';
export async function practice(id) {
  await open('math');
  const s = way().subjects.find(x => x.id === 'math'), u = s?.units.find(u => u.parts.some(p => p.skill === id)); if (!u) return subject('math');
  const now = () => drill(state.learn, id), before = now(), flagged = picture().flagged;
  const older = shuffled(mix(s, id, flagged));
  let asked = 0, size = before.size;
  const one = () => ({ do: 'sum', skill: id, size: now().size, seed: seed() });
  const more = () => {
    const d = now(); if (d.done && !before.done) return null;
    if (d.size < size) { size = d.size; return { do: 'example', skill: id, size }; }
    size = d.size;
    if (asked >= SET * (older.length ? 2 : 1)) return null;
    // Five of a kind first. After that every other question is an older skill, so you have to work out which kind you're looking at.
    asked++; return asked > SET && asked % 2 === 0 ? { do: 'sum', kick: 'One from before', skill: older[(asked - SET - 1) / 2 % older.length], size: 1, seed: seed() } : one();
  };
  run({
    title: skillName(id), subject: 'math', as: 'drill', questions: [], more, steps: [before.tries ? (asked++, one()) : { do: 'example', skill: id, size: before.size }], leave: () => subject('math', null, u.unit.id),
    ticks: () => { const d = now(); return `<p class="mute">${SIZE[d.size]}${d.done ? '' : `, ${d.run} of ${UP} in a row`}</p><div class="ticks five">${Array.from({ length: UP }, (_, n) => `<i class="${n < d.run || d.done ? 'past' : ''}"></i>`).join('')}</div>`; },
    event: (s, ok, ms) => s.skill === id ? { k: 'drill', skill: id, ok, size: s.size, ms } : { k: 'answer', q: `math:${s.skill}`, as: 'review', how: 'type', ok, ms },
    // Once you finish a skill, it goes into review with everything else you've learned.
    end: async r => { if (now().done && !before.done) await add({ k: 'answer', q: `math:${id}`, as: 'lesson', how: 'type', ok: true }); over(id, r, before); },
  });
}
function over(id, r, before) {
  playing(null);
  const s = way().subjects.find(x => x.id === 'math'), u = s.units.find(u => u.parts.some(p => p.skill === id)), d = drill(state.learn, id), fresh = d.done && !before.done, next = u.parts.find(p => !p.done), up = d.size - before.size, about = nine.find(x => x.id === 'math');
  const line = fresh ? `That's five in a row on hard questions, so ${skillName(id).replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())} is done. It'll come back in review.` : d.done ? 'You\'ve already finished this one, so this was to keep it fresh.' : `${up > 0 ? `You moved up to ${SIZE[d.size].toLowerCase()} questions. ` : up < 0 ? `You're back on ${SIZE[d.size].toLowerCase()} questions, to get the steps down. ` : ''}${d.left} more in a row ${d.size === SIZE.length - 1 ? 'finishes it' : 'moves you up'}.`;
  const unit = known(u) && fresh ? `<p class="lead">That's the whole unit. ${u.mixedDue ? 'Its mixed check is ready.' : `A mixed check opens ${when(u.mixedIn)}, to see what stuck.`}</p>` : '';
  const go = d.done ? next ? [`Next: ${esc(skillName(next.skill))}`, () => practice(next.skill)] : null : ['Keep going', () => practice(id)];
  showing(() => over(id, r, before));
  frame('learn', `<main class="learning done" style="--c:var(--math)">${photo(about.photo)}<section class="words"><h1>${r.right} of ${r.n} right</h1><p class="lead">${line}</p>${unit}<div class="row">${go ? `<button class="go" id="go">${go[0]}</button>` : ''}<button class="${go ? 'plain' : 'go'}" id="also">See the unit</button></div></section></main>`);
  sound('done'); if (go) $('#go').onclick = go[1]; $('#also').onclick = () => subject('math', null, u.unit.id); $(go ? '#go' : '#also').focus({ preventScroll: true });
}
to.practice = practice;
