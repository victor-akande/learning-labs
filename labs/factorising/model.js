import {gcd, show, inside} from '../../kit/num.js';

const TICK = ' ✓';
/** Joins signed terms the way a student writes them: [['x²', 1], ['x', -5], ['', 6]] → x² − 5x + 6. */
export function sum(terms) {
  const t = terms.filter(([, k]) => k); if (!t.length) return '0';
  return t.map(([s, k], i) => (i ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + (Math.abs(k) === 1 && s ? '' : show(Math.abs(k))) + s).join('');
}
/** ax² + bx + c in words a student would write. */
export const poly = (a, b, c) => sum([['x²', a], ['x', b], ['', c]]);
export const bracket = (k, m) => `(${sum([['x', k], ['', m]])})`;
/** n × (kx + m) × … with like factors as a power and a lone x out in front: product(3, [[1, 0], [2, 5]]) → 3x(2x + 5). */
export function product(n, list) {
  const xs = list.filter(f => !f[1]), rest = list.filter(f => f[1]), k = xs.reduce((a, f) => a * f[0], n), out = [];
  for (const f of rest) { const s = bracket(...f), last = out[out.length - 1]; if (last && last[0] === s) last[1] = '²'; else out.push([s, '']); }
  const front = (Math.abs(k) === 1 && (xs.length || out.length) ? (k < 0 ? '−' : '') : show(k)) + ['', 'x', 'x²'][xs.length];
  if (!out.length) return front; if (!front && out.length === 1 && !out[0][1]) return out[0][0].slice(1, -1);
  return front + out.map(o => o.join('')).join('');
}
const root = n => { const r = Math.round(Math.sqrt(n)); return n >= 0 && r * r === n ? r : null; };
/** Fully factorises ax² + bx + c over the whole numbers (a > 0). f is null when the part left in the bracket will not split. */
export function factorise(a, b, c) {
  const h = gcd(gcd(a, b), c), A = a / h, B = b / h, K = c / h, s = root(B * B - 4 * A * K);
  const out = {h, a: A, b: B, c: K, f: null}; if (s == null) return out;
  let u = (B + s) / 2, v = (B - s) / 2; if (v > 0) [u, v] = [v, u]; const g = gcd(A, u); out.f = [[A / g, u / g], [g, v * g / A]]; out.u = u; out.v = v; return out;
}
/** The full answer as text. */
export function answer(a, b, c) { const F = factorise(a, b, c); return F.f ? product(F.h, F.f) : F.h > 1 ? `${F.h}(${poly(F.a, F.b, F.c)})` : poly(a, b, c); }
export const expand = ([k, m], [p, q]) => [k * p, k * q + m * p, m * q];

/** Whole-number pairs with product n. When n is positive both numbers take the sign of b, because they must add to b. */
export function pairs(n, b) {
  const out = [], N = Math.abs(n); if (!n) return out;
  for (let d = 1; d * d <= N; d++) if (N % d === 0) { const e = N / d; if (n > 0) out.push(b < 0 ? [-d, -e] : [d, e]); else { out.push([-d, e]); if (d !== e) out.push([d, -e]); } }
  return out;
}
/** Pairs in both orders, for brackets such as (2x + p)(x + q) where the order matters. */
export const ordered = (n, b) => pairs(n, b).flatMap(([p, q]) => p === q ? [[p, q]] : [[p, q], [q, p]]);
/** What the tiles say about a guess (ax + p)(x + q) for ax² + bx + c. */
export function check(a, b, c, p, q) { const x = p + a * q, one = p * q; return {x, one, xOK: x === b, oneOK: one === c, fits: x === b && one === c}; }

/** The questions of the decision guide with the right answers, and the expression after each one. */
export function guide(a, b, c) {
  const F = factorise(a, b, c), out = [], common = F.h > 1 || !c, full = answer(a, b, c); let now = poly(a, b, c), done = false;
  const [A, B, K] = common ? (c ? [F.a, F.b, F.c] : [0, F.a, F.b]) : [a, b, c];
  if (common) { now = c ? `${F.h}(${poly(A, B, K)})` : product(F.h, F.f); done = !c; }
  out.push({q: 'Does every term share a factor?', yes: common, now, why: common ? `Every term divides by ${sum([[c ? '' : b ? 'x' : 'x²', F.h]])}.` : 'No number except 1 divides every term, and x is not in every term.'});
  if (done) return {steps: out, full, ok: true};
  const two = !B && K < 0 && root(A) != null && root(-K) != null; if (two) now = full;
  out.push({q: 'Is it one square minus another?', yes: two, now, why: two ? `${poly(A, 0, 0)} and ${-K} are both squares, with a minus between them.` : B ? 'There are three terms, so it is not two squares.' : K > 0 ? 'There is a plus between the two terms, not a minus.' : `${poly(A, 0, 0)} and ${show(-K)} are not both squares.`});
  if (two) return {steps: out, full, ok: true};
  out.push({q: 'Are there three terms?', yes: !!B, now: full, why: B ? (F.f ? 'There is an x² term, an x term and a number, so look for a pair of numbers.' : `There are three terms, but no pair multiplies to ${show(A * K)} and adds to ${show(B)}.`) : 'Only two terms are left and they are not two squares.'});
  return {steps: out, full, ok: !!F.f};
}

const divisors = n => { const o = []; for (let d = 1; d <= n; d++) if (n % d === 0) o.push(d); return o; };
const pairLines = (n, b) => pairs(n, b).map(([p, q]) => `${show(p)} and ${show(q)}: ${show(p)} ${q < 0 ? '−' : '+'} ${Math.abs(q)} = ${show(p + q)}${p + q === b ? TICK : ''}`).join('\n');
const signs = (n, b) => n > 0 ? `${show(n)} is positive, so the numbers have the same sign. They add to ${show(b)}, so both are ${b < 0 ? 'negative' : 'positive'}.` : `${show(n)} is negative, so one number is positive and one is negative.`;
/** The line that multiplies two brackets back out. */
export function expandLines(f, g, h = 1) {
  const [k, m] = f, [p, q] = g, [A, B, K] = expand(f, g), inner = `= ${sum([['x²', k * p], ['x', k * q], ['x', m * p], ['', m * q]])}\n= ${poly(A, B, K)}`;
  return `${product(1, [f, g])}\n${inner}${h > 1 ? `\n${h}(${poly(A, B, K)}) = ${poly(h * A, h * B, h * K)}` : ''}${TICK}`;
}
/** Worked solution for a common factor in ax² + bx (quad) or ax + b. */
export function commonSteps(quad, A, B) {
  const [s, t] = quad ? ['x²', 'x'] : ['x', ''], e = sum([[s, A], [t, B]]), n = Math.abs(B), h = gcd(A, n);
  if (!B) return [{do: 'There is only one term, so there is nothing to share out.', maths: e, why: 'Change the second number to give the expression two terms.'}];
  const out = [{do: `Find the biggest number that divides into both ${A} and ${n}.`, maths: `Factors of ${A}: ${divisors(A).join(', ')}\nFactors of ${n}: ${divisors(n).join(', ')}\nHighest common factor = ${h}`, why: h === 1 ? 'Only 1 divides into both numbers.' : ''}];
  if (quad) out.push({do: 'Look for a letter that is in every term.', maths: `${sum([[s, A]])} = ${A} × x × x\n${sum([[t, B]])} = ${show(B)} × x`, why: 'Both terms have an x, so take out x as well.'});
  if (h === 1 && !quad) return [...out, {do: 'There is no common factor except 1, so this does not factorise.', maths: `${e} stays as it is`}];
  const front = sum([[quad ? 'x' : '', h]]), a = A / h, b = B / h, done = `${front}(${sum([['x', a], ['', b]])})`;
  return [...out, {do: `Divide each term by ${front}.`, maths: `${sum([[s, A]])} ÷ ${front} = ${sum([['x', a]])}\n${sum([[t, B]])} ÷ ${front} = ${show(b)}`},
    {do: 'Write the common factor outside and what is left inside the bracket.', maths: `${e} = ${done}`},
    {do: 'Check by expanding.', maths: `${front} × ${sum([['x', a]])} = ${sum([[s, A]])}\n${front} × ${inside(b)} = ${sum([[t, B]])}\n${done} = ${e}${TICK}`}];
}
/** Worked solution for any ax² + bx + c with a > 0: common factor first, then two squares, then a pair of numbers. */
export function trinomialSteps(a, b, c) {
  const F = factorise(a, b, c), {h, a: A, b: B, c: K, f} = F, e = poly(a, b, c), rest = poly(A, B, K), end = answer(a, b, c), out = [];
  if (!b && !c) return [{do: 'There is only one term.', maths: `${e} = ${a > 1 ? a + ' × ' : ''}x × x`, why: 'Change the other numbers to give the expression more terms.'}];
  if (!c) return commonSteps(true, a, b);
  if (h > 1) out.push({do: 'Look for a common factor first. Every term divides by the same number.', maths: `${e} = ${h}(${rest})`, why: `${[a, b, c].filter(Boolean).map(Math.abs).join(', ').replace(/, (\d+)$/, ' and $1')} ${b && c ? 'all' : 'both'} divide by ${h}. The rest of the work is inside the bracket.`});
  const pre = out.length ? 'Now look inside the bracket. ' : '', finish = () => out.push({do: 'Check by expanding.', maths: expandLines(f[0], f[1], h), why: B ? 'You are back at the start, so the factors are right.' : 'The two x terms cancel, which is why there is no x term.'});
  if (!B) {
    const r = root(A), s = root(Math.abs(K));
    if (K < 0 && f) { out.push({do: `${pre}There are two terms with a minus between them. Write each one as a square.`, maths: `${sum([['x²', A]])} = ${r > 1 ? `(${r}x)²` : 'x × x'}\n${-K} = ${s}²`, why: h > 1 ? '' : 'There is no common factor to take out first.'},
      {do: 'Use the pattern for the difference of two squares.', maths: `a² − b² = (a + b)(a − b)\n${rest} = ${product(1, f)}${h > 1 ? `\n${e} = ${end}` : ''}`, why: 'One bracket adds and the other subtracts.'}); finish(); return out; }
    return [...out, {do: K > 0 ? `${pre}There are two terms with a plus between them.` : `${pre}There are two terms with a minus, but they are not both square numbers.`, maths: `${rest} does not factorise`, why: K > 0 ? `You would need two numbers that multiply to ${show(A * K)} and add to 0. Opposite numbers never multiply to give a positive.` : 'There are no whole-number brackets for this one.'}];
  }
  const n = A * K, list = pairLines(n, B);
  if (A === 1) out.push({do: `${pre}Look for two numbers that multiply to give ${show(n)} and add to give ${show(B)}.`, maths: `? × ? = ${show(n)}\n? + ? = ${show(B)}`, why: signs(n, B)});
  else out.push({do: `${pre}Multiply the first and last numbers.`, maths: `${A} × ${inside(K)} = ${show(n)}`, why: `You need two numbers that multiply to give ${show(n)} and add to give ${show(B)}.`});
  if (!f) return [...out, {do: `List the factor pairs of ${show(n)} and add each pair.`, maths: list, why: A === 1 ? '' : signs(n, B)}, {do: `No pair adds to ${show(B)}, so it does not factorise with whole numbers.`, maths: h > 1 ? `${e} = ${end}` : `${e} stays as it is`, why: 'Changing one of the numbers by a little can fix this. Try it.'}];
  out.push({do: `List the factor pairs of ${show(n)} and add each pair.`, maths: list});
  if (A === 1) out.push({do: 'Write one number in each bracket.', maths: `${rest} = ${product(1, f)}${h > 1 ? `\n${e} = ${end}` : ''}`, why: F.u === F.v ? 'Both numbers are the same, so it is a perfect square.' : 'The brackets can go in either order.'});
  else { const [p, q] = f, mono = sum([['x', q[0]]]); out.push({do: `Use ${show(F.u)} and ${show(F.v)} to split the x term into two parts.`, maths: `${rest}\n= ${sum([['x²', A], ['x', F.u], ['x', F.v], ['', K]])}`, why: 'The value has not changed. Now there are four terms to pair up.'},
    {do: 'Factorise the first two terms, then the last two.', maths: `= ${mono}${bracket(...p)} ${q[1] < 0 ? '−' : '+'} ${Math.abs(q[1])}${bracket(...p)}`, why: 'Both parts have the same bracket. That shows the split was right.'},
    {do: 'Take out the bracket they share.', maths: `${rest} = ${product(1, f)}${h > 1 ? `\n${e} = ${end}` : ''}`}); }
  finish(); return out;
}
