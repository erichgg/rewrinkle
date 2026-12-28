// Grades 9 to 12: quadratics, functions, patterns, logarithms, trigonometry, counting, spread, and the angle facts proofs rest on.
export default ({ group, skill, q, num, cash, fraction, piNum, surd, expr, both, gcd, tidy, money, par, an, frac, low, plus, poly, total, NAMES }) => {
  const term = (c, v = 'x') => c < 0 ? `- ${poly([-c, 0], v)}` : `+ ${poly([c, 0], v)}`;
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61], [28, 45, 53], [33, 56, 65], [16, 63, 65], [48, 55, 73], [13, 84, 85], [36, 77, 85], [39, 80, 89], [65, 72, 97]];

  group('Algebra');
  skill('expand', 'Multiply two brackets', 9, 'distribute like-terms powers', 'distribute like-terms', (r, z) => {
    const every = 'Multiply each term in the first bracket by each term in the second, which gives four products.';
    if (z === 2) { const a = r.int(2, 5), c = r.int(1, 5), b = r.nz(-9, 9), d = r.nz(-9, 9), out = poly([a * c, a * d + b * c, b * d]);
      return q(`Multiply out: {(${poly([a, b])})(${poly([c, d])})}`, expr(out, 'flat'), every, `{${a}x × ${poly([c, 0])} = ${a * c}x^2}, {${a}x × ${par(d)} = ${a * d}x}, {${par(b)} × ${poly([c, 0])} = ${poly([b * c, 0])}}, and {${par(b)} × ${par(d)} = ${b * d}}.`, `The two x terms combine: {${a * d}x ${term(b * c)} = ${poly([a * d + b * c, 0])}}.`, `So it's {${out}}.`); }
    const small = v => v > 0 && v < 10; let a, b; do { a = z ? r.nz(-15, 15) : r.int(1, 9); b = z ? r.nz(-15, 15) : r.int(1, 9); } while (z && small(a) && small(b));
    const out = poly([1, a + b, a * b]);
    return q(`Multiply out: {(${poly([1, a])})(${poly([1, b])})}`, expr(out, 'flat'), every, `{x × x = x^2}, {x × ${par(b)} = ${poly([b, 0])}}, {${par(a)} × x = ${poly([a, 0])}}, and {${par(a)} × ${par(b)} = ${a * b}}.`, `The two x terms combine: {${poly([b, 0])} ${term(a)} = ${poly([a + b, 0])}}.`, `So it's {${out}}.`);
  });
  skill('factor', 'Factor a quadratic', 9, 'expand factors', 'factor-pair difference-of-squares', (r, z) => {
    if (z === 2 && r() < 0.5) { const k = r.int(1, 4), a = r.int(2, 9), g = gcd(k, a), K = k / g, A = a / g, out = `(${poly([K, -A])})(${poly([K, A])})`;
      return q(`Factor: {${poly([K * K, 0, -A * A])}}`, expr(out, 'factored'), `Both terms are squares with a minus between them. ${K === 1 ? '' : `{${K * K}x^2} is {(${K}x)^2}, and `}${A * A} is {${A}^2}.`, `A difference of two squares, {a^2 - b^2}, always factors as {(a - b)(a + b)}, so the answer is {${out}}.`); }
    if (z === 2) { const p = r.pick([2, 3, 5]); let a, b; do { a = r.nz(-7, 7); b = r.nz(-7, 7); } while (a % p === 0 || p * b + a === 0); const mid = p * b + a, out = `(${poly([p, a])})(${poly([1, b])})`;
      return q(`Factor: {${poly([p, mid, a * b])}}`, expr(out, 'factored'), `Multiply the first number by the last: {${p} × ${par(a * b)} = ${p * a * b}}. Look for two numbers that multiply to make that and add up to the middle number, ${mid}. They're ${p * b} and ${a}.`, `Split the middle term with them: {${poly([p, p * b, 0])} ${term(a)} ${plus(a * b)}}.`, `Take out what each pair shares: {${p}x(${poly([1, b])}) ${plus(a)}(${poly([1, b])})}. Both parts hold {(${poly([1, b])})}, so the answer is {${out}}.`); }
    const small = v => v > 0 && v < 10; let a, b; do { a = z ? r.nz(-12, 12) : r.int(1, 9); b = z ? r.nz(-12, 12) : r.int(1, 9); } while (z && small(a) && small(b));
    const out = `(${poly([1, a])})(${poly([1, b])})`;
    return q(`Factor: {${poly([1, a + b, a * b])}}`, expr(out, 'factored'), `Multiplying out {(x + a)(x + b)} gives a last number of {a × b} and a middle number of {a + b}. So look for two numbers that multiply to make ${a * b} and add up to ${a + b}.`, `{${par(a)} × ${par(b)} = ${a * b}} and {${a} ${plus(b)} = ${a + b}}, so the numbers are ${a} and ${b}.`, `The answer is {${out}}.`);
  });
  const zero = 'A product is zero only when one of its parts is zero';
  skill('quadratic-factor', 'Solve by factoring', 9, 'factor two-step', 'factor-pair zero-product', (r, z) => {
    const small = v => v >= -3 && v <= 9; let a, b; do { a = z ? r.nz(-20, 20) : r.nz(-3, 9); b = z ? r.nz(-20, 20) : r.int(1, 9); } while (a === b || (z === 1 && small(a) && small(b)));
    const lo = Math.min(a, b), hi = Math.max(a, b), B = -(a + b), C = a * b, k = z === 2 ? r.int(2, 4) : 1, moved = z === 2 && r() < 0.5;
    const find = `Look for two numbers that multiply to make ${C} and add up to ${B}. They're ${-a} and ${-b}, which gives {(${poly([1, -a])})(${poly([1, -b])}) = 0}.`, end = [`${zero}, so {${poly([1, -a])} = 0} or {${poly([1, -b])} = 0}.`, `So {x = ${lo}} or {x = ${hi}}.`];
    if (moved) return q(`Solve: {${poly([1, B, 0])} = ${-C}}`, both(lo, hi), `Factoring only helps when one side is zero, so ${C > 0 ? `add ${C} to` : `take ${-C} from`} both sides first: {${poly([1, B, C])} = 0}.`, find, ...end);
    if (k > 1) return q(`Solve: {${poly([k, k * B, k * C])} = 0}`, both(lo, hi), `Every term divides by ${k}, so divide both sides by ${k} first: {${poly([1, B, C])} = 0}.`, find, ...end);
    return q(`Solve: {${poly([1, B, C])} = 0}`, both(lo, hi), find, ...end);
  });
  skill('quadratic-formula', 'The quadratic formula', 9, 'quadratic-factor roots', 'quadratic-formula', (r, z) => {
    const formula = 'The solutions of {ax^2 + bx + c = 0} are {x = (-b ± sqrt(b^2 - 4ac))/(2a)}.';
    if (z === 2) { const h = r.nz(-6, 6), k = r.pick([2, 3, 5, 6, 7]), B = 2 * h, C = h * h - k, shown = `x = ${-h} ± sqrt(${k})`;
      return q(`Solve with the quadratic formula: {${poly([1, B, C])} = 0}`, { ...both(-h - Math.sqrt(k), -h + Math.sqrt(k), shown), takes: 'Both answers, written together like "-3 ± sqrt(2)" or apart like "-3 + sqrt(2), -3 - sqrt(2)". You can type +- for ±, and sqrt or √. Decimals rounded to two or more places are right too.' }, `${formula} Here {a = 1}, {b = ${B}}, and {c = ${C}}.`, `Under the root: {${par(B)}^2 - 4 × 1 × ${par(C)} = ${4 * k}}.`, `{sqrt(${4 * k}) = 2sqrt(${k})}, because {${4 * k} = 4 × ${k}}.`, `So {x = (${-B} ± 2sqrt(${k}))/2}. Dividing both parts of the top by 2 gives {${shown}}.`); }
    let p, m; const a = z ? r.int(2, 5) : 1; do { p = r.nz(-9, 9); m = r.nz(-9, 9); } while (p === a * m || (z && p % a === 0));
    // The roots are p/a and m.
    const B = -(p + a * m), C = p * m, D = B * B - 4 * a * C, rt = Math.sqrt(D), x1 = (-B - rt) / (2 * a), x2 = (-B + rt) / (2 * a), show = v => frac(Math.round(v * a), a), ans = both(x1, x2, `x = ${show(x1)} or x = ${show(x2)}`);
    return q(`Solve with the quadratic formula: {${poly([a, B, C])} = 0}`, ans, `${formula} Here {a = ${a}}, {b = ${B}}, and {c = ${C}}.`, `Under the root: {${par(B)}^2 - 4 × ${a} × ${par(C)} = ${D}}, and {sqrt(${D}) = ${rt}}.`, `So {x = (${-B} ± ${rt})/${2 * a}}. The minus gives {${-B - rt}/${2 * a}} and the plus gives {${-B + rt}/${2 * a}}.`, `So {x = ${show(x1)}} or {x = ${show(x2)}}.`);
  });

  group('Functions');
  skill('function-value', 'Read f(x)', 9, 'evaluate square-roots', 'substitute', (r, z) => {
    const a = r.nz(-5, 6), b = r.nz(-9, 9), c = r.nz(-12, 12), x = r.nz(-6, 6), f = t => a * t * t + b * t + c, put = t => `${a === 1 ? '' : a === -1 ? '-' : `${par(a)} × `}${t * t} ${Math.abs(b) === 1 ? plus(b * t) : `${b < 0 ? '-' : '+'} ${Math.abs(b)} × ${par(t)}`} ${plus(c)}`, means = '{f(x)} names a rule, and the number in the brackets is what goes in for x.';
    if (z === 0) { const m = r.int(2, 9), k = r.int(1, 20), t = r.int(1, 9); return q(`If {f(x) = ${poly([m, k])}}, what is {f(${t})}?`, num(m * t + k), `${means} Put ${t} in for x.`, `{${m} × ${t} + ${k} = ${m * t + k}}`); }
    if (z === 1) return q(`If {f(x) = ${poly([a, b, c])}}, what is {f(${x})}?`, num(f(x)), `${means} Put ${x} in for every x, and square before you multiply: {${par(x)}^2 = ${x * x}}.`, `{${put(x)} = ${f(x)}}`);
    let y; do y = r.nz(-6, 6); while (y === x);
    return q(`If {f(x) = ${poly([a, b, c])}}, what is {f(${x}) - f(${y})}?`, num(f(x) - f(y)), `${means} Work out each one by itself, and square before you multiply. {f(${x}) = ${put(x)} = ${f(x)}}.`, `{f(${y}) = ${put(y)} = ${f(y)}}.`, `{${f(x)} - ${par(f(y))} = ${f(x) - f(y)}}`);
  });
  skill('composition', 'One function inside another', 9, 'function-value distribute', 'composition', (r, z) => {
    const a = z ? r.nz(-6, 6) : r.int(2, 5), b = z ? r.nz(-9, 9) : r.int(1, 9), c = r.int(2, z ? 7 : 4), d = z ? r.nz(-9, 9) : r.int(1, 9), x = z ? r.int(-8, 8) : r.int(1, 6), g = c * x + d, inside = '{f(g(x))} means work out g first, and then put its answer into f.';
    if (z < 2) return q(`If {f(x) = ${poly([a, b])}} and {g(x) = ${poly([c, d])}}, what is {f(g(${x}))}?`, num(a * g + b), `${inside} {g(${x}) = ${c} × ${par(x)} ${plus(d)} = ${g}}.`, `{f(${g}) = ${par(a)} × ${par(g)} ${plus(b)} = ${a * g + b}}`);
    const out = poly([a * c, a * d + b]);
    return q(`If {f(x) = ${poly([a, b])}} and {g(x) = ${poly([c, d])}}, what is {f(g(x))}? Give an expression in x.`, expr(out, 'flat'), `${inside} Here that means putting the whole of {${poly([c, d])}} in place of x in f: {${a === 1 ? '' : a === -1 ? '-' : a}(${poly([c, d])}) ${plus(b)}}.`, `Multiply out the bracket: {${a === 1 ? '' : a === -1 ? '-' : a}(${poly([c, d])}) = ${poly([a * c, a * d])}}.`, `{${a * d} ${plus(b)} = ${a * d + b}}, so {f(g(x)) = ${out}}.`);
  });
  skill('inverse', 'Undo a function', 10, 'function-value two-step', 'inverse-function', (r, z) => {
    const a = r.int(2, 12), b = r.nz(-30, 30), undo = 'An inverse undoes the function, so write y for the output and solve for x.';
    if (z === 0) return r() < 0.5 ? q(`Find the inverse of {f(x) = ${poly([1, b])}}.`, expr(poly([1, -b])), `${undo} {y = ${poly([1, b])}}, and ${b > 0 ? `taking ${b} from` : `adding ${-b} to`} both sides gives {x = ${poly([1, -b], 'y')}}.`, `Swap the letters, so the input is called x again. The inverse is {${poly([1, -b])}}.`)
      : q(`Find the inverse of {f(x) = ${a}x}.`, expr(`x/${a}`), `${undo} {y = ${a}x}, and dividing both sides by ${a} gives {x = y/${a}}.`, `Swap the letters, so the input is called x again. The inverse is {x/${a}}.`);
    if (z === 1) { const shown = `(x ${plus(-b)})/${a}`; return q(`Find the inverse of {f(x) = ${poly([a, b])}}.`, expr(shown), `${undo} {y = ${poly([a, b])}}, and ${b > 0 ? `taking ${b} from` : `adding ${-b} to`} both sides gives {y ${plus(-b)} = ${a}x}.`, `Dividing both sides by ${a} gives {x = (y ${plus(-b)})/${a}}.`, `Swap the letters, so the input is called x again. The inverse is {${shown}}.`); }
    let c; do c = r.int(2, 9); while (c === a);
    const shown = `(${c}x ${plus(-b)})/${a}`;
    return q(`Find the inverse of {f(x) = (${poly([a, b])})/${c}}.`, expr(shown), `${undo} {y = (${poly([a, b])})/${c}}, and multiplying both sides by ${c} gives {${c}y = ${poly([a, b])}}.`, `${b > 0 ? `Taking ${b} from` : `Adding ${-b} to`} both sides gives {${c}y ${plus(-b)} = ${a}x}, and dividing by ${a} gives {x = (${c}y ${plus(-b)})/${a}}.`, `Swap the letters, so the input is called x again. The inverse is {${shown}}.`);
  });
  skill('arithmetic-sequence', 'Patterns that add', 9, 'two-step signed-add', 'arithmetic-sequence', (r, z) => {
    const a = z ? r.int(-20, 40) : r.int(1, 20), d = z ? r.nz(-9, 12) : r.int(2, 9), n = r.int(10, 60), v = a + (n - 1) * d, first = [a, a + d, a + 2 * d, a + 3 * d], change = `Each term is ${Math.abs(d)} ${d < 0 ? 'less' : 'more'} than the one before, because {${a + d} - ${par(a)} = ${d}}.`;
    if (z === 0) return q(`A pattern goes ${first.join(', ')}. What comes next?`, num(a + 4 * d), change, `{${a + 3 * d} + ${d} = ${a + 4 * d}}`);
    if (z === 1) return q(`A pattern starts ${first.join(', ')}. What's term number ${n}?`, num(v), change, `Getting from term 1 to term ${n} takes {${n} - 1 = ${n - 1}} steps of {${d}}, so term ${n} is {${a} + ${n - 1} × ${par(d)} = ${v}}.`);
    return q(`A pattern starts ${first.join(', ')}. Which term number is ${v}?`, num(n), change, `Getting from ${a} to ${v} is a change of {${v} - ${par(a)} = ${v - a}}, which takes {${v - a} ÷ ${par(d)} = ${n - 1}} steps.`, `The pattern begins at term 1, so after ${n - 1} steps you're at term {${n - 1} + 1 = ${n}}.`);
  });
  skill('geometric-sequence', 'Patterns that multiply', 9, 'arithmetic-sequence powers', 'geometric-sequence', (r, z) => {
    if (z === 2) { const half = r() < 0.5, n = r.int(5, half ? 8 : 7), k = half ? 2 : r.pick([-2, -3]), a = half ? r.int(1, 9) * 2 ** (n - 1) : r.int(1, 9), v = half ? a / 2 ** (n - 1) : a * k ** (n - 1), mult = half ? '1/2' : String(k), second = half ? a / 2 : a * k;
      return q(`A pattern starts ${a}, ${second}, ${half ? a / 4 : a * k * k}. Each term is multiplied by the same number. What's term number ${n}?`, num(v), `The multiplier is the second term divided by the first: {${second} ÷ ${a} = ${mult}}.`, `Getting from term 1 to term ${n} takes ${n - 1} multiplications, so term ${n} is {${a} × (${mult})^${n - 1} = ${v}}.`); }
    const a = z ? r.int(2, 9) : r.int(1, 9), k = r.pick(z ? [2, 3] : [2, 3, 5, 10]), n = r.int(5, 7), v = a * k ** (n - 1), mult = `The multiplier is the second term divided by the first: {${a * k} ÷ ${a} = ${k}}.`;
    return z === 0 ? q(`A pattern goes ${a}, ${a * k}, ${a * k * k}. Each term is multiplied by the same number. What comes next?`, num(a * k ** 3), mult, `{${a * k * k} × ${k} = ${a * k ** 3}}`)
      : q(`A pattern starts ${a}, ${a * k}, ${a * k * k}. Each term is multiplied by the same number. What's term number ${n}?`, num(v), mult, `Getting from term 1 to term ${n} takes ${n - 1} multiplications, so term ${n} is {${a} × ${k}^${n - 1} = ${v}}.`);
  });
  const GROW = [[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [8, 2], [10, 2], [10, 3]];
  skill('growth', 'Doubling, halving, and interest', 9, 'geometric-sequence percent-change', 'exponential-growth', (r, z) => {
    if (z === 2) { const [p, n] = r.pick(GROW), start = r.pick([1000, 2000, 4000, 5000, 8000]), f = 1 + p / 100, v = +(start * f ** n).toFixed(2), who = r.pick(NAMES);
      return q(`${who} puts ${money(start)} in an account that adds ${p}% interest once a year. How much is in it after ${n} years?`, cash(v), `Adding ${p}% leaves ${100 + p}% of what was there, which is the same as multiplying by ${f}. That happens once each year, to the new amount every time.`, `After ${n} years the amount is {${start} × ${f}^${n} = ${tidy(v)}}, so there's ${money(v)}.`); }
    const half = z === 1 && r() < 0.5, t = z ? r.int(2, 12) : 1, n = z ? r.int(2, 6) : r.int(2, 4), a = r.int(2, 40) * (half ? 2 ** n : z ? 5 : 1), v = half ? a / 2 ** n : a * 2 ** n, hours = t === 1 ? 'hour' : `${t} hours`;
    return q(half ? `${an(a) === 'an' ? 'An' : 'A'} ${a} milligram sample halves every ${hours}. How many milligrams are left after ${t * n} hours?` : `A dish has ${a} bacteria, and the number doubles every ${hours}. How many are there after ${t * n} hours?`, num(v), t === 1 ? `Each hour multiplies the number by 2, and there are ${n} hours.` : `${t * n} hours is {${t * n} ÷ ${t} = ${n}} rounds of ${t} hours, and each round ${half ? 'divides the amount by 2' : 'multiplies the number by 2'}.`, `${half ? 'Halving' : 'Doubling'} ${n} times is ${half ? 'dividing' : 'multiplying'} by {2^${n} = ${2 ** n}}, so the answer is {${a} ${half ? '÷' : '×'} ${2 ** n} = ${v}}.`);
  });
  const logMeans = b => `The log base ${b} of a number is the power you raise ${b} to, to get that number.`;
  skill('logs', 'Logarithms', 11, 'powers inverse', 'log-meaning negative-power half-power', (r, z) => {
    const b = r.int(2, 9), n = r.int(2, b > 5 ? 2 : b > 3 ? 3 : 4);
    if (z === 0) { const B = r.int(2, 10), N = r.int(1, B > 5 ? 3 : 4); return q(`What is the log base ${B} of ${B ** N}?`, num(N), logMeans(B), `{${B}^${N} = ${B ** N}}, so the log is ${N}.`); }
    if (z === 1) { const kind = r.int(0, 2);
      if (kind === 0) return q(`What is the log base ${b} of {1/${b ** n}}?`, num(-n), logMeans(b), `{${b}^${n} = ${b ** n}}, and a negative power means 1 over the positive power, so {${b}^(-${n}) = 1/${b ** n}}.`, `The log is {-${n}}.`);
      if (kind === 1) return q(`What is the log base ${b * b} of ${b}?`, fraction(1, 2), logMeans(b * b), `{sqrt(${b * b}) = ${b}}, and taking a square root is the same as raising to the power {1/2}, so {${b * b}^(1/2) = ${b}}.`, `The log is {1/2}.`);
      const m = r.int(2, 9); return q(`What is ${m} times the log base ${b} of ${b ** n}?`, num(m * n), logMeans(b), `{${b}^${n} = ${b ** n}}, so the log is ${n}.`, `{${m} × ${n} = ${m * n}}`); }
    if (r() < 0.5) { const k = r.int(2, 9); return q(`Solve for x: {${k} × ${b}^x = ${k * b ** n}}`, num(n), `Divide both sides by ${k} to leave the power by itself: {${b}^x = ${b ** n}}.`, `Now x is the power you raise ${b} to, to get ${b ** n}, which is the log base ${b} of ${b ** n}.`, `{${b}^${n} = ${b ** n}}, so {x = ${n}}.`); }
    const a = r.pick([2, 2, 3, 5]), top = { 2: 10, 3: 5, 5: 3 }[a]; let c, x; do { c = r.int(2, 3); x = r.int(1, 3); } while (c * x + 1 > top); const m = c * x + 1;
    return q(`Solve for x: {${a}^(${c}x + 1) = ${a ** m}}`, num(x), `Write the right side as a power of ${a}: {${a}^${m} = ${a ** m}}.`, `Only one power of ${a} gives ${a ** m}, and that's the log base ${a} of ${a ** m}, which is ${m}. So {${c}x + 1 = ${m}}.`, `Take 1 from both sides, and divide by ${c}: {x = ${x}}.`);
  });
  const BASES = [[6, 2, 3], [10, 2, 5], [12, 3, 4], [15, 3, 5], [14, 2, 7], [20, 4, 5]];
  skill('log-rules', 'Rules of logarithms', 11, 'logs', 'log-product log-quotient log-power log-meaning', (r, z) => {
    const [b, p, s] = r.pick(BASES), n = r.int(1, b > 12 ? 2 : 3);
    if (z === 0) return q(`What is the log base ${b} of ${p ** n}, plus the log base ${b} of ${s ** n}?`, num(n), `Adding two logs with the same base gives the log of the two numbers multiplied together, so this is the log base ${b} of {${p ** n} × ${s ** n} = ${b ** n}}.`, `${logMeans(b)} {${b}^${n} = ${b ** n}}, so the answer is ${n}.`);
    if (z === 1) { const B = r.int(2, 6), N = r.int(1, 3), u = r.int(2, 9); return q(`What is the log base ${B} of ${u * B ** N}, minus the log base ${B} of ${u}?`, num(N), `Subtracting two logs with the same base gives the log of the first number divided by the second, so this is the log base ${B} of {${u * B ** N} ÷ ${u} = ${B ** N}}.`, `${logMeans(B)} {${B}^${N} = ${B ** N}}, so the answer is ${N}.`); }
    const k = r.int(2, 3);
    return q(`What is ${k} times the log base ${b} of ${p}, plus the log base ${b} of ${s ** k}?`, num(k), `A number in front of a log can move inside as a power, so ${k} times the log of ${p} is the log of {${p}^${k} = ${p ** k}}.`, `Adding two logs with the same base gives the log of the two numbers multiplied together, so this is the log base ${b} of {${p ** k} × ${s ** k} = ${b ** k}}.`, `${logMeans(b)} {${b}^${k} = ${b ** k}}, so the answer is ${k}.`);
  });

  group('Trigonometry');
  const RATIO = { sin: 'Sine is the side across from the angle over the longest side, the hypotenuse.', cos: 'Cosine is the side next to the angle over the longest side, the hypotenuse.', tan: 'Tangent is the side across from the angle over the side next to it.' };
  skill('trig-ratios', 'Sine, cosine, and tangent', 10, 'pythagorean simplify', 'trig-ratios pythagoras', (r, z) => {
    if (z === 2) { const [a, b, c] = r.pick(TRIPLES.slice(0, 8)), [given, want] = r.pick([['sin', 'cos'], ['sin', 'tan'], ['cos', 'sin'], ['cos', 'tan'], ['tan', 'sin'], ['tan', 'cos']]), side = { sin: [a, c], cos: [b, c], tan: [a, b] }, [n, d] = side[given], [wn, wd] = side[want];
      const missing = given === 'sin' ? [`next to A`, `sqrt(${c}^2 - ${a}^2) = ${b}`] : given === 'cos' ? ['across from A', `sqrt(${c}^2 - ${b}^2) = ${a}`] : ['the hypotenuse', `sqrt(${a}^2 + ${b}^2) = ${c}`];
      return q(`In a right triangle, {${given}(A) = ${n}/${d}}. What is {${want}(A)}?`, fraction(wn, wd), `${RATIO[given]} So you can draw the triangle with those two sides as ${n} and ${d}.`, `The Pythagorean theorem gives the third side, ${missing[0]}: {${missing[1]}}.`, `${RATIO[want]} That's {${wn}/${wd}}.`); }
    let t, k, fn; do { t = r.pick(z ? TRIPLES : TRIPLES.slice(0, 3)); k = z ? r.int(1, 8) : r.int(1, 2); fn = r.pick(z ? ['sin', 'cos', 'tan'] : ['sin', 'cos']); } while (z && TRIPLES.indexOf(t) < 3 && k < 3 && fn !== 'tan');
    const [a0, b0, c0] = t, swap = r() < 0.5, a = (swap ? b0 : a0) * k, b = (swap ? a0 : b0) * k, c = c0 * k, [n, d] = { sin: [a, c], cos: [b, c], tan: [a, b] }[fn];
    return q(`A right triangle has sides ${a}, ${b}, and ${c}. Angle A is across from the side of length ${a} and next to the side of length ${b}. What is {${fn}(A)}?`, fraction(n, d), `${RATIO[fn]} Here that's {${n}/${d}}.`, low(n, d));
  });
  skill('radians', 'Degrees and radians', 11, 'circle simplify', 'radians arc-length', (r, z) => {
    if (z === 2) { const d = r.pick([2, 3, 4, 6]), n = r.pick([1, 2, 3, 5, 7].filter(k => gcd(k, d) === 1 && k < 2 * d)), R = d * r.int(1, 9), angle = `${n === 1 ? '' : n}pi/${d}`;
      return q(`A circle has a radius of ${R}. How long is the arc cut off by an angle of {${angle}} radians at its center? Answer in terms of pi.`, piNum(R * n / d), `With the angle measured in radians, the length of an arc is the radius times the angle.`, `{${R} × ${angle} = ${R * n / d === 1 ? '' : R * n / d}pi}`); }
    const KNOWN = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360], toRad = z === 0 || r() < 0.6; let deg; do { const step = r.pick([1, 2, 3, 5]); deg = z ? r.int(2, Math.floor(358 / step)) * step : r.pick(KNOWN); } while (z && toRad && KNOWN.includes(deg));
    const g = gcd(deg, 180), n = deg / g, d = 180 / g, rad = `${n === 1 ? '' : n}pi${d === 1 ? '' : `/${d}`}`, half = 'Half a turn is 180°, and it\'s also pi radians.';
    return toRad ? q(`Change ${deg}° to radians. Answer in terms of pi.`, piNum(n, d), `${half} So each degree is {pi/180} radians, and ${deg}° is {${deg}/180} of pi.`, `${frac(deg, 180) === `${deg}/180` ? `{${deg}/180} is already in lowest terms` : `{${deg}/180} in lowest terms is {${frac(deg, 180)}}`}, so the angle is {${rad}}.`)
      : q(`Change {${rad}} radians to degrees.`, num(deg), `${half} So swap pi for 180° to change radians to degrees.`, `{${n} × 180 ÷ ${d} = ${deg}}`);
  });
  const SPECIAL = [['sin', 30, 0.5], ['cos', 60, 0.5], ['tan', 45, 1], ['sin', 90, 1], ['cos', 0, 1], ['cos', 180, -1], ['sin', 150, 0.5], ['cos', 120, -0.5], ['sin', 210, -0.5], ['tan', 135, -1], ['cos', 300, 0.5], ['sin', 270, -1], ['tan', 225, 1], ['sin', 330, -0.5], ['cos', 240, -0.5], ['tan', 315, -1]];
  const half = v => Math.abs(v) === 1 ? String(v) : v < 0 ? '-1/2' : '1/2';
  skill('special-angles', 'Special angles', 11, 'trig-ratios radians signed-multiply', 'special-angle-values reference-angle radians', (r, z) => {
    const [fn, deg, v] = r.pick(z === 2 ? SPECIAL : z ? SPECIAL.slice(5) : SPECIAL.slice(0, 5)), k = r.int(2, 80), ref = deg % 180 === 0 ? 0 : deg % 180 === 90 ? 90 : deg > 270 ? 360 - deg : deg > 180 ? deg - 180 : deg > 90 ? 180 - deg : deg, g = gcd(deg, 180) || 180, rad = deg === 0 ? '0' : `${deg / g === 1 ? '' : deg / g}pi${180 / g === 1 ? '' : `/${180 / g}`}`;
    const shown = z === 2 ? rad : `${deg}°`, base = { sin: 'the sine of 30° is {1/2}', cos: 'the cosine of 60° is {1/2}', tan: 'the tangent of 45° is 1' }[fn], name = { sin: 'sine', cos: 'cosine', tan: 'tangent' }[fn];
    const why = deg === ref ? (ref === 90 || ref === 0 ? `At ${deg}° the point on the unit circle is {(${Math.round(Math.cos(deg * Math.PI / 180))}, ${Math.round(Math.sin(deg * Math.PI / 180))})}. Cosine is its first number and sine is its second, so {${fn}(${deg}°) = ${half(v)}}.` : `It's worth knowing this one by heart: ${base}.`)
      : ref === 90 || ref === 0 ? `At ${deg}° the point on the unit circle is {(${Math.round(Math.cos(deg * Math.PI / 180))}, ${Math.round(Math.sin(deg * Math.PI / 180))})}. Cosine is its first number and sine is its second, so {${fn}(${deg}°) = ${half(v)}}.`
        : `${deg}° is ${ref}° away from the flat line through 0° and 180°, so its ${name} is the same size as the ${name} of ${ref}°, which is ${fn === 'tan' ? '1' : '{1/2}'}. In the ${deg < 180 ? 'second' : deg < 270 ? 'third' : 'fourth'} quarter of the circle, ${name} is ${v < 0 ? 'negative' : 'positive'}, so {${fn}(${deg}°) = ${half(v)}}.`;
    return q(`What is {${k} × ${fn}(${shown})}?`, num(k * v), z === 2 && deg ? `Change the angle to degrees by swapping pi for 180°: {${rad}} is ${deg}°.` : '', why, `{${k} × ${v < 0 ? `(${half(v)})` : half(v)} = ${tidy(k * v)}}`);
  });
  // Each story: how long the slanted thing can sensibly be, its angle, what's asked, and the same story turned around.
  const SLANTS = [
    [6, 120, 30, n => `A ramp is ${n} feet long and makes a 30° angle with the ground. How many feet does it rise?`, n => `A ramp rises ${n} feet and makes a 30° angle with the ground. How many feet long is the ramp?`],
    [40, 400, 30, n => `A kite string is ${n} feet long, straight, and at 30° to the ground. How many feet above your hand is the kite?`, n => `A kite is ${n} feet above your hand, and its straight string is at 30° to the ground. How many feet long is the string?`],
    [8, 40, 60, n => `A ladder ${n} feet long leans on a wall and makes a 60° angle with the ground. How many feet is its foot from the wall?`, n => `A ladder leans on a wall with its foot ${n} feet from the wall, and makes a 60° angle with the ground. How many feet long is the ladder?`],
    [20, 150, 30, n => `An escalator is ${n} feet long and climbs at 30° to the floor. How many feet higher is the top than the bottom?`, n => `An escalator climbs ${n} feet at 30° to the floor. How many feet long is it?`],
    [60, 500, 30, n => `A zip line is ${n} feet long, straight, and slopes down at 30° from level. How many feet does a rider drop?`, n => `A straight zip line drops ${n} feet and slopes down at 30° from level. How many feet long is it?`],
    [20, 200, 60, n => `A wire ${n} feet long runs straight from the top of a pole to the ground, at 60° to the ground. How many feet from the pole is it pinned?`, n => `A wire runs straight from the top of a pole to a pin ${n} feet from the pole, at 60° to the ground. How many feet long is the wire?`],
  ];
  skill('trig-side', 'Find a side with trigonometry', 11, 'special-angles', 'trig-ratios special-angle-values', (r, z) => {
    const [lo, hi, deg, story, back] = r.pick(SLANTS), len = z === 1 ? r.int(lo / 2, hi / 2 - 1) * 2 + 1 : z ? r.int(lo, hi) : r.int(lo / 2, hi / 2) * 2, which = deg === 60 ? `The distance along the ground is next to the angle, and the slanted length is the hypotenuse, so use cosine: {cos(60°) = 1/2}.` : `The height is across from the angle, and the slanted length is the hypotenuse, so use sine: {sin(30°) = 1/2}.`;
    if (z < 2) return q(story(len), num(len / 2), which, `The side is half the slanted length: {${len} × 1/2 = ${tidy(len / 2)}}.`);
    const n = Math.round(len / 2);
    return q(back(n), num(2 * n), which, `So the ${deg === 60 ? 'distance' : 'height'}, ${n}, is half the slanted length, and the slanted length is twice as much: {${n} × 2 = ${2 * n}}.`);
  });
  const SIXTY = [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]], WIDE = [[3, 5, 7], [7, 8, 13], [5, 16, 19], [7, 33, 37]];
  skill('law-of-cosines', 'The law of cosines', 11, 'trig-side pythagorean', 'law-of-cosines special-angle-values', (r, z) => {
    const law = 'The law of cosines says {c^2 = a^2 + b^2 - 2ab cos(C)}, where C is the angle between sides a and b and c is the side across from it.';
    if (z === 1) { const a = r.int(2, 12), b = r.int(2, 12), deg = r.pick([60, 120]), sq = a * a + b * b + (deg === 60 ? -a * b : a * b), s = surd(sq);
      return q(`Two sides of a triangle are ${a} and ${b}, with a ${deg}° angle between them. How long is the third side? Give the exact answer, with a square root if you need one.`, s, `${law} Here {cos(${deg}°) = ${deg === 60 ? '1/2' : '-1/2'}}.`, `{${a}^2 + ${b}^2 - 2 × ${a} × ${b} × ${deg === 60 ? '1/2' : '(-1/2)'} = ${sq}}`, Number.isInteger(Math.sqrt(sq)) ? `The side is {sqrt(${sq}) = ${s.answer}}.` : s.answer === `sqrt(${sq})` ? `The side is {sqrt(${sq})}, which can't be made simpler.` : `The side is {sqrt(${sq})}, which simplifies to {${s.answer}}.`); }
    const kind = z === 2 ? r.int(0, 2) : r.int(0, 1), k = r.int(1, z ? 3 : 2), [a, b, c] = (kind === 2 ? r.pick(TRIPLES.slice(0, 5)) : r.pick(kind ? WIDE.slice(0, z ? 4 : 3) : SIXTY)).map(x => x * k), deg = [60, 120, 90][kind], cos = ['1/2', '-1/2', '0'][kind];
    if (z === 0) return q(`Two sides of a triangle are ${a} and ${b}, with a ${deg}° angle between them. How long is the third side?`, num(c), `${law} Here {cos(${deg}°) = ${cos}}.`, `{${a}^2 + ${b}^2 - 2 × ${a} × ${b} × ${kind ? '(-1/2)' : '1/2'} = ${c * c}}`, `The side is {sqrt(${c * c}) = ${c}}.`);
    return q(`A triangle has sides of ${a}, ${b}, and ${c}. How many degrees is the angle across from the side of length ${c}?`, num(deg), `${law} Solving that for the cosine gives {cos(C) = (a^2 + b^2 - c^2)/(2ab)}.`, `{(${a}^2 + ${b}^2 - ${c}^2)/(2 × ${a} × ${b}) = ${cos}}`, `The angle between 0° and 180° whose cosine is {${cos}} is ${deg}°.`);
  });

  group('Statistics');
  skill('counting', 'Count the choices', 10, 'multiply divide', 'counting-principle combinations', (r, z) => {
    if (z === 0) { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), three = r() < 0.5;
      return q(`A cafe has ${a} kinds of sandwich${three ? `, ${b} kinds of drink, and ${c} kinds of fruit` : ` and ${b} kinds of drink`}. In how many ways can you pick one of each?`, num(three ? a * b * c : a * b), `Every sandwich can go with every drink${three ? ', and every one of those pairs can go with every fruit' : ''}, so multiply the numbers of choices.`, three ? `{${a} × ${b} × ${c} = ${a * b * c}}` : `{${a} × ${b} = ${a * b}}`); }
    if (z === 2) { const w = r.int(4, 12), m = r.int(3, 12), pairs = w * (w - 1) / 2;
      return q(`A club has ${w} women and ${m} men. In how many ways can it pick a group of 2 women and 1 man?`, num(pairs * m), `Pick the 2 women first. There are {${w} × ${w - 1} = ${w * (w - 1)}} ways to pick one and then another, but that counts each pair twice, once in each order, so there are {${w * (w - 1)} ÷ 2 = ${pairs}} pairs.`, `Every pair can go with any of the ${m} men, so multiply: {${pairs} × ${m} = ${pairs * m}}.`); }
    const n = r.int(5, 12), k = r.int(2, 3), order = r() < 0.5, who = r.pick(['A club', 'A choir', 'A class', 'A team']); let p = 1, f = 1; for (let i = 0; i < k; i++) { p *= n - i; f *= i + 1; }
    const tops = Array.from({ length: k }, (_, i) => n - i).join(' × '), lineups = Array.from({ length: k }, (_, i) => k - i).join(' × ');
    return q(order ? `${who} has ${n} people. In how many ways can it fill ${k} different jobs, with no one holding two?` : `${who} has ${n} people. In how many ways can it pick a group of ${k}?`, num(order ? p : p / f), `There are ${n} choices for the first person, then one fewer each time, because nobody is picked twice: {${tops} = ${p}}.`, order ? `The jobs are different, so each order counts as its own way, and the answer is ${p}.` : `In a group, order doesn't matter, and the same ${k} people can be lined up in {${lineups} = ${f}} orders. So divide: {${p} ÷ ${f} = ${p / f}}.`);
  });
  skill('deviation', 'Standard deviation', 11, 'mean roots', 'standard-deviation sample-deviation', (r, z) => {
    const k = r.int(1, 3), m = r.int(7 * k + 1, 7 * k + 50), [gaps, sd] = r.pick(z === 2 ? [[[-1, -1, 0, 1, 1], 1], [[-3, 0, 3], 3], [[-2, -2, 0, 2, 2], 2], [[-4, -4, 0, 4, 4], 4]] : z ? [[[-7, -1, 1, 7], 5], [[-3, -1, 0, 1, 3], 2], [[-6, -2, 0, 2, 6], 4]] : [[[-1, -1, 1, 1], 1], [[-3, -3, 3, 3], 3], [[-2, -2, 2, 2], 2], [[-4, -4, 4, 4], 4]]);
    const a = r.mix(gaps.map(d => m + d * k)), v = sd * k, sq = a.map(x => (x - m) ** 2), n = a.length, s = total(sq);
    return q(`Find the ${z === 2 ? 'sample' : 'population'} standard deviation of ${a.join(', ')}.`, num(v), `Standard deviation measures how far the values sit from their mean. The mean is {${total(a)} ÷ ${n} = ${m}}.`, `Take each value's gap from the mean and square it: ${sq.join(', ')}. Those add up to ${s}.`, z === 2 ? `For a sample, divide by one less than the number of values: {${s} ÷ ${n - 1} = ${s / (n - 1)}}.` : `For a whole population, divide by the number of values: {${s} ÷ ${n} = ${s / n}}.`, `The standard deviation is the square root of that: {sqrt(${v * v}) = ${v}}.`);
  });

  group('Geometry');
  skill('polygon-angles', 'Angles in shapes with many sides', 9, 'angles angle-facts', 'polygon-angle-sum', (r, z) => {
    const cut = n => `A shape with ${n} straight sides can be cut into {${n} - 2 = ${n - 2}} triangles, and each triangle's angles add up to 180°.`;
    if (z === 0) { const a = r.int(65, 110), b = r.int(65, 110), c = r.int(65, Math.min(120, 300 - a - b));
      return q(`Three angles of a four-sided shape are ${a}°, ${b}°, and ${c}°. How many degrees is the fourth?`, num(360 - a - b - c), `${cut(4)} So the four angles add up to {2 × 180 = 360}.`, `{360 - ${a} - ${b} - ${c} = ${360 - a - b - c}}`); }
    const n = z === 1 ? r.int(5, 12) : r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), s = (n - 2) * 180;
    return z === 1 ? q(`What do the inside angles of a shape with ${n} straight sides add up to, in degrees?`, num(s), cut(n), `{${n - 2} × 180 = ${s}}`)
      : q(`A shape has ${n} equal sides and ${n} equal angles. How many degrees is each inside angle?`, num(s / n), `${cut(n)} So the angles add up to {${n - 2} × 180 = ${s}}.`, `All ${n} angles are equal, so each is {${s} ÷ ${n} = ${s / n}}.`);
  });
  const SHAPES = [[3, 4, 5], [4, 5, 6], [5, 6, 8], [6, 7, 9], [4, 6, 7], [5, 7, 10], [6, 8, 10], [7, 9, 12]];
  skill('similar-triangles', 'Triangles with the same shape', 9, 'proportion angles', 'similar-triangles', (r, z) => {
    const same = 'Two triangles with the same shape are scaled copies of each other, so every side of one is the same number of times as long as the matching side of the other.';
    if (z === 2) { const h = r.int(3, 9), s = r.int(2, 8), k = r.int(3, 12), thing = r.pick(['tree', 'flagpole', 'tower', 'streetlight']);
      return q(`${an(h) === 'an' ? 'An' : 'A'} ${h}-foot post casts ${an(s)} ${s}-foot shadow. At the same moment, a ${thing} casts ${an(s * k)} ${s * k}-foot shadow. How many feet tall is the ${thing}?`, num(h * k), `The sun hits both at the same angle, so the post with its shadow and the ${thing} with its shadow make two triangles with the same shape. ${same}`, `The ${thing}'s shadow is {${s * k} ÷ ${s} = ${k}} times as long as the post's, so the ${thing} is ${k} times as tall: {${h} × ${k} = ${h * k}}.`); }
    const [a, b, c] = r.pick(SHAPES), k = z ? r.pick([1.5, 2.5, 3.5, 0.5]) : r.int(2, 6), A = z && k % 1 ? a * 2 : a, B = z && k % 1 ? b * 2 : b, C = z && k % 1 ? c * 2 : c;
    return q(`Two triangles have the same shape. The first has sides ${A}, ${B}, and ${C}. The shortest side of the second is ${A * k}. How long is the longest side of the second?`, num(C * k), same, `The shortest sides match, and {${A * k} ÷ ${A} = ${k}}, so the second triangle is ${k} times the size of the first.`, `Its longest side is {${C} × ${k} = ${C * k}}.`);
  });
};
