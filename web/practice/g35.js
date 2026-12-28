// Grades 3 to 5: times tables, multiplying and dividing big numbers, measuring, fractions, decimals, and graphs.
export default ({ group, skill, q, pic, num, dec, fraction, lowest, mixedNum, improper, sign, clock, tuple, by, big, and, gcd, tidy, frac, low, total, NAMES }) => {
  const pieces = n => [...String(n)].map((d, i, a) => d * 10 ** (a.length - 1 - i)).filter(Boolean);
  const factorsOf = n => Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0);

  group('Arithmetic');
  // A times table fact, worked from an easier one.
  const table = (a, b) => {
    const p = a * b, split = (x, y) => [`Split the ${a} groups into ${x} groups and ${y} ${y === 1 ? 'group' : 'groups'}, because those are easier to work out: {${x} × ${b} = ${x * b}} and {${y} × ${b} = ${y * b}}.`, `{${x * b} + ${y * b} = ${p}}`];
    if (a === 2) return [`2 groups of ${b} is {${b} + ${b} = ${p}}.`];
    if (a === 5) return [`You can multiply in either order, so count by 5s ${b} times: ${Array.from({ length: b }, (_, i) => 5 * i + 5).join(', ')}.`, `{5 × ${b} = ${p}}`];
    if (a === 10) return [`You can multiply in either order, so this is ${b} tens.`, `${b} tens is ${p}, so {10 × ${b} = ${p}}.`];
    if (a === 4 || a === 8) return [`${a} groups is ${a / 2} groups, doubled. Start with {${a / 2} × ${b} = ${p / 2}}.`, `Double it: {${p / 2} + ${p / 2} = ${p}}.`];
    if (a === 9) return [`9 groups is 10 groups with 1 group taken away. Start with {10 × ${b} = ${10 * b}}.`, `{${10 * b} - ${b} = ${p}}`];
    return split(...{ 3: [2, 1], 6: [5, 1], 7: [5, 2], 11: [10, 1], 12: [10, 2] }[a]);
  };
  skill('times-tables', 'Times tables', 3, 'add', 'multiply-groups multiply-either-order', (r, z) => {
    const a = r.pick(by(z, [2, 5, 10], [3, 4, 6], [7, 8, 9, 11, 12])), b = r.int(z === 2 ? 3 : 2, z === 2 ? 12 : 10), ask = q(`What is {${a} × ${b}}?${z ? '' : ` The picture shows ${a} rows of ${b} dots.`}`, num(a * b), `{${a} × ${b}} means ${a} groups of ${b}.`, ...table(a, b));
    return z ? ask : pic({ kind: 'dots', rows: Array(a).fill(b) }, ask);
  });
  skill('division-facts', 'Division facts', 3, 'times-tables', 'divide-undoes-multiply', (r, z) => {
    const b = r.pick(by(z, [2, 5, 10], [3, 4, 6], [7, 8, 9, 11, 12])), c = r.int(z === 2 ? 3 : 2, z === 2 ? 12 : 10), a = b * c;
    return z === 2 && r() < 0.4 ? q(`What number goes in the gap? {n × ${b} = ${a}}`, num(c), `Dividing undoes multiplying, so the missing number is {${a} ÷ ${b}}.`, `{${c} × ${b} = ${a}}, so the missing number is ${c}.`)
      : q(`What is {${a} ÷ ${b}}?`, num(c), `Dividing by ${b} asks how many ${b}s make ${a}, and the ${b} times table answers that.`, `{${b} × ${c} = ${a}}, so {${a} ÷ ${b} = ${c}}.`);
  });
  skill('multiply', 'Multiply by one digit', 4, 'times-tables place-value', 'multiply-in-parts', (r, z) => {
    const a = by(z, r.int(1, 3) * 10 + r.int(2, 9), r.int(1, 9) * 100 + r.int(0, 9) * 10 + r.int(1, 9), r.int(1, 8) * 1000 + r.int(11, 989)), b = r.int(z ? 3 : 2, z ? 9 : 5), p = pieces(a);
    return q(`What is {${a} × ${b}}?`, num(a * b), `Split ${a} into ${and(p)}, and multiply each part by ${b}. The parts add up to the whole answer.`, `${and(p.map(x => `{${x} × ${b} = ${x * b}}`))}.`, `{${p.map(x => x * b).join(' + ')} = ${a * b}}`);
  });
  skill('multiply-big', 'Multiply two-digit numbers', 4, 'multiply', 'multiply-in-parts', (r, z) => {
    if (z === 0) { const a = r.int(12, 49), t = r.int(2, 9);
      return q(`What is {${a} × ${t * 10}}?`, num(a * t * 10), `${t * 10} is {${t} × 10}, so multiply by ${t} first and by 10 after.`, `{${a} × ${t} = ${a * t}}`, `Multiplying by 10 moves every digit one place to the left, so {${a * t} × 10 = ${a * t * 10}}.`); }
    const a = z === 1 ? r.int(13, 98) : r.int(104, 989), b = r.int(1, 9) * 10 + r.int(1, 9), t = b % 10, h = b - t;
    return q(`What is {${a} × ${b}}?`, num(a * b, big(a * b)), `Split ${b} into ${h} and ${t}, and multiply ${a} by each part.`, `{${a} × ${h} = ${big(a * h)}} and {${a} × ${t} = ${a * t}}.`, `{${big(a * h)} + ${a * t} = ${big(a * b)}}`);
  });
  skill('divide', 'Divide with no remainder', 4, 'division-facts multiply-big subtract', 'divide-undoes-multiply', (r, z) => {
    const b = by(z, r.int(2, 8), r.int(3, 9), r.int(12, 35)), c = by(z, r.int(11, Math.floor(99 / b)), r.int(23, 120), r.int(21, 160)), a = b * c, p = pieces(c);
    if (p.length === 1) return q(`What is {${a} ÷ ${b}}?`, num(c), `Dividing by ${b} asks how many ${b}s make ${a}.`, `{${b} × ${c} = ${a}}, so {${a} ÷ ${b} = ${c}}.`);
    let left = a; const took = p.map(x => `{${b} × ${x} = ${b * x}}, which leaves {${left} - ${b * x} = ${left -= b * x}}`);
    return q(`What is {${a} ÷ ${b}}?`, num(c), `Take ${b}s out of ${a} in chunks that are easy to work out, and keep count of how many you've taken.`, ...took.map(t => `Take out ${t}.`), `Nothing is left, and you took out {${p.join(' + ')} = ${c}} of them, so {${a} ÷ ${b} = ${c}}.`);
  });
  skill('remainder', 'Divide with a remainder', 4, 'divide', 'remainder-smaller', (r, z) => {
    const b = by(z, r.int(2, 9), r.int(3, 12), r.int(13, 25)), c = by(z, r.int(2, 9), r.int(5, 60), r.int(11, 60)), m = r.int(1, b - 1), a = b * c + m, who = r.pick(NAMES);
    return q(`${who} packs ${a} apples into bags of ${b}. After filling as many bags as possible, how many apples are left over?`, num(m), `${c} full bags hold {${c} × ${b} = ${b * c}} apples. One more bag would need ${b * c + b}, which is more than ${a}.`, `{${a} - ${b * c} = ${m}}, so ${m} ${m === 1 ? 'apple is' : 'apples are'} left over. What's left over is always less than the size of one bag.`);
  });
  const coprime = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [5, 6], [3, 7], [4, 7], [5, 7], [7, 8], [5, 8], [7, 9]];
  skill('factors', 'Factors', 4, 'division-facts', 'factor-meaning', (r, z) => {
    if (z === 0) { const a = r.int(2, 9), b = r.int(2, 12), n = a * b;
      return q(`${a} is a factor of ${n}. Which number does it pair with to make ${n}?`, num(b), `A factor of ${n} is a number that divides ${n} with nothing left over, and its partner is the answer to that division.`, `{${n} ÷ ${a} = ${b}}, so the partner is ${b}.`); }
    if (z === 1) { let n; do n = r.int(12, 60); while (factorsOf(n).length < 4); const f = factorsOf(n), pairs = f.filter(k => k * k <= n).map(k => k * k === n ? `${k} with itself` : `${k} with ${n / k}`);
      return q(`How many factors does ${n} have? Count 1 and ${n} too.`, num(f.length), `Try 1, 2, 3, and so on. Keep each number that divides ${n} with nothing left over, along with its partner: ${and(pairs)}.`, `Once the two partners meet, you've found them all. ${f.length % 2 ? 'A number that pairs with itself counts once, so that' : 'That'} makes ${f.length} factors.`); }
    let n, p; do { p = r.pick([3, 7, 7, 11]); n = p * r.int(p, Math.floor(400 / p)); } while (factorsOf(n)[1] !== p);
    const tried = Array.from({ length: p - 2 }, (_, i) => i + 2);
    return q(`What's the smallest factor of ${n}, other than 1?`, num(p), `Try 2, 3, 4, and so on, and stop at the first number that divides ${n} with nothing left over.`, `Dividing ${n} by ${and(tried)} leaves ${and(tried.map(k => n % k))}${tried.length > 1 ? ', in that order' : ''}, so ${tried.length > 1 ? 'none of those is' : `${tried[0]} isn't`} a factor.`, `{${n} ÷ ${p} = ${n / p}} with nothing left over, so the smallest factor is ${p}.`);
  });
  skill('gcf', 'Greatest common factor', 5, 'factors', 'gcf-meaning', (r, z) => {
    const g = by(z, r.int(2, 6), r.int(2, 12), r.int(13, 60)), [m, n] = r.pick(z === 0 ? coprime.slice(0, 5) : z === 1 ? coprime.slice(5) : coprime), a = g * m, b = g * n, cut = [];
    for (let p = 2, u = a, v = b; p <= Math.min(u, v);) if (u % p === 0 && v % p === 0) cut.push([p, u /= p, v /= p]); else p++;
    return z < 2 ? q(`What is the greatest common factor of ${a} and ${b}?`, num(g), `The factors of ${a} are ${and(factorsOf(a))}.`, `The factors of ${b} are ${and(factorsOf(b))}.`, `The greatest common factor is the biggest number on both lists, which is ${g}.`)
      : q(`What is the greatest common factor of ${a} and ${b}?`, num(g), `The lists get long for numbers this big, so divide both numbers by anything that goes into both, and keep going until nothing does. ${cut.map(([p, u, v], i) => `${i ? 'Those both' : 'Both'} divide by ${p}, which leaves ${u} and ${v}.`).join(' ')}`,
        `${m} and ${n} share no factor bigger than 1, so stop there. ${cut.length > 1 ? `Multiply what you divided by: {${cut.map(c => c[0]).join(' × ')} = ${g}}.` : `You divided by ${g}.`}`, `Nothing bigger than ${g} divides both ${a} and ${b}, so the greatest common factor is ${g}.`);
  });
  skill('lcm', 'Least common multiple', 5, 'gcf', 'lcm-meaning', (r, z) => {
    let a, b, l; do { a = by(z, r.int(2, 6), r.int(7, 12), r.int(13, 30)); b = by(z, r.int(2, 6), r.int(4, 12), r.int(8, 30)); l = a * b / gcd(a, b); } while (a === b || l / Math.max(a, b) > 12 || (z && l === Math.max(a, b)));
    const hi = Math.max(a, b), lo = Math.min(a, b), listed = Array.from({ length: l / hi }, (_, i) => hi * (i + 1));
    return q(`What is the least common multiple of ${a} and ${b}?`, num(l), `The least common multiple is the smallest number that both ${a} and ${b} go into. Go through the multiples of ${hi}, and stop at the first one that ${lo} goes into as well: ${listed.join(', ')}.`, `{${l} ÷ ${lo} = ${l / lo}} with nothing left over, so the least common multiple is ${l}.`);
  });
  skill('order', 'Order of operations', 5, 'multiply divide', 'order-of-operations', (r, z) => {
    const a = r.int(2, 30), b = r.int(2, 12), c = r.int(2, 12), d = r.int(1, 20);
    if (z === 0) return r() < 0.5 ? q(`What is {${a} + ${b} × ${c}}?`, num(a + b * c), `Multiplying comes before adding, even when the adding is written first: {${b} × ${c} = ${b * c}}.`, `{${a} + ${b * c} = ${a + b * c}}`)
      : q(`What is {${b * c + a} - ${b} × ${c}}?`, num(a), `Multiplying comes before subtracting, even when the subtracting is written first: {${b} × ${c} = ${b * c}}.`, `{${b * c + a} - ${b * c} = ${a}}`);
    if (z === 1) return q(`What is {${a} + ${b} × ${c} - ${d}}?`, num(a + b * c - d), `Multiplying comes before adding and subtracting: {${b} × ${c} = ${b * c}}.`, `Adding and subtracting go from left to right: {${a} + ${b * c} = ${a + b * c}}, and then {${a + b * c} - ${d} = ${a + b * c - d}}.`);
    const e = r.int(2, 9), k = r.int(2, 9), s = b + c, v = a * s - k;
    return q(`What is {${a} × (${b} + ${c}) - ${e * k} ÷ ${e}}?`, num(v), `Brackets come first: {${b} + ${c} = ${s}}.`, `Multiplying and dividing come next: {${a} × ${s} = ${a * s}} and {${e * k} ÷ ${e} = ${k}}.`, `Subtracting comes last: {${a * s} - ${k} = ${v}}.`);
  });
  skill('round', 'Round numbers', 3, 'place-value', 'round-half-up', (r, z) => {
    const p = by(z, 10, r.pick([100, 1000]), r.pick([10000, 100000])), name = { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' }[p]; let n; do n = by(z, r.int(11, 989), r.int(1001, 99999), r.int(100001, 999999)); while (n % p === 0);
    const digit = Math.floor(n / (p / 10)) % 10, v = Math.floor((n + p / 2) / p) * p;
    return q(`Round ${big(n)} to the nearest ${name}.`, num(v, big(v)), `The digit that decides is the one just to the right of the ${name}s place, which is ${digit}.`, `${digit >= 5 ? `${digit} is 5 or more, so round up` : `${digit} is less than 5, so round down`} to ${big(v)}.`);
  });

  group('Measuring');
  const hm = (h, m) => `${(h - 1) % 12 + 1}:${String(m).padStart(2, '0')}`;
  skill('elapsed-time', 'How much time passes', 3, 'clock add', 'hour-60', (r, z) => {
    const h = r.int(1, 9);
    if (z === 0) { const m = r.int(0, 6) * 5, d = r.int(1, 5) * 5; return q(`It's ${hm(h, m)}. What time will it be in ${d} minutes?`, clock(h, m + d), `{${m} + ${d} = ${m + d}} minutes past the hour.`, `That's less than 60 minutes, so the hour stays at ${h}, and the time will be ${hm(h, m + d)}.`); }
    if (z === 1) { const m = r.int(7, 11) * 5, d = r.int(Math.ceil((60 - m) / 5), 11) * 5, s = m + d; return q(`It's ${hm(h, m)}. What time will it be in ${d} minutes?`, clock(h % 12 + 1, s - 60), `{${m} + ${d} = ${s}} minutes past ${h}.`, `An hour has 60 minutes, so ${s} minutes is 1 hour and {${s} - 60 = ${s - 60}} minutes.`, `The hour goes up by 1, so the time will be ${hm(h + 1, s - 60)}.`); }
    const m = r.int(1, 11) * 5, gap = r.int(1, 2), m2 = r.int(0, 11) * 5, mins = 60 - m + (gap - 1) * 60 + m2, what = r.pick(['A film', 'A train ride', 'A soccer practice', 'A class']);
    return q(`${what} starts at ${hm(h, m)} and ends at ${hm(h + gap, m2)}. How many minutes long is it?`, num(mins), `From ${hm(h, m)} to the next full hour, ${hm(h + 1, 0)}, is {60 - ${m} = ${60 - m}} minutes.`, gap > 1 ? `From ${hm(h + 1, 0)} to ${hm(h + 2, 0)} is 1 hour, which is 60 minutes.` : '', m2 ? `From ${hm(h + gap, 0)} to ${hm(h + gap, m2)} is ${m2} more.` : '', `{${[60 - m, ...(gap > 1 ? [60] : []), ...(m2 ? [m2] : [])].join(' + ')} = ${mins}}`.replace(/^\{(\d+) = \d+\}$/, 'So it lasts $1 minutes.'));
  });
  const UNITS = [['foot', 'feet', 'inches', 12], ['yard', 'yards', 'feet', 3], ['hour', 'hours', 'minutes', 60], ['minute', 'minutes', 'seconds', 60], ['meter', 'meters', 'centimeters', 100], ['kilometer', 'kilometers', 'meters', 1000], ['kilogram', 'kilograms', 'grams', 1000], ['week', 'weeks', 'days', 7]];
  skill('convert-units', 'Change units', 4, 'times-tables division-facts', 'unit-facts convert-units', (r, z) => {
    const [one, many, small, f] = r.pick(UNITS), n = r.int(2, 12), fact = `There are ${big(f)} ${small} in 1 ${one}.`;
    if (z === 0) return q(`How many ${small} are in ${n} ${many}?`, num(n * f), fact, `A smaller unit takes more of them to cover the same amount, so multiply: {${n} × ${f} = ${n * f}}.`);
    if (z === 1) return q(`How many ${many} is ${n * f} ${small}?`, num(n), fact, `A bigger unit takes fewer of them, so divide: {${n * f} ÷ ${f} = ${n}}.`);
    const m = r.int(1, Math.min(11, f - 1));
    return q(`How many ${small} are in ${n} ${many} and ${m} ${small}?`, num(n * f + m), fact, `A smaller unit takes more of them to cover the same amount, so multiply for the ${many}: {${n} × ${f} = ${n * f}}.`, `Add the ${m} more: {${n * f} + ${m} = ${n * f + m}}.`);
  });

  group('Geometry');
  skill('rectangle', 'Area and perimeter of rectangles', 4, 'multiply-big divide', 'rectangle-area perimeter-meaning divide-undoes-multiply', (r, z) => {
    const w = z ? r.int(3, 40) : r.int(2, 10), h = z ? r.int(3, 40) : r.int(2, 10), area = r() < 0.5;
    if (z < 2) return q(`A rectangular garden is ${w} feet wide and ${h} feet long. What's its ${area ? 'area in square feet' : 'perimeter in feet'}?`, num(area ? w * h : 2 * (w + h)), area ? 'The area of a rectangle is its width times its length.' : 'The perimeter is the distance all the way around, which is two widths and two lengths.', area ? `{${w} × ${h} = ${w * h}}` : `{${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}}`);
    return area ? q(`A rectangular garden has an area of ${w * h} square feet, and it's ${w} feet wide. How many feet long is it?`, num(h), 'The area of a rectangle is its width times its length, so the length is the area divided by the width.', `{${w * h} ÷ ${w} = ${h}}`)
      : q(`A rectangular garden has a perimeter of ${2 * (w + h)} feet, and it's ${w} feet wide. How many feet long is it?`, num(h), `The perimeter is two widths and two lengths. The two widths use up {2 × ${w} = ${2 * w}} feet.`, `That leaves {${2 * (w + h)} - ${2 * w} = ${2 * h}} feet for the two lengths, so one length is {${2 * h} ÷ 2 = ${h}}.`);
  });
  skill('box-volume', 'Volume of a box', 5, 'rectangle multiply', 'box-volume', (r, z) => {
    const a = z ? r.int(2, 20) : r.int(2, 6), b = z ? r.int(2, 20) : r.int(2, 6), c = z ? r.int(2, 20) : r.int(2, 6);
    return z < 2 ? q(`A box is ${a} centimeters long, ${b} centimeters wide, and ${c} centimeters tall. What's its volume in cubic centimeters?`, num(a * b * c), 'The volume of a box is its length times its width times its height.', `{${a} × ${b} = ${a * b}}, and then {${a * b} × ${c} = ${a * b * c}}.`)
      : q(`A box holds ${a * b * c} cubic centimeters. Its base is ${a} centimeters long and ${b} centimeters wide. How many centimeters tall is it?`, num(c), `The volume of a box is its length times its width times its height, and the base gives {${a} × ${b} = ${a * b}}.`, `The height is the volume divided by that: {${a * b * c} ÷ ${a * b} = ${c}}.`);
  });

  group('Fractions and decimals');
  const proper = (r, d) => { let n; do n = r.int(1, d - 1); while (gcd(n, d) > 1); return n; };
  const THINGS = [['pizza', 'slices', 'eats'], ['chocolate bar', 'pieces', 'eats'], ['cake', 'slices', 'gives away'], ['fence', 'panels', 'paints']];
  skill('fraction-parts', 'What a fraction is', 3, 'subtract-small', 'fraction-meaning', (r, z) => {
    if (z === 0) { const d = r.int(2, 8), k = r.int(1, d - 1);
      return pic({ kind: 'parts', of: d, shaded: k }, q('What fraction of the bar is shaded?', fraction(k, d, `${k}/${d}`), `The bar is cut into ${d} equal parts, and the bottom number of a fraction says how many equal parts make the whole, so ${d} goes on the bottom.`, `The top number says how many of those parts you're counting. ${k} ${k === 1 ? 'part is' : 'parts are'} shaded, so the fraction is {${k}/${d}}.`)); }
    if (z === 1) { const d = r.int(4, 12), k = r.int(1, d - 2), [thing, bits, does] = r.pick(THINGS), who = r.pick(NAMES);
      return q(`A ${thing} has ${d} equal ${bits}, and ${who} ${does} ${k} of them. What fraction of the ${thing} is left?`, fraction(d - k, d, `${d - k}/${d}`), `{${d} - ${k} = ${d - k}} ${bits} are left.`, `The whole ${thing} is ${d} equal ${bits}, so ${d} goes on the bottom, and the ${d - k} that are left go on top, which makes {${d - k}/${d}}.`); }
    const d = r.int(2, 6), k = d + proper(r, d) + d * r.int(0, 1);
    return pic({ kind: 'parts', of: d, shaded: k }, q(`Each bar is cut into ${d} equal parts. How much is shaded in all, as a fraction of one bar?`, fraction(k, d, `${k}/${d}`), `Each part is one of ${d} equal parts of a bar, so the bottom number is ${d}.`, `Count the shaded parts across all the bars. There are ${k}, which is more than one bar's worth, and the fraction is {${k}/${d}}.`));
  });
  skill('equivalent-fractions', 'Equal fractions', 4, 'fraction-parts division-facts', 'equal-fractions', (r, z) => {
    if (z === 2) { let b, k1, k2; do { b = r.int(2, 9); k1 = r.int(2, 6); k2 = r.int(2, 9); } while (k2 % k1 === 0 || k1 % k2 === 0); const a = proper(r, b);
      return q(`What number is n? {${a * k1}/${b * k1} = n/${b * k2}}`, num(a * k2), `${b * k1} doesn't go into ${b * k2} a whole number of times, so make {${a * k1}/${b * k1}} simpler first. Dividing its top and bottom by ${k1} gives {${a}/${b}}.`, `Now the bottom goes from ${b} to ${b * k2}, which is ${k2} times as big. Multiply the top by ${k2} as well, so the fraction stays equal: {${a} × ${k2} = ${a * k2}}.`, `{n = ${a * k2}}`); }
    const b = z ? r.int(3, 12) : r.int(2, 6), a = proper(r, b), k = z ? r.int(6, 12) : r.int(2, 5), top = z === 0 || r() < 0.5;
    return top ? q(`What number is n? {${a}/${b} = n/${b * k}}`, num(a * k), `The bottom went from ${b} to ${b * k}, which is ${k} times as big, because {${b} × ${k} = ${b * k}}.`, `Multiplying the top and the bottom by the same number gives an equal fraction, so multiply the top by ${k} as well: {${a} × ${k} = ${a * k}}.`, `{n = ${a * k}}`)
      : q(`What number is n? {${a}/${b} = ${a * k}/n}`, num(b * k), `The top went from ${a} to ${a * k}, which is ${k} times as big, because {${a} × ${k} = ${a * k}}.`, `Multiplying the top and the bottom by the same number gives an equal fraction, so multiply the bottom by ${k} as well: {${b} × ${k} = ${b * k}}.`, `{n = ${b * k}}`);
  });
  skill('simplify', 'Simplify a fraction', 4, 'equivalent-fractions factors', 'equal-fractions', (r, z) => {
    const d = by(z, r.int(2, 8), r.int(3, 15), r.int(5, 25)), n = proper(r, d), k = by(z, r.pick([2, 3, 5]), r.pick([4, 6, 7, 8, 9, 10, 11, 12]), r.int(13, 30));
    return q(`Write {${n * k}/${d * k}} in lowest terms.`, lowest(n, d), `The biggest number that divides both ${n * k} and ${d * k} is ${k}.`, `Dividing the top and the bottom by the same number gives an equal fraction, so divide both by ${k} to get {${frac(n, d)}}.`);
  });
  skill('compare-fractions', 'Compare fractions', 4, 'equivalent-fractions compare-numbers', 'compare-same-bottom compare-same-top equal-fractions', (r, z) => {
    const ask = (a, b, c, d) => `Which sign goes between them: <, >, or =? {${a}/${b} ? ${c}/${d}}`, s = (x, y) => x < y ? '<' : x > y ? '>' : '=', word = (x, y) => x < y ? 'less than' : x > y ? 'more than' : 'the same as';
    if (z === 0) { const d = r.int(3, 12);
      if (r() < 0.5) { const a = r.int(1, d - 1); let b; do b = r.int(1, d - 1); while (b === a);
        return q(ask(a, d, b, d), sign(s(a, b)), `The bottoms match, so the pieces are the same size, and you only have to compare how many pieces there are.`, `${a} ${a === 1 ? 'piece' : 'pieces'} is ${word(a, b)} ${b} ${b === 1 ? 'piece' : 'pieces'}, so {${a}/${d} ${s(a, b)} ${b}/${d}}.`); }
      const n = r.int(1, Math.min(5, d - 1)); let e; do e = r.int(n + 1, 12); while (e === d);
      return q(ask(n, d, n, e), sign(s(e, d)), `The tops match, so both have ${n} ${n === 1 ? 'piece' : 'pieces'}. What differs is the size of a piece: cutting a whole into more parts makes each part smaller.`, `A whole cut into ${Math.max(d, e)} has smaller pieces than one cut into ${Math.min(d, e)}, so {${n}/${d} ${s(e, d)} ${n}/${e}}.`); }
    if (z === 1) { const b = r.int(2, 8), a = r.int(1, b - 1), k = r.int(2, 5), c = Math.max(1, a * k + r.pick([-1, 0, 1]));
      return q(ask(a, b, c, b * k), sign(s(a * k, c)), `Give both the same bottom. Multiplying the top and bottom of {${a}/${b}} by ${k} gives the equal fraction {${a * k}/${b * k}}.`, `Now the bottoms match, and ${a * k === c ? 'the tops match too' : `${a * k} is ${word(a * k, c)} ${c}`}, so {${a}/${b} ${s(a * k, c)} ${c}/${b * k}}.`); }
    let b, d; do { b = r.int(3, 12); d = r.int(3, 12); } while (b === d || b % d === 0 || d % b === 0);
    const a = proper(r, b), l = b * d / gcd(b, d), x = a * l / b; let c = Math.round(a / b * d) + r.pick([0, 0, 1, -1]); c = Math.min(d - 1, Math.max(1, c)); const y = c * l / d;
    return q(ask(a, b, c, d), sign(s(x, y)), `Give both the same bottom. The smallest number that ${b} and ${d} both go into is ${l}, so {${a}/${b} = ${x}/${l}} and {${c}/${d} = ${y}/${l}}.`, `Now the bottoms match, and ${x === y ? 'the tops match too' : `${x} is ${word(x, y)} ${y}`}, so {${a}/${b} ${s(x, y)} ${c}/${d}}.`);
  });
  skill('mixed-numbers', 'Mixed numbers', 4, 'fraction-parts remainder', 'mixed-numbers', (r, z) => {
    const d = by(z, r.int(2, 6), r.int(2, 10), r.int(7, 12)), w = by(z, r.int(1, 4), r.int(1, 9), r.int(10, 25)), k = proper(r, d), n = w * d + k, up = z === 0 || (z === 2 && r() < 0.5);
    return up ? q(`Write {${n}/${d}} as a mixed number.`, mixedNum(n, d), `Every ${d} parts make 1 whole, so find how many ${d}s fit into ${n}. It's ${w}, because {${w} × ${d} = ${w * d}}.`, `That uses ${w * d} of the parts and leaves {${n} - ${w * d} = ${k}}, so the mixed number is {${w} ${k}/${d}}.`)
      : q(`Write {${w} ${k}/${d}} as one fraction.`, improper(n, d), `Each whole is ${d} parts of size {1/${d}}, so ${w} ${w === 1 ? 'whole is' : 'wholes are'} {${w} × ${d} = ${w * d}} parts.`, `Add the ${k} ${k === 1 ? 'part' : 'parts'} you already have: {${w * d} + ${k} = ${n}}, so the fraction is {${n}/${d}}.`);
  });
  const whole = (w, n, d) => `{${w} ${n}/${d} = ${w * d + n}/${d}}`;
  skill('add-like', 'Add fractions with the same bottom', 4, 'fraction-parts add mixed-numbers', 'add-same-bottom', (r, z) => {
    const d = by(z, r.int(3, 10), r.int(11, 60), r.int(3, 12));
    if (z === 2) { const a = proper(r, d), b = proper(r, d), u = r.int(1, 5), v = r.int(1, 5), x = u * d + a, y = v * d + b;
      return q(`What is {${u} ${a}/${d} + ${v} ${b}/${d}}?`, fraction(x + y, d), `Turn each mixed number into one fraction: ${whole(u, a, d)} and ${whole(v, b, d)}.`, `The bottoms match, so the pieces are the same size, and you add the tops: {${x} + ${y} = ${x + y}}, which gives {${x + y}/${d}}.`, low(x + y, d)); }
    const a = r.int(1, d - 2), b = r.int(1, d - 1 - a);
    return q(`What is {${a}/${d} + ${b}/${d}}?`, fraction(a + b, d), `The bottoms match, so the pieces are the same size, and you add the tops: {${a} + ${b} = ${a + b}}, which gives {${a + b}/${d}}.`, low(a + b, d));
  });
  const unlike = (r, op, z) => {
    let b, d, u = 0, v = 0;
    if (z === 0) { b = r.int(2, 6); d = b * r.int(2, 3); if (r() < 0.5) [b, d] = [d, b]; } else do { b = r.int(2, 12); d = r.int(2, 12); } while (b === d || (z === 1 && (b % d === 0 || d % b === 0)));
    let a = proper(r, b), c = proper(r, d);
    if (z === 2) { u = r.int(1, 4); v = r.int(1, 4); }
    if (op === '-' && (u * b + a) * d <= (v * d + c) * b) { [a, b, c, d, u, v] = [c, d, a, b, v, u]; if ((u * b + a) * d === (v * d + c) * b) u++; }
    const A = u * b + a, C = v * d + c, l = b * d / gcd(b, d), x = A * l / b, y = C * l / d, n = op === '+' ? x + y : x - y, show = (w, t, e) => w ? `${w} ${t}/${e}` : `${t}/${e}`;
    return q(`What is {${show(u, a, b)} ${op} ${show(v, c, d)}}?`, fraction(n, l), z === 2 ? `Turn each mixed number into one fraction: ${whole(u, a, b)} and ${whole(v, c, d)}.` : '',
      `You can only ${op === '+' ? 'add' : 'subtract'} pieces of the same size, so give both fractions the same bottom. The smallest number that ${b} and ${d} both go into is ${l}, and ${[[A, b, x], [C, d, y]].filter(f => f[1] !== l).map(([t, e, top]) => `{${t}/${e} = ${top}/${l}}`).join(' and ')}.`,
      `{${x} ${op} ${y} = ${n}}, which gives {${n}/${l}}.`, low(n, l));
  };
  skill('add-fractions', 'Add fractions with different bottoms', 5, 'add-like equivalent-fractions lcm', 'common-bottom equal-fractions', (r, z) => unlike(r, '+', z));
  skill('subtract-fractions', 'Subtract fractions', 5, 'add-fractions', 'common-bottom equal-fractions', (r, z) => unlike(r, '-', z));
  skill('multiply-fractions', 'Multiply fractions', 5, 'simplify mixed-numbers', 'multiply-fractions', (r, z) => {
    const b = r.int(2, 12), d = r.int(2, 12), a = proper(r, b), c = proper(r, d);
    if (z === 0) { const k = r.int(2, 9); return q(`What is {${k} × ${a}/${b}}?`, fraction(k * a, b), `${k} copies of {${a}/${b}} is ${k} times as many pieces of the same size, so multiply the top by ${k}: {${k} × ${a} = ${k * a}}, which gives {${k * a}/${b}}.`, low(k * a, b)); }
    if (z === 1) return q(`What is {${a}/${b} × ${c}/${d}}?`, fraction(a * c, b * d), `Multiply the tops, and multiply the bottoms: {${a} × ${c} = ${a * c}} and {${b} × ${d} = ${b * d}}, which gives {${a * c}/${b * d}}.`, low(a * c, b * d));
    const u = r.int(1, 3), v = r.int(1, 3), e = r.int(2, 6), f = r.int(2, 6), g = proper(r, e), h = proper(r, f), A = u * e + g, C = v * f + h;
    return q(`What is {${u} ${g}/${e} × ${v} ${h}/${f}}?`, fraction(A * C, e * f), `Turn each mixed number into one fraction: ${whole(u, g, e)} and ${whole(v, h, f)}.`, `Multiply the tops, and multiply the bottoms: {${A} × ${C} = ${A * C}} and {${e} × ${f} = ${e * f}}, which gives {${A * C}/${e * f}}.`, low(A * C, e * f));
  });
  skill('divide-fractions', 'Divide fractions', 5, 'multiply-fractions', 'divide-fractions', (r, z) => {
    const b = r.int(2, 12), d = r.int(2, 12), a = proper(r, b), c = proper(r, d);
    if (z === 0) { const k = r.int(2, 9); return r() < 0.5 ? q(`What is {${k} ÷ 1/${b}}?`, num(k * b), `Dividing by a fraction is the same as multiplying by that fraction turned upside down, and {1/${b}} upside down is ${b}.`, `{${k} × ${b} = ${k * b}}`)
      : q(`What is {1/${b} ÷ ${k}}?`, fraction(1, b * k), `Dividing by a number is the same as multiplying by 1 over that number, and ${k} becomes {1/${k}}.`, `{1/${b} × 1/${k} = 1/${b * k}}`); }
    if (z === 1) return q(`What is {${a}/${b} ÷ ${c}/${d}}?`, fraction(a * d, b * c), `Dividing by a fraction is the same as multiplying by that fraction turned upside down: {${a}/${b} × ${d}/${c} = ${a * d}/${b * c}}.`, low(a * d, b * c));
    let u, v, e, f, g, h, A, C; do { u = r.int(1, 3); v = r.int(1, 3); e = r.int(2, 6); f = r.int(2, 6); g = proper(r, e); h = proper(r, f); A = u * e + g; C = v * f + h; } while (A * f === C * e);
    return q(`What is {${u} ${g}/${e} ÷ ${v} ${h}/${f}}?`, fraction(A * f, e * C), `Turn each mixed number into one fraction: ${whole(u, g, e)} and ${whole(v, h, f)}.`, `Dividing by a fraction is the same as multiplying by that fraction turned upside down: {${A}/${e} × ${f}/${C} = ${A * f}/${e * C}}.`, low(A * f, e * C));
  });
  skill('decimal-fractions', 'Decimals and fractions', 4, 'fraction-parts place-value simplify', 'decimal-places', (r, z) => {
    if (z === 2) { const p = r.pick([10, 100, 100, 1000]); let k; do k = r.int(1, p - 1); while (k % 10 === 0 || gcd(k, p) === 1); const name = { 10: 'tenths', 100: 'hundredths', 1000: 'thousandths' }[p];
      return q(`Write ${k / p} as a fraction in lowest terms.`, lowest(k, p), `The last digit of ${k / p} is in the ${name} place, so it's ${k} ${name}, which is {${k}/${p}}.`, low(k, p)); }
    const p = z ? 100 : 10; let k; do k = r.int(1, z ? 399 : 49); while (k % 10 === 0);
    const name = z ? 'hundredths' : 'tenths', v = tidy(k / p), some = c => `${c} ${c === 1 ? name.slice(0, -1) : name}`;
    return q(`Write {${k}/${p}} as a decimal.`, dec(k / p), `The ${z ? 'second' : 'first'} place after the decimal point counts ${name}${k > p ? `, and every ${p} ${name} make 1 whole` : ''}.`, k > p ? `${k} ${name} is ${Math.floor(k / p)} ${Math.floor(k / p) === 1 ? 'whole' : 'wholes'} and ${some(k % p)}, which is written ${v}.` : z && k < 10 ? `${some(k)} needs a 0 in the tenths place to hold its spot, so it's written ${v}.` : `${some(k)} is written ${v}.`);
  });
  skill('compare-decimals', 'Compare decimals', 4, 'decimal-fractions compare-numbers', 'decimal-end-zeros compare-from-left', (r, z) => {
    const w = r.int(0, 9), digits = n => Array.from({ length: n }, (_, i) => r.int(i === n - 1 ? 1 : 0, 9)).join('');
    let a, b;
    if (z === 0) { a = digits(1); do b = digits(1); while (b === a); }
    else if (z === 1) { a = digits(1); b = r.pick([a, String(Math.max(1, a - 1)), digits(1)]) + digits(1); if (r() < 0.5) [a, b] = [b, a]; }
    else { a = digits(r.int(1, 2)); b = r() < 0.2 ? a + '0' : a.slice(0, r.int(1, a.length)) + r.pick(['0', '']) + digits(1); if (b.length === a.length) b += digits(1); if (r() < 0.5) [a, b] = [b, a]; }
    const len = Math.max(a.length, b.length), A = a.padEnd(len, '0'), B = b.padEnd(len, '0'), s = A < B ? '<' : A > B ? '>' : '=', i = [...A].findIndex((c, k) => c !== B[k]), names = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'], x = `${w}.${a}`, y = `${w}.${b}`;
    const pad = a.length === b.length ? '' : `Zeros at the end of a decimal don't change it, so write ${a.length < len ? x : y} as ${w}.${a.length < len ? A : B} to give both the same number of places.`;
    return q(`Which sign goes between them: <, >, or =? {${x} ? ${y}}`, sign(s), pad, s === '=' ? `Now every place matches, so {${x} = ${y}}.` : `Compare place by place from the left, because the left places are worth the most. The ${and(['ones', ...names.slice(0, i)])} match.`, s === '=' ? '' : `So look at the ${names[i]}, where ${A[i]} is ${A[i] < B[i] ? 'less' : 'more'} than ${B[i]}. That makes {${x} ${s} ${y}}.`);
  });
  skill('round-decimals', 'Round decimals', 5, 'round compare-decimals', 'round-half-up', (r, z) => {
    const [name, p, place] = [['whole number', 1000, 'ones'], ['tenth', 100, 'tenths'], ['hundredth', 10, 'hundredths']][z], k = r.int(1001, 99999), n = k % 10 ? k : k + 3, digit = Math.floor(n / (p / 10)) % 10, v = Math.floor((n + p / 2) / p) * p / 1000;
    return q(`Round ${tidy(n / 1000)} to the nearest ${name}.`, dec(v), `The digit that decides is the one just to the right of the ${place} place, which is ${digit}.`, `${digit >= 5 ? `${digit} is 5 or more, so round up` : `${digit} is less than 5, so round down`} to ${tidy(v)}.`);
  });
  skill('decimals', 'Add and subtract decimals', 5, 'add subtract decimal-fractions', 'line-up-points', (r, z) => {
    const p = by(z, 1, 2, r.pick([2, 3])), unit = 10 ** p, name = ['', 'tenths', 'hundredths', 'thousandths'][p], sub = r() < 0.5;
    let a = by(z, r.int(11, 99), r.int(105, 2999), r.int(2, 30) * unit / (r() < 0.5 ? 1 : 10) + (r() < 0.5 ? 0 : r.int(1, 9) * unit / 10)), b = by(z, r.int(11, 99), r.int(15, 2999), r.int(unit / 10 + 1, 3 * unit));
    if (z === 2 && b % 10 === 0) b += 7;
    if (sub && a <= b) a = b + by(z, r.int(2, 40), r.int(11, 900), r.int(1, 9) * unit / 10);
    const v = sub ? a - b : a + b, op = sub ? '-' : '+', x = tidy(a / unit), y = tidy(b / unit), padded = n => (n / unit).toFixed(p);
    return q(`What is {${x} ${op} ${y}}?`, dec(v / unit), `Line up the decimal points, so that ${name} sit under ${name}.${x.includes('.') && x.split('.')[1].length === p && y.split('.')[1]?.length === p ? '' : ` Writing zeros at the end gives both numbers ${p} places: ${padded(a)} and ${padded(b)}.`}`, `Counted in ${name}, that's {${a} ${op} ${b} = ${v}}.`, `${v} ${name} is ${tidy(v / unit)}.`);
  });
  skill('powers-of-ten', 'Multiply and divide by 10, 100, and 1000', 5, 'decimal-fractions multiply-big', 'times-ten-shift', (r, z) => {
    const e = r.int(1, 3), t = 10 ** e, places = `${e} ${e === 1 ? 'place' : 'places'}`;
    if (z === 2) { const whole = r() < 0.6, n = whole ? r.int(2, 9999) : r.int(11, 999), e2 = whole ? e : r.int(1, 2), t2 = 10 ** e2, x = whole ? n : n / 10, v = +(x / t2).toFixed(4);
      return q(`What is {${x} ÷ ${t2}}?`, dec(v), `Dividing by ${big(t2)} undoes multiplying by ${big(t2)}, so each digit moves ${e2} ${e2 === 1 ? 'place' : 'places'} the other way, to the right.`, `{${x} ÷ ${t2} = ${tidy(v)}}`); }
    const x = z ? r.int(101, 9999) / 100 : r.int(2, 999), v = +(x * t).toFixed(4);
    return q(`What is {${x} × ${t}}?`, dec(v), `Multiplying by ${big(t)} makes every digit worth ${big(t)} times as much, so each digit moves ${places} to the left${z ? '' : ', and zeros fill the empty places'}.`, `{${x} × ${t} = ${v}}`);
  });
  const product = (P, p) => { const exact = (P / 10 ** p).toFixed(p), short = tidy(P / 10 ** p); return exact === short ? short : `${exact}, which is the same as ${short}`; };
  skill('multiply-decimals', 'Multiply decimals', 5, 'decimals multiply-big powers-of-ten', 'multiply-decimal-places', (r, z) => {
    const nz = (lo, hi) => { let n; do n = r.int(lo, hi); while (n % 10 === 0); return n; };
    const a = by(z, nz(2, 49), nz(2, 39), nz(101, 999)), b = by(z, r.int(2, 9), nz(2, 39), nz(11, 49)), pa = z === 2 ? 2 : 1, pb = z ? 1 : 0, x = tidy(a / 10 ** pa), y = tidy(b / 10 ** pb), p = pa + pb, v = a * b / 10 ** p;
    return q(`What is {${x} × ${y}}?`, dec(v), `Leave the decimal points out at first, and multiply the whole numbers: {${a} × ${b} = ${a * b}}.`, `${x} has ${pa} ${pa === 1 ? 'digit' : 'digits'} after its point and ${y} has ${pb || 'none'}, so the answer has {${pa} + ${pb} = ${p}} ${p === 1 ? 'digit' : 'digits'} after its point.`, `Counting ${p} ${p === 1 ? 'place' : 'places'} in from the right of ${a * b} gives ${product(a * b, p)}.`);
  });
  skill('divide-decimals', 'Divide decimals', 5, 'multiply-decimals divide', 'divide-decimal-shift', (r, z) => {
    if (z === 0) { const b = r.int(2, 9), c = r.int(2, 30), a = b * c; if (a % 10 === 0) return q(`What is {${(a + b) / 10} ÷ ${b}}?`, dec((c + 1) / 10), `${(a + b) / 10} is ${a + b} tenths, so divide the tenths: {${a + b} ÷ ${b} = ${c + 1}}.`, `${c + 1} tenths is ${tidy((c + 1) / 10)}.`);
      return q(`What is {${a / 10} ÷ ${b}}?`, dec(c / 10), `${a / 10} is ${a} tenths, so divide the tenths: {${a} ÷ ${b} = ${c}}.`, `${c} tenths is ${tidy(c / 10)}.`); }
    if (z === 1) { let b; do b = r.int(2, 15); while (b % 10 === 0); const c = r.int(2, 40), a = b * c;
      return q(`What is {${tidy(a / 10)} ÷ ${b / 10}}?`, dec(c), `Multiply both numbers by 10, so that the number you divide by is whole. Both got 10 times as big, so the answer stays the same.`, `{${a} ÷ ${b} = ${c}}`); }
    let b; do b = r.int(11, 95); while (b % 10 === 0); const tenths = r() < 0.5, c = tenths ? r.int(11, 99) : r.int(2, 40), a = b * c;
    return tenths ? q(`What is {${tidy(a / 1000)} ÷ ${b / 100}}?`, dec(c / 10), `Multiply both numbers by 100, so that the number you divide by is whole. Both got 100 times as big, so the answer stays the same: {${tidy(a / 10)} ÷ ${b}}.`, `${tidy(a / 10)} is ${a} tenths, and {${a} ÷ ${b} = ${c}}.`, `${c} tenths is ${tidy(c / 10)}.`)
      : q(`What is {${tidy(a / 100)} ÷ ${b / 100}}?`, dec(c), `Multiply both numbers by 100, so that the number you divide by is whole. Both got 100 times as big, so the answer stays the same.`, `{${a} ÷ ${b} = ${c}}`);
  });

  group('Graphs');
  const CHARTS = [['Favorite fruit', ['Apples', 'Pears', 'Grapes', 'Plums'], 'how many students picked each fruit'], ['Pets at home', ['Dogs', 'Cats', 'Fish', 'Birds'], 'how many students have each pet'], ['Books borrowed', ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], 'how many books were borrowed each day'], ['Birds counted', ['Robins', 'Crows', 'Finches', 'Doves'], 'how many of each bird were counted']];
  skill('bar-graph', 'Read a bar graph', 3, 'count-on subtract', '', (r, z) => {
    const [title, labels, what] = r.pick(CHARTS), shows = `The bar graph shows ${what}.`, step = by(z, 1, r.pick([2, 5, 10]), r.pick([10, 20, 50])), unit = z === 2 ? step / 2 : step, values = r.mix(Array.from({ length: 9 }, (_, i) => i + 1)).slice(0, 4).map(k => (z === 2 ? k + r.int(1, 8) : k) * unit);
    const i = r.int(0, 3); let j; do j = r.int(0, 3); while (j === i);
    const [hi, lo] = values[i] > values[j] ? [i, j] : [j, i], name = k => /day$/.test(labels[k]) ? labels[k] : labels[k].toLowerCase(), picture = { kind: 'bars', title, labels, values, step };
    const scale = step === 1 ? '' : `The numbers up the side go up by ${step} from one line to the next${z === 2 ? `, so a bar that stops halfway between two lines is ${step / 2} more than the lower line` : ''}.`;
    if (z === 0) return pic(picture, q(`${shows} What number does the bar for ${name(i)} reach?`, num(values[i]), `Find the bar for ${name(i)}, and follow its top across to the numbers up the side.`, `It lines up with ${values[i]}.`));
    if (z === 1) return pic(picture, q(`${shows} How much higher is the number for ${name(hi)} than for ${name(lo)}?`, num(values[hi] - values[lo]), scale, `The bar for ${name(hi)} reaches ${values[hi]}, and the bar for ${name(lo)} reaches ${values[lo]}.`, `{${values[hi]} - ${values[lo]} = ${values[hi] - values[lo]}}`));
    return pic(picture, q(`${shows} What do all four bars add up to?`, num(total(values)), scale, `The bars reach ${and(values)}.`, `{${values.join(' + ')} = ${total(values)}}`));
  });
  skill('coordinates', 'Points on a grid', 5, 'count-on', 'coordinates-order', (r, z) => {
    const order = 'The first number says how far across a point is, and the second says how far up.';
    if (z === 1) { const x = r.int(1, 8), y = r.int(1, 8), dx = r.nz(-x, 9 - x), dy = r.nz(-y, 9 - y);
      return q(`You start at {(${x}, ${y})}. You go ${Math.abs(dx)} to the ${dx > 0 ? 'right' : 'left'} and ${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}. Where are you now?`, tuple(x + dx, y + dy), `${order} Going ${dx > 0 ? 'right adds to' : 'left takes away from'} the first, and going ${dy > 0 ? 'up adds to' : 'down takes away from'} the second.`, `{${x} ${dx > 0 ? '+' : '-'} ${Math.abs(dx)} = ${x + dx}} and {${y} ${dy > 0 ? '+' : '-'} ${Math.abs(dy)} = ${y + dy}}, so you're at {(${x + dx}, ${y + dy})}.`); }
    if (z === 2) { const d = r.int(2, 7), a = r.int(1, 9 - d), k = r.int(1, 9), flat = r() < 0.5, p = flat ? [a, k] : [k, a], s = flat ? [a + d, k] : [k, a + d];
      return pic({ kind: 'grid', lo: 0, hi: 10, points: [[...p, 'P'], [...s, 'Q']] }, q('How many squares apart are points P and Q?', num(d), `${order} So P is at {(${p[0]}, ${p[1]})} and Q is at {(${s[0]}, ${s[1]})}.`, `Their ${flat ? 'second' : 'first'} numbers match, so one is straight ${flat ? 'across from' : 'above'} the other, and the gap is between the ${flat ? 'first' : 'second'} numbers: {${a + d} - ${a} = ${d}}.`)); }
    const x = r.int(1, 9), y = r.int(1, 9);
    return pic({ kind: 'grid', lo: 0, hi: 10, points: [[x, y, 'P']] }, q('What are the coordinates of point P?', tuple(x, y), `Start where the two thick lines cross, which is the point {(0, 0)}. P is ${x} to the right of there, so its first number is ${x}.`, `P is ${y} up, so its second number is ${y}.`, `The across number always goes first, so P is at {(${x}, ${y})}.`));
  });
};
