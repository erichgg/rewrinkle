// Every game: how it plays, how the level (1 to 20) changes it, and its small preview picture.
import { TIP, USAGE, TRIM, ERRANDS, NAMES, JOBS, HOBBIES, FIVES } from './banks.js';
import { touch, W } from './touch.js';

export const SKILLS = {
  memory: { name: 'Memory', color: '#6a45d1', deep: '#38207f', tint: '#ece6fb' },
  focus: { name: 'Focus', color: '#0a7f88', deep: '#064a52', tint: '#daf1f1' },
  math: { name: 'Math', color: '#1f62d0', deep: '#123a80', tint: '#e0ebfc' },
  words: { name: 'Words', color: '#c42a68', deep: '#7b1540', tint: '#fbe3ec' },
  reasoning: { name: 'Reasoning', color: '#3f7d20', deep: '#244c11', tint: '#e6f2dc' },
};

const rnd = n => Math.floor(Math.random() * n);
const int = (a, b) => a + rnd(b - a + 1);
const pick = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const at = (level, from, to) => from + (to - from) * (level - 1) / 19;
const money = c => '$' + (c / 100).toFixed(2);
const ARROWS = { left: '←', right: '→', up: '↑', down: '↓' };

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
const clean = s => s.toLowerCase().trim().replace(/[^a-z' ]/g, '');
// One slip is forgiven in longer words: these games test recall, not typing.
const near = (typed, word) => clean(typed) === word || (word.length > 5 && distance(clean(typed), word) <= 1);

// Holding on to the focus keeps the phone's keyboard open between words.
const tapAdd = (c, add) => { const b = c.one('.typing .go'); if (b) { b.onpointerdown = e => e.preventDefault(); b.onclick = add; } };

/* Memory */
async function gridRecall(c) {
  await c.trials(8, async () => {
    const count = Math.round(at(c.level, 3, 15));
    const size = count < 5 ? 3 : count < 8 ? 4 : count < 12 ? 5 : 6;
    const lit = new Set(shuffle([...Array(size * size).keys()]).slice(0, count));
    c.show(`<p class="ask">Remember the ${count} lit squares</p><div class="grid" style="--n:${size}">${[...Array(size * size).keys()].map(i => `<button class="cell" data-i="${i}" aria-label="Square ${i + 1}"></button>`).join('')}</div>`);
    const cells = c.all('.cell');
    await c.wait(500);
    lit.forEach(i => cells[i].classList.add('lit'));
    await c.wait(at(c.level, 1300, 2600));
    cells.forEach(x => x.classList.remove('lit'));
    c.one('.ask').textContent = `${W.Click} the squares that were lit`;
    const chosen = new Set();
    c.expect({ clicks: [...lit].map(i => `.cell[data-i="${i}"]`) });
    const result = await c.input(done => {
      cells.forEach((x, i) => x.onclick = () => {
        if (chosen.has(i)) return;
        chosen.add(i);
        x.classList.add(lit.has(i) ? 'right' : 'wrong');
        if (!lit.has(i)) done(false); else if (chosen.size === count) done(true);
      });
    });
    lit.forEach(i => cells[i].classList.add(chosen.has(i) ? 'right' : 'missed'));
    await c.grade(result.value, { ms: result.ms });
  });
}

// How many flashes back each game compares. The rule changes listed in GAMES must start at the same levels.
export const stepsBack = level => Math.min(5, 1 + Math.floor((level + 2) / 5));
export const doubleSteps = level => Math.min(4, 1 + Math.floor((level + 2) / 6));
const PRACTICE = ['', 's', '', 's', 's'], PRACTICE_BOTH = ['', 'a', 'l', '', 'al'];
// A slow, unscored run that points at the square to compare with and says what to do, before you do it alone.
async function practice(c, n, letters) {
  const plan = [...Array(n).fill(''), ...(letters ? PRACTICE_BOTH : PRACTICE)], back = n === 1 ? 'the last flash' : `${n} flashes ago`, seq = [];
  c.show(`<p class="ask cue">Practice, not scored</p><p class="ask strong coach"></p><div class="grid nback" style="--n:3">${'<i class="cell"></i>'.repeat(9)}</div><div class="choices">${letters ? '<button class="choice" id="place">Same place <kbd>A</kbd></button><button class="choice" id="letter">Same letter <kbd>L</kbd></button>' : '<button class="choice" id="match">Same place <kbd>space</kbd></button>'}</div>`);
  const cells = c.all('.cell'), coach = c.one('.coach');
  coach.textContent = 'Watch the grid';
  await c.wait(1200);
  for (let i = 0; i < plan.length; i++) {
    const old = seq[i - n], place = plan[i] === 's' || plan[i].includes('a'), same = plan[i].includes('l');
    const now = { at: place ? old.at : pick([...Array(9).keys()].filter(x => x !== old?.at && x !== seq.at(-1)?.at)), letter: same ? old.letter : pick([...'CHKLQRST'].filter(x => x !== old?.letter)) };
    seq.push(now);
    if (old) cells[old.at].classList.add('ghost');
    cells[now.at].classList.add('lit');
    if (letters) cells[now.at].textContent = now.letter;
    const was = letters ? ` It was ${old?.letter}, now it's ${now.letter}.` : '';
    if (!old) { coach.textContent = 'Nothing to compare with yet. Just remember it.'; await c.wait(2600); }
    else if (!plan[i]) { coach.textContent = `Not the same as ${back}, so ${W.press} nothing.${was}`; await c.wait(3200); }
    else {
      coach.innerHTML = place && same ? `Same place and same letter as ${back}. ${W.Press} <b>Same place</b> and <b>Same letter</b>.` : same ? `Same letter as ${back}. ${W.Press} <b>Same letter</b>.` : `Same place as ${back}. ${W.Press} <b>Same place</b>.`;
      const wanted = letters ? [place && ['#place', 'a'], same && ['#letter', 'l']].filter(Boolean) : [['#match', ' ']], left = new Set(wanted.map(w => w[1]));
      c.expect({ presses: [...left] });
      await c.input(done => { const off = wanted.map(([id, key]) => c.listen(c.one(id), () => { c.one(id).classList.add('right'); left.delete(key); if (!left.size) done(); }, key)); return () => off.forEach(f => f()); });
      c.expect(null);
      await c.wait(500);
    }
    cells.forEach(x => { x.classList.remove('lit', 'ghost'); x.textContent = ''; }); c.all('.choice').forEach(b => b.classList.remove('right'));
    await c.wait(450);
  }
  c.show(`<p class="ask strong">That's the whole game</p><p class="ask">Now it goes faster, without the outline or the hints. The first ${n === 1 ? 'flash has' : n + ' flashes have'} nothing to compare with.</p><button class="choice wide" id="ready">Start <kbd>enter</kbd></button>`);
  c.expect({ clicks: ['#ready'] });
  await c.input(done => c.listen(c.one('#ready'), () => done(), 'Enter'));
}

async function nBack(c) {
  if (c.fresh) await practice(c, stepsBack(c.level));
  await c.trials(2, async () => {
    const n = stepsBack(c.level);
    const steps = 18 + n;
    const gap = at(c.level, 2500, 1900);
    c.show(`<p class="ask">${W.Press} <b>Same place</b> when ${n === 1 ? 'it flashes in the same place twice in a row' : `it's in the same place as ${n} flashes ago`}</p><div class="grid nback" style="--n:3">${'<i class="cell"></i>'.repeat(9)}</div><button class="choice wide" id="match">Same place <kbd>space</kbd></button><p class="ask told"></p>`);
    const told = c.one('.told'), cells = c.all('.cell'), button = c.one('#match'), seq = [];
    const matches = new Set(shuffle([...Array(steps - n).keys()].map(i => i + n)).slice(0, 6));
    let hits = 0, alarms = 0;
    await c.wait(1300);
    for (let i = 0; i < steps; i++) {
      let next;
      do next = rnd(9); while (i >= n && next === seq[i - n]);
      seq.push(i >= n && matches.has(i) ? seq[i - n] : next);
      cells[seq[i]].classList.add('lit');
      let pressed = false;
      const press = () => {
        if (pressed) return;
        pressed = true;
        const ok = i >= n && matches.has(i);
        ok ? hits++ : alarms++;
        button.classList.add(ok ? 'right' : 'wrong');
        told.textContent = ok ? 'Yes' : 'No, that was a different place';
      };
      told.textContent = '';
      const release = c.listen(button, press, ' ');
      c.expect({ match: matches.has(i), step: i });
      await c.wait(gap * 0.4); cells[seq[i]].classList.remove('lit');
      await c.wait(gap * 0.6); release();
      if (matches.has(i) && !pressed) { told.textContent = 'Missed one, that was the same place'; await c.wait(500); }
      button.classList.remove('right', 'wrong');
    }
    c.expect(null);
    const accuracy = hits / (matches.size + alarms);
    await c.grade(accuracy >= 0.75, { credit: accuracy, neutral: accuracy >= 0.5 && accuracy < 0.75, say: `Caught ${hits} of ${matches.size}, with ${alarms} false alarm${alarms === 1 ? '' : 's'}` });
  });
}

async function errandList(c) {
  await c.trials(3, async () => {
    const count = Math.round(at(c.level, 4, 14));
    const list = shuffle(ERRANDS).slice(0, count);
    c.show(`<p class="ask">Remember this list</p><ul class="errands">${list.map(w => `<li>${w}</li>`).join('')}</ul><button class="choice wide" id="ready">I've got it <kbd>enter</kbd></button>`);
    c.expect({ clicks: ['#ready'] });
    await c.input(done => c.listen(c.one('#ready'), () => done(true), 'Enter'), { limit: count * at(c.level, 2600, 1700) });
    // Counting backward for a moment stops you from just repeating the list in your head.
    const start = int(40, 90);
    for (let k = 1; k <= 3; k++) await c.type({ html: `<p class="ask strong">Take 3 away and type the answer</p><p class="big">${start - 3 * (k - 1)}</p><p class="ask">Quick break before the list, ${k} of 3. Not scored.</p>`, answer: String(start - 3 * k), limit: 12000, ungraded: true });
    c.show(`<p class="ask">Type everything on the list, in any order</p><div class="typing"><input enterkeyhint="go" autocomplete="off" spellcheck="false" aria-label="Item">${touch ? '<button class="go">Add</button>' : ''}</div><ul class="errands slots">${list.map(() => '<li></li>').join('')}</ul><button class="choice wide" id="finish">That's all I remember</button>`);
    const field = c.one('input'), slots = c.all('.slots li'), found = new Set();
    field.focus();
    c.expect({ each: list });
    const r = await c.input(done => {
      const add = () => {
        const hit = list.find(w => clean(field.value) === w) || list.find(w => !found.has(w) && near(field.value, w));
        if (hit && !found.has(hit)) { slots[found.size].textContent = hit; slots[found.size].className = 'right'; found.add(hit); }
        else if (field.value.trim()) c.shake(field);
        field.value = '';
        if (found.size === count) done(true);
      };
      field.onkeydown = e => { if (e.key === 'Enter') add(); };
      tapAdd(c, add);
      c.one('#finish').onclick = () => done(false);
    }, { limit: 20000 + count * 5000 });
    const missed = list.filter(w => !found.has(w));
    missed.forEach((w, i) => { slots[found.size + i].textContent = w; slots[found.size + i].className = 'missed'; });
    await c.grade(!missed.length, { credit: found.size / count, neutral: missed.length === 1, ms: r.ms, prompt: `List of ${count}`, answer: missed.join(', '), given: `${found.size} remembered`, hold: missed.length ? 2600 : 900 });
  });
}

/* Focus */
const INKS = [['red', 'var(--red)'], ['blue', 'var(--blue)'], ['green', 'var(--green)'], ['yellow', 'var(--yellow)']];
async function inkColor(c) {
  await c.trials(28, async () => {
    const word = rnd(4), ink = Math.random() < 0.2 ? word : pick([0, 1, 2, 3].filter(i => i !== word));
    const useWord = c.level >= 8 && Math.random() < 0.4;
    await c.choose({
      html: `<p class="ask cue ${useWord ? 'alt' : ''}">${useWord ? 'What does the <b>word say</b>?' : 'What color is the <b>ink</b>?'}</p><p class="stroop" style="color:${INKS[ink][1]}">${INKS[word][0]}</p>`,
      options: INKS.map(i => i[0]), answer: useWord ? word : ink, limit: at(c.level, 3200, 1000), cls: 'row',
    });
  });
}

async function ruleSwitch(c) {
  let helpFor = 0;
  await c.trials(26, async () => {
    const rows = c.level >= 12 ? 3 : 2, row = rnd(rows), num = pick([1, 2, 3, 4, 6, 7, 8, 9]), letter = Math.random() < 0.5 ? pick([...'AEIU']) : pick([...'BGKMRT']);
    const rules = ['Is the number even?', 'Is the letter a vowel?', 'Is the number above 5?'];
    const yes = [num % 2 === 0, 'AEIU'.includes(letter), num > 5][row];
    const cues = c.level < 6 || helpFor > 0;
    helpFor--;
    const r = await c.choose({
      html: `<div class="switch">${rules.slice(0, rows).map((q, i) => `<div class="${i === row ? 'on' : ''}"><span>${cues ? q : ''}</span><b>${i === row ? num + ' ' + letter : ''}</b></div>`).join('')}</div>`,
      options: ['No', 'Yes'], answer: yes ? 1 : 0, keys: ['ArrowLeft', 'ArrowRight'], limit: at(c.level, 4200, 1300), cls: 'row',
    });
    if (!r.ok) helpFor = 3;
  });
}

async function middleArrow(c) {
  await c.trials(30, async () => {
    const dirs = c.level >= 7 ? ['left', 'right', 'up', 'down'] : ['left', 'right'];
    const mid = pick(dirs), others = Math.random() < 0.3 ? [mid] : dirs.filter(d => d !== mid);
    const same = pick(others);
    const side = () => c.level >= 13 ? pick(others) : same;
    c.show('<p class="ask">Which way does the middle arrow point?</p><p class="flank">+</p>');
    await c.wait(int(250, 600));
    await c.choose({
      html: `<p class="ask">Which way does the middle arrow point?</p><p class="flank">${[side(), side(), mid, side(), side()].map(d => `<span class="arrow ${d}"></span>`).join('')}</p>`,
      options: dirs.map(d => d[0].toUpperCase() + d.slice(1)), answer: dirs.indexOf(mid), keys: dirs.map(d => 'Arrow' + d[0].toUpperCase() + d.slice(1)), keyNames: dirs.map(d => ARROWS[d]), limit: at(c.level, 2200, 550), cls: 'row',
    });
  });
}

/* Math */
export function makeSum(level) {
  const tier = Math.min(6, Math.floor((level - 1) / 3));
  const kinds = [
    [() => { const a = int(6, 19), b = int(3, 9); return [`${a} + ${b}`, a + b]; }, () => { const a = int(11, 19), b = int(3, 9); return [`${a} − ${b}`, a - b]; }],
    [() => { const a = int(18, 69), b = int(13, 29); return [`${a} + ${b}`, a + b]; }, () => { const a = int(41, 99), b = int(12, 38); return [`${a} − ${b}`, a - b]; }],
    [() => { const a = int(4, 12), b = int(4, 12); return [`${a} × ${b}`, a * b]; }, () => { const a = int(3, 12), b = int(4, 12); return [`${a * b} ÷ ${a}`, b]; }],
    [() => { const a = int(13, 49), b = int(3, 9); return [`${a} × ${b}`, a * b]; }, () => { const a = int(125, 480), b = int(65, 290); return [`${a} + ${b}`, a + b]; }],
    [() => { const p = pick([5, 10, 15, 20, 25, 30]), b = int(2, 24) * 20; return [`${p}% of ${b}`, p * b / 100]; }, () => { const a = int(310, 900), b = int(115, 290); return [`${a} − ${b}`, a - b]; }],
    [() => { const a = int(3, 9), b = int(13, 38); return [`${a * b} ÷ ${a}`, b]; }, () => { const a = int(12, 39), b = int(4, 9), d = int(12, 60); return [`${a} × ${b} + ${d}`, a * b + d]; }],
    [() => { const a = int(13, 39), b = int(12, 25); return [`${a} × ${b}`, a * b]; }, () => { const p = pick([15, 35, 45, 55, 65, 85]), b = int(3, 30) * 20; return [`${p}% of ${b}`, p * b / 100]; }],
  ];
  return pick(kinds[tier])();
}
async function quickSums(c) {
  await c.trials(16, async () => {
    const [q, a] = makeSum(c.level);
    await c.type({ html: `<p class="big">${q}</p>`, answer: String(a), limit: at(c.level, 12000, 26000), prompt: q });
  });
}

export function makeEstimate(level) {
  const kind = rnd(3);
  let q, v;
  if (kind === 0) { const a = int(12, 98), b = int(12, 98); q = `${a} × ${b}`; v = a * b; }
  else if (kind === 1) { const p = int(6, 94), b = int(110, 980); q = `${p}% of ${b}`; v = p * b / 100; }
  else { const b = int(6, 48), a = int(400, 9800); q = `${a.toLocaleString('en-US')} ÷ ${b}`; v = a / b; }
  const gap = 1 + at(level, 0.6, 0.12), low = -rnd(4);
  const round = x => { const m = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return m > 1 ? Math.round(x / m) * m : Math.round(x); };
  const options = [0, 1, 2, 3].map(i => round(v * gap ** (low + i)));
  if (new Set(options).size < 4) return makeEstimate(level);
  const answer = options.reduce((best, o, i) => Math.abs(o - v) < Math.abs(options[best] - v) ? i : best, 0);
  return { q, v, options, answer };
}
async function closeEnough(c) {
  await c.trials(14, async () => {
    const { q, v, options, answer } = makeEstimate(c.level);
    await c.choose({
      html: `<p class="ask">Which is closest? Don't work it out exactly.</p><p class="big">${q}</p>`,
      options: options.map(o => o.toLocaleString('en-US')), answer, limit: at(c.level, 12000, 5500), prompt: q, note: `Exact answer: ${(Math.round(v * 10) / 10).toLocaleString('en-US')}`, cls: 'row',
    });
  });
}

export function makeDeal(level) {
  const gap = 1 + at(level, 0.45, 0.06);
  const goods = pick(['batteries', 'razor blades', 'coffee pods', 'light bulbs', 'granola bars', 'pens']);
  let offers;
  if (Math.random() < 0.6) {
    const base = int(45, 260), qty = shuffle([3, 4, 5, 6, 8, 10, 12, 15, 16, 18, 20, 24]).slice(0, 2);
    offers = [base, base * gap].map((u, i) => { const price = Math.max(5, Math.round(qty[i] * u / 5) * 5); return { value: price / qty[i], html: `<b>${qty[i]} for ${money(price)}</b>`, text: `${qty[i]} for ${money(price)}`, note: `${money(price / qty[i])} each` }; });
    offers.goods = goods;
  } else {
    const final = int(30, 180), off = shuffle([10, 15, 20, 25, 30, 35, 40, 50]).slice(0, 2);
    offers = [final, final * gap].map((f, i) => { const list = Math.round(f / (1 - off[i] / 100)); return { value: list * (100 - off[i]) / 100, html: `<b>$${list}, ${off[i]}% off</b>`, text: `$${list}, ${off[i]}% off`, note: `$${(list * (100 - off[i]) / 100).toFixed(2)} to pay` }; });
    offers.goods = 'the same jacket';
  }
  if (Math.abs(offers[0].value / offers[1].value - 1) < 0.02) return makeDeal(level);
  const order = Math.random() < 0.5 ? [0, 1] : [1, 0];
  return { goods: offers.goods, offers: order.map(i => offers[i]), answer: offers[order[0]].value < offers[order[1]].value ? 0 : 1 };
}
async function betterDeal(c) {
  await c.trials(12, async () => {
    const d = makeDeal(c.level);
    await c.choose({
      html: `<p class="ask">Which costs less for ${d.goods}?</p>`, options: d.offers.map(o => o.html), plain: d.offers.map(o => o.text), answer: d.answer,
      keys: ['ArrowLeft', 'ArrowRight'], limit: at(c.level, 18000, 11000), prompt: d.offers.map(o => o.text).join(' or '), note: d.offers.map(o => `${o.text}: ${o.note}`).join('. '), cls: 'offers',
    });
  });
}

/* Words */
async function onTheTip(c) {
  await c.trials(12, async () => {
    const [, word, meaning] = c.fromBank(TIP, 1);
    let shown = 1;
    const mask = () => [...word].map((l, i) => `<i>${i < shown ? l : ''}</i>`).join('');
    await c.type({
      html: `<p class="meaning">${meaning}</p><p class="blanks">${mask()}</p>`, answer: word, check: v => near(v, word), limit: 25000, prompt: meaning, item: word, words: true,
      // More letters appear as time runs down, so a word you half know still comes back to you.
      every: [9000, () => { if (shown < word.length - 2) { shown++; c.one('.blanks').innerHTML = mask(); } }],
    });
  });
}

async function rightWord(c) {
  await c.trials(14, async () => {
    const [, sentence, right, wrong, why] = c.fromBank(USAGE, 1);
    const options = shuffle([right, ...wrong.split(',')]);
    await c.choose({ html: `<p class="meaning">${sentence.replace('___', '<u></u>')}</p>`, options, answer: options.indexOf(right), limit: at(c.level, 15000, 9000), prompt: sentence.replace('___', '____'), note: why, item: sentence, cls: 'row' });
  });
}

async function cutItDown(c) {
  await c.trials(12, async () => {
    const [, sentence, answers] = c.fromBank(TRIM, 1);
    const ok = answers.split(',');
    await c.type({
      html: `<p class="ask">Replace the marked words with one word</p><p class="meaning">${sentence.replace(/\[(.+?)\]/, '<mark>$1</mark>')}</p>`,
      answer: ok[0], shown: ok.slice(0, 3).join(' or '), check: v => ok.includes(clean(v)), limit: 28000, prompt: sentence.replace(/[[\]]/g, ''), item: sentence, words: true,
    });
  });
}

/* Reasoning */
export function makeSeries(level) {
  const grow = (first, f, n = 5) => { const s = [first]; for (let i = 1; i <= n; i++) s.push(f(s[i - 1], i, s)); return s; };
  const a = int(2, 9), b = int(2, 9), m = int(2, 3);
  const kinds = [
    () => [grow(int(1, 30), x => x + a), `Add ${a} each time`],
    () => [grow(int(60, 99), x => x - a), `Subtract ${a} each time`],
    () => [grow(int(1, 5), x => x * 2), 'Double each time'],
    () => [grow(int(1, 12), (x, i) => x + a + i - 1), `Add ${a}, then ${a + 1}, then ${a + 2}, and so on`],
    () => { const down = int(1, a - 1); return [grow(int(10, 30), (x, i) => i % 2 ? x + a : x - down), `Add ${a}, then subtract ${down}`]; },
    () => [grow(int(1, 4), x => x * m + 1), `Multiply by ${m}, then add 1`],
    () => { const s = grow(a, (x, i, all) => i === 1 ? a + b : all[i - 1] + all[i - 2]); return [s, 'Each number is the sum of the two before it']; },
    () => { const p = int(1, 20), q = int(30, 60); return [[p, q, p + a, q - b, p + 2 * a, q - 2 * b, p + 3 * a], `Two series take turns: one adds ${a}, the other subtracts ${b}`]; },
    () => { const o = int(-1, 6), k = int(2, 5); return [[0, 1, 2, 3, 4, 5].map(i => (k + i) ** 2 + o), `Square numbers from ${k}, ${o < 0 ? 'minus 1' : 'plus ' + o}`]; },
    () => [grow(int(2, 5), (x, i) => i % 2 ? x * 2 : x + a), `Double, then add ${a}`],
    () => [grow(int(3, 9), (x, i) => x + i * a), `Add ${a}, then ${2 * a}, then ${3 * a}, and so on`],
    () => [grow(int(2, 6), (x, i) => x * 2 - i), 'Double, then subtract 1, 2, 3, and so on'],
    () => { const p = int(1, 4), q = int(3, 9); return [[p, q, p * 2, q + a, p * 4, q + 2 * a, p * 8], `Two series take turns: one doubles, the other adds ${a}`]; },
  ];
  const top = Math.min(kinds.length, Math.round(at(level, 3, kinds.length)));
  const [s, why] = kinds[int(Math.max(0, top - 5), top - 1)]();
  return { shown: s.slice(0, -1), answer: s.at(-1), why };
}
async function nextNumber(c) {
  await c.trials(8, async () => {
    const { shown, answer, why } = makeSeries(c.level);
    await c.type({ html: `<p class="ask">What comes next?</p><p class="series">${shown.map(x => `<span>${x}</span>`).join('')}<span class="gap">?</span></p>`, answer: String(answer), limit: at(c.level, 30000, 50000), prompt: shown.join(', '), note: why });
  });
}

const permute = a => a.length < 2 ? [a] : a.flatMap((x, i) => permute([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const PLACE = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
export function makeOrder(level) {
  const n = Math.min(6, 3 + Math.floor(level / 5)), names = shuffle(NAMES).slice(0, n), order = shuffle(names), all = permute(names);
  const clues = [];
  names.forEach(x => {
    const i = order.indexOf(x);
    if (level < 8) clues.push([`${x} finished ${i === n - 1 ? 'last' : PLACE[i]}.`, p => p[i] === x]);
    PLACE.slice(0, n).forEach((w, k) => { if (k !== i && (k === 0 || k === n - 1)) clues.push([`${x} didn't finish ${k ? 'last' : 'first'}.`, p => p[k] !== x]); });
    names.forEach(y => {
      const d = order.indexOf(y) - i;
      if (d > 0) clues.push([`${x} finished ahead of ${y}.`, p => p.indexOf(x) < p.indexOf(y)]);
      if (d === 1) clues.push([`${y} came in right behind ${x}.`, p => p.indexOf(y) - p.indexOf(x) === 1]);
      if (d === 2) clues.push([`Exactly one person finished between ${x} and ${y}.`, p => Math.abs(p.indexOf(y) - p.indexOf(x)) === 2]);
      if (d > 1) clues.push([`${x} and ${y} didn't finish next to each other.`, p => Math.abs(p.indexOf(y) - p.indexOf(x)) !== 1]);
    });
  });
  const count = set => all.filter(p => set.every(k => k[1](p))).length;
  let used = [];
  for (const clue of shuffle(clues)) {
    const before = count(used);
    if (before === 1) break;
    if (count([...used, clue]) < before) used.push(clue);
  }
  for (const clue of [...used]) { const rest = used.filter(k => k !== clue); if (count(rest) === 1) used = rest; }
  const k = rnd(n);
  return { names, order, clues: shuffle(used).map(u => u[0]), checks: used, all, place: k === n - 1 ? 'last' : PLACE[k], answer: names.indexOf(order[k]) };
}
async function finishOrder(c) {
  await c.trials(5, async () => {
    const p = makeOrder(c.level);
    await c.choose({
      html: `<ul class="clues">${p.clues.map(x => `<li>${x}</li>`).join('')}</ul><p class="ask strong">Who finished ${p.place}?</p>`,
      options: p.names, answer: p.answer, limit: at(c.level, 60000, 100000), prompt: `${p.clues.join(' ')} Who finished ${p.place}?`, note: `Finishing order: ${p.order.join(', ')}`, cls: 'row',
    });
  });
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function makeBriefing(level) {
  const people = shuffle(NAMES), days = shuffle(DAYS), time = () => `${int(1, 11)}:${pick(['00', '15', '30', '45'])}`;
  const times = []; while (times.length < 6) { const t = time(); if (!times.includes(t)) times.push(t); }
  const nums = shuffle([14, 18, 22, 26, 35, 40, 45, 60, 75, 90]);
  const [A, B, C, D, E] = people;
  const who = right => [right, ...shuffle(people.slice(0, 5).filter(x => x !== right)).slice(0, 3)];
  const sets = [
    { title: 'Kitchen delivery', facts: [
      [`The counters were due ${days[0]} at ${times[0]}, but the truck broke down, so they're now coming ${days[1]} at ${times[1]}.`, 'When will the counters arrive?', [`${days[1]} at ${times[1]}`, `${days[0]} at ${times[0]}`, `${days[1]} at ${times[0]}`, `${days[0]} at ${times[1]}`]],
      [`${A} will let the crew in, because ${B} is away until the weekend.`, 'Who is letting the crew in?', who(A)],
      [`The balance is $${nums[0] * 10}, not the $${nums[1] * 10} on the first invoice.`, 'What is the balance?', [nums[0], nums[1], nums[2], nums[3]].map(x => `$${x * 10}`)],
      [`Park behind the building; the front is closed for paving.`, 'Where should the truck park?', ['Behind the building', 'In front of the building', 'Across the street', 'In the garage']],
      [`${C} has the only spare key, and ${D} knows the alarm code.`, 'Who knows the alarm code?', who(D)],
      [`The old counters go to ${E}, who is picking them up on ${days[2]}.`, 'Who gets the old counters?', who(E)],
      [`Nobody can use the sink for ${nums[4]} minutes after the sealant goes on.`, 'How long is the sink off limits?', [nums[4], nums[5], nums[6], nums[7]].map(x => `${x} minutes`)],
      [`If it rains, they'll deliver anyway but skip the installation.`, 'What happens if it rains?', ['They deliver but don\'t install', 'They cancel the delivery', 'They install under a cover', 'They come a day later']],
    ] },
    { title: 'Saturday fundraiser', facts: [
      [`Doors open at ${times[0]}, though volunteers should be there by ${times[1]}.`, 'When do the doors open?', [times[0], times[1], times[2], times[3]]],
      [`${A} is running the auction, and ${B} is handling food.`, 'Who is running the auction?', who(A)],
      [`We sold ${nums[0]} tickets online and ${nums[1]} at the library.`, 'How many tickets sold at the library?', [nums[1], nums[0], nums[0] + nums[1], nums[0] + nums[1] + 3].map(String)],
      [`The band dropped out, so ${C} is playing piano instead.`, 'Why is there a pianist?', ['The band dropped out', 'The band was too expensive', 'The hall is too small for a band', 'The pianist is the main guest']],
      [`${D} needs the final headcount by ${days[3]}.`, 'Who needs the headcount?', who(D)],
      [`Leftover food goes to the shelter, not back to the caterer.`, 'Where does leftover food go?', ['The shelter', 'The caterer', 'The volunteers', 'The library']],
      [`The goal is $${nums[2] * 100}, and sponsors have already covered $${nums[3] * 100} of it.`, 'How much have sponsors covered?', [nums[3], nums[2], nums[4], nums[5]].map(x => `$${x * 100}`)],
      [`Use the side entrance, since the main doors stick in the cold.`, 'Why use the side entrance?', ['The main doors stick', 'It\'s closer to parking', 'The main hall is locked', 'It\'s for volunteers only']],
    ] },
    { title: 'Trip handoff', facts: [
      [`The train leaves at ${times[0]} from platform ${int(2, 9)}, and the next one isn't until ${times[1]}.`, 'When does the train leave?', [times[0], times[1], times[2], times[3]]],
      [`${A} booked the hotel under ${B}'s name.`, 'Whose name is the hotel under?', who(B)],
      [`Check-in is on ${days[0]}, and we have to be out by ${days[1]} morning.`, 'What day is checkout?', [days[1], days[0], days[2], days[3]]],
      [`The hotel is ${nums[0]} minutes from the station on foot, or ${int(5, 12)} by cab.`, 'How long is the walk to the hotel?', [nums[0], nums[1], nums[2], nums[3]].map(x => `${x} minutes`)],
      [`${C} is bringing the tickets, while ${D} has the passports.`, 'Who has the passports?', who(D)],
      [`Dinner moved from the harbor to the old town because the first place lost the booking.`, 'Why did dinner move?', ['The booking was lost', 'The harbor was too far', 'The menu had changed', 'The old town is cheaper']],
      [`${E} is joining a day late and will meet us at the museum.`, 'Where will the late arrival meet everyone?', ['The museum', 'The hotel', 'The station', 'The harbor']],
      [`Bring cash, since the cab company doesn't take cards.`, 'Why bring cash?', ['The cabs don\'t take cards', 'The hotel wants a deposit', 'The museum is cash only', 'The card machine is broken']],
    ] },
    { title: 'Clinic schedule change', facts: [
      [`${A} is covering for ${B} on ${days[0]}.`, 'Who is being covered for?', who(B)],
      [`The morning session moves from ${times[0]} to ${times[1]}.`, 'What time is the morning session now?', [times[1], times[0], times[2], times[3]]],
      [`Room ${nums[0]} is out of use, so send people to room ${nums[1]}.`, 'Which room should people go to?', [nums[1], nums[0], nums[2], nums[3]].map(x => `Room ${x}`)],
      [`${C} will call anyone booked before noon; everyone else gets a text.`, 'How do afternoon bookings find out?', ['By text', 'By phone call', 'By email', 'By letter']],
      [`New forms arrive ${days[2]}. Keep using the old ones until then.`, 'When do the new forms arrive?', [days[2], days[0], days[1], days[3]]],
      [`The backup printer jams with thick paper, so labels go to ${D}'s printer.`, 'Whose printer handles labels?', who(D)],
      [`We expect ${nums[4]} visitors, about ${int(5, 9)} more than last week.`, 'How many visitors are expected?', [nums[4], nums[5], nums[6], nums[7]].map(String)],
      [`${E} is locking up, but only after the lab courier has been.`, 'What has to happen before locking up?', ['The lab courier comes', 'The last visitor leaves', 'The printer is fixed', 'The forms are filed']],
    ] },
  ];
  const set = pick(sets), keep = Math.round(at(level, 3, 8));
  const chosen = shuffle([...set.facts.keys()]).slice(0, keep).sort((a, b) => a - b).map(i => set.facts[i]);
  return { title: set.title, text: chosen.map(f => f[0]).join(' '), questions: shuffle(chosen).slice(0, 3).map(([, q, o]) => { const options = shuffle(o); return { q, options, answer: options.indexOf(o[0]) }; }) };
}
async function briefing(c) {
  let b;
  await c.trials(9, async i => {
    if (i % 3 === 0) {
      b = makeBriefing(c.level);
      c.show(`<p class="ask">Read it once. The questions come after it's gone.</p><h2>${b.title}</h2><p class="passage">${b.text}</p><button class="choice wide" id="ready">I've read it <kbd>enter</kbd></button>`);
      c.expect({ clicks: ['#ready'] });
      await c.input(done => c.listen(c.one('#ready'), () => done(true), 'Enter'), { limit: 3000 + b.text.split(' ').length * 60000 / at(c.level, 130, 330) });
    }
    const q = b.questions[i % 3];
    await c.choose({ html: `<p class="meaning">${q.q}</p>`, options: q.options, answer: q.answer, limit: 15000, prompt: q.q, cls: 'stack' });
  });
}

/* The second set: our own versions of the best ideas in Brain Workshop, Synapse Dojo, and Braincup. */

// Two streams at once, after Brain Workshop: where the square is, and which letter you hear.
async function doubleBack(c) {
  const spoken = c.canSpeak();
  if (c.fresh) await practice(c, doubleSteps(c.level), true);
  await c.trials(2, async () => {
    const n = doubleSteps(c.level), steps = 16 + n, gap = at(c.level, 3000, 2400);
    const stream = size => {
      const hits = new Set(shuffle([...Array(steps - n).keys()].map(i => i + n)).slice(0, 5)), seq = [];
      for (let i = 0; i < steps; i++) { let x; do x = rnd(size); while (i >= n && x === seq[i - n]); seq.push(hits.has(i) ? seq[i - n] : x); }
      return { seq, hits };
    };
    const letters = 'CHKLQRST', place = stream(9), sound = stream(8);
    c.show(`<p class="ask">Same <b>place</b> or same <b>letter${spoken ? ' you hear' : ''}</b> as <b>${n === 1 ? 'the last flash' : n + ' flashes ago'}</b>?</p><div class="grid nback" style="--n:3">${'<i class="cell"></i>'.repeat(9)}</div><div class="choices"><button class="choice" id="place">Same place <kbd>A</kbd></button><button class="choice" id="letter">Same letter <kbd>L</kbd></button></div>`);
    const cells = c.all('.cell');
    let caught = 0, alarms = 0;
    await c.wait(1500);
    for (let i = 0; i < steps; i++) {
      const cell = cells[place.seq[i]], letter = letters[sound.seq[i]];
      cell.classList.add('lit');
      if (!spoken || !c.speak(letter)) cell.textContent = letter;
      const off = [['#place', 'a', place], ['#letter', 'l', sound]].map(([id, key, s]) => {
        const b = c.one(id); let used = false;
        return c.listen(b, () => { if (used) return; used = true; const ok = s.hits.has(i); ok ? caught++ : alarms++; b.classList.add(ok ? 'right' : 'wrong'); }, key);
      });
      c.expect({ presses: [place.hits.has(i) && 'a', sound.hits.has(i) && 'l'].filter(Boolean), id2: i });
      await c.wait(gap * 0.35); cell.classList.remove('lit'); cell.textContent = '';
      await c.wait(gap * 0.65); off.forEach(f => f());
      c.all('.choice').forEach(b => b.classList.remove('right', 'wrong'));
    }
    c.expect(null);
    const score = caught / (10 + alarms);
    await c.grade(score >= 0.7, { credit: score, neutral: score >= 0.45 && score < 0.7, say: `Caught ${caught} of 10, with ${alarms} false alarm${alarms === 1 ? '' : 's'}` });
  });
}

async function lightPath(c) {
  await c.trials(8, async () => {
    const size = c.level < 7 ? 3 : c.level < 14 ? 4 : 5, length = Math.round(at(c.level, 3, 10)), back = c.level >= 9 && Math.random() < 0.5;
    const path = shuffle([...Array(size * size).keys()]).slice(0, length), order = back ? [...path].reverse() : path;
    c.show(`<p class="ask cue ${back ? 'alt' : ''}">Watch, then ${W.click} them ${back ? 'in reverse' : 'in order'}</p><div class="grid" style="--n:${size}">${[...Array(size * size).keys()].map(i => `<button class="cell" data-i="${i}" aria-label="Square ${i + 1}"></button>`).join('')}</div>`);
    const cells = c.all('.cell');
    await c.wait(900);
    for (const i of path) { cells[i].classList.add('lit'); await c.wait(at(c.level, 600, 380)); cells[i].classList.remove('lit'); await c.wait(170); }
    c.one('.ask').textContent = `${W.Click} them ${back ? 'in reverse' : 'in order'}`;
    let k = 0;
    c.expect({ clicks: order.map(i => `.cell[data-i="${i}"]`) });
    const r = await c.input(done => { cells.forEach((x, i) => x.onclick = () => {
      if (x.textContent) return;
      if (i !== order[k]) { x.classList.add('wrong'); return done(false); }
      x.classList.add('right'); x.textContent = ++k;
      if (k === length) done(true);
    }); });
    if (!r.value) order.forEach((i, n) => { cells[i].textContent = n + 1; if (n >= k) cells[i].classList.add('missed'); });
    await c.grade(r.value, { ms: r.ms });
  });
}

async function whosWho(c) {
  let people, asks;
  await c.trials(12, async i => {
    if (i % 4 === 0) {
      const count = Math.round(at(c.level, 3, 8)), names = shuffle(NAMES), jobs = shuffle(JOBS), hobbies = shuffle(HOBBIES);
      people = [...Array(count).keys()].map(k => ({ name: names[k], job: jobs[k], hobby: hobbies[k] }));
      c.show(`<p class="ask">Meet these people</p><ul class="people">${people.map(p => `<li><b>${p.name}</b><span>${p.job[0].toUpperCase() + p.job.slice(1)}</span><span>${p.hobby[0].toUpperCase() + p.hobby.slice(1)}</span></li>`).join('')}</ul><button class="choice wide" id="ready">I've got them <kbd>enter</kbd></button>`);
      c.expect({ clicks: ['#ready'] });
      await c.input(done => c.listen(c.one('#ready'), () => done(true), 'Enter'), { limit: count * at(c.level, 6500, 4500) });
      asks = shuffle(people.flatMap(p => [[p, `Who is the ${p.job}?`], [p, `Who ${p.hobby}?`]])).slice(0, 4);
    }
    const [p, q] = asks[i % 4];
    await c.type({ html: `<p class="meaning">${q}</p>`, answer: p.name, check: v => near(v, p.name.toLowerCase()), limit: 15000, prompt: q, note: `${p.name}: ${p.job}, ${p.hobby}`, words: true });
  });
}

async function keepTrack(c) {
  await c.trials(6, async () => {
    const targets = Math.round(at(c.level, 2, 6)), total = Math.round(at(c.level, 7, 14)), speed = at(c.level, 0.13, 0.32);
    c.show('<p class="ask">Follow the colored balls</p><div class="field"></div>');
    const field = c.one('.field'), w = field.clientWidth, h = field.clientHeight, size = 44, dots = [];
    while (dots.length < total) {
      const d = { x: Math.random() * (w - size), y: Math.random() * (h - size), a: Math.random() * 6.283 };
      if (dots.every(o => Math.hypot(o.x - d.x, o.y - d.y) > size * 1.25)) dots.push(d);
    }
    field.innerHTML = dots.map((_, i) => `<button class="ball ${i < targets ? 'lit' : ''}" data-i="${i}" aria-label="Ball ${i + 1}"></button>`).join('');
    const balls = c.all('.ball'), draw = () => dots.forEach((d, i) => balls[i].style.transform = `translate(${d.x}px,${d.y}px)`);
    draw();
    await c.wait(1900);
    balls.forEach(b => b.classList.remove('lit'));
    await c.animate(at(c.level, 4200, 7000), dt => {
      dt = Math.min(dt, 60);
      dots.forEach(d => {
        d.a += (Math.random() - 0.5) * dt * 0.006;
        d.x += Math.cos(d.a) * speed * dt; d.y += Math.sin(d.a) * speed * dt;
        if (d.x < 0 || d.x > w - size) { d.a = Math.PI - d.a; d.x = Math.max(0, Math.min(w - size, d.x)); }
        if (d.y < 0 || d.y > h - size) { d.a = -d.a; d.y = Math.max(0, Math.min(h - size, d.y)); }
      });
      // Balls push apart, so two never merge into one you can't tell apart.
      for (let i = 0; i < total; i++) for (let j = i + 1; j < total; j++) {
        const p = dots[i], q = dots[j], dx = q.x - p.x, dy = q.y - p.y, gap = Math.hypot(dx, dy) || 1, push = (size * 1.08 - gap) / 2;
        if (push > 0) { p.x -= dx / gap * push; p.y -= dy / gap * push; q.x += dx / gap * push; q.y += dy / gap * push; }
      }
      dots.forEach(d => { d.x = Math.max(0, Math.min(w - size, d.x)); d.y = Math.max(0, Math.min(h - size, d.y)); });
      draw();
    });
    c.one('.ask').textContent = `${W.Click} the ${targets} you were following`;
    const chosen = new Set();
    c.expect({ clicks: [...Array(targets).keys()].map(i => `.ball[data-i="${i}"]`) });
    const r = await c.input(done => { balls.forEach((b, i) => b.onclick = () => {
      if (chosen.has(i)) return;
      chosen.add(i); b.classList.add(i < targets ? 'right' : 'wrong');
      if (i >= targets) done(false); else if (chosen.size === targets) done(true);
    }); });
    balls.slice(0, targets).forEach((b, i) => b.classList.add(chosen.has(i) ? 'right' : 'missed'));
    await c.grade(r.value, { ms: r.ms });
  });
}

async function glance(c) {
  await c.trials(16, async () => {
    const letter = pick(['E', 'F']), spot = rnd(8), noise = c.level >= 6, show = at(c.level, 420, 60);
    const spots = [...Array(8).keys()].map(i => { const a = i * Math.PI / 4 - Math.PI / 2; return `left:${50 + 42 * Math.cos(a)}%;top:${50 + 40 * Math.sin(a)}%`; });
    const field = inner => `<div class="glance">${inner}</div>`;
    c.show(`<p class="ask">Look at the cross. Catch the letter and the star together.</p>${field('<b class="mid">+</b>')}`);
    await c.wait(int(700, 1100));
    c.one('.glance').innerHTML = `<b class="mid">${letter}</b>${spots.map((s, i) => i === spot ? `<span style="${s}" class="star"></span>` : noise ? `<span style="${s}" class="block"></span>` : '').join('')}`;
    await c.wait(show);
    // The checkered cover wipes the after-image, so the flash really is that short.
    c.one('.glance').innerHTML = '<i class="mask"></i>';
    await c.wait(220);
    const first = await c.choose({ html: '<p class="ask strong">Which letter was in the middle?</p>', options: ['E', 'F'], answer: letter === 'E' ? 0 : 1, keys: ['ArrowLeft', 'ArrowRight'], cls: 'row', limit: 6000, ungraded: true });
    c.show(`<p class="ask strong">Where was the star?</p>${field(spots.map((s, i) => `<button class="spot" style="${s}" data-i="${i}" aria-label="Spot ${i + 1}"></button>`).join(''))}`);
    c.expect({ clicks: [`.spot[data-i="${spot}"]`] });
    const r = await c.input(done => c.all('.spot').forEach((b, i) => b.onclick = () => done(i)), { limit: 6000 });
    c.all('.spot')[spot].classList.add('right');
    if (r.value !== undefined && r.value !== spot) c.all('.spot')[r.value].classList.add('wrong');
    const ok = first.ok && r.value === spot;
    await c.grade(ok, { say: ok ? '' : first.ok ? 'Right letter, wrong spot' : r.value === spot ? `Right spot, but the letter was ${letter}` : `The letter was ${letter}`, hold: ok ? 300 : 1500 });
  });
}

async function numberPath(c) {
  await c.trials(4, async () => {
    const mixed = c.level >= 8 && Math.random() < 0.6, size = c.level < 5 ? 4 : c.level < 13 ? 5 : 6, total = size * size;
    const order = mixed ? [...Array(total).keys()].map(i => i % 2 ? 'ABCDEFGHIJKLMNOPQR'[(i - 1) / 2] : String(i / 2 + 1)) : [...Array(total).keys()].map(i => String(i + 1));
    c.show(`<p class="ask cue ${mixed ? 'alt' : ''}">${W.Click} ${mixed ? '1, A, 2, B, 3, C, and so on' : `1 to ${total} in order`}</p><div class="grid path" style="--n:${size}">${shuffle(order).map(x => `<button class="cell" data-v="${x}">${x}</button>`).join('')}</div>`);
    let k = 0, slips = 0;
    c.expect({ clicks: order.map(x => `.cell[data-v="${x}"]`) });
    const r = await c.input(done => { c.all('.cell').forEach(b => b.onclick = () => {
      if (b.classList.contains('right')) return;
      if (b.dataset.v !== order[k]) { slips++; return c.shake(b); }
      b.classList.add('right');
      if (++k === total) done(true);
    }); }, { limit: total * at(c.level, 2100, 1050) * (mixed ? 1.35 : 1) });
    await c.grade(Boolean(r.value) && slips < 3, { credit: k / total, ms: r.ms, say: r.value ? `${(r.ms / 1000).toFixed(1)} seconds, ${slips} slip${slips === 1 ? '' : 's'}` : `Out of time at ${order[k]}`, hold: 1500 });
  });
}

const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
export function calculate(nums, ops) {
  const n = [...nums], o = [...ops];
  for (const group of ['×÷', '+−']) for (let i = 0; i < o.length;) if (group.includes(o[i])) { n.splice(i, 2, OPS[o[i]](n[i], n[i + 1])); o.splice(i, 1); } else i++;
  return n[0];
}
export function makeSigns(level) {
  const count = level < 4 ? 1 : level < 12 ? 2 : 3, set = level < 3 ? '+−×' : '+−×÷', max = Math.round(at(level, 9, 16));
  for (;;) {
    const nums = [...Array(count + 1)].map(() => int(2, max)), ops = [...Array(count)].map(() => pick([...set])), goal = calculate(nums, ops);
    let whole = true; ops.forEach((o, i) => { if (o === '÷' && nums[i] % nums[i + 1]) whole = false; });
    if (whole && Number.isInteger(goal) && goal > 0 && goal < 400) return { nums, ops, goal };
  }
}
async function missingSigns(c) {
  await c.trials(12, async () => {
    const { nums, ops, goal } = makeSigns(c.level), put = [], keys = { '+': '+', '-': '−', '*': '×', x: '×', '/': '÷' };
    const line = o => nums.map((x, i) => x + (i < nums.length - 1 ? ` ${o[i]} ` : '')).join('') + ` = ${goal}`;
    c.show(`<p class="ask">Fill in the signs${nums.length > 2 ? '. Multiply and divide first' : ''}</p><p class="series">${nums.map((x, i) => `<span>${x}</span>${i < nums.length - 1 ? '<span class="gap sign"></span>' : ''}`).join('')}<span class="plain">= ${goal}</span></p><div class="choices">${['+', '−', '×', '÷'].map(o => `<button class="choice sign-key" data-o="${o}">${o}</button>`).join('')}<button class="choice" id="undo">Undo <kbd>backspace</kbd></button></div>`);
    const draw = () => c.all('.sign').forEach((s, i) => s.textContent = put[i] || '');
    c.expect({ presses: ops.map(o => ({ '+': '+', '−': '-', '×': '*', '÷': '/' }[o])), id2: 0 });
    const r = await c.input(done => {
      const add = o => { if (put.length === ops.length) return; put.push(o); draw(); if (put.length === ops.length) done(Math.abs(calculate(nums, put) - goal) < 1e-9); };
      const undo = () => { put.pop(); draw(); };
      const off = [...c.all('.sign-key').flatMap(b => Object.keys(keys).filter(k => keys[k] === b.dataset.o).map((k, i) => c.listen(i ? document.createElement('i') : b, () => add(b.dataset.o), k))), c.listen(c.one('#undo'), undo, 'Backspace')];
      return () => off.forEach(f => f());
    }, { limit: at(c.level, 14000, 34000) });
    c.expect(null);
    await c.grade(Boolean(r.value), { ms: r.ms, prompt: line(ops.map(() => '?')), answer: line(ops), given: r.timeout ? 'Out of time' : line(put) });
  });
}

export function makeRun(level) {
  const steps = [], count = Math.round(at(level, 3, 8)), big = Math.round(at(level, 9, 28));
  const start = int(3, 12); let v = start;
  while (steps.length < count) {
    const kind = rnd(level < 5 ? 2 : 4), x = int(2, big);
    if (kind === 0) { v += x; steps.push(`+ ${x}`); }
    else if (kind === 1 && v - x > 0) { v -= x; steps.push(`− ${x}`); }
    else if (kind === 2 && v <= 60) { const m = int(2, level < 12 ? 2 : 3); v *= m; steps.push(`× ${m}`); }
    else if (kind === 3) { const m = [2, 3, 4, 5].find(k => v % k === 0 && v / k > 1); if (m) { v /= m; steps.push(`÷ ${m}`); } }
  }
  return { start, steps, answer: v };
}
async function runningTotal(c) {
  await c.trials(7, async () => {
    const { start, steps, answer } = makeRun(c.level);
    c.show('<p class="ask">Keep the total in your head</p><p class="big flash"></p>');
    const box = c.one('.flash');
    await c.wait(500);
    for (const s of [start, ...steps]) { box.textContent = s; await c.wait(at(c.level, 2300, 1500)); box.textContent = ''; await c.wait(180); }
    await c.type({ html: '<p class="ask strong">What\'s the total?</p>', answer: String(answer), limit: 12000, prompt: `${start} ${steps.join(' ')}`, note: 'Each step works on the running total.' });
  });
}

export function makeGoal(level) {
  const count = level < 6 ? 3 : level < 14 ? 4 : 5, set = level < 4 ? '+−' : '+−×÷';
  for (;;) {
    const nums = [...Array(count)].map((_, i) => i === 0 && level > 7 ? pick([10, 15, 20, 25, 50]) : int(1, 10));
    let pool = nums.map(v => ({ v, t: String(v) }));
    const moves = [];
    while (pool.length > 1) {
      const [a, b] = shuffle(pool), o = pick([...set]), v = OPS[o](a.v, b.v);
      if (!Number.isInteger(v) || v <= 0 || v > 999) break;
      moves.push([a.v, o, b.v, v]); pool = [...pool.filter(x => x !== a && x !== b), { v }];
    }
    if (pool.length === 1 && pool[0].v > 10 && !nums.includes(pool[0].v)) return { nums: shuffle(nums), goal: pool[0].v, moves };
  }
}
async function reachIt(c) {
  await c.trials(5, async () => {
    const { nums, goal, moves } = makeGoal(c.level);
    let pool = [...nums], first = null, op = null; const past = [];
    c.show(`<p class="ask">Make this number. ${W.Click} a number, a sign, then another number.</p><p class="big">${goal}</p><div class="choices pool"></div><div class="choices">${['+', '−', '×', '÷'].map(o => `<button class="choice sign-key" data-o="${o}">${o}</button>`).join('')}<button class="choice" id="undo">Undo <kbd>backspace</kbd></button></div>`);
    c.expect({ moves });
    const r = await c.input(done => {
      const draw = () => {
        c.one('.pool').innerHTML = pool.map((v, i) => `<button class="choice num ${i === first ? 'on' : ''}" data-v="${v}">${v}</button>`).join('');
        c.all('.sign-key').forEach(b => b.classList.toggle('on', b.dataset.o === op));
        c.all('.num').forEach((b, i) => b.onclick = () => {
          if (first === null || op === null || first === i) { first = first === i ? null : i; return draw(); }
          const v = OPS[op](pool[first], pool[i]);
          if (!Number.isInteger(v) || v <= 0) return c.shake(b);
          past.push(pool); pool = [...pool.filter((_, k) => k !== first && k !== i), v]; first = pool.length - 1; op = null; draw();
          if (v === goal) done(true);
        });
      };
      c.all('.sign-key').forEach(b => b.onclick = () => { op = b.dataset.o; draw(); });
      draw();
      return c.listen(c.one('#undo'), () => { if (first !== null || op !== null) { first = op = null; } else if (past.length) pool = past.pop(); draw(); }, 'Backspace');
    }, { limit: at(c.level, 50000, 95000) });
    await c.grade(Boolean(r.value), { ms: r.ms, prompt: `Make ${goal} from ${nums.join(', ')}`, answer: moves.map(m => `${m[0]} ${m[1]} ${m[2]} = ${m[3]}`).join(', then '), given: 'Out of time' });
  });
}

let dictionary;
const getWords = async () => dictionary ||= new Set((await (await fetch('words.txt')).text()).split(/\r?\n/));
const sorted = w => [...w].sort().join('');

async function unscramble(c) {
  const words = await getWords();
  await c.trials(8, async () => {
    const [, word, meaning] = c.fromBank(TIP.filter(r => r[1].length <= Math.round(at(c.level, 8, 13))), 1);
    let mixed; do mixed = shuffle([...word]); while (mixed.join('') === word);
    let hinted = false;
    await c.type({
      html: `<p class="ask hint">Unscramble the word</p><p class="tiles">${mixed.map(l => `<i>${l}</i>`).join('')}</p>`, answer: word, words: true, limit: 50000, prompt: mixed.join(' '), note: meaning, item: word,
      check: v => clean(v) === word || (sorted(clean(v)) === sorted(word) && words.has(clean(v))),
      every: [18000, () => { if (!hinted) { hinted = true; c.one('.hint').textContent = `Hint: ${meaning.toLowerCase()}`; } }],
    });
  });
}

export function markGuess(guess, word) {
  const marks = Array(word.length).fill('none'), left = [...word];
  [...guess].forEach((l, i) => { if (word[i] === l) { marks[i] = 'spot'; left[i] = null; } });
  [...guess].forEach((l, i) => { const k = left.indexOf(l); if (marks[i] === 'none' && k >= 0) { marks[i] = 'near'; left[k] = null; } });
  return marks;
}
async function guessing(c, { word, tries, intro, valid, bad, prompt, letters }) {
  const best = {};
  c.show(`<p class="ask">${intro}</p><div class="guesses">${`<div>${'<i></i>'.repeat(word.length)}</div>`.repeat(tries)}</div><div class="typing"><input enterkeyhint="go" maxlength="${word.length}" autocomplete="off" spellcheck="false" aria-label="Your guess"><button class="go">Guess</button></div><p class="keys">${[...letters].map(l => `<i>${l}</i>`).join('')}</p>`);
  const field = c.one('input'), rows = c.all('.guesses div'), ask = c.one('.ask');
  let n = 0; field.focus();
  c.expect({ type: word, sure: true });
  const r = await c.input(done => {
    const send = () => {
      const g = clean(field.value) || field.value.trim();
      if (g.length !== word.length || !valid(g)) { ask.textContent = bad; return c.shake(field); }
      ask.textContent = intro;
      markGuess(g, word).forEach((m, i) => { const cell = rows[n].children[i]; cell.textContent = g[i]; cell.className = m; const rank = { none: 1, near: 2, spot: 3 }; if ((rank[best[g[i]]] || 0) < rank[m]) best[g[i]] = m; });
      c.all('.keys i').forEach(k => k.className = best[k.textContent] || '');
      field.value = '';
      if (g === word) done(true); else if (++n === tries) done(false);
    };
    field.onkeydown = e => { if (e.key === 'Enter' && !e.repeat) { e.stopPropagation(); e.preventDefault(); send(); } };
    c.one('.typing .go').onclick = send;
  });
  c.one('.typing').remove();
  await c.grade(r.value, { ms: r.ms, prompt, answer: word, given: `Not found in ${tries}` });
}
async function fiveLetters(c) {
  const words = await getWords();
  await c.trials(2, () => guessing(c, {
    word: pick(FIVES), tries: c.level < 6 ? 7 : c.level < 13 ? 6 : c.level < 18 ? 5 : 4, letters: 'abcdefghijklmnopqrstuvwxyz', prompt: 'Five-letter word',
    intro: 'Guess the five-letter word. Green is the right spot, yellow is in the word somewhere else.', bad: 'That isn\'t a five-letter word in the dictionary', valid: g => words.has(g),
  }));
}
async function crackCode(c) {
  await c.trials(2, () => {
    const [size, digits, tries] = c.level < 6 ? [3, 6, 7] : c.level < 12 ? [3, 9, 7] : c.level < 17 ? [4, 8, 8] : [4, 9, 7];
    const letters = '123456789'.slice(0, digits), word = shuffle([...letters]).slice(0, size).join('');
    return guessing(c, { word, tries, letters, prompt: `${size}-digit code`, intro: `Crack the ${size}-digit code. It uses 1 to ${digits}, with no repeats. Green is the right spot, yellow is in the code somewhere else.`, bad: `Use ${size} different digits from 1 to ${digits}`, valid: g => new Set(g).size === size && [...g].every(d => letters.includes(d)) });
  });
}

const STARTS = { 1: [...'sctpbmrdfgl'], 2: 'st,re,co,pr,ch,tr,br,cl,ma,pa,de,fl,gr,sp,sh,ca,be,di'.split(','), 3: 'str,pre,con,pro,tra,sta,com,dis,par,cha,mar,int'.split(',') };
async function wordSprint(c) {
  const words = await getWords();
  await c.trials(3, async () => {
    const size = c.level < 6 ? 1 : c.level < 14 ? 2 : 3, start = pick(STARTS[size]), goal = Math.round(at(c.level, 6, 14)), found = new Set();
    c.show(`<p class="ask">Type <b>${goal} words</b> that start with</p><p class="big">${start}</p><div class="typing"><input enterkeyhint="go" autocomplete="off" spellcheck="false" aria-label="Word">${touch ? '<button class="go">Add</button>' : ''}</div><p class="ask told">${touch ? 'Tap Add' : 'Press enter'} after each one</p><ul class="found"></ul>`);
    const field = c.one('input'), told = c.one('.told'); field.focus();
    c.expect({ each: [...words].filter(w => w.startsWith(start) && w.length > 4 && !w.endsWith('s')).slice(0, goal) });
    const r = await c.input(done => { const add = () => {
      const w = clean(field.value);
      const no = !w.startsWith(start) ? `It has to start with ${start}` : found.has(w) ? 'You\'ve already got that one' : !words.has(w) ? 'Not in the dictionary' : [...found].some(f => f + 's' === w || w + 's' === f) ? 'Plurals of the same word don\'t count' : '';
      told.textContent = no || `${goal - found.size - 1} to go`;
      if (no) c.shake(field); else { found.add(w); c.one('.found').insertAdjacentHTML('beforeend', `<li>${w}</li>`); }
      field.value = '';
      if (found.size === goal) done(true);
    }; field.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }; tapAdd(c, add); }, { limit: 45000 });
    await c.grade(Boolean(r.value), { credit: found.size / goal, neutral: found.size >= goal - 1, say: `${found.size} of ${goal}`, hold: 1600 });
  });
}

const turn = cells => cells.map(([x, y]) => [-y, x]), flip = cells => cells.map(([x, y]) => [-x, y]);
const settle = cells => { const mx = Math.min(...cells.map(p => p[0])), my = Math.min(...cells.map(p => p[1])); return cells.map(([x, y]) => [x - mx, y - my]); };
const shapeKey = cells => settle(cells).map(String).sort().join(';');
export function makeShape(size) {
  for (;;) {
    let cells = [[0, 0]];
    while (cells.length < size) { const [x, y] = pick(cells), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), p = [x + dx, y + dy]; if (!cells.some(q => q[0] === p[0] && q[1] === p[1])) cells.push(p); }
    const keys = []; let t = cells; for (let i = 0; i < 4; i++) { keys.push(shapeKey(t)); t = turn(t); }
    // The mirror image must differ from every rotation, or "same or mirrored" would have two answers.
    if (!keys.includes(shapeKey(flip(cells))) && new Set(keys).size === 4) return settle(cells);
  }
}
const drawShape = (cells, angle) => {
  const w = Math.max(...cells.map(p => p[0])) + 1, h = Math.max(...cells.map(p => p[1])) + 1;
  return `<svg viewBox="-4 -4 8 8" class="shape"><g transform="rotate(${angle}) translate(${-w / 2} ${-h / 2})">${cells.map(([x, y]) => `<rect x="${x + 0.04}" y="${y + 0.04}" width=".92" height=".92" rx=".12"/>`).join('')}</g></svg>`;
};
async function turnItOver(c) {
  await c.trials(16, async () => {
    const cells = makeShape(Math.round(at(c.level, 4, 7))), mirrored = Math.random() < 0.5;
    const angle = c.level < 7 ? pick([90, 180, 270]) : int(3, 21) * 15;
    await c.choose({
      html: `<p class="ask">Is the second shape the first one turned, or a mirror image?</p><div class="pair">${drawShape(cells, 0)}${drawShape(mirrored ? settle(flip(cells)) : cells, angle)}</div>`,
      options: ['Turned', 'Mirrored'], answer: mirrored ? 1 : 0, keys: ['ArrowLeft', 'ArrowRight'], limit: at(c.level, 12000, 5000), cls: 'row',
    });
  });
}

const figure = ({ shape, count, fill }) => `<svg viewBox="0 0 90 60">${[...Array(count).keys()].map(i => {
  const x = 45 + (i - (count - 1) / 2) * 27, y = 30, style = ['fill="var(--color)"', 'fill="#fff"', 'fill="var(--faded)"'][fill] + ' stroke="var(--color)" stroke-width="3"';
  return [`<circle cx="${x}" cy="${y}" r="10" ${style}/>`, `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" ${style}/>`, `<path d="M${x} ${y - 12}l11 21h-22z" ${style}/>`][shape];
}).join('')}</svg>`;
export function makePattern(level) {
  const keys = ['shape', 'count', 'fill'], active = level < 5 ? 1 : level < 12 ? 2 : 3, moving = shuffle(keys).slice(0, active);
  const rules = Object.fromEntries(keys.map(k => { const p = shuffle([0, 1, 2]), step = level < 9 ? 1 : pick([1, 2]); return [k, (r, x) => p[moving.includes(k) ? (r * step + x) % 3 : 0]]; }));
  const cell = (r, x) => ({ shape: rules.shape(r, x), count: rules.count(r, x) + 1, fill: rules.fill(r, x) });
  const cells = [...Array(9).keys()].map(i => cell(Math.floor(i / 3), i % 3)), right = cells[8], id = f => `${f.shape}${f.count}${f.fill}`;
  const wrong = [];
  for (let s = 0; s < 3; s++) for (let n = 1; n < 4; n++) for (let f = 0; f < 3; f++) { const o = { shape: s, count: n, fill: f }, off = keys.filter(k => o[k] !== right[k]).length; if (off) wrong.push([off + Math.random() * 0.9 + (keys.some(k => o[k] !== right[k] && !moving.includes(k)) ? 1 : 0), o]); }
  const options = shuffle([right, ...wrong.sort((a, b) => a[0] - b[0]).slice(0, level < 5 ? 3 : 5).map(w => w[1])]);
  return { cells, options, answer: options.indexOf(right), ids: options.map(id) };
}
async function patternGrid(c) {
  await c.trials(8, async () => {
    const p = makePattern(c.level);
    await c.choose({ html: `<div class="matrix">${p.cells.map((x, i) => `<div>${i < 8 ? figure(x) : '?'}</div>`).join('')}</div><p class="ask">Which one finishes the grid?</p>`, options: p.options.map(figure), answer: p.answer, limit: at(c.level, 30000, 24000), cls: 'figures' });
  });
}

/* Preview pictures: a small view of the real board, drawn in the skill's color. */
const box = (x, y, w, h, fill, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const text = (x, y, s, size = 22, fill = 'var(--deep)', w = 700) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="middle">${s}</text>`;
const squares = (on, x0 = 27, size = 20, n = 3, gap = 23) => [...Array(n * n).keys()].map(i => box(x0 + (i % n) * gap, 7 + Math.floor(i / n) * gap, size, size, on.includes(i) ? 'var(--color)' : '#fff')).join('');
const P = {
  grid: squares([1, 3, 8]),
  nback: squares([4], 27) + `<rect x="50" y="30" width="20" height="20" rx="4" fill="none" stroke="var(--deep)" stroke-width="3"/>`,
  errand: [0, 1, 2].map(i => box(18, 10 + i * 22, 84, 16, '#fff') + box(24, 15 + i * 22, [44, 58, 30][i], 6, i === 2 ? '#fff' : 'var(--color)', 3)).join('') + `<rect x="24" y="57" width="2.5" height="10" fill="var(--deep)"/>`,
  ink: text(60, 49, 'blue', 34, '#d3212d', 800),
  rule: box(22, 8, 76, 29, '#fff', 6) + box(22, 43, 76, 29, 'var(--color)', 6) + text(60, 65, '7 K', 21, '#fff'),
  arrows: [0, 1, 2, 3, 4].map(i => `<path d="M${15 + i * 21} 32 l9 8 -9 8" transform="${i === 2 ? `rotate(180 ${19.5 + i * 21} 40)` : ''}" fill="none" stroke="${i === 2 ? 'var(--color)' : 'var(--deep)'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
  sums: text(60, 34, '47 + 28', 25) + box(35, 46, 50, 24, '#fff', 6) + `<rect x="58" y="51" width="3" height="14" fill="var(--color)"/>`,
  close: text(60, 32, '61 × 19', 24) + [0, 1, 2].map(i => box(12 + i * 33, 46, 30, 22, i === 1 ? 'var(--color)' : '#fff', 6)).join('') + text(60, 62, '1200', 12, '#fff'),
  deal: box(10, 16, 47, 48, '#fff', 7) + box(63, 16, 47, 48, 'var(--color)', 7) + text(33, 47, '6/$9', 18) + text(87, 47, '8/$10', 16, '#fff'),
  tip: [0, 1, 2, 3, 4].map(i => box(8 + i * 21.5, 27, 18, 26, '#fff')).join('') + text(17, 47, 'c', 20) + text(38.5, 47, 'a', 20),
  usage: text(60, 32, 'affect', 23, 'var(--color)') + text(60, 61, 'effect', 23, 'var(--deep)', 500),
  trim: box(8, 16, 104, 16, 'var(--color)') + `<path d="M12 24h96" stroke="#fff" stroke-width="2.5"/>` + text(60, 60, 'because', 21),
  series: text(60, 48, '3 6 12 <tspan fill="var(--color)">?</tspan>', 27),
  order: [0, 1, 2].map(i => box(14 + i * 32, [36, 16, 46][i], 28, [36, 56, 26][i], i === 1 ? 'var(--color)' : '#fff')).join('') + text(60, 38, '1', 18, '#fff') + text(28, 58, '2', 18) + text(92, 66, '3', 18),
  double: squares([4], 5) + `<path d="M84 33h8l10-9v32l-10-9h-8z" fill="var(--deep)"/><path d="M107 33q6 7 0 14" fill="none" stroke="var(--color)" stroke-width="3.5" stroke-linecap="round"/>`,
  path: squares([0, 4, 5]) + text(37, 24, '1', 16, '#fff') + text(60, 47, '2', 16, '#fff') + text(83, 47, '3', 16, '#fff'),
  who: [0, 1].map(i => box(12 + i * 50, 10, 46, 60, '#fff', 7) + `<circle cx="${35 + i * 50}" cy="29" r="10" fill="var(--${i ? 'deep' : 'color'})"/>` + box(21 + i * 50, 46, 28, 6, 'var(--color)', 3) + box(21 + i * 50, 57, 20, 5, 'var(--line)', 2.5)).join(''),
  track: [[24, 22, 1], [58, 16, 0], [96, 28, 1], [38, 56, 0], [72, 46, 0], [98, 62, 0]].map(([x, y, on]) => `<circle cx="${x}" cy="${y}" r="9" fill="${on ? 'var(--color)' : 'var(--deep)'}" opacity="${on ? 1 : 0.35}"/>`).join(''),
  glance: text(60, 49, 'E', 28) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<circle cx="${60 + 45 * Math.cos(a)}" cy="${40 + 30 * Math.sin(a)}" r="${i === 7 ? 7 : 4}" fill="${i === 7 ? 'var(--color)' : '#fff'}"/>`; }).join(''),
  numbers: squares([]) + ['4', '1', '7', '2', '5', '9', '8', '3', '6'].map((n, i) => text(37 + (i % 3) * 23, 23 + Math.floor(i / 3) * 23, n, 15, n < '4' ? 'var(--color)' : 'var(--deep)')).join(''),
  signs: text(22, 48, '6', 27) + box(35, 27, 24, 26, 'var(--color)', 6) + text(47, 48, '×', 24, '#fff') + text(88, 48, '4 = 24', 19),
  total: text(60, 50, '+ 14', 34) + [0, 1, 2, 3].map(i => box(36 + i * 13, 64, 9, 5, i < 2 ? 'var(--color)' : '#fff', 2.5)).join(''),
  goal: text(60, 34, '24', 28, 'var(--color)') + [8, 5, 2].map((n, i) => box(20 + i * 28, 46, 24, 24, '#fff', 6) + text(32 + i * 28, 64, n, 17)).join(''),
  scramble: ['r', 'b', 'i', 'a', 'n'].map((l, i) => `<g transform="rotate(${[-9, 6, -4, 10, -7][i]} ${17 + i * 21.5} 40)">${box(8 + i * 21.5, 27, 18, 26, i % 2 ? 'var(--color)' : '#fff')}${text(17 + i * 21.5, 46, l, 19, i % 2 ? '#fff' : 'var(--deep)')}</g>`).join(''),
  five: ['none', 'spot', 'near', 'none', 'spot'].map((m, i) => box(7 + i * 21.5, 14, 19, 22, { none: '#fff', spot: '#1b7f3f', near: '#f2c230' }[m]) + text(16.5 + i * 21.5, 31, 'crane'[i], 16, m === 'spot' ? '#fff' : 'var(--deep)') + box(7 + i * 21.5, 42, 19, 22, '#fff')).join(''),
  sprint: text(28, 51, 's', 40, 'var(--color)') + ['stone', 'sail', 'sugar'].map((w, i) => `<text x="50" y="${26 + i * 21}" font-size="17" font-weight="600" fill="var(--deep)">${w}</text>`).join(''),
  turn: `<g fill="var(--deep)">${[[0, 0], [0, 1], [0, 2], [1, 2]].map(([x, y]) => box(17 + x * 15, 18 + y * 15, 14, 14, 'var(--deep)', 2)).join('')}</g><g transform="rotate(90 86 40)">${[[0, 0], [0, 1], [0, 2], [1, 2]].map(([x, y]) => box(71 + x * 15, 18 + y * 15, 14, 14, 'var(--color)', 2)).join('')}</g>`,
  pattern: [...Array(9).keys()].map(i => { const x = 38 + (i % 3) * 22, y = 18 + Math.floor(i / 3) * 22, k = (i % 3 + Math.floor(i / 3)) % 3; return i === 8 ? text(x, y + 6, '?', 19, 'var(--color)') : k === 0 ? `<circle cx="${x}" cy="${y}" r="7" fill="var(--deep)"/>` : k === 1 ? box(x - 7, y - 7, 14, 14, 'var(--color)', 2) : `<path d="M${x} ${y - 8}l8 15h-16z" fill="#fff"/>`; }).join(''),
  code: ['2', '7', '4'].map((d, i) => box(20 + i * 28, 14, 24, 28, ['#1b7f3f', '#fff', '#f2c230'][i], 5) + text(32 + i * 28, 35, d, 20, i ? 'var(--deep)' : '#fff') + box(20 + i * 28, 48, 24, 20, '#fff', 5)).join(''),
  brief: box(22, 6, 76, 68, '#fff', 6) + [0, 1, 2, 3, 4].map(i => box(30, 15 + i * 11, [40, 60, 54, 60, 34][i], 5, i === 2 ? 'var(--color)' : 'var(--line)', 2.5)).join(''),
};
const frames = list => `<div class="frames">${list.map(([at, letter, told]) => `<div class="${told?.startsWith(W.Press) ? 'hit' : ''}"><svg viewBox="0 0 66 66" aria-hidden="true">${[...Array(9).keys()].map(i => box(1 + (i % 3) * 22, 1 + Math.floor(i / 3) * 22, 20, 20, i === at ? 'var(--color)' : 'var(--soft)')).join('')}${letter ? text(11 + (at % 3) * 22, 16.5 + Math.floor(at / 3) * 22, letter, 16, '#fff') : ''}</svg><span>${told || ''}</span></div>`).join('')}</div>`;
const inkRow = (question, word, color, answer, alt) => `<div class="sample"><span class="cue ${alt ? 'alt' : ''}">${question}</span><b style="color:${color}">${word}</b><span>Answer: <b>${answer}</b></span></div>`;
const EXAMPLES = {
  nback: level => { const n = stepsBack(level), spots = [4, 6, 2, 0, 8]; return frames([[1], ...spots.slice(0, n).map((s, i) => [s, '', i ? '' : n === 1 ? 'The last one' : `${n} ago`]), [4, '', `${W.Press} Same place`]]); },
  double: level => { const n = doubleSteps(level), spots = [4, 6, 2, 8], said = [...'KTQC']; return frames([...spots.slice(0, n).map((s, i) => [s, said[i]]), [4, 'R', `${W.Press} Same place`], [1, n === 1 ? 'R' : said[1], `${W.Press} Same letter`]]); },
  ink: level => inkRow('What color is the <b>ink</b>?', 'blue', 'var(--red)', 'red') + (level >= 8 ? inkRow('What does the <b>word say</b>?', 'green', 'var(--blue)', 'green', true) : ''),
};
export const example = (id, level) => EXAMPLES[id]?.(level) ?? '';
// Rules that apply at a level, and the level range they hold for. A round stays inside its range, so a rule never changes partway through.
export const rulesAt = (id, level) => (GAMES[id].adds ?? []).filter(a => a[0] <= level);
export const rangeAt = (id, level) => [rulesAt(id, level).at(-1)?.[0] ?? 1, (GAMES[id].adds ?? []).find(a => a[0] > level)?.[0] ?? Infinity];
export const stepsFor = (id, level) => { const g = GAMES[id]; return typeof g.steps === 'function' ? g.steps(level) : [...g.steps, ...rulesAt(id, level).map(a => a[1])]; };

export const picture = id => `<svg viewBox="0 0 120 80" aria-hidden="true">${P[GAMES[id].pic]}</svg>`;

export const GAMES = {
  grid: { name: 'Grid recall', skill: 'memory', pic: 'grid', play: gridRecall, step: 1.6, steps: ['Some squares light up for a second or two.', 'They go dark.', `${W.Click} the ones that were lit. Order doesn't matter, but one wrong ${W.click} ends the round.`], controls: 'Mouse' },
  nback: { name: 'Steps back', skill: 'memory', pic: 'nback', play: nBack, step: 3, practice: true, steps: level => { const n = stepsBack(level); return n === 1 ? ['A square flashes on the grid, again and again.', `If it flashes in the same place twice in a row, ${W.press} <b>Same place</b>.`, `If it moved, ${W.press} nothing.`] : ['A square flashes on the grid, again and again.', `Compare each flash with the one ${n} flashes earlier${n === 2 ? ', skipping the one in between' : ''}.`, `Same place? ${W.Press} <b>Same place</b>. Different place? ${W.Press} nothing.`]; },
    adds: [2, 3, 4, 5].map(n => [n * 5 - 7, `Compare with ${n} flashes ago, instead of ${n === 2 ? 'the last one' : n - 1}.`]), controls: 'Space bar', noReview: true },
  errands: { name: 'Errand list', skill: 'memory', pic: 'errand', play: errandList, step: 2.5, steps: [`Read the shopping list and remember it. ${W.Press} <b>I've got it</b> when you're ready.`, 'The list disappears. Do three quick subtractions: you see a number, take 3 away, and type the answer. They aren\'t scored. They stop you from just repeating the list in your head.', `Type the list back from memory, one item at a time, ${touch ? 'tapping <b>Add</b>' : 'pressing enter'} after each. Any order is fine.`], controls: 'Typing' },
  double: { name: 'Double back', skill: 'memory', pic: 'double', play: doubleBack, step: 3, practice: true, steps: level => { const n = doubleSteps(level); return ['A square flashes on the grid, and each time you hear a letter. With sound off, the letter shows in the square.', n === 1 ? 'Compare it with the flash just before.' : `Compare it with the flash ${n} flashes earlier.`, `Same place? ${W.Press} <b>Same place</b>. Same letter? ${W.Press} <b>Same letter</b>. Both the same? ${W.Press} both. Neither? ${W.Press} nothing.`]; },
    adds: [2, 3, 4].map(n => [n * 6 - 8, `Compare with ${n} flashes ago, instead of ${n === 2 ? 'the last one' : n - 1}.`]), controls: 'A for place, L for letter', noReview: true },
  path: { name: 'Light path', skill: 'memory', pic: 'path', play: lightPath, step: 1.6, steps: ['Squares light up one after another.', `${W.Click} them in the same order.`], adds: [[9, `Some rounds are in reverse: ${W.click} the last square first. The label at the top turns dark when it's one of those.`]], controls: 'Mouse' },
  who: { name: 'Who\'s who', skill: 'memory', pic: 'who', play: whosWho, step: 1.3, steps: [`Study a few people: name, job, and hobby. ${W.Press} <b>I've got them</b> when you're ready.`, 'They disappear, and you get questions like "Who is the baker?"', 'Type the person\'s name.'], controls: 'Typing, then enter' },
  ink: { name: 'Ink color', skill: 'focus', pic: 'ink', play: inkColor, step: 0.8, steps: ['A color word appears, printed in a different color.', 'Pick the color of the ink and ignore what the word says. "Blue" in red ink means red.'], adds: [[8, 'Now the question can change every time. A light label asks for the ink color, as before. A dark label asks what the word says.']], controls: 'Keys 1 to 4', noReview: true },
  rule: { name: 'Rule switch', skill: 'focus', pic: 'rule', play: ruleSwitch, step: 0.8, steps: ['A number and a letter, such as 7 K, light up in one of the rows. Each row has its own question.', 'Top row: is the number even? Second row: is the letter a vowel?', `Answer only the question for the row that's lit. ${W.Press} <b>No</b> or <b>Yes</b>. For 7 K in the top row, 7 isn't even, so ${W.press} <b>No</b>.`], adds: [[6, 'The questions are hidden, so remember which row asks what. They come back for a few turns after a mistake.'], [12, 'There\'s a third row. It asks: is the number above 5?']], controls: 'Left arrow for no, right arrow for yes', noReview: true },
  arrows: { name: 'Middle arrow', skill: 'focus', pic: 'arrows', play: middleArrow, step: 0.8, steps: ['Five arrows appear in a row.', 'Pick the way the middle one points. The others are there to throw you off.'], adds: [[7, 'The arrows can point up and down too, so there are four answers.'], [13, 'The outside arrows no longer match each other.']], controls: 'Arrow keys', noReview: true },
  track: { name: 'Keep track', skill: 'focus', pic: 'track', play: keepTrack, step: 2, steps: ['A few balls light up orange. Those are yours.', 'They turn the same color as the rest, and everything moves.', `When it stops, ${W.click} the ones that were yours.`], controls: 'Mouse', noReview: true },
  glance: { name: 'One glance', skill: 'focus', pic: 'glance', play: glance, steps: ['Keep your eyes on the cross in the middle.', 'A letter flashes there, and a star flashes near the edge at the same moment.', `Say whether the letter was E or F, then ${W.click} where the star was. You need both.`], adds: [[6, 'Dark blocks fill the other spots. Look for the star among them.']], controls: 'Arrow keys, then mouse', noReview: true },
  numbers: { name: 'Number hunt', skill: 'focus', pic: 'numbers', play: numberPath, step: 2.5, steps: ['Numbers are scattered on a grid.', `${W.Click} 1, then 2, then 3, and so on, before the bar at the top runs out.`], adds: [[8, 'Some grids mix in letters. Take turns: 1, A, 2, B, 3, C, and so on. The label at the top turns dark for those.']], controls: 'Mouse', noReview: true },
  sums: { name: 'Quick sums', skill: 'math', pic: 'sums', play: quickSums, steps: ['Work out the sum in your head.', `Type the answer and ${touch ? 'tap <b>Enter</b>' : 'press enter'}.`], controls: 'Number keys, then enter' },
  close: { name: 'Close enough', skill: 'math', pic: 'close', play: closeEnough, steps: ['You get a sum that\'s too fiddly to do quickly.', 'Round the numbers and estimate.', 'Pick the answer closest to the real one.'], controls: 'Keys 1 to 4' },
  deal: { name: 'Better deal', skill: 'math', pic: 'deal', play: betterDeal, step: 1.2, steps: ['You see two offers.', 'For packs, work out the price of one item. For sales, work out the price after the discount.', 'Pick the cheaper one.'], controls: 'Left and right arrows' },
  signs: { name: 'Missing signs', skill: 'math', pic: 'signs', play: missingSigns, step: 1.2, steps: ['You see an equation with its signs missing.', 'Fill each blue box with plus, minus, times, or divide so it comes out true. For 6 ? 4 = 24, it\'s times.', 'Multiply and divide are done before plus and minus. <b>Undo</b> takes back the last one.'], controls: '+ - * / keys, or mouse' },
  total: { name: 'Running total', skill: 'math', pic: 'total', play: runningTotal, step: 1.7, steps: ['A starting number flashes up, then steps like "+ 7" and "− 3", one at a time.', 'Apply each step to the running total in your head.', 'Type the final total. Example: 5, + 7, − 3 makes 9.'], adds: [[5, 'Some steps multiply or divide the whole total. If you\'re at 9 and see × 2, you\'re now at 18.']], controls: 'Number keys, then enter' },
  goal: { name: 'Hit the number', skill: 'math', pic: 'goal', play: reachIt, step: 2.2, steps: ['The big number is your target.', `${W.Click} a number, a sign, then another number. They join into a new number you can use again. To make 22 from 8, 3, and 2: 8 × 3 is 24, then 24 − 2 is 22.`, 'Keep going until you make the target. You don\'t have to use every number.'], controls: 'Mouse' },
  tip: { name: 'On the tip', skill: 'words', pic: 'tip', play: onTheTip, step: 1.2, steps: ['Read the meaning.', 'Type the word it describes. You get the first letter and the number of letters.', 'If you wait, more letters appear.'], controls: 'Typing, then enter' },
  usage: { name: 'Right word', skill: 'words', pic: 'usage', play: rightWord, steps: ['Read the sentence with the blank.', 'Pick the word that fits. The choices are ones people often mix up.'], controls: 'Number keys' },
  trim: { name: 'Cut it down', skill: 'words', pic: 'trim', play: cutItDown, step: 1.2, steps: ['Part of a sentence is highlighted because it\'s too wordy.', 'Type one word that could replace it. "Due to the fact that" becomes "because".'], controls: 'Typing, then enter' },
  scramble: { name: 'Unscramble', skill: 'words', pic: 'scramble', play: unscramble, step: 1.6, steps: ['The letters of one word are out of order.', 'Type the word using all of them.', 'If you\'re stuck, the meaning shows up after a while.'], controls: 'Typing, then enter' },
  five: { name: 'Five letters', skill: 'words', pic: 'five', play: fiveLetters, step: 3, steps: [`Type any five-letter word and ${touch ? 'tap <b>Guess</b>' : 'press enter'}.`, 'Green means right letter, right spot. Yellow means it\'s in the word, but somewhere else. Gray means it isn\'t in the word.', 'Use the clues to find the word before you run out of rows.'], controls: 'Typing, then enter' },
  sprint: { name: 'Word sprint', skill: 'words', pic: 'sprint', play: wordSprint, step: 2.5, steps: ['You get the start of a word, such as "st".', `Type words that begin that way, ${touch ? 'tapping <b>Add</b>' : 'pressing enter'} after each.`, 'Reach the target number before time runs out. Adding an s to a word you\'ve used doesn\'t count.'], controls: 'Typing, then enter', noReview: true },
  series: { name: 'Next number', skill: 'reasoning', pic: 'series', play: nextNumber, step: 1.6, steps: ['Look at how each number changes into the next.', 'Type the number that comes next. For 3, 6, 12 it\'s 24.'], controls: 'Number keys, then enter' },
  order: { name: 'Finish order', skill: 'reasoning', pic: 'order', play: finishOrder, step: 2, steps: ['Read the clues about a race.', 'Work out the full finishing order.', 'Answer the question at the bottom. The clues are always enough, so you never have to guess.'], controls: 'Number keys' },
  brief: { name: 'The briefing', skill: 'reasoning', pic: 'brief', play: briefing, step: 1.4, steps: [`Read a short message, then ${W.press} <b>I've read it</b>.`, 'The message disappears.', 'Answer three questions about it. Watch for details that changed, such as a new time.'], controls: 'Number keys' },
  turn: { name: 'Turn it over', skill: 'reasoning', pic: 'turn', play: turnItOver, steps: ['Look at the two shapes.', `If you could spin the first one to match the second, ${W.press} <b>Turned</b>.`, `If you'd have to flip it over, ${W.press} <b>Mirrored</b>.`], adds: [[7, 'The second shape can be tilted by any amount, not only quarter turns.']], controls: 'Left arrow for turned, right arrow for mirrored', noReview: true },
  pattern: { name: 'Finish the grid', skill: 'reasoning', pic: 'pattern', play: patternGrid, step: 1.6, steps: ['Look along each row of the grid. Something about the pieces changes: the shape, how many there are, or how they\'re filled.', 'Whatever changes shows up once in every row and once in every column.', 'See what the last row is missing, and pick it.'], adds: [[5, 'Two things change at once, such as shape and number. Work them out one at a time.'], [12, 'Shape, number, and fill all change at once. Work them out one at a time.']], controls: 'Number keys', noReview: true },
  code: { name: 'Crack the code', skill: 'reasoning', pic: 'code', play: crackCode, step: 3, adds: [[6, 'Codes can use any digit from 1 to 9.'], [12, 'Codes are four digits long.']], steps: ['Type a guess using different digits. Your first guess is just a guess.', 'Green means right digit, right spot. Yellow means it\'s in the code, but somewhere else. Gray means it isn\'t in the code.', 'Use the clues to find the code before you run out of rows.'], controls: 'Number keys, then enter' },
};
