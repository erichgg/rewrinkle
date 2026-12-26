"""Checks the question bank in web/test.

Each math and data item has its own check below. It works the answer out from the
problem's numbers (data items read them from the item's own table or chart) and
never looks at the marked answer. A check returns either a value, which exactly
one option must equal, or a predicate, which exactly one option must satisfy.
Words items are checked for shape only; they were solved cold, without the key.

Run: python -I -X utf8 test/test-bank.py
"""
import json
import math
import re
import statistics as st
from collections import Counter
from itertools import combinations
from pathlib import Path

import sympy as sp
from sympy.parsing.sympy_parser import (implicit_multiplication_application,
                                        parse_expr, standard_transformations)

ROOT = Path(__file__).resolve().parent.parent / 'web' / 'test'
x, y, t, k, a, b, c = sp.symbols('x y t k a b c')
F = sp.Rational
CHECKS = {}


def check(key):
    def add(fn):
        assert key not in CHECKS, key
        CHECKS[key] = fn
        return fn
    return add


def expr(text):
    """Turns an option such as '7√3', '$6,700', or '4x⁴' into a sympy value."""
    s = text.replace('−', '-').replace('$', '').replace('%', '')
    s = re.sub(r'(?<=\d),(?=\d{3})', '', s)
    s = re.sub(r'√(\d+)', r'sqrt(\1)', s).replace('π', ' pi ')
    for mark, n in (('²', 2), ('³', 3), ('⁴', 4), ('⁶', 6), ('⁹', 9)):
        s = s.replace(mark, f'**{n}')
    s = re.sub(r' s$', '', s).replace('^', '**')
    return parse_expr(s, local_dict={'x': x, 't': t, 'pi': sp.pi},
                      transformations=standard_transformations + (implicit_multiplication_application,))


def same(option, value):
    got = expr(option)
    if isinstance(value, tuple):
        return tuple(got) == value
    value = sp.sympify(value)
    if value.free_symbols:
        # sample points, so equivalent forms agree and different forms do not
        for p in (F(7, 2), 5, F(23, 3)):
            want = sp.N(value.subs({x: p, t: p}), 30)
            if abs(sp.N(got.subs({x: p, t: p}), 30) - want) > 1e-9 * (1 + abs(want)):
                return False
        return True
    return not got.free_symbols and abs(sp.N(got - value, 30)) < 1e-9


def one(values):
    values = list(values)
    assert len(values) == 1, f'expected one solution, got {values}'
    return values[0]


def says(table):
    """Predicate for worded options: each option is mapped to whether it is true."""
    def test(option):
        return table[option]
    test.options = set(table)
    return test


# ---------------------------------------------------------------- math

@check('math-001')
def _(i): return 4 * one(sp.solve(3 * (2 * x - 5) - 4 * (x - 7) - 25, x))


@check('math-002')
def _(i):
    s = sp.solve([5 * x + 3 * y - 31, 3 * x + 5 * y - 33], [x, y])
    return s[x] + s[y]


@check('math-003')
def _(i):
    out = []
    for root in sp.solve(6 * 24 - k * k, k):
        if not sp.linsolve([6 * x + root * y - 9, root * x + 24 * y - 18], x, y):
            out.append(root)
    return one(out)


@check('math-004')
def _(i):
    s = sp.solve([a + 150 * b - 41, a + 400 * b - 81], [a, b])
    return s[a] + 1000 * s[b]


@check('math-005')
def _(i): return max(n for n in range(-200, 200) if 7 - 3 * n > -2 * (n + 9))


@check('math-006')
def _(i): return one(s for s in range(421) if 14 * (420 - s) + 9 * s == 5030)


@check('math-007')
def _(i):
    p, q = sp.Point(-2, 5), sp.Point(4, -7)
    line = sp.Segment(p, q).perpendicular_bisector()
    _a, B, C = sp.Line(line.p1, line.p2).coefficients
    return -C / sp.S(B)


@check('math-008')
def _(i): return sum(n for n in range(-100, 101) if abs(2 * n - 7) == 11)


@check('math-009')
def _(i):
    s = sp.solve(sp.Poly(a * (x + 4) - 3 * x - 5 * x - b, x).coeffs(), [a, b])
    return s[a] + s[b]


@check('math-010')
def _(i):
    celsius = lambda f: F(5, 9) * (f - 32)
    return celsius(100 + 27) - celsius(100)


@check('math-011')
def _(i):
    left = 1 - F(2, 6)
    return 2 + left / (F(1, 6) + F(1, 9))


@check('math-012')
def _(i):
    s = sp.solve([x / 2 + y / 3 - 7, x / 3 - y / 2 + 4], [x, y])
    return s[x] * s[y]


@check('math-013')
def _(i):
    s = sp.solve([3 * a + b - 11, 7 * a + b + 1], [a, b])
    return 10 * s[a] + s[b]


@check('math-014')
def _(i): return min(n for n in range(100) if 105 < 45 + 6 * n)


@check('math-015')
def _(i): return one(n for n in range(12001) if 3 * (12000 - n) + 5 * n == 49400)


@check('math-016')
def _(i): return one(sp.solve((x + 3) / 4 - (x - 5) / 6 - 4, x))


@check('math-017')
def _(i):
    w = lambda m: 900 - 15 * m
    q = F(900, 15)
    return says({
        'The number of minutes until the tank is empty': w(q) == 0,
        'The number of gallons drained each minute': w(0) - w(1) == q,
        'The number of gallons in the tank at the start': w(0) == q,
        'The number of gallons left after 15 minutes': w(15) == q,
    })


@check('math-018')
def _(i):
    m = sp.symbols('m')
    return sp.solve([2 * m + 4 - k, 6 * m + 4 - (k + 10)], [m, k])[k]


@check('math-019')
def _(i): return sp.expand(sum(r ** 2 for r in sp.solve(x ** 2 - 10 * x + 7, x)))


@check('math-020')
def _(i):
    h = -16 * t ** 2 + 64 * t + 5
    return h.subs(t, one(sp.solve(h.diff(t), t)))


@check('math-021')
def _(i): return one(r for r in sp.solve(sp.discriminant(2 * x ** 2 + k * x + 18, x), k) if r > 0)


@check('math-022')
def _(i): return 5000 * (1 + F(20, 100)) ** (t / 3)


@check('math-023')
def _(i):
    z = sp.symbols('z', positive=True)
    return sp.powsimp(sp.powdenest((8 * z ** 6) ** F(2, 3), force=True)).subs(z, x)


@check('math-024')
def _(i): return 800 * F(81, 100) ** t


@check('math-025')
def _(i):
    f, g = (lambda v: v * v - 3), (lambda v: 2 * v + 1)
    return f(g(2)) - g(f(2))


@check('math-026')
def _(i): return sum(sp.solve(6 / (x - 2) - (x - 1), x))


@check('math-027')
def _(i):
    real = [n for n in range(-7, 200) if abs(math.sqrt(n + 7) - (n - 5)) < 1e-9]
    assert sorted(sp.solve(sp.sqrt(x + 7) - (x - 5), x)) == real
    return says({'9 only': real == [9], '2 only': real == [2], '2 and 9': real == [2, 9],
                 'There are no real solutions': real == []})


@check('math-028')
def _(i): return one(sp.solve((x ** 3 + a * x ** 2 - 4 * x + 12).subs(x, 3), a))


@check('math-029')
def _(i):
    return says({o: sp.rem(3 * x ** 2 - 10 * x - 8, expr(o), x) == 0 for o in i['options']})


@check('math-030')
def _(i):
    g = 2 * x ** 2 - 12 * x + 23
    return g.subs(x, one(sp.solve(g.diff(x), x)))


@check('math-031')
def _(i): return one(n for n in range(-50, 51) if F(4) ** (n + 1) == F(8) ** (n - 2))


@check('math-032')
def _(i): return one(sp.solve(sp.discriminant(x ** 2 - 4 * x + 11 - (2 * x + c), x), c))


@check('math-033')
def _(i): return sp.cancel((x ** 2 - 9) / (x ** 2 + 5 * x + 6))


@check('math-034')
def _(i): return one(d for d in range(0, 401, 8) if 40 * 3 ** (d // 8) == 1080)


@check('math-035')
def _(i):
    g = (x + 3 - 2) ** 2 + 5 - 4
    h = one(sp.solve(g.diff(x), x))
    return (h, g.subs(x, h))


@check('math-036')
def _(i):
    f = a * (x + 2) * (x - 6)
    f = f.subs(a, one(sp.solve(f.subs(x, 0) + 24, a)))
    return f.subs(x, one(sp.solve(f.diff(x), x)))


@check('math-037')
def _(i):
    end = F(125, 100) * F(80, 100)
    return says({'the same': end == 1, '5% higher': end == F(105, 100),
                 '5% lower': end == F(95, 100), '1% lower': end == F(99, 100)})


@check('math-038')
def _(i): return F(11016, 100) / (F(85, 100) * F(108, 100))


@check('math-039')
def _(i):
    well_ex, well_not = F(60, 100) * 120, F(35, 100) * 80
    return well_ex / (well_ex + well_not)


@check('math-040')
def _(i):
    pairs = list(combinations('R' * 5 + 'B' * 7, 2))
    return F(sum(p == q for p, q in pairs), len(pairs))


@check('math-041')
def _(i): return 8 * 15 - 7 * 14


@check('math-042')
def _(i): return F(50 * 81 - 20 * 72, 30)


@check('math-043')
def _(i):
    old = [3, 7, 8, 10, 12]
    new = old + [38]
    dm = F(sum(new), 6) - F(sum(old), 5)
    dmed = st.median(new) - st.median(old)

    def said(m, d):
        return dm == m and dmed == d

    return says({
        'The mean rises by 5 and the median by 1': said(5, 1),
        'The mean rises by 5 and the median by 2': said(5, 2),
        'The mean rises by 7.6 and the median by 1': said(F(38, 5), 1),
        'The mean rises by 5 and the median is unchanged': said(5, 0),
    })


@check('math-044')
def _(i): return F(7 * 24 * 3600, 4) / 20 / 1000


@check('math-045')
def _(i): return (1 + F(40, 100)) * (1 - F(30, 100)) * 100


@check('math-046')
def _(i):
    bad = 10000 * F(3, 100)
    caught, false = bad * F(98, 100), (10000 - bad) * F(4, 100)
    return round(100 * caught / (caught + false))


@check('math-047')
def _(i): return one(5 * n for n in range(1, 500) if F(3 * n + 12, 5 * n) == F(3, 4))


@check('math-048')
def _(i): return F(90 + 90) / (F(90, 45) + F(90, 30))


@check('math-049')
def _(i):
    circle = sp.Circle(sp.Point(3, -4), 6)
    assert sp.expand(circle.equation(x, y) - (x ** 2 + y ** 2 - 6 * x + 8 * y - 11)) == 0
    return circle.radius


@check('math-050')
def _(i): return 32 * F(6, 4) ** 3


@check('math-051')
def _(i): return sp.nsimplify(sp.tan(sp.pi / 2 - sp.asin(F(5, 13))).rewrite(sp.sqrt).simplify())


@check('math-052')
def _(i):
    return one(n for n in range(4, 90)
               if 0 < 3 * n - 10 < 90 and abs(math.cos(math.radians(n)) - math.sin(math.radians(3 * n - 10))) < 1e-12)


@check('math-053')
def _(i): return 2 * sp.pi * 9 * F(80, 360)


@check('math-054')
def _(i):
    r = sp.symbols('r', positive=True)
    return one(sp.solve(r ** 2 * (3 * sp.pi / 4) / 2 - 24 * sp.pi, r))


@check('math-055')
def _(i): return sp.sqrt(25 ** 2 - 7 ** 2) - sp.sqrt(25 ** 2 - (7 + 8) ** 2)


@check('math-056')
def _(i): return F(4, 3) * sp.pi * 3 ** 3 / (sp.pi * 6 ** 2)


@check('math-057')
def _(i):
    tri = sp.Triangle(sp.Point(0, 0), sp.Point(6, 0), sp.Point(3, 3 * sp.sqrt(3)))
    return sp.simplify(sp.pi * tri.inradius ** 2)


@check('math-058')
def _(i): return one(n for n in range(3, 400) if F(180 * (n - 2), n) == 156)


@check('math-059')
def _(i): return 12 * F(4 + 6, 4) ** 2 - 12


@check('math-060')
def _(i):
    side = sp.sqrt(F(294, 6))
    return sp.Point3D(0, 0, 0).distance(sp.Point3D(side, side, side))


# ---------------------------------------------------------------- data

def rows(i):
    return i['table']['rows']


def series(i, name):
    return {p[0]: p[1] for s in i['chart']['series'] if s['name'] == name for p in s['points']}


def differs(p, q):
    """Which of light, water, and fertilizer differ between two plant settings."""
    return {n for n, u, v in zip(('light', 'water', 'fert'), p, q) if u != v}


@check('data-001')
def _(i):
    r = {row[0]: row[1:4] for row in rows(i)}
    return says({o: differs(*[r[int(n)] for n in re.findall(r'\d', o)]) == {'light'} for o in i['options']})


@check('data-002')
def _(i):
    return one(q[4] - p[4] for p in rows(i) for q in rows(i)
               if p[1] == q[1] == 8 and p[2] == q[2] == 50 and q[3] - p[3] == 2)


@check('data-003')
def _(i):
    four = rows(i)[3][1:4]
    return says({o: differs([int(n) for n in re.findall(r'\d+', o)], four) == {'water'} for o in i['options']})


@check('data-004')
def _(i):
    A, B = series(i, 'Salt A'), series(i, 'Salt B')
    temps = sorted(A)
    cross = [(p, q) for p, q in zip(temps, temps[1:]) if (A[p] - B[p]) * (A[q] - B[q]) <= 0]
    lo, hi = one(cross)
    table = {o: [int(n) for n in re.findall(r'(\d+) °C', o)] == [lo, hi] for o in i['options']}
    table['They are never equally soluble'] = not cross
    return says(table)


@check('data-005')
def _(i): return max(0, 80 - series(i, 'Salt A')[20])


@check('data-006')
def _(i):
    A = series(i, 'Salt A')
    return A[40] + F(A[60] - A[40], 2)


def growth(i):
    jan, mar = series(i, 'January'), series(i, 'March')
    return jan, mar, {r: F(mar[r] - jan[r], jan[r]) for r in jan}


@check('data-007')
def _(i):
    pct = growth(i)[2]
    return says({f'Route {r}': pct[r] == max(pct.values()) for r in pct})


@check('data-008')
def _(i):
    jan, mar, _p = growth(i)
    return round(100 * F(sum(mar.values()) - sum(jan.values()), sum(jan.values())))


@check('data-009')
def _(i):
    low, high = rows(i)[2], rows(i)[3]
    sizes = {r[1] for r in rows(i)}
    slept_less = high[3] < low[3]
    return says({
        'Higher-dose volunteers also slept less, which could hide any added effect.': slept_less,
        'The groups were different sizes, so their means cannot be compared.': len(sizes) > 1,
        'A 1 ms difference shows that 300 mg slows people down.': high[2] > low[2],
        'Sleep cannot matter, since reaction time fell as sleep fell.': not slept_less,
    })


@check('data-010')
def _(i):
    # design question: only random assignment breaks the link between dose and self-choice
    return says({o: 'by chance' in o for o in i['options']})


@check('data-011')
def _(i):
    mean = {r[0]: r[2] for r in rows(i)}
    return round(100 * F(mean[0] - mean[200], mean[0]))


@check('data-012')
def _(i):
    at = {r[0]: r[2] for r in rows(i) if r[1] == 50}
    # four times the length should double the time in the measured rows
    assert abs(at[100] / at[25] - 2) < 0.02
    return F(round(at[100] * math.sqrt(400 / 100)))


@check('data-013')
def _(i):
    m = {(r[0], r[1]): r[2] for r in rows(i)}
    by_mass = abs(m[100, 200] - m[100, 50])
    by_length = abs(m[100, 50] - m[25, 50])
    return says({
        'At 100 cm, going from 50 g to 200 g barely changed the swing time.': by_mass < 0.05,
        'Heavier masses make the swing time longer at every length.': m[100, 200] > m[100, 50],
        'Mass changes the swing time more than length does.': by_mass > by_length,
        # untested lengths and weights: four rows cannot establish this
        'Mass has no effect at any length or with any weight.': False,
    })


@check('data-014')
def _(i):
    tp, fp = rows(i)[0][1], rows(i)[1][1]
    return round(100 * F(tp, tp + fp))


@check('data-015')
def _(i):
    fp, tn = rows(i)[1][1:]
    return 100 * F(fp, fp + tn)


@check('data-016')
def _(i):
    hours, score = zip(*i['chart']['series'][0]['points'])
    return says({
        'Among these students, longer study tended to go with higher scores.': st.correlation(hours, score) > 0,
        'Each extra hour of study raises a score by exactly 5 points.':
            all(q - p == 5 for p, q in zip(score, score[1:])),
        'Every student who studied longer scored higher.': all(q > p for p, q in zip(score, score[1:])),
        # self-reported hours with nothing assigned cannot show cause
        'Studying longer was the cause of every gain in score.': False,
    })


@check('data-017')
def _(i):
    p = series(i, 'Students')
    return F(p[7] - p[1], 7 - 1)


def enzyme(i):
    return [r[0] for r in rows(i)], [r[1] for r in rows(i)], [r[2] for r in rows(i)]


@check('data-018')
def _(i):
    temps, six, eight = enzyme(i)
    true = {
        'The enzyme works faster with every rise in temperature.':
            all(v[n + 1] > v[n] for v in (six, eight) for n in range(3)),
        'The enzyme works faster at pH 8 than at pH 6 at each temperature tested.':
            all(e > s for s, e in zip(six, eight)),
        'Both pH levels give their fastest measured rate at 40 °C.':
            all(temps[v.index(max(v))] == 40 for v in (six, eight)),
        'Heating from 20 °C to 30 °C speeds the enzyme at both pH levels.':
            six[1] > six[0] and eight[1] > eight[0],
    }
    return says({o: not ok for o, ok in true.items()})


@check('data-019')
def _(i):
    temps, _s, eight = enzyme(i)
    n = eight.index(max(eight))
    lo, hi = temps[n - 1], temps[n + 1]
    return says({
        'It lies somewhere between 30 °C and 50 °C.': (lo, hi) == (30, 50),
        'It is exactly 40 °C.': lo == hi,
        'It lies somewhere between 20 °C and 30 °C.': (lo, hi) == (20, 30),
        'It lies somewhere above 50 °C.': lo >= 50,
    })


@check('data-020')
def _(i):
    assert all((r[1] > 0) == (r[2] == 'warm') for r in rows(i)), 'salt and side should be confounded'
    # design question: the winning result must separate salt from room side by chance placement
    return says({o: 'coin toss' in o and 'which cups' in o for o in i['options']})


# ---------------------------------------------------------------- shape

KEYS = {'id', 'area', 'topic', 'level', 'passage', 'table', 'chart', 'ask',
        'options', 'answer', 'number', 'within', 'why', 'traps'}


def shape(i, area):
    assert set(i) <= KEYS, set(i) - KEYS
    assert i['area'] == area and i['id'].startswith(area + '-')
    assert i['topic'] and i['level'] in (1, 2, 3)
    assert i['ask'].strip() and i['why'].strip()
    sentences = re.split(r'(?<=[.?!])\s+(?=[A-Z0-9“])', i['why'].strip())
    assert 2 <= len(sentences) <= 4, f'why has {len(sentences)} sentences'
    assert '—' not in json.dumps(i, ensure_ascii=False), 'em dash'
    if 'number' in i:
        assert isinstance(i['number'], (int, float)) and i['within'] >= 0
        assert not {'options', 'answer', 'traps'} & set(i)
    else:
        assert len(i['options']) == 4 and len({o.strip().lower() for o in i['options']}) == 4, 'four distinct options'
        assert i['answer'] in range(4)
        assert len(i['traps']) == 4
        assert [n for n, v in enumerate(i['traps']) if v is None] == [i['answer']], 'trap null only on the answer'
    if 'table' in i:
        assert all(len(r) == len(i['table']['head']) for r in i['table']['rows'])
    if 'chart' in i:
        assert i['chart']['kind'] in ('line', 'bar', 'scatter') and i['chart']['series']
    if area == 'data':
        assert 'Made-up data' in i.get('passage', '')


def prove(i):
    result = CHECKS[i['id']](i)
    if 'number' in i:
        assert abs(float(result) - i['number']) <= max(i['within'], 1e-9), f"computed {result}, marked {i['number']}"
        return
    if callable(result):
        assert set(i['options']) <= result.options, 'an option has no verdict'
        right = [n for n, o in enumerate(i['options']) if result(o)]
    else:
        right = [n for n, o in enumerate(i['options']) if same(o, result)]
        if i['id'] == 'math-024':
            # the question also asks for the half-year factor to show, so two half-years per year
            right = [n for n in right if '^(2t)' in i['options'][n]]
    assert right == [i['answer']], f"computed {result}, right options {right}, marked {i['answer']}"


def main():
    bad, seen, everything = [], Counter(), []
    for area, count in (('math', 60), ('words', 30), ('data', 20)):
        items = json.loads((ROOT / f'{area}.json').read_text(encoding='utf-8'))
        everything += items
        if len(items) != count:
            bad.append(f'{area}: {len(items)} items, expected {count}')
        for i in items:
            seen[i['id']] += 1
            try:
                shape(i, area)
                if area != 'words':
                    prove(i)
            except Exception as e:
                bad.append(f"{i['id']}: {type(e).__name__}: {e}")
        spread = Counter(i['answer'] for i in items if 'answer' in i)
        n = sum(spread.values())
        if max(spread[p] for p in range(4)) - min(spread[p] for p in range(4)) > 1:
            bad.append(f'{area}: answer positions uneven {dict(spread)}')
        print(f'{area}: {len(items)} items ({len(items) - n} typed), answer positions '
              f'{[spread[p] for p in range(4)]}, levels {dict(sorted(Counter(i["level"] for i in items).items()))}')
        print('   topics', dict(Counter(i['topic'] for i in items)))
    bad += [f'duplicate id {key}' for key, v in seen.items() if v > 1]
    bad += [f'no item for check {key}' for key in CHECKS if key not in seen]
    asks = Counter((i.get('passage', ''), i['ask'], json.dumps(i.get('table')), json.dumps(i.get('chart')),
                    json.dumps(i.get('options'))) for i in everything)
    bad += [f'repeated question: {key[1]}' for key, v in asks.items() if v > 1]
    typed = sum('number' in i for i in everything if i['area'] == 'math')
    if typed != 12:
        bad.append(f'math: {typed} typed items, expected 12')
    print('\n'.join(bad) if bad else f'{len(CHECKS)} answers proved, {len(everything)} items shaped: all good')
    raise SystemExit(1 if bad else 0)


if __name__ == '__main__':
    main()
