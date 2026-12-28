// Kindergarten to grade 2: counting, place value, adding and subtracting, the clock, coins, and shapes.
export default ({ group, skill, q, pic, num, cash, sign, clock, by, big, and, an, NAMES }) => {
  group('Counting and place value');
  skill('count', 'Count how many', 0, '', 'count-last', (r, z) => {
    const n = by(z, r.int(3, 10), r.int(11, 20), r.int(21, 60)), full = Math.floor(n / 10), rest = n % 10;
    const steps = z === 0 ? ['Touch each dot once, and say the next counting number each time you touch one.', `The last number you say is how many there are, so there are ${n} dots.`]
      : [`Each full row holds 10 dots, and ${full === 1 ? '1 row is' : `${full} rows are`} full, which makes ${full * 10}.`, rest ? `Count on from ${full * 10} for the ${rest === 1 ? '1 dot' : `${rest} dots`} in the last row, and you land on ${n}.` : `No dots are left over, so there are ${n} dots.`];
    return pic({ kind: 'dots', rows: [...Array(full).fill(10), ...(rest ? [rest] : [])] }, q('How many dots are there?', num(n), ...steps));
  });
  skill('count-on', 'What comes next', 0, 'count', '', (r, z) => {
    if (z === 0) { const n = r.int(4, 98); return q(`What number comes right after ${n}?`, num(n + 1), `Counting goes up by 1 each time, so the number after ${n} is {${n} + 1}.`, `{${n} + 1 = ${n + 1}}`); }
    const back = z === 2 && r() < 0.5, d = z === 1 ? r.pick([2, 5, 10]) : r.pick([10, 100]), start = z === 1 ? d * r.int(1, 9) : r.int(back ? 3 * d + 1 : 101, 999 - 3 * d), s = back ? -d : d, a = [start, start + s, start + 2 * s], next = start + 3 * s;
    return q(`A count goes ${a.join(', ')}. What number comes next?`, num(next), `Each number is ${d} ${back ? 'less' : 'more'} than the one before it, because {${back ? a[0] : a[1]} - ${back ? a[1] : a[0]} = ${d}}.`, `So the next number is {${a[2]} ${back ? '-' : '+'} ${d} = ${next}}.`);
  });
  skill('place-value', 'Tens and ones', 1, 'count-on', 'place-value', (r, z) => {
    const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
    if (z === 0) { const t = r.int(1, 9), o = r.int(0, 9), n = t * 10 + o;
      return r() < 0.5 ? q(`What number is ${t} ${t === 1 ? 'ten' : 'tens'} and ${o} ${o === 1 ? 'one' : 'ones'}?`, num(n), `${t} ${t === 1 ? 'ten is' : 'tens are'} worth {${t} × 10 = ${t * 10}}.`, `Add the ${o} ${o === 1 ? 'one' : 'ones'} to get {${t * 10} + ${o} = ${n}}.`)
        : q(`How many tens are in ${n}?`, num(t), `In a two-digit number, the left digit counts the tens and the right digit counts the ones.`, `The left digit of ${n} is ${t}, so there are ${t} tens.`); }
    if (z === 2 && r() < 0.4) { const h = r.int(1, 8), t = r.int(11, 19), o = r.int(0, 9), n = h * 100 + t * 10 + o;
      return q(`What number is ${h} ${h === 1 ? 'hundred' : 'hundreds'}, ${t} tens, and ${o} ${o === 1 ? 'one' : 'ones'}?`, num(n), `Ten tens make a hundred, so ${t} tens are 1 hundred and ${t - 10} ${t === 11 ? 'ten' : 'tens'}, which is ${t * 10}.`, `{${h * 100} + ${t * 10} + ${o} = ${n}}`); }
    const len = z === 1 ? 3 : r.int(4, 6), digits = r.mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len), n = +digits.join(''), at = r.int(z === 1 ? 1 : 2, len - 1), d = digits[len - 1 - at], v = d * 10 ** at;
    return q(`In ${big(n)}, what is the digit ${d} worth?`, num(v, big(v)), `The ${d} is ${at + 1} places from the right, which is the ${PLACES[at]} place.`, `Each place is worth 10 times the place to its right, so ${an(d)} ${d} in the ${PLACES[at]} place is worth {${d} × ${big(10 ** at)} = ${big(v)}}.`);
  });
  skill('compare-numbers', 'Which is bigger', 1, 'place-value', 'less-greater-signs compare-from-left', (r, z) => {
    let a, b;
    if (z === 0) { a = r.int(1, 20); do b = r.int(1, 20); while (b === a); }
    else if (z === 1) { a = r.int(10, 99); b = r.pick([+String(a).split('').reverse().join(''), a - a % 10 + r.int(0, 9), r.int(10, 99)]); if (b === a || b < 10) b = a < 55 ? a + 9 : a - 9; }
    else { a = r.int(100, 999); b = r.pick([a - a % 100 + r.int(0, 99), a - a % 10 + r.int(0, 9), r.int(100, 999)]); if (b === a || b < 100) b = a < 550 ? a + 90 : a - 90; }
    const s = a < b ? '<' : '>', A = String(a), B = String(b), names = ['hundreds', 'tens', 'ones'].slice(3 - A.length), i = A.length === B.length ? [...A].findIndex((c, k) => c !== B[k]) : -1;
    const why = z === 0 ? `Count up from 1, and you reach ${Math.min(a, b)} before you reach ${Math.max(a, b)}, so ${Math.min(a, b)} is the smaller one.`
      : `Compare the digits from the left, because the left digit is worth the most. ${i ? `The ${names.slice(0, i).join(' and ')} match, so look at the ${names[i]}, where` : `In the ${names[0]},`} ${A[i]} is ${a < b ? 'less' : 'more'} than ${B[i]}.`;
    return q(`Which sign goes between them, < or >? {${a} ? ${b}}`, sign(s), why, `The sign < means "is less than" and > means "is greater than", so {${a} ${s} ${b}}.`);
  });

  group('Arithmetic');
  skill('add-small', 'Add within 20', 1, 'count-on', 'add-either-order', (r, z) => {
    if (z === 0) { const a = r.int(1, 8), b = r.int(1, 9 - a), hi = Math.max(a, b), lo = Math.min(a, b);
      return q(`What is {${a} + ${b}}?`, num(a + b), `You can add in either order, so start at the bigger number, ${hi}, and count on ${lo} more${lo > 1 ? `: ${Array.from({ length: lo }, (_, i) => hi + i + 1).join(', ')}` : ''}.`, `{${a} + ${b} = ${a + b}}`); }
    const a = r.int(6, 9), b = r.int(11 - a, 9), gap = 10 - a;
    if (z === 1) return q(`What is {${a} + ${b}}?`, num(a + b), `${a} needs ${gap} more to make 10, so split ${b} into ${gap} and ${b - gap}.`, `{${a} + ${gap} = 10}, and then {10 + ${b - gap} = ${a + b}}.`);
    return q(`What number goes in the gap? {${a} + n = ${a + b}}`, num(b), `Count up from ${a} to ${a + b} in two jumps. It takes ${gap} to reach 10, and ${a + b - 10} more to reach ${a + b}.`, `{${gap} + ${a + b - 10} = ${b}}, so the missing number is ${b}.`);
  });
  skill('subtract-small', 'Subtract within 20', 1, 'add-small', 'subtract-undoes-add', (r, z) => {
    if (z === 0) { const a = r.int(3, 10), b = r.int(1, a - 1);
      return q(`What is {${a} - ${b}}?`, num(a - b), `Start at ${a} and count back ${b}${b > 1 ? `: ${Array.from({ length: b }, (_, i) => a - i - 1).join(', ')}` : ''}.`, `{${a} - ${b} = ${a - b}}`); }
    const a = r.int(11, 18), b = r.int(a - 9, 9), down = a - 10;
    if (z === 1) return q(`What is {${a} - ${b}}?`, num(a - b), `Take away ${down} first to land on 10, which leaves {${b} - ${down} = ${b - down}} still to take away.`, `{10 - ${b - down} = ${a - b}}`);
    return q(`What number goes in the gap? {n - ${b} = ${a - b}}`, num(a), `Adding undoes subtracting, so put back the ${b} that was taken away.`, `{${a - b} + ${b} = ${a}}, so the missing number is ${a}.`);
  });
  const pieces = n => [...String(n)].map((d, i, a) => d * 10 ** (a.length - 1 - i)).filter(Boolean);
  skill('add', 'Add big numbers', 2, 'add-small place-value', '', (r, z) => {
    const a = by(z, r.int(12, 60), r.int(114, 889), r.int(1250, 8999)), b = by(z, r.int(11, 99 - a < 11 ? 11 : 99 - a), r.int(25, 989), r.int(1011, 9989)), p = pieces(b);
    let at = a; const sums = p.map(x => `{${at} + ${x} = ${at += x}}`);
    return q(`What is {${a} + ${b}}?`, num(a + b), p.length > 1 ? `Split ${b} into ${and(p)}, so you can add one place at a time.` : `${b} has only one digit that isn't zero, so add it in one go.`, `${and(sums)}.`);
  });
  skill('subtract', 'Subtract big numbers', 2, 'subtract-small add', '', (r, z) => {
    const b = by(z, r.int(11, 58), r.int(104, 689), r.int(1011, 6989)), a = b + by(z, r.int(11, 40), r.int(15, 300), r.int(111, 3000)), p = pieces(b);
    let at = a; const sums = p.map(x => `{${at} - ${x} = ${at -= x}}`);
    return q(`What is {${a} - ${b}}?`, num(a - b), p.length > 1 ? `Take away ${b} in parts, ${and(p)}, one place at a time.` : `${b} has only one digit that isn't zero, so take it away in one go.`, `${and(sums)}.`);
  });

  group('Measuring');
  skill('clock', 'Read a clock', 1, 'count-on', 'clock-hands', (r, z) => {
    const h = r.int(1, 12), m = by(z, r.pick([0, 30]), r.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]), r.int(0, 11) * 5 + r.int(1, 4)), five = Math.floor(m / 5), extra = m % 5, next = h % 12 + 1;
    return pic({ kind: 'clock', hour: h, minute: m }, q('What time does the clock show?', clock(h, m),
      `The short hand shows the hour. ${m ? `It's between the ${h} and the ${next}, and the hour is the number it has already passed, so the hour is ${h}.` : `It points straight at the ${h}, so the hour is ${h}.`}`,
      m === 0 ? 'The long hand shows the minutes. It points straight up at the 12, which means no minutes have passed.'
        : m < 5 ? `The long hand shows the minutes. It's ${m} small ${m === 1 ? 'mark' : 'marks'} past the 12, and each small mark is 1 minute, so that's ${m} ${m === 1 ? 'minute' : 'minutes'}.`
        : `The long hand shows the minutes, and each number it passes is 5 more minutes. It ${extra ? `has passed the ${five || 12}` : `points at the ${five}`}, which makes {${five} × 5 = ${five * 5}} minutes.${extra ? ` It's ${extra} small ${extra === 1 ? 'mark' : 'marks'} past that, and each small mark is 1 minute, so {${five * 5} + ${extra} = ${m}}.` : ''}`,
      `The time is ${h}:${String(m).padStart(2, '0')}.`));
  });
  const COINS = [['quarter', 25], ['dime', 10], ['nickel', 5], ['penny', 1]];
  const some = (n, name) => `${n} ${n === 1 ? name : name === 'penny' ? 'pennies' : name + 's'}`;
  skill('money', 'Count coins', 2, 'add count-on', 'coin-values', (r, z) => {
    const kinds = z === 0 ? r.pick([[1, 3], [2, 3], [1, 2]]) : [0, 1, 2, 3], counts = kinds.map(k => [COINS[k], r.int(1, k === 0 ? 3 : 4)]), bills = z === 2 ? r.int(1, 4) : 0, cents = counts.reduce((s, [[, v], n]) => s + v * n, 0);
    const has = and([...(bills ? [`${bills} one-dollar ${bills === 1 ? 'bill' : 'bills'}`] : []), ...counts.map(([[name], n]) => some(n, name))]), who = r.pick(NAMES);
    const worth = `A ${and(COINS.filter((_, k) => kinds.includes(k)).map(([name, v], i) => `${i ? 'a ' : ''}${name} is worth ${v} ${v === 1 ? 'cent' : 'cents'}`))}.`;
    const each = `${and(counts.map(([[name, v], n]) => `the ${n === 1 ? `${name} makes` : `${name === 'penny' ? 'pennies' : name + 's'} make`} {${n} × ${v} = ${n * v}}`))} cents.`.replace(/^t/, 'T');
    const sum = `{${counts.map(([[, v], n]) => n * v).join(' + ')} = ${cents}}`;
    return z < 2 ? q(`${who} has ${has}. How many cents is that?`, num(cents), worth, each, `${sum}, so it's ${cents} cents.`)
      : q(`${who} has ${has}. How much money is that, in dollars?`, cash(bills + cents / 100), worth, each, `${sum}, so the coins come to ${cents} cents.`, `100 cents make a dollar, so ${cents} cents is $${(cents / 100).toFixed(2)}, and with the ${bills === 1 ? 'bill' : `${bills} bills`} that's $${(bills + cents / 100).toFixed(2)}.`);
  });

  group('Geometry');
  const SHAPES = [['triangle', 3], ['square', 4], ['rectangle', 4], ['pentagon', 5], ['hexagon', 6], ['octagon', 8]];
  skill('shapes', 'Sides and corners', 1, 'count', 'polygon-names', (r, z) => {
    if (z === 0) { const n = r.int(3, 8);
      return pic({ kind: 'shape', sides: n }, q('How many sides does this shape have?', num(n), 'Pick one side to start from, then go around the shape and count each straight side once.', `You get back to where you started after ${n} sides, so it has ${n}.`)); }
    const [name, n] = r.pick(SHAPES), an = /^o/.test(name) ? 'an' : 'a';
    if (z === 1) { const part = r.pick(['sides', 'corners']);
      return q(`How many ${part} does ${an} ${name} have?`, num(n), `${an === 'an' ? 'An' : 'A'} ${name} is a flat shape with ${n} straight sides.`, part === 'sides' ? `So the answer is ${n}.` : `Two sides meet at every corner, so a shape has as many corners as sides, which here is ${n}.`); }
    let other; do other = r.pick(SHAPES); while (other[1] === n);
    const a = r.int(2, 4), b = r.int(2, 4), plural = s => s + 's';
    return q(`You draw ${a} ${plural(name)} and ${b} ${plural(other[0])}, and none of them touch. How many sides have you drawn in all?`, num(a * n + b * other[1]), `${an === 'an' ? 'An' : 'A'} ${name} has ${n} sides, so ${a} of them have {${a} × ${n} = ${a * n}}.`, `${/^o/.test(other[0]) ? 'An' : 'A'} ${other[0]} has ${other[1]} sides, so ${b} of them have {${b} × ${other[1]} = ${b * other[1]}}.`, `{${a * n} + ${b * other[1]} = ${a * n + b * other[1]}}`);
  });
};
