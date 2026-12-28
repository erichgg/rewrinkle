// First-year college: limits, derivatives, integrals, probability distributions, vectors, and matrices.
export default ({ group, skill, q, num, cash, fraction, surd, expr, anti, tuple, gcd, tidy, money, par, frac, low, plus, poly, total, and, NAMES }) => {
  // sum([3, 'sin(x)'], [-1, 'e^x']) is 3sin(x) - e^x. A third entry keeps a 1 in front, for bodies like /x.
  const sum = (...ts) => { let out = ''; for (const [c, b = '', keep] of ts) { if (!c) continue; const a = Math.abs(c), body = (a === 1 && b && !keep ? '' : tidy(a)) + b; out += out ? (c < 0 ? ` - ${body}` : ` + ${body}`) : (c < 0 ? '-' : '') + body; } return out || '0'; };
  const mono = (c, p, x = 'x') => poly([c, ...Array(p).fill(0)], x);
  const times = (k, s) => `${k === 1 ? '' : k === -1 ? '-' : k}(${s})`;
  const pw = k => k === 1 ? '' : `^${k}`;
  const co = c => c === 1 ? '' : c === -1 ? '-' : c;
  const whole = (n, d) => n % d ? fraction(n, d) : num(n / d);
  // A fraction in front goes in its own brackets, like (1/4)sin(4x), so the display can't read it as part of what follows.
  const scaled = (n, d, body) => { const g = gcd(n, d), N = n / g, D = d / g; return `${D === 1 ? co(N) : `(${N}/${D})`}${body}`; };
  const value = (cs, p) => cs.reduce((s, c) => s * p + c, 0);
  // The sum you'd write to work out a polynomial at a number: at([2, -3, 1], 4) is 2 × 4^2 - 3 × 4 + 1.
  const at = (cs, p) => { let out = ''; cs.forEach((c, i) => { if (!c) return; const k = cs.length - 1 - i, a = Math.abs(c), body = k === 0 ? String(a) : `${a === 1 ? '' : `${a} × `}${par(p)}${pw(k)}`; out += out ? ` ${c < 0 ? '-' : '+'} ${body}` : c < 0 ? (a === 1 && k > 1 && p >= 0 ? `-(${body})` : `-${body}`) : body; }); return out || '0'; };
  const slopes = cs => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));
  const fac = k => k === 0 ? 'x' : `(${poly([1, -k])})`;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const vec = v => `(${v.join(', ')})`;
  const rows = m => and(m.map(row => `{${vec(row)}}`));

  group('Limits');
  const close = (f, a) => `What does {${f}} get close to as x gets close to ${a}?`;
  skill('limit', 'Limits', 13, 'function-value quadratic-factor', 'limit-meaning limit-substitute limit-cancel', (r, z) => {
    if (z === 0) { const cs = [r.nz(-3, 3), r.nz(-9, 9), r.int(-9, 9)], p = r.int(-5, 5), v = value(cs, p);
      return q(close(poly(cs), p), num(v), `A limit is the value an expression closes in on as x closes in on a number. A polynomial's graph has no gaps or jumps, so its limit at ${p} is what you get by putting ${p} in for x.`, `{${at(cs, p)} = ${v}}`); }
    let a, b, c; do { a = r.nz(-6, 6); b = r.nz(-6, 6); c = r.nz(-6, 6); } while (a === b || a === c || b === c);
    const top = poly([1, -(a + b), a * b]), bottom = poly([1, -(a + c), a * c]), hole = `Putting ${a} in for x gives 0 on the top and 0 on the bottom, which tells you nothing. Factor instead.`, near = `A limit is about x near ${a}, never x at ${a} itself`;
    if (z === 1) return q(close(`(${top})/(${poly([1, -a])})`, a), num(a - b), hole, `{${top} = ${fac(a)}${fac(b)}}`, `${near}, and for every other x the {${fac(a)}} on the top cancels with the bottom and leaves {${poly([1, -b])}}.`, `As x gets close to ${a}, that gets close to {${a} ${plus(-b)} = ${a - b}}.`);
    return q(close(`(${top})/(${bottom})`, a), whole(a - b, a - c), hole, `{${top} = ${fac(a)}${fac(b)}} and {${bottom} = ${fac(a)}${fac(c)}}.`, `${near}, and for every other x the {${fac(a)}} cancels and leaves {${fac(b)}/${fac(c)}}.`, `As x gets close to ${a}, that gets close to {(${a} ${plus(-b)})/(${a} ${plus(-c)}) = ${frac(a - b, a - c)}}.`);
  });
  const grows = f => `What does {${f}} get close to as x grows without end?`;
  skill('limit-infinity', 'Limits far out', 13, 'limit simplify', 'limit-infinity', (r, z) => {
    const a = r.int(1, 9), c = r.int(2, 9), b = r.nz(-9, 9), d = r.nz(-9, 9), e = r.int(-9, 9), f = r.nz(-9, 9), shrink = 'A number divided by x shrinks toward 0 as x grows, and a number divided by {x^2} shrinks faster still.';
    if (z === 0) return q(grows(`(${poly([a, b])})/(${poly([c, d])})`), whole(a, c), `Divide every term on the top and the bottom by x, which doesn't change what the fraction is worth: {(${a} ${plus(b)}/x)/(${c} ${plus(d)}/x)}.`, `A number divided by x shrinks toward 0 as x grows. So ${Math.abs(b) === Math.abs(d) ? `both {${Math.abs(b)}/x} terms` : `{${Math.abs(b)}/x} and {${Math.abs(d)}/x}`} fade away and leave {${a}/${c}}.`, low(a, c));
    if (z === 1) return q(grows(`(${poly([a, b, e])})/(${poly([c, d, f])})`), whole(a, c), `Divide every term on the top and the bottom by {x^2}, the highest power there. The top starts with ${a} and the bottom starts with ${c}, and every other term is now a number over x or over {x^2}.`, `${shrink} So everything but the first terms fades away and leaves {${a}/${c}}.`, low(a, c));
    if (r() < 0.4) return q(grows(`(${poly([a, b])})/(${poly([c, 0, d])})`), num(0), `Divide every term on the top and the bottom by {x^2}, the highest power there. The top becomes {${a}/x ${plus(b)}/x^2} and the bottom becomes {${c} ${plus(d)}/x^2}.`, `${shrink} So the top fades to 0 while the bottom gets close to ${c}.`, `The fraction gets close to {0/${c} = 0}.`);
    const g = r.int(1, 6), h = r.nz(-9, 9), out = poly([a * g, a * h + b * g, b * h]);
    return q(grows(`((${poly([a, b])})(${poly([g, h])}))/(${poly([c, 0, d])})`), whole(a * g, c), `Multiply out the top first: {(${poly([a, b])})(${poly([g, h])}) = ${out}}.`, `Divide every term on the top and the bottom by {x^2}, the highest power there. The top starts with ${a * g} and the bottom starts with ${c}, and every other term is now a number over x or over {x^2}.`, `${shrink} So everything but the first terms fades away and leaves {${a * g}/${c}}.`, low(a * g, c));
  });

  group('Derivatives');
  const POWER = 'The power rule says the derivative of {x^n} is {nx^(n - 1)}. Bring the power down in front, and then take 1 from the power.';
  skill('power-rule', 'The power rule', 13, 'powers function-value', 'derivative-meaning power-rule derivative-sum', (r, z) => {
    const a = r.int(1, 9), n = r.int(2, 7);
    if (z === 0) return q(`Find the derivative of {${mono(a, n)}}.`, expr(mono(a * n, n - 1)), `A derivative tells you how steep a curve is at each x. ${POWER}`, `Here the power is ${n}, so {${n} × ${a} = ${a * n}} goes in front and the power drops to ${n - 1}.`, `The derivative is {${mono(a * n, n - 1)}}.`);
    if (z === 1) { const m = r.int(3, 5), k = r.nz(-6, 6), b = r.nz(-9, 9), c = r.nz(-9, 9), d = r.nz(-9, 9), cs = [k, ...Array(m - 3).fill(0), b, c, d], out = poly(slopes(cs));
      return q(`Find the derivative of {${poly(cs)}}.`, expr(out), `${POWER} Take the terms one at a time.`, `{${mono(k, m)}} gives {${mono(k * m, m - 1)}}, {${mono(b, 2)}} gives {${mono(2 * b, 1)}}, and {${mono(c, 1)}} gives ${c}.`, `A number by itself never changes, so the derivative of ${d} is 0.`, `The derivative is {${out}}.`); }
    const k = r.nz(-9, 9), m = r.int(1, 4), b = r.nz(-6, 6), p = r.int(1, 3), out = sum([-k * m, `/x^${m + 1}`, true], [b * p, p === 1 ? '' : mono(1, p - 1)]);
    return q(`Find the derivative of {${sum([k, `/x${pw(m)}`, true], [b, mono(1, p)])}}.`, expr(out), `Dividing by a power of x is the same as multiplying by a negative power, so write {${k}/x${pw(m)}} as {${co(k)}x^(-${m})}.`, `${POWER} That works for negative powers too: {-${m} × ${par(k)} = ${-k * m}} goes in front and the power drops to {-${m + 1}}, which gives {${co(-k * m)}x^(-${m + 1})}, or {${-k * m}/x^${m + 1}}.`, `{${mono(b, p)}} gives ${p === 1 ? b : `{${mono(b * p, p - 1)}}`}.`, `The derivative is {${out}}.`);
  });
  skill('slope-at-point', 'Slope at a point', 13, 'power-rule slope', 'derivative-meaning power-rule', (r, z) => {
    const slope = 'The slope of a curve at a point is the value of its derivative there.';
    if (z === 2) { const a = r.nz(-4, 4), b = r.nz(-9, 9), c = r.int(-9, 9), x = r.int(-8, 8), m = 2 * a * x + b;
      return q(`At which x does {y = ${poly([a, b, c])}} have a slope of ${m}?`, num(x), slope, `The derivative is {${poly([2 * a, b])}}, so you need {${poly([2 * a, b])} = ${m}}.`, `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: {${poly([2 * a, 0])} = ${m - b}}.`, `Divide both sides by ${2 * a}: {x = ${x}}.`); }
    const p = r.nz(-4, 4), cs = z ? [r.nz(-3, 3), r.nz(-6, 6), r.nz(-9, 9), r.int(-9, 9)] : [r.int(1, 6), 0, r.int(-9, 9)], d = slopes(cs);
    return q(`What is the slope of {y = ${poly(cs)}} at {x = ${p}}?`, num(value(d, p)), slope, `The derivative is {${poly(d)}}.`, `At {x = ${p}}, that's {${at(d, p)} = ${value(d, p)}}.`);
  });
  const DERIV = { 'sin(x)': c => [c, 'cos(x)'], 'cos(x)': c => [-c, 'sin(x)'], 'e^x': c => [c, 'e^x'], 'ln(x)': c => [c, '/x', true] };
  const FACT = { 'sin(x)': 'the derivative of {sin(x)} is {cos(x)}', 'cos(x)': 'the derivative of {cos(x)} is {-sin(x)}', 'e^x': '{e^x} is its own derivative', 'ln(x)': 'the derivative of {ln(x)} is {1/x}' };
  skill('exp-trig', 'Sine, cosine, e, and ln', 13, 'power-rule special-angles logs', 'derivative-sine-cosine derivative-exp derivative-ln derivative-sum', (r, z) => {
    const [f, g] = r.mix(Object.keys(DERIV)), a = r.pick([-1, 1]) * r.int(2, 9), b = r.nz(-9, 9), c = r.nz(-5, 5), n = r.int(2, 4);
    if (z === 0) { const out = sum(DERIV[f](a)); return q(`Find the derivative of {${sum([a, f])}}.`, expr(out), `${cap(FACT[f])}.`, `A number multiplied in front stays where it is, so the derivative is {${out}}.`); }
    if (z === 1) { const out = sum(DERIV[f](a), DERIV[g](b), [c * n, mono(1, n - 1)]);
      return q(`Find the derivative of {${sum([a, f], [b, g], [c, mono(1, n)])}}.`, expr(out), 'Take the terms one at a time. A number multiplied in front stays where it is.', `${cap(FACT[f])}, and ${FACT[g]}.`, `The power rule turns {${mono(c, n)}} into {${mono(c * n, n - 1)}}.`, `The derivative is {${out}}.`); }
    const m = r.int(3, 5), first = sum([a, 'cos(x)'], [-b, 'sin(x)'], [c * m, mono(1, m - 1)]), out = sum([-a, 'sin(x)'], [-b, 'cos(x)'], [c * m * (m - 1), mono(1, m - 2)]);
    return q(`Find the second derivative of {${sum([a, 'sin(x)'], [b, 'cos(x)'], [c, mono(1, m)])}}.`, expr(out), 'A second derivative is the derivative of the derivative, so take it twice.', `${cap(FACT['sin(x)'])}, and ${FACT['cos(x)']}. So the first derivative is {${first}}.`, `Take the derivative of that the same way, and the second derivative is {${out}}.`);
  });
  const stick = (p, f) => /^-?\d+$/.test(p) ? (p === '1' ? f : p === '-1' ? `-${f}` : p + f) : `${p} ${f}`;
  skill('product-rule', 'The product rule', 13, 'power-rule exp-trig', 'product-rule', (r, z) => {
    const f = r.pick(Object.keys(DERIV).slice(0, z ? 4 : 3)), minus = f === 'cos(x)', df = f === 'ln(x)' ? '1/x' : DERIV[f](1)[1], a = r.int(z ? 2 : 1, 5), n = r.int(1, 3), b = r.nz(-9, 9);
    const u = z === 0 ? mono(a, n) : z === 1 ? poly([a, b]) : poly([a, 0, b]), du = z === 0 ? mono(a * n, n - 1) : z === 1 ? String(a) : `${2 * a}x`, U = z ? `(${u})` : u;
    const second = f === 'ln(x)' ? `${U}/x` : z ? U + df : stick(u, df), out = `${stick(du, f)} ${minus ? '-' : '+'} ${second}`;
    return q(`Find the derivative of {${z ? U + f : stick(u, f)}}.`, expr(out), 'The product rule says that when two things are multiplied, the derivative is the first one\'s derivative times the second, plus the first times the second one\'s derivative.', `The first part is {${u}}, and its derivative is {${du}}. The second part is {${f}}, and its derivative is {${minus ? '-' : ''}${df}}.`, `${minus ? 'The minus sign on the sine turns the plus into a minus. ' : ''}The derivative is {${out}}.`);
  });
  skill('quotient-rule', 'The quotient rule', 13, 'product-rule', 'quotient-rule', (r, z) => {
    const QUOTIENT = 'The quotient rule says that for a top over a bottom, the derivative is the top\'s derivative times the bottom, minus the top times the bottom\'s derivative, all over the bottom squared.';
    const f = r.pick(['sin(x)', 'cos(x)', 'e^x']), c = r.int(1, 5), d0 = r.nz(-6, 6), d = z === 2 && f === 'e^x' && d0 === c ? d0 + 1 : d0, bot = poly([c, d]), C = c === 1 ? '' : c;
    if (z === 0) { let a, b; do { a = r.int(1, 6); b = r.nz(-6, 6); } while (a * d === b * c); const top = poly([a, b]), out = `${a * d - b * c}/(${bot})^2`;
      return q(`Find the derivative of {(${top})/(${bot})}.`, expr(out), QUOTIENT, `The top is {${top}}, and its derivative is ${a}. The bottom is {${bot}}, and its derivative is ${c}.`, `The top of the answer is {${times(a, bot)} - ${times(c, top)}}. When you multiply that out, the x terms cancel and leave {${a * d - b * c}}.`, `The derivative is {${out}}.`); }
    if (z === 1) { const a = r.int(1, 4), b = r.nz(-6, 6), top = poly([a, 0, b]), up = poly([a * c, 2 * a * d, -b * c]), out = `(${up})/(${bot})^2`;
      return q(`Find the derivative of {(${top})/(${bot})}.`, expr(out), QUOTIENT, `The top is {${top}}, and its derivative is {${2 * a}x}. The bottom is {${bot}}, and its derivative is ${c}.`, `The top of the answer is {${2 * a}x(${bot}) - ${times(c, top)} = ${up}}.`, `The derivative is {${out}}.`); }
    const up = f === 'sin(x)' ? `(${bot})cos(x) - ${C}sin(x)` : f === 'cos(x)' ? `-(${bot})sin(x) - ${C}cos(x)` : `(${bot})e^x - ${C}e^x`, out = f === 'e^x' ? `((${poly([c, d - c])})e^x)/(${bot})^2` : `(${up})/(${bot})^2`;
    return q(`Find the derivative of {${f === 'e^x' ? f : `(${f})`}/(${bot})}.`, expr(out), QUOTIENT, `The top is {${f}}, and ${FACT[f]}. The bottom is {${bot}}, and its derivative is ${c}.`, f === 'e^x' ? `The top of the answer is {${up}}. Both parts hold {e^x}, so take it out: {${up} = (${poly([c, d - c])})e^x}.` : `The top of the answer is {${up}}.`, `The derivative is {${out}}.`);
  });
  skill('chain-rule', 'The chain rule', 13, 'power-rule exp-trig composition', 'chain-rule', (r, z) => {
    const a = r.int(2, 6), b = r.nz(-9, 9), n = r.int(2, 6), s = r.int(1, 3), up = r.int(1, 9), kind = r.int(0, 3), line = poly([a, b]), curve = poly([s, 0, kind === 3 || z === 2 ? up : b]), sq = mono(s, 2);
    const sine = i => `The outside is a sine, and the derivative of sine is cosine, which gives {cos(${i})}.`, cosine = i => `The outside is a cosine, and the derivative of cosine is minus sine, which gives {-sin(${i})}.`, power = i => `The outside is something to the power ${n}, and the power rule turns that into {${n}(${i})${pw(n - 1)}}.`;
    // Each one: the function, what the outside gives, the inside, the inside's derivative, and the answer.
    const [f, outside, inside, slope, out] = z === 0 ? [`(${line})^${n}`, power(line), line, String(a), `${n * a}(${line})${pw(n - 1)}`]
      : z === 1 ? [[`sin(${line})`, sine(line), line, String(a), `${a}cos(${line})`], [`cos(${line})`, cosine(line), line, String(a), `-${a}sin(${line})`],
        [`e^(${a}x)`, `The outside is e to a power, which is its own derivative, so it gives {e^(${a}x)}.`, `${a}x`, String(a), `${a}e^(${a}x)`], [`(${curve})^${n}`, power(curve), curve, `${2 * s}x`, `${2 * s * n}x(${curve})${pw(n - 1)}`]][kind]
        : [[`sin(${curve})`, sine(curve), curve, `${2 * s}x`, `${2 * s}x cos(${curve})`], [`cos(${curve})`, cosine(curve), curve, `${2 * s}x`, `-${2 * s}x sin(${curve})`],
          [`e^(${sq})`, `The outside is e to a power, which is its own derivative, so it gives {e^(${sq})}.`, sq, `${2 * s}x`, `${2 * s}x e^(${sq})`], [`ln(${curve})`, `The outside is a natural log. The derivative of the log of something is 1 over that something, which gives {1/(${curve})}.`, curve, `${2 * s}x`, `(${2 * s}x)/(${curve})`]][kind];
    return q(`Find the derivative of {${f}}.`, expr(out), 'The chain rule is for one function inside another. Take the derivative of the outside and leave the inside alone, and then multiply by the derivative of the inside.', outside, `The inside is {${inside}}, and its derivative is ${/x/.test(slope) ? `{${slope}}` : slope}.`, `Multiply the two, and the derivative is {${out}}.`);
  });
  skill('tangent-line', 'Tangent lines', 13, 'slope-at-point line', 'tangent-line slope-intercept', (r, z) => {
    const p = r.nz(-4, 4), cs = z === 0 ? [r.int(1, 3), 0, r.int(-9, 9)] : z === 1 ? [r.nz(-3, 3), r.nz(-6, 6), r.int(-9, 9)] : [r.pick([-1, 1, 2]), r.nz(-3, 3), 0, r.int(-9, 9)];
    const d = slopes(cs), m = value(d, p), y = value(cs, p), line = poly([m, y - m * p]);
    return q(`Find the line that's tangent to {y = ${poly(cs)}} at {x = ${p}}.`, { ...expr(line), answer: `y = ${line}`, takes: 'The line\'s equation, like y = 6x - 9. The "y =" is optional.' }, 'A tangent line goes through a point on the curve and has the same slope as the curve there.', `The derivative is {${poly(d)}}, so the slope at {x = ${p}} is {${at(d, p)} = ${m}}.`, `At {x = ${p}} the curve's height is {${at(cs, p)} = ${y}}, so the line goes through {(${p}, ${y})}.`,
      m ? `A line with slope ${m} through that point is {y${y ? ` ${plus(-y)}` : ''} = ${times(m, `x ${plus(-p)}`)}}.` : `A slope of 0 means the line is flat, so it stays at that height.`, m ? `Multiply out the bracket and move the number over: {y = ${line}}.` : `The line is {y = ${line}}.`);
  });
  const FLAT = 'At a highest or lowest point a smooth curve is flat for an instant, so its slope, the derivative, is 0 there.';
  skill('minimum', 'Highest and lowest points', 13, 'slope-at-point quadratic-factor', 'flat-at-turning-point second-derivative-test', (r, z) => {
    if (z === 2) { const m = r.int(-4, 3), n = m + 2 * r.int(1, 3), cs = [1, -3 * (m + n) / 2, 3 * m * n, r.int(-9, 9)], d = slopes(cs), lowest = r() < 0.5, x = lowest ? n : m, bend = 6 * x + d[1], factored = `3${n === 0 ? fac(n) + fac(m) : fac(m) + fac(n)}`;
      return q(`At which x does {y = ${poly(cs)}} have its local ${lowest ? 'minimum' : 'maximum'}?`, num(x), FLAT, `The derivative is {${poly(d)}}, and {${poly(d)} = ${factored}}. So the slope is 0 at {x = ${m}} and at {x = ${n}}.`, `The second derivative, {${poly([6, d[1]])}}, tells the two apart. At {x = ${x}} it's {${at([6, d[1]], x)} = ${bend}}.`, `That's ${lowest ? 'positive, so the curve bends upward there and sits at the bottom of a dip' : 'negative, so the curve bends downward there and sits at the top of a hump'}. The local ${lowest ? 'minimum' : 'maximum'} is at {x = ${x}}.`); }
    const a = z ? r.nz(-3, 3) : r.int(1, 3), h = r.nz(-6, 6), cs = [a, -2 * a * h, r.int(-9, 9)], d = slopes(cs), v = value(cs, h), end = a > 0 ? 'lowest' : 'highest';
    const solve = `The derivative is {${poly(d)}}. Set it to 0, ${d[1] > 0 ? `take ${d[1]} from` : `add ${-d[1]} to`} both sides, and divide by ${d[0]}: {x = ${h}}.`, bend = `The second derivative is ${d[0]}, which is ${a > 0 ? 'positive, so the curve bends upward and the flat spot' : 'negative, so the curve bends downward and the flat spot'} at {x = ${h}} is its ${end} point.`;
    return z === 0 ? q(`At which x is {y = ${poly(cs)}} at its lowest?`, num(h), FLAT, solve, bend)
      : q(`What's the ${end} value that {y = ${poly(cs)}} reaches?`, num(v), FLAT, solve, bend, `Put {x = ${h}} back into the curve: {${at(cs, h)} = ${v}}.`);
  });
  skill('motion', 'Speed and acceleration', 13, 'slope-at-point minimum', 'velocity-derivative acceleration-derivative flat-at-turning-point', (r, z) => {
    const t = r.int(1, 6), thing = r.pick(['cart', 'train', 'robot', 'drone', 'bike']), vel = 'Velocity is how fast position changes, and which way, so it\'s the derivative of position.';
    if (z === 0) { const cs = [r.int(1, 6), r.int(1, 12), 0], d = slopes(cs);
      return q(`A ${thing}'s position in meters after t seconds is {s = ${poly(cs, 't')}}. What's its velocity, in meters per second, at {t = ${t}}?`, num(value(d, t)), vel, `The derivative of {${poly(cs, 't')}} is {${poly(d, 't')}}.`, `At {t = ${t}}, that's {${at(d, t)} = ${value(d, t)}}.`); }
    if (z === 1) { const cs = [r.int(1, 4), r.nz(-6, 6), r.int(1, 12), 0], d = slopes(cs), dd = slopes(d);
      return q(`A ${thing}'s position in meters after t seconds is {s = ${poly(cs, 't')}}. What's its acceleration, in meters per second squared, at {t = ${t}}?`, num(value(dd, t)), `${vel} Acceleration is how fast velocity changes, so it's the derivative of velocity.`, `The velocity is the derivative of {${poly(cs, 't')}}, which is {${poly(d, 't')}}.`, `The acceleration is the derivative of that, which is {${poly(dd, 't')}}.`, `At {t = ${t}}, that's {${at(dd, t)} = ${value(dd, t)}}.`); }
    const k = r.int(1, 5), cs = [-16, 32 * k, r.int(0, 60)], d = slopes(cs), top = value(cs, k);
    return q(`A ball is thrown straight up, and its height in feet after t seconds is {h = ${poly(cs, 't')}}. How many feet high does it get?`, num(top), `${vel} Here that's {${poly(d, 't')}}.`, `At the top, the ball has stopped rising and hasn't started to fall, so its velocity is 0. {${poly(d, 't')} = 0} gives {t = ${k}}.`, `Its height then is {${at(cs, k)} = ${top}}.`);
  });

  group('Integrals');
  const UNDO = 'An antiderivative undoes a derivative. For a power of x other than -1, add 1 to the power and then divide by the new power, so {x^n} becomes {x^(n + 1)/(n + 1)}.';
  const ANY = 'Any constant has a derivative of 0, so add C to stand for whichever constant was there.';
  const BACK = { 'sin(x)': c => [-c, 'cos(x)'], 'cos(x)': c => [c, 'sin(x)'], 'e^x': c => [c, 'e^x'] };
  const BACKFACT = { 'sin(x)': 'the derivative of {cos(x)} is {-sin(x)}, so an antiderivative of {sin(x)} is {-cos(x)}', 'cos(x)': 'the derivative of {sin(x)} is {cos(x)}, so an antiderivative of {cos(x)} is {sin(x)}', 'e^x': '{e^x} is its own derivative, so it\'s its own antiderivative too' };
  skill('antiderivative', 'Antiderivatives', 13, 'power-rule exp-trig', 'antiderivative-meaning antiderivative-power antiderivative-constant antiderivative-sine-cosine derivative-exp', (r, z) => {
    const n = r.int(1, 5), k = r.int(1, 6), a = r.nz(-5, 5), b = r.nz(-6, 6), c = r.nz(-9, 9);
    if (z === 0) { const out = mono(k, n + 1); return q(`Find the antiderivative of {${mono(k * (n + 1), n)}}.`, anti(out), UNDO, `The power ${n} becomes ${n + 1}, and {${k * (n + 1)} ÷ ${n + 1} = ${k}}.`, `${ANY} The answer is {${out} + C}.`); }
    if (z === 1) { const m = r.int(2, 4), zeros = Array(m - 2).fill(0), out = poly([a, ...zeros, b, c, 0]);
      return q(`Find the antiderivative of {${poly([a * (m + 1), ...zeros, 2 * b, c])}}.`, anti(out), `${UNDO} Take the terms one at a time.`, `{${mono(a * (m + 1), m)}} becomes {${mono(a, m + 1)}}, {${mono(2 * b, 1)}} becomes {${mono(b, 2)}}, and the number ${c} becomes {${mono(c, 1)}}.`, `${ANY} The answer is {${out} + C}.`); }
    const [f, g] = r.mix(Object.keys(BACK)), out = sum(BACK[f](a), BACK[g](c), [b, 'x^2']);
    return q(`Find the antiderivative of {${sum([a, f], [c, g], [2 * b, 'x'])}}.`, anti(out), 'An antiderivative undoes a derivative. Take the terms one at a time, and leave any number multiplied in front where it is.', `${cap(BACKFACT[f])}.`, `${cap(BACKFACT[g])}.`, `For a power of x, add 1 to the power and divide by the new power, so {${mono(2 * b, 1)}} becomes {${mono(b, 2)}}.`, `${ANY} The answer is {${out} + C}.`);
  });
  skill('definite-integral', 'Integrals between two numbers', 13, 'antiderivative', 'fundamental-theorem antiderivative-power area-between-curves', (r, z) => {
    const FTC = 'To work out an integral between two numbers, find an antiderivative. Then take its value at the top number minus its value at the bottom number.';
    if (z === 0) { const n = r.int(1, 3), k = r.int(1, 4), b = r.int(1, 4), F = [k, ...Array(n + 1).fill(0)], v = value(F, b);
      return q(`What is the integral of {${mono(k * (n + 1), n)}} from 0 to ${b}?`, num(v), FTC, `An antiderivative of {${mono(k * (n + 1), n)}} is {${poly(F)}}.`, `At ${b} it's {${at(F, b)} = ${v}}, and at 0 it's 0.`, `{${v} - 0 = ${v}}`); }
    if (z === 1) { const F = [r.nz(-3, 3), r.nz(-4, 4), r.nz(-6, 6), 0], lo = r.int(-3, 2), hi = lo + r.int(1, 3), f = poly(slopes(F)), top = value(F, hi), base = value(F, lo);
      return q(`What is the integral of {${f}} from ${lo} to ${hi}?`, num(top - base), FTC, `An antiderivative of {${f}} is {${poly(F)}}.`, `At ${hi} it's ${hi ? `{${at(F, hi)} = ${top}}` : '0'}, and at ${lo} it's ${lo ? `{${at(F, lo)} = ${base}}` : '0'}.`, `{${top} - ${par(base)} = ${top - base}}`); }
    const m = r.int(-3, 2), n = m + r.pick([1, 2, 3, 4, 6]), s = m + n, line = poly([s, -m * n]), gap = poly([-1, s, -m * n]), G = sum([-1, 'x^3/3'], s % 2 ? [Math.sign(s), `(${Math.abs(s)}/2)x^2`] : [s / 2, 'x^2'], [-m * n, 'x']), six = x => frac(-2 * x ** 3 + 3 * s * x * x - 6 * m * n * x, 6), area = (n - m) ** 3;
    return q(`Find the area between {y = x^2} and {y = ${line}}.`, whole(area, 6), `The two cross where {x^2} equals {${line}}, which is where {${poly([1, -s, m * n])} = 0}. That factors as {${m && n ? fac(m) + fac(n) : `x${fac(m || n)}`} = 0}, so they cross at {x = ${m}} and {x = ${n}}.`, `Between the crossings the line is above the curve, so the area is the integral of the gap between them, {${gap}}, from ${m} to ${n}.`, `${FTC} An antiderivative of the gap is {${G}}.`, `At ${n} it's {${six(n)}}, and at ${m} it's {${six(m)}}.`, `{${six(n)} - ${six(m).startsWith('-') ? `(${six(m)})` : six(m)} = ${frac(area, 6)}}`);
  });
  skill('u-substitution', 'Substitution', 13, 'antiderivative chain-rule', 'substitution chain-rule', (r, z) => {
    const a = r.int(2, 9), n = r.int(2, 5), b = r.nz(-9, 9), cube = r() < 0.4, g = cube ? poly([1, 0, 0, b]) : poly([1, 0, b]), dg = cube ? '3x^2' : '2x', c = cube ? 3 : 2, x = cube ? 'x^2' : 'x', kind = r.int(0, 2);
    if (z === 0) { const [f, tryIt, got, out] = [[`sin(${a}x)`, `-cos(${a}x)`, `${a}sin(${a}x)`, `-(1/${a})cos(${a}x)`], [`cos(${a}x)`, `sin(${a}x)`, `${a}cos(${a}x)`, `(1/${a})sin(${a}x)`], [`e^(${a}x)`, `e^(${a}x)`, `${a}e^(${a}x)`, `(1/${a})e^(${a}x)`]][kind];
      return q(`Find the antiderivative of {${f}}.`, anti(out), `Leave the inside, {${a}x}, alone at first. Without it, ${BACKFACT[['sin(x)', 'cos(x)', 'e^x'][kind]]}. So try {${tryIt}}.`, `By the chain rule, the derivative of {${tryIt}} is {${got}}, which is ${a} times too big, because the inside's derivative is ${a}.`, `Dividing by ${a}, which is multiplying by {1/${a}}, fixes that. ${ANY} The answer is {${out} + C}.`); }
    const [outer, undone, done] = [[`(${g})^${n}`, `something to the power ${n} becomes that something to the power ${n + 1}, divided by ${n + 1}`, [1, n + 1, `(${g})^${n + 1}`]], [` cos(${g})`, 'cosine becomes sine', [1, 1, `sin(${g})`]], [` e^(${g})`, 'e to a power stays as it is', [1, 1, `e^(${g})`]]][kind];
    const spot = `Look for an inside whose derivative is also there. The inside is {${g}}, and its derivative is {${dg}}.`, backward = `So this is the chain rule run backward, and only the outside needs undoing: ${undone}.`;
    if (z === 1) { const out = scaled(...done); return q(`Find the antiderivative of {${dg}${outer}}.`, anti(out), spot, `That derivative is sitting right in front. ${backward}`, `${ANY} The answer is {${out} + C}.`); }
    const k = r.pick([1, 2, 3, 4, 5, 6, 8].filter(v => v !== c)), out = scaled(k * done[0], c * done[1], done[2]);
    return q(`Find the antiderivative of {${k === 1 ? '' : k}${x}${outer}}.`, anti(out), spot, `What's in front is {${k === 1 ? '' : k}${x}}, which is ${k % c ? `{${frac(k, c)}} of` : `${k / c} times`} that derivative. Keep the ${k % c ? `{${frac(k, c)}}` : k / c} as a number in front. ${backward}`, `${ANY} The answer is {${out} + C}.`);
  });

  group('Statistics');
  skill('expected-value', 'Expected value', 13, 'probability mean decimals', 'expected-value', (r, z) => {
    const avg = 'An expected value is the average you\'d get in the long run. Multiply each amount by its chance, and add the results.', game = r.pick(['A spinner', 'A scratch card', 'A carnival game', 'A prize wheel']);
    if (z === 0) { const t = r.int(1, 9), a = r.int(2, 40), v = a * t / 10;
      return q(`${game} pays $${a} with a chance of 0.${t}, and nothing the rest of the time. What's its expected payout?`, cash(v), avg, `{${a} × 0.${t} + 0 × 0.${10 - t} = ${tidy(v)}}`, `The expected payout is ${money(v)}.`); }
    const t1 = r.int(1, 8), t2 = r.int(1, 9 - t1), t3 = 10 - t1 - t2, x2 = r.int(1, 9), x3 = x2 + r.int(1, 30), v = (x2 * t2 + x3 * t3) / 10, cost = r.int(1, 9);
    const pays = and([`$0 with a chance of 0.${t1}`, `$${x2} with a chance of 0.${t2}`, `$${x3} with a chance of 0.${t3}`]), work = `{0 × 0.${t1} + ${x2} × 0.${t2} + ${x3} × 0.${t3} = ${tidy(v)}}`;
    return z === 1 ? q(`${game} pays ${pays}. What's its expected payout?`, cash(v), avg, work, `The expected payout is ${money(v)}.`)
      : q(`${game} costs $${cost} to play. It pays ${pays}. On average, how many dollars do you gain each time you play? Give a loss as a negative number.`, num(v - cost), avg, `The expected payout is ${work}.`, `Take off the $${cost} it costs to play: {${tidy(v)} - ${cost} = ${tidy(v - cost)}}.`);
  });
  const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return Math.round(c); };
  const ways = (n, k, what) => k === 1 ? `Any one of the ${n} could be the ${what}, so there are ${n} ways for it to happen.` : `The number of ways to choose which ${k} of the ${n} are ${what} is {(${Array.from({ length: k }, (_, i) => n - i).join(' × ')}) ÷ (${Array.from({ length: k }, (_, i) => k - i).join(' × ')}) = ${choose(n, k)}}. The division is there because the same ${k} picked in another order isn't a new way.`;
  const SPINS = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [1, 6], [5, 6]];
  skill('binomial', 'Chances over many tries', 13, 'two-picks counting', 'binomial-probability combinations multiply-chances', (r, z) => {
    if (z === 0) { const n = r.int(2, 5), k = r.int(1, n - 1), c = choose(n, k), all = 2 ** n;
      return q(`You flip a fair coin ${n} times. What's the chance of getting heads exactly ${k === 1 ? 'once' : `${k} times`}?`, fraction(c, all), `Each flip has 2 equally likely results, so ${n} flips have {2^${n} = ${all}} equally likely outcomes.`, ways(n, k, 'heads'), `So the chance is {${c}/${all}}.`, low(c, all)); }
    const [s, b] = r.pick(SPINS), n = r.int(3, 5), k = r.int(1, n - 1), t = b - s, all = b ** n, intro = `A spinner lands on red with a chance of {${s}/${b}} on every spin.`;
    if (z === 1) { const one = s ** k * t ** (n - k), c = choose(n, k);
      return q(`${intro} In ${n} spins, what's the chance it lands on red exactly ${k === 1 ? 'once' : `${k} times`}?`, fraction(c * one, all), `Take one exact order first, with ${k} red and ${n - k} not red. Chances of separate spins multiply, so that order has a chance of {(${s}/${b})${pw(k)} × (${t}/${b})${pw(n - k)} = ${one}/${all}}.`, ways(n, k, 'red'), `Every one of those orders has the same chance, so multiply: {${c} × ${one}/${all} = ${c * one}/${all}}.`, low(c * one, all)); }
    const none = t ** n, once = n * s * t ** (n - 1), rest = all - none - once;
    return q(`${intro} In ${n} spins, what's the chance it lands on red at least twice?`, fraction(rest, all), 'At least twice covers everything except no reds and exactly one red, and those two are quicker to work out.', `No reds at all: chances of separate spins multiply, so that's {(${t}/${b})^${n} = ${none}/${all}}.`, `Exactly one red: the red could be any of the ${n} spins, so that's {${n} × ${s}/${b} × (${t}/${b})^${n - 1} = ${once}/${all}}.`, `All the chances add up to 1, so what's left is {1 - ${none}/${all} - ${once}/${all} = ${rest}/${all}}.`, low(rest, all));
  });
  skill('z-score', 'Z-scores', 13, 'deviation', 'z-score', (r, z) => {
    const Z = 'A z-score says how many standard deviations a value sits above or below the mean. Take the mean from the value, and divide by the standard deviation.';
    const s = r.int(2, 15) * (z ? 2 : 1), m = r.int(100, 300), k = z ? r.pick([-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5]) : r.pick([-3, -2, -1, 1, 2, 3]), x = m + k * s, test = `a mean of ${m} and a standard deviation of ${s}`, score = `{(${x} - ${m}) ÷ ${s} = ${k}}`;
    if (z === 0 || (z === 1 && r() < 0.5)) return q(`A test has ${test}. What's the z-score of a score of ${x}?`, num(k), Z, score);
    const back = 'Going the other way, multiply the z-score by the standard deviation to get the distance from the mean, and add that to the mean.';
    if (z === 1) return q(`A test has ${test}. What score has a z-score of ${k}?`, num(x), Z, back, `{${par(k)} × ${s} = ${k * s}}, and {${m} ${plus(k * s)} = ${x}}.`);
    const m2 = r.int(40, 60) * 10, s2 = r.int(2, 10) * 10, x2 = m2 + k * s2;
    return q(`${r.pick(NAMES)} scored ${x} on a test with ${test}. What score has the same z-score on a test with a mean of ${m2} and a standard deviation of ${s2}?`, num(x2), Z, `The z-score on the first test is ${score}.`, back, `{${par(k)} × ${s2} = ${k * s2}}, and {${m2} ${plus(k * s2)} = ${x2}}.`);
  });

  group('Vectors and matrices');
  skill('vector-add', 'Add and scale vectors', 13, 'signed-add signed-multiply coordinates', 'vector-add vector-scale', (r, z) => {
    const size = z === 2 ? 3 : 2, draw = () => Array.from({ length: size }, () => r.int(z ? -9 : 1, 9)), blank = w => w.every(x => x === 0); let u, v; do { u = draw(); v = draw(); } while (blank(u) || blank(v) || String(u) === String(v));
    if (z === 0) { const s = u.map((x, i) => x + v[i]); return q(`Add the vectors {${vec(u)}} and {${vec(v)}}.`, tuple(...s), 'Vectors add one position at a time, so the first numbers go together and the second numbers go together.', `{${u[0]} + ${v[0]} = ${s[0]}} and {${u[1]} + ${v[1]} = ${s[1]}}.`, `The sum is {${vec(s)}}.`); }
    const k = r.int(2, 5), m = r.int(z === 2 ? 2 : 1, 4), less = r() < 0.6, M = m === 1 ? '' : m, ku = u.map(x => k * x), mv = v.map(x => m * x), out = ku.map((x, i) => less ? x - mv[i] : x + mv[i]);
    return q(`If {u = ${vec(u)}} and {v = ${vec(v)}}, what is {${k}u ${less ? '-' : '+'} ${M}v}?`, tuple(...out), 'Multiplying a vector by a number multiplies every number in it. Vectors add and subtract one position at a time.', m === 1 ? `{${k}u = ${vec(ku)}}` : `{${k}u = ${vec(ku)}} and {${M}v = ${vec(mv)}}.`, `Position by position, ${and(out.map((o, i) => `{${ku[i]} ${less ? '-' : '+'} ${par(mv[i])} = ${o}}`))}.`, `The answer is {${vec(out)}}.`);
  });
  skill('vector-length', 'Length of a vector', 13, 'pythagorean roots vector-add', 'vector-length', (r, z) => {
    let v; if (z === 0) { const [a, b] = r.pick([[3, 4], [5, 12], [8, 15], [7, 24], [20, 21]]), k = r.int(1, 3); v = r.mix([a * k * r.pick([-1, 1]), b * k * r.pick([-1, 1])]); } else v = Array.from({ length: z + 1 }, () => r.nz(-9, 9));
    const sq = total(v.map(x => x * x)), s = surd(sq);
    return q(`How long is the vector {${vec(v)}}?${z ? ' Give the exact answer, with a square root if you need one.' : ''}`, s, 'A vector\'s length comes from the Pythagorean theorem. Square each number, add the squares, and take the square root.', `{${v.map(x => `${par(x)}^2`).join(' + ')} = ${sq}}`, s.answer === `sqrt(${sq})` ? `The length is {sqrt(${sq})}, which can't be made simpler.` : `The length is {sqrt(${sq}) = ${s.answer}}.`);
  });
  skill('dot-product', 'The dot product', 13, 'vector-add', 'dot-product perpendicular-dot-zero', (r, z) => {
    const DOT = 'For a dot product, multiply the matching numbers of the two vectors, and add the results. The answer is one number.';
    if (z === 2) { const a = r.nz(-6, 6), k = r.nz(-6, 6), m = r.nz(-3, 3), b = -a * m, c = k * m;
      return q(`The vectors {(${a}, ${b})} and {(${c}, k)} are perpendicular. What is k?`, num(k), `Two vectors are perpendicular exactly when their dot product is 0. ${DOT}`, `Here the dot product is {${a} × ${par(c)} + ${par(b)} × k}, which is {${a * c} ${b < 0 ? '-' : '+'} ${mono(Math.abs(b), 1, 'k')}}.`, `That has to be 0, so {${mono(b, 1, 'k')} = ${-a * c}}.`, `Divide both sides by ${b}: {${-a * c} ÷ ${par(b)} = ${k}}, so {k = ${k}}.`); }
    const size = z + 2, u = Array.from({ length: size }, () => r.int(z ? -9 : 0, 9)), v = Array.from({ length: size }, () => r.int(z ? -9 : 1, 9)), d = total(u.map((x, i) => x * v[i]));
    return q(`What is the dot product of {${vec(u)}} and {${vec(v)}}?`, num(d), DOT, `{${u.map((x, i) => `${par(x)} × ${par(v[i])}`).join(' + ')} = ${d}}`);
  });
  skill('determinant', 'Determinants', 13, 'signed-multiply vector-add', 'determinant-2x2 determinant-3x3', (r, z) => {
    const two = 'For a 2 by 2 matrix, multiply the top left number by the bottom right, and take away the top right times the bottom left.';
    if (z < 2) { const [a, b, c, d] = Array.from({ length: 4 }, () => z ? r.int(-9, 9) : r.int(1, 6));
      return q(`Find the determinant of the matrix with rows ${rows([[a, b], [c, d]])}.`, num(a * d - b * c), two, `{${par(a)} × ${par(d)} - ${par(b)} × ${par(c)} = ${a * d - b * c}}`); }
    const m = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => r.int(-4, 5))), [[a, b, c], [d, e, f], [g, h, i]] = m, minor = (p, s, t, u) => [`${par(p)} × ${par(u)} - ${par(s)} × ${par(t)}`, p * u - s * t], [w1, m1] = minor(e, f, h, i), [w2, m2] = minor(d, f, g, i), [w3, m3] = minor(d, e, g, h), det = a * m1 - b * m2 + c * m3;
    return q(`Find the determinant of the matrix with rows ${rows(m)}.`, num(det), `Go along the top row. Each number there gets multiplied by the determinant of the 2 by 2 matrix that's left when you cross out its row and its column, and the signs go plus, minus, plus.`, two, `For the first number, ${a}, what's left has a determinant of {${w1} = ${m1}}. For the second, ${b}, it's {${w2} = ${m2}}. For the third, ${c}, it's {${w3} = ${m3}}.`, `{${par(a)} × ${par(m1)} - ${par(b)} × ${par(m2)} + ${par(c)} × ${par(m3)} = ${det}}`);
  });
  skill('matrix-multiply', 'Multiply matrices', 13, 'dot-product', 'matrix-multiply matrix-times-vector', (r, z) => {
    const cell = (row, col) => [`${row.map((x, i) => `${par(x)} × ${par(col[i])}`).join(' + ')}`, total(row.map((x, i) => x * col[i]))];
    if (z === 0) { const m = [[r.int(1, 6), r.int(0, 6)], [r.int(0, 6), r.int(1, 6)]], v = [r.int(1, 9), r.int(1, 9)], [[w1, x], [w2, y]] = m.map(row => cell(row, v));
      return q(`Multiply the matrix with rows ${rows(m)} by the column vector with ${v[0]} on top and ${v[1]} below.`, tuple(x, y), 'Each number in the answer comes from one row of the matrix. Multiply that row\'s numbers by the vector\'s numbers in matching positions, and add.', `The top row gives {${w1} = ${x}}.`, `The bottom row gives {${w2} = ${y}}.`, `The answer is the column vector {(${x}, ${y})}.`); }
    const n = z === 2 ? 3 : 2, pick = () => z === 2 ? r.int(-5, 5) : r.int(0, 5), A = Array.from({ length: 2 }, () => Array.from({ length: n }, pick)), B = Array.from({ length: n }, () => Array.from({ length: 2 }, pick));
    const cells = [0, 1].flatMap(i => [0, 1].map(j => cell(A[i], B.map(row => row[j])))), out = [[cells[0][1], cells[1][1]], [cells[2][1], cells[3][1]]], where = ['Top left', 'Top right', 'Bottom left', 'Bottom right'];
    return q(`Multiply the matrix with rows ${rows(A)} by the matrix with rows ${rows(B)}.`, { ...tuple(...out.flat()), answer: out.map(vec).join(', '), takes: 'The top row and then the bottom row, like (1, 2), (3, 4). The brackets are optional.' }, 'Each number in the answer comes from one row of the first matrix and one column of the second. Multiply their numbers in matching positions, and add.',
      ...cells.map(([w, v], i) => `${where[i]} uses the ${i < 2 ? 'top' : 'bottom'} row and the ${i % 2 ? 'right' : 'left'} column: {${w} = ${v}}.`), `The answer has rows ${rows(out)}.`);
  });
};
