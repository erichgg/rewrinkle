// Grades 6 to 8: ratios, percents, negative numbers, expressions and equations, exponents, lines, shapes, and chance.
export default ({ group, skill, q, pic, num, dec, cash, percent, fraction, piNum, root, surd, expr, tuple, ineq, sign, ratio, sci, by, big, and, an, gcd, tidy, money, par, frac, low, plus, poly, total, sorted, list, NAMES }) => {
  const coprime = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [5, 6], [3, 7], [4, 7], [5, 7], [7, 8], [5, 8], [7, 9]];
  const proper = (r, d) => { let n; do n = r.int(1, d - 1); while (gcd(n, d) > 1); return n; };

  group('Ratios and percents');
  skill('ratios', 'Ratios', 6, 'simplify gcf', 'equal-ratios', (r, z) => {
    const [m, n] = r.mix(r.pick(coprime)), k = r.int(2, 9);
    if (z === 0) return q(`A bag has ${m * k} red marbles and ${n * k} blue marbles. What's the ratio of red to blue, in lowest terms?`, ratio(m, n), `The ratio of red to blue is ${m * k}:${n * k}, with the red number first because red was named first.`, `Dividing both parts of a ratio by the same number gives an equal ratio. Both parts divide by ${k}: {${m * k} ÷ ${k} = ${m}} and {${n * k} ÷ ${k} = ${n}}.`, `The ratio in lowest terms is ${m}:${n}.`);
    if (z === 1) return q(`A recipe uses ${m} cups of flour for every ${n} eggs. How many cups of flour go with ${n * k} eggs?`, num(m * k), `{${n * k} ÷ ${n} = ${k}}, so this is the recipe made ${k} times over.`, `Multiply the flour by ${k} as well, so the ratio stays the same: {${m} × ${k} = ${m * k}}.`);
    return q(`Green paint is mixed from ${m} parts blue to ${n} parts yellow. How many liters of blue are in ${(m + n) * k} liters of green?`, num(m * k), `Every {${m} + ${n} = ${m + n}} parts of green hold ${m} parts of blue.`, `{${(m + n) * k} ÷ ${m + n} = ${k}}, so each part is ${k} liters.`, `Blue is ${m} of those parts: {${m} × ${k} = ${m * k}}.`);
  });
  skill('unit-rate', 'Rates and unit prices', 6, 'divide-decimals ratios', 'unit-rate', (r, z) => {
    if (z === 2) { const s = r.int(15, 35) * 2, t = r.int(1, 4) + 0.5, t2 = r.int(2, 9);
      return q(`A car goes ${s * t} miles in ${t} hours. At the same speed, how many miles does it go in ${t2} hours?`, num(s * t2), `Speed is the distance for one hour, which is the distance divided by the time: {${s * t} ÷ ${t} = ${s}} miles each hour.`, `In ${t2} hours it goes {${s} × ${t2} = ${s * t2}} miles.`); }
    const n = r.int(3, 12), each = z ? r.int(3, 48) / 4 : r.int(2, 9), m = r.int(13, 30), thing = r.pick(['notebooks', 'pens', 'tickets', 'plants']);
    return z === 0 ? q(`${n} ${thing} cost ${money(n * each)}. At the same price each, what does 1 cost?`, cash(each), `The price of one is the total divided by how many there are.`, `{${n * each} ÷ ${n} = ${each}}, so one costs ${money(each)}.`)
      : q(`${n} ${thing} cost ${money(n * each)}. At the same price each, what do ${m} cost?`, cash(m * each), `The price of one is the total divided by how many there are: {${n * each} ÷ ${n} = ${each}}.`, `{${m} × ${each} = ${m * each}}, so ${m} cost ${money(m * each)}.`);
  });
  skill('to-percent', 'Turn a fraction into a percent', 6, 'equivalent-fractions divide-decimals', 'percent-meaning', (r, z) => {
    if (z === 0) { const d = r.pick([2, 4, 5, 10, 20, 25, 50]), n = r.int(1, d - 1), k = 100 / d;
      return q(`What percent is ${n} out of ${d}?`, percent(n * k), `Percent means "out of 100", so turn {${n}/${d}} into an equal fraction with 100 on the bottom.`, `{${d} × ${k} = 100}, so multiply the top by ${k} as well: {${n} × ${k} = ${n * k}}.`, `${n * k} out of 100 is ${n * k}%.`); }
    // Middle: a whole percent hiding behind a bottom number that doesn't go into 100. Hard: a percent with a decimal, or more than 100.
    const d = z === 1 ? r.pick([4, 5, 10, 20, 25]) : r.pick([8, 16, 40, 80, 125, 4, 5, 8]), over = z === 2 && d < 8, n = over ? d + proper(r, d) : proper(r, d), v = n * 100 / d; let k; do k = z === 1 ? r.int(2, 12) : r.int(1, 3); while (z === 1 && 100 % (d * k) === 0);
    return q(`What percent is ${n * k} out of ${d * k}?`, percent(v), `Percent means "out of 100". Divide the part by the whole, and multiply by 100 to say it as so many out of 100.`, `{${n * k} ÷ ${d * k} × 100 = ${tidy(v)}}, so it's ${tidy(v)}%.${over ? ' The part is bigger than the whole, so the percent is more than 100.' : ''}`);
  });
  skill('percent-of', 'Find a percent of a number', 6, 'to-percent multiply-decimals', 'percent-meaning', (r, z) => {
    if (z === 0) { const [p, k, word] = r.pick([[10, 10, 'a tenth'], [20, 5, 'a fifth'], [25, 4, 'a quarter'], [50, 2, 'a half']]), n = r.int(1, 30) * 20;
      return q(`What is ${p}% of ${n}?`, num(n / k), `${p}% means ${p} out of 100, which is the same as ${word}, because {${p} × ${k} = 100}.`, `{${n} ÷ ${k} = ${n / k}}`); }
    if (z === 1) { const p = r.pick([5, 15, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85, 90, 95]), n = r.int(2, 60) * 20, v = p * n / 100;
      return q(`What is ${p}% of ${n}?`, num(v), `10% is a tenth, so 10% of ${n} is {${n} ÷ 10 = ${n / 10}}, and 5% is half of that, which is ${n / 20}.`, `${p}% is ${p / 5} times 5%: {${p / 5} × ${n / 20} = ${v}}.`); }
    let p; do p = r() < 0.3 ? r.int(11, 25) * 10 : r.int(3, 97); while (p % 5 === 0 && p < 100); const n = r.int(2, 80) * 5, v = p * n / 100;
    return q(`What is ${p}% of ${n}?`, num(v), `${p}% means ${p} out of 100, so multiply by {${p}/100}, which is ${p % 100 ? 'the decimal ' : ''}${p / 100}.`, `{${p / 100} × ${n} = ${tidy(v)}}`);
  });
  skill('discount', 'Sale prices and tips', 7, 'percent-of decimals', 'percent-meaning', (r, z) => {
    if (z === 2) { const price = r.int(1, 20) * 20, p = r.pick([10, 20, 25, 30, 40, 50]), t = r.pick([5, 10]), off = price * p / 100, sale = price - off, tax = sale * t / 100;
      return q(`A coat costs ${money(price)} and it's ${p}% off. Then ${t}% sales tax is added to the sale price. What do you pay?`, cash(sale + tax), `${p}% of ${price} is {${price} × ${p} ÷ 100 = ${off}}, so the sale price is {${price} - ${off} = ${sale}}.`, `The tax is ${t}% of the sale price, not of the first price: {${sale} × ${t} ÷ 100 = ${tidy(tax)}}.`, `{${sale} + ${tidy(tax)} = ${tidy(sale + tax)}}, so you pay ${money(sale + tax)}.`); }
    const tip = z === 1 && r() < 0.5, p = z === 0 ? r.pick([10, 20, 25, 50]) : tip ? r.pick([10, 15, 18, 20, 22, 25]) : r.pick([5, 15, 30, 35, 40, 45, 60, 65, 70]), price = z === 0 ? r.int(1, 12) * 20 : tip ? r.int(12, 180) : r.int(3, 60) * 4, part = price * p / 100, v = tip ? price + part : price - part;
    return q(tip ? `A meal costs ${money(price)}. You add ${an(p)} ${p}% tip. What do you pay in total?` : `A jacket costs ${money(price)} and it's ${p}% off. What's the sale price?`, cash(v), `${p}% of ${price} is {${price} × ${p} ÷ 100 = ${tidy(part)}}.`, `${tip ? 'A tip is added on' : 'A discount comes off'}: {${price} ${tip ? '+' : '-'} ${tidy(part)} = ${tidy(v)}}, so ${tip ? 'you pay' : 'the sale price is'} ${money(v)}.`);
  });
  skill('percent-change', 'Percent change', 7, 'percent-of', 'percent-change', (r, z) => {
    const up = r() < 0.5, from = z === 0 ? r.int(1, 10) * 20 : r.int(2, 40) * 20, p = z === 0 ? r.pick(up ? [10, 20, 25, 50, 100] : [10, 20, 25, 50]) : r.pick([5, 15, 30, 35, 40, 45, 60, 65, 70, 75]), to = from + (up ? 1 : -1) * from * p / 100, diff = Math.abs(to - from);
    if (z < 2) return q(`A price goes from $${from} to $${to}. What's the percent ${up ? 'increase' : 'decrease'}?`, percent(p), `The price changed by {${up ? `${to} - ${from}` : `${from} - ${to}`} = ${diff}} dollars.`, `Percent change compares the change with the price it began at, so divide by ${from}, not by ${to}: {${diff} ÷ ${from} × 100 = ${p}}.`, `That's ${up ? 'an increase' : 'a decrease'} of ${p}%.`);
    const now = up ? 100 + p : 100 - p;
    return q(`After a ${p}% ${up ? 'increase' : 'decrease'}, a price is $${tidy(to)}. What was it before?`, cash(from), `The old price is 100% of itself, so after a ${p}% ${up ? 'increase' : 'decrease'} the new price is {100 ${up ? '+' : '-'} ${p} = ${now}}% of the old one, which is the old price times ${now / 100}.`, `Undo that by dividing: {${tidy(to)} ÷ ${now / 100} = ${from}}, so it was ${money(from)}.`);
  });

  group('Negative numbers');
  skill('compare-signed', 'Compare negative numbers', 6, 'compare-decimals', 'number-line-order', (r, z) => {
    const line = 'On a number line, numbers get smaller as you go left, and negative numbers sit to the left of zero.';
    if (z === 2) { const d = r.pick([2, 4, 5, 8, 10]), n = proper(r, d), v = n / d, w = +(v + r.pick(v > 0.1 ? [0, 0.05, -0.05, 0.1, -0.1, 0.01] : [0, 0.05, 0.1, 0.01])).toFixed(3), s = -v < -w ? '<' : -v > -w ? '>' : '=';
      return q(`Which sign goes between them: <, >, or =? {-${n}/${d} ? -${w}}`, sign(s), `Turn the fraction into a decimal, so both are written the same way: {${n} ÷ ${d} = ${v}}.`, s === '=' ? `Both are the same distance from zero on the same side, so {-${n}/${d} = -${w}}.` : `${line} Both are negative, so the one further from zero is further left. ${Math.max(v, w)} is further from zero than ${Math.min(v, w)}, so {-${n}/${d} ${s} -${w}}.`); }
    const f = z ? 10 : 1; let a, b; do { a = r.int(-20 * f, 20 * f) / f; b = r.int(-20 * f, 20 * f) / f; } while (a === b || (a > 0 && b > 0) || a === 0 || b === 0);
    const s = a < b ? '<' : '>';
    return q(`Which sign goes between them, < or >? {${a} ? ${b}}`, sign(s), line, a < 0 && b < 0 ? `Both are negative, so the one further from zero is further left. {${a}} is ${-a} away from zero and {${b}} is ${-b} away, so {${a} ${s} ${b}}.` : `{${Math.min(a, b)}} is negative and ${Math.max(a, b)} is positive, so {${Math.min(a, b)}} is further left, and {${a} ${s} ${b}}.`);
  });
  skill('absolute-value', 'Absolute value', 6, 'compare-signed', 'absolute-value', (r, z) => {
    const what = 'The bars ask for the absolute value, which is how far a number is from zero. A distance is never negative.';
    if (z === 0) { const n = r.nz(-40, 40); return q(`What is {|${n}|}?`, num(Math.abs(n)), what, `{${n}} is ${Math.abs(n)} away from zero, so {|${n}| = ${Math.abs(n)}}.`); }
    if (z === 1) { const a = r.int(2, 40), b = r.int(2, 40); return q(`What is {|${-a}| + |${b}|}?`, num(a + b), `${what} So {|${-a}| = ${a}} and {|${b}| = ${b}}.`, `{${a} + ${b} = ${a + b}}`); }
    const b = -r.int(2, 12), c = r.int(2, 5), a = c * b - r.int(1, 20), v = -a - c * -b; // never below zero, which is the next grade's work
    return q(`What is {|${a}| - ${c} × |${b}|}?`, num(v), `${what} So {|${a}| = ${-a}} and {|${b}| = ${-b}}.`, `Multiplying comes before subtracting: {${c} × ${-b} = ${c * -b}}.`, `{${-a} - ${c * -b} = ${v}}`);
  });
  skill('signed-add', 'Add and subtract negative numbers', 7, 'absolute-value decimals', 'subtract-negative', (r, z) => {
    const f = z === 2 ? 10 : 1; let a, b; do { a = -r.int(2, z ? 60 : 9) / f; b = (z ? r.nz(-40, 40) : r.int(1, 12)) / f; } while (z === 2 && Number.isInteger(a) && Number.isInteger(b));
    const sub = z > 0 && r() < 0.5, v = +(sub ? a - b : a + b).toFixed(1), add = sub ? -b : b;
    return q(`What is {${a} ${sub ? '-' : '+'} ${par(b)}}?`, num(v), sub ? `Subtracting a number is the same as adding its opposite, so subtracting {${b}} is the same as adding {${-b}}.` : '', `Start at {${a}} on the number line. Adding a ${add < 0 ? 'negative number moves left' : 'positive number moves right'}, so move ${Math.abs(add)} to the ${add < 0 ? 'left' : 'right'}.`, `{${a} ${plus(add)} = ${v}}`);
  });
  skill('signed-multiply', 'Multiply and divide negative numbers', 7, 'signed-add times-tables division-facts', 'sign-rules', (r, z) => {
    const rule = 'When you multiply or divide two numbers, matching signs give a positive answer and different signs give a negative one.';
    if (z === 2) { const a = r.nz(-6, 6), b = r.nz(-6, 6), c = -r.int(2, 6), fs = [a, b, c].map(x => Math.abs(x) === 1 ? x * 2 : x), p = fs[0] * fs[1] * fs[2], neg = fs.filter(x => x < 0).length;
      return q(`What is {${fs[0]} × ${par(fs[1])} × ${par(fs[2])}}?`, num(p), `Multiply the sizes first, without the signs: {${fs.map(Math.abs).join(' × ')} = ${Math.abs(p)}}.`, `${rule} There ${neg === 1 ? 'is 1 negative number' : `are ${neg} negative numbers`} here, and each pair of negatives makes a positive, so ${neg % 2 ? 'one is left over and the answer is negative' : 'none is left over and the answer is positive'}: {${p}}.`); }
    // Easy starts with a negative number and multiplies. Middle divides, or multiplies with the positive number first.
    const div = z === 1 && r() < 0.5, a = z === 1 && !div ? r.int(2, 12) : -r.int(2, z ? 12 : 9), b = z === 1 && !div ? -r.int(2, 12) : r.pick([1, -1]) * r.int(2, z ? 12 : 9), p = a * b;
    return div ? q(`What is {${p} ÷ ${par(a)}}?`, num(b), `Divide the sizes first, without the signs: {${Math.abs(p)} ÷ ${-a} = ${Math.abs(b)}}.`, `${rule} Here the signs ${p < 0 ? 'match' : 'differ'}, so the answer is {${b}}.`)
      : q(`What is {${a} × ${par(b)}}?`, num(p), `Multiply the sizes first, without the signs: {${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(p)}}.`, `${rule} Here the signs ${p > 0 ? 'match' : 'differ'}, so the answer is {${p}}.`);
  });

  group('Algebra');
  skill('evaluate', 'Put a number into an expression', 6, 'order', 'substitute', (r, z) => {
    const a = r.int(2, 9), b = r.int(1, 12), x = r.int(2, 9), next = 'A number written right next to a letter means multiply.';
    if (z === 0) return q(`What is {${a}x + ${b}} when {x = ${x}}?`, num(a * x + b), `Put ${x} in place of x. ${next} So {${a}x} is {${a} × ${x} = ${a * x}}.`, `{${a * x} + ${b} = ${a * x + b}}`);
    if (z === 1) return r() < 0.5 ? q(`What is {${a}(x + ${b})} when {x = ${x}}?`, num(a * (x + b)), `Put ${x} in place of x. Brackets come first: {${x} + ${b} = ${x + b}}.`, `A number written right next to a bracket means multiply: {${a} × ${x + b} = ${a * (x + b)}}.`)
      : q(`What is {${a}x^2 + ${b}} when {x = ${x}}?`, num(a * x * x + b), `Put ${x} in place of x. A power comes before multiplying, and {x^2} means x times x: {${x} × ${x} = ${x * x}}.`, `${next} {${a} × ${x * x} = ${a * x * x}}`, `{${a * x * x} + ${b} = ${a * x * x + b}}`);
    const c = r.int(2, 9), y = r.int(2, 9), minus = r() < 0.5 && a * x > c * y, v = minus ? a * x - c * y : a * x + c * y;
    return q(`What is {${a}x ${minus ? '-' : '+'} ${c}y} when {x = ${x}} and {y = ${y}}?`, num(v), `Put each number in place of its letter. ${next}`, `{${a} × ${x} = ${a * x}} and {${c} × ${y} = ${c * y}}.`, `{${a * x} ${minus ? '-' : '+'} ${c * y} = ${v}}`);
  });
  skill('like-terms', 'Collect like terms', 6, 'evaluate', 'like-terms distribute', (r, z) => {
    const a = r.int(2, 9), b = r.int(2, 9), term = c => c < 0 ? `- ${poly([-c, 0])}` : `+ ${poly([c, 0])}`, why = 'Terms with the same letter to the same power are counts of the same thing, so they can be added or subtracted.';
    if (z === 0) { const sub = r() < 0.5 && a !== b, hi = Math.max(a, b), lo = Math.min(a, b);
      return sub ? q(`Simplify: {${hi}x - ${lo}x}`, expr(poly([hi - lo, 0]), 'flat'), `${why} ${hi} copies of x take away ${lo} copies of x leaves ${hi - lo} ${hi - lo === 1 ? 'copy' : 'copies'} of x.`, `{${hi}x - ${lo}x = ${poly([hi - lo, 0])}}`)
        : q(`Simplify: {${a}x + ${b}x}`, expr(`${a + b}x`, 'flat'), `${why} ${a} copies of x and ${b} copies of x make ${a + b} copies of x.`, `{${a}x + ${b}x = ${a + b}x}`); }
    if (z === 1) { const c = r.int(2, 12), e = r.nz(1 - a, 8), d = r.nz(1 - c, 12), m = a + e, n = c + d, out = poly([m, n]);
      return q(`Simplify: {${a}x + ${c} ${term(e)} ${plus(d)}}`, expr(out, 'flat'), `${why} Put the x terms together, and the plain numbers together.`, `{${a}x ${term(e)} = ${poly([m, 0])}} and {${c} ${plus(d)} = ${n}}.`, `So it's {${out}}.`); }
    const c = r.int(1, 9), d = r.nz(-3, 9), e = r.nz(-Math.min(9, a * c - 1), 9), m = a * b + d, n = a * c + e, out = poly([m, n]);
    return q(`Simplify: {${a}(${b}x + ${c}) ${term(d)} ${plus(e)}}`, expr(out, 'flat'), `Multiply out the bracket first. The number outside multiplies every term inside: {${a}(${b}x + ${c}) = ${a * b}x + ${a * c}}.`, `${why} {${a * b}x ${term(d)} = ${poly([m, 0])}} and {${a * c} ${plus(e)} = ${n}}.`, `So it's {${out}}.`);
  });
  skill('distribute', 'Multiply out brackets', 7, 'like-terms signed-multiply', 'distribute like-terms', (r, z) => {
    // Middle always has a negative number in it, so it never repeats an easy one.
    const b = r.int(2, 9); let c, k0; do { c = z ? r.nz(-12, 12) : r.int(1, 12); k0 = z ? r.nz(-9, 9) : r.int(2, 9); } while (z === 1 && c > 0 && k0 > 0); const k = Math.abs(k0) === 1 ? 2 * k0 : k0;
    if (z === 2 && r() < 0.5) { const a = r.int(2, 9), term = v => v < 0 ? `- ${poly([-v, 0])}` : `+ ${poly([v, 0])}`; let d, e, m, n; do { d = r.int(1, 6); e = r.nz(-9, 9); m = a * b - d; n = a * c - e; } while (!m || !n);
      const out = poly([m, n]);
      return q(`Multiply out and simplify: {${a}(${poly([b, c])}) - (${poly([d, e])})}`, expr(out, 'flat'), `Multiply out the first bracket: {${a}(${poly([b, c])}) = ${poly([a * b, a * c])}}.`, `The minus sign in front of the second bracket changes the sign of everything inside it: {-(${poly([d, e])}) = ${poly([-d, -e])}}.`, `Put the x terms together, and the plain numbers together: {${a * b}x ${term(-d)} = ${poly([m, 0])}} and {${a * c} ${plus(-e)} = ${n}}.`, `So it's {${out}}.`); }
    if (z === 2) { const out = poly([k * b, k * c, 0]);
      return q(`Multiply out: {${k}x(${poly([b, c])})}`, expr(out, 'flat'), `Multiply each term inside the brackets by {${k}x}.`, `{${k}x × ${b}x = ${k * b}x^2}, because x times x is {x^2}, and {${k}x × ${par(c)} = ${k * c}x}.`, `So it's {${out}}.`); }
    const out = poly([k * b, k * c]);
    return q(`Multiply out: {${k}(${poly([b, c])})}`, expr(out, 'flat'), `The number outside multiplies every term inside the brackets, not only the first.`, `{${par(k)} × ${b}x = ${k * b}x} and {${par(k)} × ${par(c)} = ${k * c}}.`, `So it's {${out}}.`);
  });
  const balance = 'An equation stays true when you do the same thing to both sides.';
  skill('one-step', 'One-step equations', 6, 'evaluate divide-decimals', 'same-both-sides', (r, z) => {
    const a = r.int(2, 9);
    if (z === 0) { const x = r.int(2, 12);
      return r() < 0.5 ? q(`Solve for x: {${a}x = ${a * x}}`, num(x), `${balance} Here x is multiplied by ${a}, so divide both sides by ${a} to undo it.`, `{x = ${a * x} ÷ ${a} = ${x}}`)
        : q(`Solve for x: {x + ${a} = ${x + a}}`, num(x), `${balance} Here ${a} is added to x, so take ${a} from both sides to undo it.`, `{x = ${x + a} - ${a} = ${x}}`); }
    if (z === 1) { const x = r.int(13, 60), b = r.int(2, 12), n = r.int(3, 12);
      return r() < 0.5 ? q(`Solve for x: {x - ${b} = ${x - b}}`, num(x), `${balance} Here ${b} is taken from x, so add ${b} to both sides to undo it.`, `{x = ${x - b} + ${b} = ${x}}`)
        : q(`Solve for x: {x/${a} = ${n}}`, num(a * n), `${balance} Here x is divided by ${a}, so multiply both sides by ${a} to undo it.`, `{x = ${n} × ${a} = ${a * n}}`); }
    const k = r.int(11, 99), x = (k % 10 ? k : k + 1) / 10, d = r.int(11, 99) / 10;
    return r() < 0.5 ? q(`Solve for x: {x + ${d} = ${tidy(x + d)}}`, num(x), `${balance} Here ${d} is added to x, so take ${d} from both sides to undo it.`, `{x = ${tidy(x + d)} - ${d} = ${x}}`)
      : q(`Solve for x: {${a}x = ${tidy(a * x)}}`, num(x), `${balance} Here x is multiplied by ${a}, so divide both sides by ${a} to undo it.`, `{x = ${tidy(a * x)} ÷ ${a} = ${x}}`);
  });
  group('Ratios and percents');
  skill('proportion', 'Proportions', 7, 'ratios equivalent-fractions one-step', 'cross-multiply', (r, z) => {
    const [m, n] = r.mix(r.pick(coprime)); let p, k; do { p = r.int(2, 9); k = r.int(2, 9); } while (p === k || (z && (k % p === 0 || p % k === 0)));
    const a = z ? m * p : m, b = z ? n * p : n, c = m * k, d = n * k;
    return z < 2 ? q(`Solve for x: {${a}/${b} = x/${d}}`, num(c), `Cross-multiply: when two fractions are equal, the top of each times the bottom of the other gives the same number. So {${b} × x = ${a} × ${d}}.`, `{${a} × ${d} = ${a * d}}, so {${b}x = ${a * d}}.`, `Divide both sides by ${b}: {x = ${c}}.`)
      : q(`Solve for x: {${a}/x = ${c}/${d}}`, num(b), `Cross-multiply: when two fractions are equal, the top of each times the bottom of the other gives the same number. So {${c} × x = ${a} × ${d}}.`, `{${a} × ${d} = ${a * d}}, so {${c}x = ${a * d}}.`, `Divide both sides by ${c}: {x = ${b}}.`);
  });
  group('Algebra');
  skill('two-step', 'Two-step equations', 7, 'one-step signed-multiply', 'same-both-sides', (r, z) => {
    const x = z ? r.nz(-15, 20) : r.int(2, 12), a = r.int(2, z ? 12 : 9), b = z ? r.nz(-30, 30) : r.int(1, 20);
    if (z === 2 && r() < 0.5) return q(`Solve for x: {${a}(${poly([1, b])}) = ${a * (x + b)}}`, num(x), `${balance} The whole bracket is multiplied by ${a}, so divide both sides by ${a} first: {${poly([1, b])} = ${x + b}}.`, `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: {x = ${x}}.`);
    if (z === 2) { const c = x + b; return q(`Solve for x: {x/${a} ${plus(b)} = ${c}}`, num((c - b) * a), `${balance} Undo the ${b > 0 ? 'adding' : 'subtracting'} first. ${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: {x/${a} = ${c - b}}.`, `Then multiply both sides by ${a}: {x = ${(c - b) * a}}.`); }
    const c = a * x + b;
    return q(`Solve for x: {${poly([a, b])} = ${c}}`, num(x), `${balance} Undo the ${b > 0 ? 'adding' : 'subtracting'} first. ${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: {${a}x = ${c - b}}.`, `Then divide both sides by ${a}: {x = ${x}}.`);
  });
  skill('equation-story', 'Write and solve an equation', 7, 'two-step', 'same-both-sides', (r, z) => {
    const who = r.pick(NAMES), n = r.int(3, 20);
    if (z === 0) { const t = r.int(3, 15); return q(`Tickets cost ${money(t)} each. ${who} pays ${money(t * n)} in all. How many tickets is that?`, num(n), `Call the number of tickets n. Each one costs ${t}, so {${t}n = ${t * n}}.`, `Divide both sides by ${t}: {n = ${n}}.`); }
    if (z === 1) { const start = r.int(2, 30) * 5, week = r.int(3, 25), goal = start + week * n;
      return q(`${who} has ${money(start)} and saves ${money(week)} each week. After how many weeks will ${who} have ${money(goal)}?`, num(n), `Call the number of weeks w. The money is the start plus ${week} for each week, so {${start} + ${week}w = ${goal}}.`, `Take ${start} from both sides: {${week}w = ${goal - start}}.`, `Divide both sides by ${week}: {w = ${n}}.`); }
    const week = r.int(3, 12) * 2.5, left = r.int(1, 12) * 5, start = left + week * n;
    return q(`${who} has ${money(start)} and spends ${money(week)} each week. After how many weeks will ${who} have ${money(left)} left?`, num(n), `Call the number of weeks w. The money is the start minus ${week} for each week, so {${start} - ${week}w = ${left}}.`, `Take ${start} from both sides: {-${week}w = ${left - start}}.`, `Divide both sides by {-${week}}: {w = ${n}}.`);
  });
  skill('inequality', 'Solve an inequality', 7, 'two-step compare-signed', 'same-both-sides flip-inequality', (r, z) => {
    const s = r.pick(['>', '<', '>=', '<=']), flip = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' }, x = r.nz(-12, 15);
    const last = (k, rhs, end) => k < 0 ? `Divide both sides by {${k}}. Dividing by a negative number turns the sign around, because it swaps which side is bigger: {x ${end} ${rhs / k}}.` : `Divide both sides by ${k}. Dividing by a positive number leaves the sign as it is: {x ${end} ${rhs / k}}.`;
    if (z === 0) { const a = r.int(2, 12), X = r.int(1, 15);
      return r() < 0.5 ? q(`Solve for x: {x + ${a} ${s} ${X + a}}`, ineq(s, X), `An inequality stays true when you add or subtract the same number on both sides.`, `Take ${a} from both sides: {x ${s} ${X}}.`)
        : q(`Solve for x: {${a}x ${s} ${a * X}}`, ineq(s, X), `An inequality stays true when you multiply or divide both sides by the same positive number.`, last(a, a * X, s)); }
    const a = r.nz(-9, 9), k = Math.abs(a) === 1 ? 3 * a : a, b = r.nz(-20, 20);
    if (z === 1) { const c = k * x + b, end = k < 0 ? flip[s] : s;
      return q(`Solve for x: {${poly([k, b])} ${s} ${c}}`, ineq(end, x), `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides, which never changes the sign: {${k}x ${s} ${c - b}}.`, last(k, c - b, end)); }
    const c = r.int(2, 8), d = k * x + b, end = k < 0 ? flip[s] : s;
    return q(`Solve for x: {${poly([k + c, b])} ${s} ${poly([c, d])}}`, ineq(end, x), `Take {${c}x} from both sides, so x is only on the left. Adding or subtracting never changes the sign: {${poly([k, b])} ${s} ${d}}.`, `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: {${k}x ${s} ${d - b}}.`, last(k, d - b, end));
  });
  skill('both-sides', 'Unknown on both sides', 8, 'two-step distribute', 'same-both-sides distribute', (r, z) => {
    const x = z ? r.nz(-12, 15) : r.int(1, 12), c = r.int(z === 2 ? 1 : 2, z === 2 ? 4 : 8), a = c + r.int(1, z === 2 ? 4 : 8), e = r.nz(-6, 6), b = z === 2 ? a * e : z ? r.nz(-20, 20) : r.int(1, 20), d = (a - c) * x + b;
    const rest = [`Take {${poly([c, 0])}} from both sides, so x is only on the left: {${poly([a - c, b])} = ${d}}.`, `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: {${poly([a - c, 0])} = ${d - b}}.`, a - c === 1 ? '' : `Divide both sides by ${a - c}: {x = ${x}}.`];
    return z < 2 ? q(`Solve for x: {${poly([a, b])} = ${poly([c, d])}}`, num(x), `${balance} ${rest[0]}`, rest[1], rest[2])
      : q(`Solve for x: {${a}(${poly([1, e])}) = ${poly([c, d])}}`, num(x), `Multiply out the bracket first: {${a}(${poly([1, e])}) = ${poly([a, b])}}.`, ...rest);
  });
  skill('square-roots', 'Squares and square roots', 8, 'multiply-decimals signed-multiply', 'power-meaning square-root-meaning', (r, z) => {
    const means = n => `The square root of ${n} is the number that makes ${n} when you multiply it by itself.`;
    if (z === 2) { if (r() < 0.5) { const k = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]); return q(`What is {sqrt(${tidy(k * k / 100)})}?`, dec(k / 10), means(tidy(k * k / 100)), `{${k / 10} × ${k / 10} = ${tidy(k * k / 100)}}, so {sqrt(${tidy(k * k / 100)}) = ${k / 10}}.`); }
      const [a, b] = r.pick(coprime); return q(`What is {sqrt(${a * a}/${b * b})}?`, fraction(a, b), means(`{${a * a}/${b * b}}`), `{${a}/${b} × ${a}/${b} = ${a * a}/${b * b}}, so {sqrt(${a * a}/${b * b}) = ${a}/${b}}.`); }
    if (z === 1 && r() < 0.4) { const n = r.int(2, 6), c = n ** 3; return r() < 0.5 ? q(`What is {${n}^3}?`, num(c), `{${n}^3} means three copies of ${n} multiplied together, {${n} × ${n} × ${n}}.`, `{${n} × ${n} = ${n * n}}, and {${n * n} × ${n} = ${c}}.`)
      : q(`What is the cube root of ${c}?`, num(n), `The cube root of ${c} is the number that makes ${c} when three copies of it are multiplied together.`, `{${n} × ${n} × ${n} = ${c}}, so the cube root is ${n}.`); }
    const n = z ? r.int(13, 25) : r.int(2, 12);
    return r() < 0.5 ? q(`What is {${n}^2}?`, num(n * n), `{${n}^2} means two copies of ${n} multiplied together, {${n} × ${n}}.`, `{${n} × ${n} = ${n * n}}`)
      : q(`What is {sqrt(${n * n})}?`, num(n), means(n * n), `{${n} × ${n} = ${n * n}}, so {sqrt(${n * n}) = ${n}}.`);
  });
  skill('powers', 'Exponents', 8, 'evaluate square-roots signed-add', 'power-product power-quotient power-of-power negative-power', (r, z) => {
    const a = r.int(2, 12), op = z ? r.pick(['×', '÷', '^']) : '×';
    if (z === 2 && r() < 0.3) { const b = r.int(2, 6), e = r.int(2, 3); return q(`Write {${b}^-${e}} as a fraction.`, fraction(1, b ** e), `A negative power means 1 over the same number to the positive power, so {${b}^-${e} = 1/${b}^${e}}.`, `{${b}^${e} = ${b ** e}}, so the fraction is {1/${b ** e}}.`); }
    let m = z === 1 && op === '×' ? r.int(6, 12) : r.int(2, z ? 9 : 5), n = r.int(2, z ? 9 : 5);
    if (z === 2) { m = r.nz(-6, 6); n = -r.int(2, 6); if (r() < 0.5) [m, n] = [n, m]; if (Math.abs(m) === 1) m *= 2; if (Math.abs(n) === 1) n *= 2; }
    const neg = z === 2 ? ' That works for negative powers too.' : '';
    if (op === '÷') { const top = z === 1 ? m + n : m;
      return q(`Write {${a}^${top} ÷ ${a}^${n}} as ${a} to a single power. What's the power?`, num(top - n), `When you divide powers of the same number, subtract the powers, because each copy on the bottom cancels one on top.${neg}`, `{${top} - ${par(n)} = ${top - n}}`); }
    if (op === '×') return q(`Write {${a}^${m} × ${a}^${n}} as ${a} to a single power. What's the power?`, num(m + n), z === 2 ? `When you multiply powers of the same number, add the powers.${neg}` : `{${a}^${m}} is ${m} copies of ${a} multiplied together, and {${a}^${n}} is ${n} more. When you multiply powers of the same number, add the powers.`, `{${m} + ${par(n)} = ${m + n}}`);
    return q(`Write {(${a}^${m})^${n}} as ${a} to a single power. What's the power?`, num(m * n), z === 2 ? `For a power of a power, multiply the powers.${neg}` : `{(${a}^${m})^${n}} is ${n} copies of {${a}^${m}} multiplied together, and each one holds ${m} copies of ${a}. For a power of a power, multiply the powers.`, `{${par(m)} × ${par(n)} = ${m * n}}`);
  });
  const shift = (digits, e) => e >= 0 ? big(+(digits + '0'.repeat(e - (digits.length - 1)))) : '0.' + '0'.repeat(-e - 1) + digits;
  skill('scientific-notation', 'Scientific notation', 8, 'powers powers-of-ten', 'scientific-notation power-product', (r, z) => {
    const d1 = r.int(1, 9), d2 = r.int(1, 9), m = +`${d1}.${d2}`;
    if (z === 0) { const e = r.int(2, 6), out = shift(`${d1}${d2}`, e);
      return q(`Write {${m} × 10^${e}} as an ordinary number.`, num(Math.round(m * 10 ** e)), `{10^${e}} is 1 followed by ${e} zeros, which is ${big(10 ** e)}. Multiplying by it moves every digit ${e} places to the left.`, `{${m} × ${big(10 ** e)} = ${out}}`); }
    if (z === 1) { const e = r() < 0.5 ? r.int(3, 8) : -r.int(2, 5), n = shift(`${d1}${d2}`, e);
      return q(`Write ${n} in scientific notation.`, sci(m, e), `Scientific notation has one digit that isn't zero in front of the decimal point, so the first part is ${m}.`, `To get from ${m} back to ${n}, the digits move ${Math.abs(e)} places to the ${e > 0 ? 'left' : 'right'}, which takes ${Math.abs(e)} ${e > 0 ? 'multiplications' : 'divisions'} by 10. That makes the power of ten ${e > 0 ? e : `{${e}}`}.`, `{${m} × 10^${e}}`); }
    const a = r.pick([1.5, 2, 2.5, 3, 4, 5, 6, 8]), b = r.pick([1.5, 2, 3, 4, 5, 6]), e = r.int(2, 6), f = r.int(2, 6), p = a * b, over = p >= 10;
    return q(`Write {(${a} × 10^${e}) × (${b} × 10^${f})} in scientific notation.`, sci(over ? p / 10 : p, over ? e + f + 1 : e + f), `Multiply the front numbers, and add the powers of ten, because multiplying powers of the same number adds the powers: {${a} × ${b} = ${p}} and {${e} + ${f} = ${e + f}}.`, over ? `That gives {${p} × 10^${e + f}}, which isn't scientific notation yet, because ${p} has two digits in front of the decimal point. Write ${p} as {${p / 10} × 10}, which raises the power by 1.` : '', `{${over ? p / 10 : p} × 10^${over ? e + f + 1 : e + f}}`);
  });
  const FREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23];
  skill('roots', 'Simplify square roots', 8, 'square-roots factors', 'root-product', (r, z) => {
    if (z === 2) { const g = r.pick([2, 3, 5, 7]), [m1, m2] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7], [2, 11], [3, 11]].filter(p => !p.includes(g))), a = g * m1, b = g * m2, out = `${g}sqrt(${m1 * m2})`;
      return q(`Simplify {sqrt(${a}) × sqrt(${b})}.`, root(g, m1 * m2), `Square roots multiply the way the numbers under them do, so {sqrt(${a}) × sqrt(${b}) = sqrt(${a * b})}.`, `Look for the biggest square that divides ${a * b}, by trying 4, 9, 16, 25, and so on. It's ${g * g}, because {${a * b} = ${g * g} × ${m1 * m2}}.`, `{sqrt(${g * g}) = ${g}}, so the answer is {${out}}.`); }
    const k = z ? r.int(2, 7) : r.int(2, 5), m = r.pick(z ? (k < 6 ? [6, 7, 10, 11, 13] : [2, 3, 5, 6, 7]) : [2, 3, 5]), n = k * k * m, out = `${k}sqrt(${m})`;
    return q(`Simplify {sqrt(${n})}.`, root(k, m), `Look for the biggest square that divides ${n}, by trying 4, 9, 16, 25, and so on. It's ${k * k}, because {${n} = ${k * k} × ${m}}.`, `Square roots multiply the way the numbers under them do, so {sqrt(${n}) = sqrt(${k * k}) × sqrt(${m})}.`, `{sqrt(${k * k}) = ${k}}, so the answer is {${out}}.`);
  });
  skill('slope', 'Slope between two points', 8, 'signed-multiply simplify coordinates', 'slope-rise-run slope-intercept', (r, z) => {
    if (z === 2) { let a, b; do { a = r.nz(-9, 9); b = r.nz(-9, 9); } while (Math.abs(b) === 1); const k = r.nz(-6, 6), c = b * k, m = frac(-a, b), whole = !m.includes('/');
      return q(`What's the slope of the line {${a === 1 ? '' : a === -1 ? '-' : a}x ${plus(b)}y = ${c}}?`, fraction(-a, b), `Get y by itself, because in {y = mx + b} the slope is the number that multiplies x. ${a < 0 ? `Add {${poly([-a, 0])}} to` : `Take {${poly([a, 0])}} from`} both sides: {${b}y = ${poly([-a, c])}}.`, `Divide everything by {${b}}: {y = ${whole ? poly([-a / b, k]) : `(${m})x ${plus(k)}`}}.`, `The number that multiplies x is {${m}}, so that's the slope.`); }
    const x = z ? r.int(-9, 9) : r.int(0, 6), y = z ? r.int(-9, 9) : r.int(0, 6), run = z ? r.nz(-8, 8) : r.int(1, 4), rise = z ? r.int(-12, 12) : run * r.int(1, 4), x2 = x + run, y2 = y + rise;
    return q(`What's the slope of the line through {(${x}, ${y})} and {(${x2}, ${y2})}?`, fraction(rise, run), `Slope is how far the line goes up for each step across, which is the change in y divided by the change in x.`, `The change in y is {${y2} - ${par(y)} = ${rise}}, and the change in x is {${x2} - ${par(x)} = ${run}}. Take both in the same order, second point minus first.`, rise % run ? (frac(rise, run) === `${rise}/${run}` ? `The slope is {${rise}/${run}}.` : `The slope is {${rise}/${par(run)}}, which is the same as {${frac(rise, run)}}.`) : `{${rise} ÷ ${par(run)} = ${rise / run}}, so the slope is {${rise / run}}.`);
  });
  skill('line', 'Equation of a line', 8, 'slope two-step', 'slope-intercept slope-rise-run', (r, z) => {
    const m = r.nz(-8, 8), b = r.int(-12, 12), out = poly([m, b]), ans = { ...expr(out), answer: `y = ${out}` }, form = 'In {y = mx + b}, m is the slope and b is where the line crosses the y-axis.';
    if (z === 0) return q(`A line has a slope of {${m}} and crosses the y-axis at {${b}}. Write its equation in the form {y = mx + b}.`, ans, form, `Put {${m}} in for m and {${b}} in for b: {y = ${out}}.`);
    const x = r.nz(-6, 6), y = m * x + b;
    if (z === 1) return q(`A line has a slope of {${m}} and passes through {(${x}, ${y})}. Write its equation in the form {y = mx + b}.`, ans, `${form} The slope is given, so only b is missing.`, `The point is on the line, so its x and y fit the equation: {${y} = ${par(m)} × ${par(x)} + b}.`, `{${par(m)} × ${par(x)} = ${m * x}}, so {b = ${y} - ${par(m * x)} = ${b}}.`, `The line is {y = ${out}}.`);
    const run = r.nz(-4, 4), x2 = x + run, y2 = m * x2 + b;
    return q(`A line passes through {(${x}, ${y})} and {(${x2}, ${y2})}. Write its equation in the form {y = mx + b}.`, ans, `${form} Find the slope first: the change in y over the change in x is {(${y2} - ${par(y)}) ÷ (${x2} - ${par(x)}) = ${m}}.`, `Either point fits the equation, so use the first: {${y} = ${par(m)} × ${par(x)} + b}.`, `{${par(m)} × ${par(x)} = ${m * x}}, so {b = ${y} - ${par(m * x)} = ${b}}.`, `The line is {y = ${out}}.`);
  });
  skill('line-graph', 'Read a line from its graph', 8, 'line coordinates', 'slope-rise-run slope-intercept', (r, z) => {
    let run, rise, b, x1, k;
    const y = x => rise / run * x + b, fits = () => [x1, x1 + run * k].every(x => Math.abs(x) <= 6 && Math.abs(y(x)) <= 6);
    do { run = z === 1 ? r.int(1, 4) : 1; rise = z === 0 ? r.int(1, 3) : z === 1 ? r.nz(-5, 5) : r.nz(-3, 3); b = r.int(-4, 4); x1 = run * r.int(-6, 4); k = z === 1 ? 1 : r.int(1, 3); } while (!fits() || (z === 1 && rise % run === 0));
    const x2 = x1 + run * k, y1 = y(x1), y2 = y(x2), dx = x2 - x1, dy = y2 - y1, picture = { kind: 'grid', lo: -6, hi: 6, points: [[x1, y1, 'A'], [x2, y2, 'B']], line: [[x1, y1], [x2, y2]] };
    const move = `From A to B, the line goes ${dx} ${dx === 1 ? 'square' : 'squares'} across and ${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'square' : 'squares'} ${dy < 0 ? 'down' : 'up'}.`;
    const slope = `Slope is the change in y divided by the change in x${dy < 0 ? ', and going down counts as a negative change' : ''}. Here that's ${dy % dx ? `{${dy}/${dx}}${frac(dy, dx) === `${dy}/${dx}` ? '' : `, which in lowest terms is {${frac(dy, dx)}}`}` : `{${dy} ÷ ${dx} = ${dy / dx}}`}`;
    if (z < 2) return pic(picture, q('What\'s the slope of the line through A and B?', fraction(dy, dx), move, `${slope}, so the slope is {${frac(dy, dx)}}.`));
    const out = poly([rise, b]);
    return pic(picture, q('Write the equation of the line through A and B in the form {y = mx + b}.', { ...expr(out), answer: `y = ${out}` }, move, `${slope}.`, `In {y = mx + b}, m is the slope and b is where the line crosses the y-axis, the thick up-and-down line. This line crosses it at {${b}}.`, `The line is {y = ${out}}.`));
  });
  skill('systems', 'Two equations, two unknowns', 8, 'both-sides line', 'same-both-sides substitute', (r, z) => {
    const x = r.int(-9, 12), y = r.int(-9, 12);
    if (z === 0) { const k = r.int(2, 5), X = r.int(1, 9), s = X + k * X;
      return q(`Solve both at once, and give (x, y): {y = ${k}x} and {x + y = ${s}}`, tuple(X, k * X), `The first equation says y is the same as {${k}x}, so put {${k}x} in place of y in the second: {x + ${k}x = ${s}}.`, `{x + ${k}x = ${k + 1}x}, so {${k + 1}x = ${s}}, and dividing both sides by ${k + 1} gives {x = ${X}}.`, `Then {y = ${k} × ${X} = ${k * X}}, so the answer is {(${X}, ${k * X})}.`); }
    if (z === 1) { const a = r.int(2, 6), s = x + y, t = a * x - y;
      return q(`Solve both at once, and give (x, y): {x + y = ${s}} and {${a}x - y = ${t}}`, tuple(x, y), `Add the two equations, left side to left side and right side to right side. The {+ y} and {- y} cancel, which leaves {${a + 1}x = ${s + t}}.`, `Divide both sides by ${a + 1}: {x = ${x}}.`, `Put that into the first equation: {${par(x)} + y = ${s}}, so {y = ${s} - ${par(x)} = ${y}}, and the answer is {(${x}, ${y})}.`); }
    let a, b, c, d; do { a = r.int(2, 5); b = r.int(2, 5); c = r.int(2, 5); d = r.int(2, 5); } while (b === d || gcd(b, d) > 1);
    const e1 = a * x + b * y, e2 = c * x - d * y, k = a * d + b * c;
    return q(`Solve both at once, and give (x, y): {${a}x + ${b}y = ${e1}} and {${c}x - ${d}y = ${e2}}`, tuple(x, y), `Make the y terms cancel. Multiply the first equation by ${d} and the second by ${b}: {${a * d}x + ${b * d}y = ${d * e1}} and {${b * c}x - ${b * d}y = ${b * e2}}.`, `Add the two equations, and the y terms cancel: {${k}x = ${d * e1 + b * e2}}, so {x = ${x}}.`, `Put that into the first equation: {${a} × ${par(x)} + ${b}y = ${e1}}, so {${b}y = ${e1 - a * x}}, and {y = ${y}}.`, `The answer is {(${x}, ${y})}.`);
  });

  group('Geometry');
  skill('triangle-area', 'Area of a triangle', 6, 'rectangle', 'triangle-area', (r, z) => {
    const b = z ? r.int(13, 40) : r.int(2, 6) * 2, h = z ? r.int(3, 40) : r.int(2, 12), rule = 'A triangle is half of the rectangle with the same base and height, so its area is half its base times its height.';
    if (z < 2) return q(`A triangle has a base of ${b} centimeters and a height of ${h} centimeters. What's its area in square centimeters?`, num(b * h / 2), rule, `{${b} × ${h} ÷ 2 = ${tidy(b * h / 2)}}`);
    const B = b % 2 ? b + 1 : b, A = B * h / 2;
    return q(`A triangle has an area of ${A} square centimeters and a base of ${B} centimeters. How many centimeters tall is it?`, num(h), `${rule} That makes the base times the height twice the area: {2 × ${A} = ${2 * A}}.`, `{${2 * A} ÷ ${B} = ${h}}`);
  });
  skill('angles', 'Angles in a triangle', 7, 'subtract', 'triangle-180', (r, z) => {
    if (z === 2) { const a = r.int(5, 85) * 2; return q(`One angle of a triangle is ${a}°. The other two are equal. How many degrees is each of them?`, num((180 - a) / 2), `The three angles of a triangle add up to 180°, so the two equal ones share {180 - ${a} = ${180 - a}}.`, `{${180 - a} ÷ 2 = ${(180 - a) / 2}}`); }
    const a = z ? r.int(20, 100) : r.int(2, 10) * 10, b = z ? r.int(15, 150 - a) : r.int(2, Math.floor((160 - a) / 10)) * 10;
    return q(`Two angles of a triangle are ${a}° and ${b}°. How many degrees is the third?`, num(180 - a - b), `The three angles of a triangle add up to 180°, so the third is whatever the first two leave.`, `{180 - ${a} - ${b} = ${180 - a - b}}`);
  });
  skill('angle-facts', 'Angles where lines meet', 7, 'subtract', 'straight-line-180 right-angle-90 vertical-angles full-turn-360 corresponding-angles', (r, z) => {
    const a = r.int(4, 34) * 5 + r.pick([0, 0, 2, 3]);
    if (z === 0) { if (r() < 0.5) return q(`Two angles sit side by side on a straight line. One is ${a}°. How many degrees is the other?`, num(180 - a), `Angles that sit side by side on a straight line add up to 180°, which is half a full turn.`, `{180 - ${a} = ${180 - a}}`);
      const c = r.int(5, 85); return q(`Two angles fit together to make a right angle. One is ${c}°. How many degrees is the other?`, num(90 - c), `A right angle is 90°, a quarter of a full turn, so the two angles add up to 90°.`, `{90 - ${c} = ${90 - c}}`); }
    if (z === 1) { const kind = r.int(0, 2), b = r.int(20, 150), c = r.int(20, 150);
      if (kind === 0) return q(`Two straight lines cross. One of the four angles they make is ${a}°. How many degrees is the angle straight across from it?`, num(a), `Where two straight lines cross, the angles straight across from each other are equal, because each one makes 180° with the same angle between them.`, `So the angle across is ${a}°.`);
      if (kind === 1) return q(`Two straight lines cross. One of the four angles they make is ${a}°. How many degrees is the angle right next to it?`, num(180 - a), `The two angles sit side by side on one of the straight lines, so they add up to 180°.`, `{180 - ${a} = ${180 - a}}`);
      return q(`Three angles meet at a point and fill the whole turn around it. Two of them are ${b}° and ${c}°. How many degrees is the third?`, num(360 - b - c), `A full turn is 360°, so the three angles add up to 360°.`, `{360 - ${b} - ${c} = ${360 - b - c}}`); }
    return r() < 0.5 ? q(`A straight line crosses two parallel lines. Where it crosses the first, one of the angles is ${a}°. Where it crosses the second, how many degrees is the angle in the same position?`, num(a), `Parallel lines point the same way, so a line that crosses both meets each one at the same angles. Angles in the same position at the two crossings are equal.`, `So the angle is ${a}°.`)
      : q(`A straight line crosses two parallel lines. Where it crosses the first, one of the angles is ${a}°. Where it crosses the second, how many degrees is the angle right next to the one in the same position?`, num(180 - a), `Parallel lines point the same way, so the angle in the same position at the second crossing is also ${a}°.`, `The angle next to it sits on the same straight line, and angles side by side on a straight line add up to 180°: {180 - ${a} = ${180 - a}}.`);
  });
  skill('circle', 'Circles', 7, 'evaluate rectangle', 'circle-circumference circle-area', (r, z) => {
    const thing = r.pick(['A circle', 'A round pond', z ? 'A round field' : 'A round garden']), C = 'The circumference of a circle is 2 times pi times its radius.', A = 'The area of a circle is pi times its radius squared, which means pi times the radius times the radius.';
    if (z === 2) { const n = r.int(2, 60);
      return r() < 0.5 ? q(`${thing} has a circumference of {${2 * n}pi} feet. What's its area in square feet? Answer in terms of pi.`, piNum(n * n), `${C} So the radius is the circumference divided by {2pi}: {${2 * n}pi ÷ (2pi) = ${n}}.`, `${A} {pi × ${n} × ${n} = ${n * n}pi}`)
        : q(`${thing} has an area of {${n * n}pi} square feet. What's its circumference in feet? Answer in terms of pi.`, piNum(2 * n), `${A} So the radius times itself is ${n * n}, and {${n} × ${n} = ${n * n}}, which makes the radius ${n}.`, `${C} {2 × pi × ${n} = ${2 * n}pi}`); }
    const across = z === 1 && r() < 0.5, n = z ? r.int(across ? 2 : 13, 40) : r.int(2, 12), area = r() < 0.5, size = across ? 2 * n : n, k = area ? n * n : 2 * n;
    return q(`${thing} has a ${across ? 'diameter' : 'radius'} of ${size} feet. What's its ${area ? 'area in square feet' : 'circumference in feet'}? Answer in terms of pi.`, piNum(k), across ? `The radius is half the diameter: {${size} ÷ 2 = ${n}}.` : '', area ? A : C, area ? `{pi × ${n} × ${n} = ${k}pi}` : `{2 × pi × ${n} = ${k}pi}`);
  });
  skill('cylinder', 'Volume of a cylinder', 8, 'circle box-volume square-roots', 'cylinder-volume cone-volume', (r, z) => {
    const n = z ? r.int(6, 20) : r.int(2, 5), h = z === 2 ? r.int(1, 10) * 3 : z ? r.int(2, 30) : r.int(2, 10);
    return z < 2 ? q(`A cylinder has a radius of ${n} and a height of ${h}. What's its volume? Answer in terms of pi.`, piNum(n * n * h), `The volume of a cylinder is the area of its circle times its height, and the circle's area is pi times the radius squared.`, `{pi × ${n}^2 × ${h} = ${n * n * h}pi}`)
      : q(`A cone has a radius of ${n} and a height of ${h}. What's its volume? Answer in terms of pi.`, piNum(n * n * h / 3), `A cone holds a third of the cylinder with the same base and height, so its volume is a third of pi times the radius squared times the height.`, `{1/3 × pi × ${n}^2 × ${h} = ${n * n * h / 3}pi}`);
  });
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61], [28, 45, 53], [33, 56, 65], [16, 63, 65], [48, 55, 73], [13, 84, 85], [36, 77, 85], [39, 80, 89], [65, 72, 97]];
  const rootSteps = (sq, what) => { const s = surd(sq).answer; return Number.isInteger(Math.sqrt(sq)) ? `${what} is {sqrt(${sq}) = ${s}}.` : s === `sqrt(${sq})` ? `${what} is {sqrt(${sq})}, which can't be made simpler.` : `${what} is {sqrt(${sq})}, which simplifies to {${s}}.`; };
  const PYTH = 'In a right triangle, the squares of the two shorter sides add up to the square of the longest side.';
  skill('pythagorean', 'The Pythagorean theorem', 8, 'roots', 'pythagoras', (r, z) => {
    if (z === 2) { let a, b; do { a = r.int(2, 9); b = r.int(2, 9); } while (Number.isInteger(Math.hypot(a, b)));
      if (r() < 0.5) return q(`A right triangle has two shorter sides of ${a} and ${b}. How long is the longest side? Give the exact answer.`, surd(a * a + b * b), PYTH, `{${a}^2 + ${b}^2 = ${a * a + b * b}}`, rootSteps(a * a + b * b, 'The longest side'));
      const c = Math.max(a, b) + r.int(1, 4), s = Math.min(a, b), left = c * c - s * s; return q(`A right triangle has a longest side of ${c} and one other side of ${s}. How long is the third side? Give the exact answer.`, surd(left), `${PYTH} So the third side squared is the longest squared minus the other one squared.`, `{${c}^2 - ${s}^2 = ${left}}`, rootSteps(left, 'The third side')); }
    const t = z ? r.pick(TRIPLES) : r.pick(TRIPLES.slice(0, 3)), [a0, b0, c0] = t, k = !z ? r.int(1, 2) : TRIPLES.indexOf(t) < 3 ? r.int(3, 6) : r.int(1, 3), swap = r() < 0.5, a = (swap ? b0 : a0) * k, b = (swap ? a0 : b0) * k, c = c0 * k, leg = z === 1 && r() < 0.5, story = z ? r.pick(['triangle', 'field', 'walk']) : 'triangle';
    const long = { triangle: `A right triangle has a longest side of ${c} and one other side of ${a}. How long is the third side?`, field: `A rectangular field is ${a} meters on one side, and its diagonal is ${c} meters. How many meters is the other side?`, walk: `You walk ${a} meters east, then turn north and walk until you're ${c} meters in a straight line from where you began. How many meters did you walk north?` }[story];
    const short = { triangle: `A right triangle has two shorter sides of ${a} and ${b}. How long is the longest side?`, field: `A rectangular field is ${a} meters by ${b} meters. How many meters is it from one corner to the opposite corner?`, walk: `You walk ${a} meters east and then ${b} meters north. How many meters are you from where you began, in a straight line?` }[story];
    return leg ? q(long, num(b), `${PYTH} So the third side squared is the longest squared minus the other one squared.`, `{${c}^2 - ${a}^2 = ${c * c - a * a}}`, `The side is {sqrt(${b * b}) = ${b}}.`)
      : q(short, num(c), PYTH, `{${a}^2 + ${b}^2 = ${c * c}}`, `The longest side is {sqrt(${c * c}) = ${c}}.`);
  });
  skill('distance', 'Distance between two points', 8, 'pythagorean signed-add coordinates', 'pythagoras', (r, z) => {
    const x = r.int(-12, 12), y = r.int(-12, 12);
    if (z === 0) { const d = r.int(2, 15), flat = r() < 0.5, x2 = flat ? x + d : x, y2 = flat ? y : y + d;
      return q(`How far is it from {(${x}, ${y})} to {(${x2}, ${y2})}?`, num(d), `Both points have the same ${flat ? 'second' : 'first'} number, so one is straight ${flat ? 'across from' : 'above'} the other, and the distance is the gap between the ${flat ? 'first' : 'second'} numbers.`, `{${flat ? x2 : y2} - ${par(flat ? x : y)} = ${d}}`); }
    const tri = 'which makes a right triangle with the distance as its longest side';
    if (z === 1) { const [a0, b0, c0] = r.pick(TRIPLES.slice(0, 4)), k = r.int(1, 2), [a, b, c] = [a0 * k, b0 * k, c0 * k], x2 = x + (r() < 0.5 ? a : -a), y2 = y + (r() < 0.5 ? b : -b);
      return q(`How far is it from {(${x}, ${y})} to {(${x2}, ${y2})}?`, num(c), `The points are ${a} apart across and ${b} apart up and down, ${tri}.`, `${PYTH} {${a}^2 + ${b}^2 = ${a * a + b * b}}`, `The distance is {sqrt(${c * c}) = ${c}}.`); }
    let a, b; do { a = r.int(1, 7); b = r.int(1, 7); } while (Number.isInteger(Math.hypot(a, b)));
    const x2 = x + (r() < 0.5 ? a : -a), y2 = y + (r() < 0.5 ? b : -b);
    return q(`How far is it from {(${x}, ${y})} to {(${x2}, ${y2})}? Give the exact answer.`, surd(a * a + b * b), `The points are ${a} apart across and ${b} apart up and down, ${tri}.`, `${PYTH} {${a}^2 + ${b}^2 = ${a * a + b * b}}`, rootSteps(a * a + b * b, 'The distance'));
  });

  group('Statistics');
  skill('mean', 'Mean', 6, 'add divide', 'mean', (r, z) => {
    const n = z ? r.int(4, 6) : r.int(3, 4), a = list(r, n - 1, z ? 4 : 2, z ? 60 : 20); let last = r.int(z ? 4 : 2, z ? 60 : 20); last += (n - (total(a) + last) % n) % n; a.push(last);
    const s = total(a), rule = 'The mean is the total shared equally, which is the sum divided by how many numbers there are.';
    if (z < 2) return q(`Find the mean of ${a.join(', ')}.`, num(s / n), `${rule} Add them up first: {${a.join(' + ')} = ${s}}.`, `{${s} ÷ ${n} = ${s / n}}`);
    const known = a.slice(0, -1);
    return q(`The mean of ${n} numbers is ${s / n}. ${n - 1 === 3 ? 'Three' : n - 1 === 4 ? 'Four' : 'Five'} of them are ${and(known)}. What's the last one?`, num(last), `${rule} So the total is the mean times how many there are: {${s / n} × ${n} = ${s}}.`, `The ones you know add up to {${known.join(' + ')} = ${total(known)}}.`, `{${s} - ${total(known)} = ${last}}`);
  });
  skill('median', 'Median', 6, 'compare-numbers mean', 'median', (r, z) => {
    const n = by(z, 5, r.pick([5, 6, 7]), 8), a = z === 2 ? list(r, n, -20, 30) : list(r, n, 2, z ? 90 : 30), s = sorted(a), v = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    return q(`Find the median of ${a.join(', ')}.`, num(v), `The median is the middle value once the numbers are in order: ${s.join(', ')}.`, n % 2 ? `There are ${n} numbers, so the middle one is number ${(n + 1) / 2} in the line, which is ${v}.` : `There are ${n} numbers, so two share the middle, and the median is halfway between them: {(${s[n / 2 - 1]} + ${par(s[n / 2])}) ÷ 2 = ${tidy(v)}}.`);
  });
  skill('mode', 'Mode', 6, 'count', 'mode', (r, z) => {
    const pool = []; while (pool.length < 5) { const x = r.int(2, z ? 60 : 20); if (!pool.includes(x)) pool.push(x); }
    const [m, ...rest] = pool, a = r.mix(by(z, [m, m, ...rest.slice(0, 4)], [m, m, m, ...rest, rest[0]], [m, m, m, m, rest[0], rest[0], rest[0], rest[1], rest[1], rest[2], rest[3]])), times = by(z, 2, 3, 4);
    return q(`Find the mode of ${a.join(', ')}.`, num(m), `The mode is the value that shows up most often, so count how many times each one appears.`, `${m} appears ${times} times, more than any other, so the mode is ${m}.`);
  });
  skill('range', 'Range', 6, 'subtract', 'range', (r, z) => {
    const f = z === 2 ? 10 : 1, a = list(r, z ? 6 : 5, z ? 30 * f : 1, (z ? 99 : 45) * f).map(x => x / f), hi = Math.max(...a), lo = Math.min(...a);
    return q(`These were the temperatures over ${z ? 'six' : 'five'} days: ${a.join(', ')}. What's the range?`, num(+(hi - lo).toFixed(1)), `The range is the gap between the highest value and the lowest. Here the highest is ${hi} and the lowest is ${lo}.`, `{${hi} - ${lo} = ${tidy(hi - lo)}}`);
  });
  const marbles = (...ns) => and(ns.map((n, i) => `${n} ${['red', 'blue', 'green'][i]} ${n === 1 ? 'marble' : 'marbles'}`));
  const chance = 'When every outcome is equally likely, a chance is the number of outcomes you want over the number of all possible outcomes.';
  skill('probability', 'Simple probability', 7, 'simplify', 'probability', (r, z) => {
    if (z === 2) { const n = r.int(12, 50), k = r.int(3, 9), hits = Math.floor(n / k), listed = Array.from({ length: hits }, (_, i) => k * (i + 1));
      return q(`Cards numbered 1 to ${n} are shuffled, and you take one without looking. What's the chance its number is a multiple of ${k}?`, fraction(hits, n), `${chance} The multiples of ${k} up to ${n} are ${and(listed)}, which is ${hits} ${hits === 1 ? 'card' : 'cards'}.`, `There are ${n} cards in all, so the chance is {${hits}/${n}}.`, low(hits, n)); }
    const red = z ? r.int(1, 15) : r.int(1, 6), blue = z ? r.int(1, 15) : r.int(1, 6), green = z ? r.int(1, 15) : 0, not = z === 1 && r() < 0.5, all = red + blue + green, k = not ? all - red : red;
    return q(`A bag has ${green ? marbles(red, blue, green) : marbles(red, blue)}. You take one without looking. What's the chance it ${not ? "isn't" : 'is'} red?`, fraction(k, all), `${chance} There are {${[red, blue, ...(green ? [green] : [])].join(' + ')} = ${all}} marbles in all.`, `${k} of them ${not ? "aren't" : k === 1 ? 'is' : 'are'} red, so the chance is {${k}/${all}}.`, low(k, all));
  });
  skill('two-picks', 'Chance of two things', 8, 'probability multiply-fractions', 'multiply-chances add-chances', (r, z) => {
    const red = z ? r.int(2, z === 1 ? 8 : 10) : r.int(1, 9), blue = z ? r.int(2, z === 1 ? 8 : 10) : r.int(1, 9), all = red + blue;
    if (z === 0) return q(`A bag has ${marbles(red, blue)}. You take one, put it back, and take one again. What's the chance both are red?`, fraction(red * red, all * all), `The chance of red on the first pick is {${red}/${all}}. The marble goes back, so the second pick has the same chance.`, `For both to happen, multiply the chances: {${red}/${all} × ${red}/${all} = ${red * red}/${all * all}}.`, low(red * red, all * all));
    const d = all * (all - 1);
    if (z === 1) { const n = red * (red - 1); return q(`A bag has ${marbles(red, blue)}. You take two, without putting the first one back. What's the chance both are red?`, fraction(n, d), `The chance of red on the first pick is {${red}/${all}}. That leaves ${red - 1} red among ${all - 1} marbles, so the chance of red on the second is {${red - 1}/${all - 1}}.`, `For both to happen, multiply the chances: {${red}/${all} × ${red - 1}/${all - 1} = ${n}/${d}}.`, low(n, d)); }
    const n = red * blue;
    return q(`A bag has ${marbles(red, blue)}. You take two, without putting the first one back. What's the chance you get one of each color?`, fraction(2 * n, d), `Red and then blue: {${red}/${all} × ${blue}/${all - 1} = ${n}/${d}}.`, `Blue and then red: {${blue}/${all} × ${red}/${all - 1} = ${n}/${d}}.`, `Either order counts, and both can't happen at once, so add the two chances: {${n}/${d} + ${n}/${d} = ${2 * n}/${d}}.`, low(2 * n, d));
  });
};
