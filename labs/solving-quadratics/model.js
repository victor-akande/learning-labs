import {gcd, show, inside, frac, round} from '../../kit/num.js';

/** Joins signed terms the way a student writes them: [['x²', 1], ['x', -5], ['', 6]] → x² − 5x + 6. */
export function sum(terms) {
  const t = terms.filter(([, k]) => k); if (!t.length) return '0';
  return t.map(([s, k], i) => (i ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + (Math.abs(k) === 1 && s ? '' : show(Math.abs(k))) + s).join('');
}
export const poly = (a, b, c) => sum([['x²', a], ['x', b], ['', c]]);
/** One factor without its brackets: line([2, -5]) → 2x − 5. */
export const line = ([k, m]) => sum([['x', k], ['', m]]);
const root = n => { const r = Math.round(Math.sqrt(n)); return n >= 0 && r * r === n ? r : null; };

/** Splits ax² + bx + c (a > 0) into front × first factor × second factor over the whole numbers. list is null when it will not split. */
export function split(a, b, c) {
  if (!c && b) { const h = gcd(a, b); return {front: 1, h, list: [[h, 0], [a / h, b / h]], kind: 'common'}; }
  const h = gcd(gcd(a, b), c), A = a / h, B = b / h, K = c / h, s = root(B * B - 4 * A * K), kind = b ? 'tri' : 'squares'; if (s == null) return {front: h, h, list: null, kind};
  let u = (B + s) / 2, v = (B - s) / 2; if (v > 0) [u, v] = [v, u]; const g = gcd(A, u); return {front: h, h, list: [[A / g, u / g], [g, v * g / A]], kind, u, v};
}
/** The factorised form as text, with a repeated factor written as a square: 5(x + 3)(x − 3), 2x(x − 7), (x − 5)². */
export function factored(a, b, c) {
  const {front, list} = split(a, b, c); if (!list) return poly(a, b, c); const [f, g] = list, n = front > 1 ? String(front) : '', w = q => q[1] ? `(${line(q)})` : line(q);
  if (line(f) === line(g)) return `${n}${f[1] ? w(f) : 'x'}²`; return `${n}${w(f)}${w(g)}`;
}
/** Where ax² + bx + c = 0. Each answer has a value and, when it is exact, its text and the fraction p/q. */
export function solve(a, b, c) {
  const {list} = split(a, b, c), d = b * b - 4 * a * c;
  if (list) { const one = ([k, m]) => { const g = gcd(k, m) || 1; return {x: m ? -m / k : 0, text: frac(-m, k), p: m ? -m / g : 0, q: k / g}; }, r = list.map(one); return r[0].x === r[1].x ? [r[0]] : r; }
  if (d < 0) return []; const s = Math.sqrt(d); return [(-b - s) / (2 * a), (-b + s) / (2 * a)].map(x => ({x, text: '≈ ' + show(x, 2)}));
}
export const value = (a, b, c, x) => a * x * x + b * x + c;

/** The best first move for ax² + bx + c = dx + e. */
export function firstMove(a, b, c, d = 0, e = 0) { if (d || e) return 'move'; if (!c || gcd(gcd(a, b), c) > 1) return 'common'; if (!b) return c < 0 && root(a) != null && root(-c) != null ? 'squares' : 'none'; return 'tri'; }
export const WHY = {move: 'The right-hand side is not 0. The zero rule only works when one side is 0.', common: 'Every term shares a factor, so take that out before anything else.', squares: 'It is one square minus another, with nothing else.', tri: 'It has three terms and no common factor, so look for a pair of numbers.'};
/** Six equations to sort. The same set number always gives the same cards. */
export function cards(set) {
  let s = set * 7919 + 17; const rnd = n => { s = (s * 48271) % 2147483647; return s % n; }, sgn = () => rnd(2) ? 1 : -1, any = (lo, hi) => lo + rnd(hi - lo + 1);
  const tri = () => { let p, q; do { p = any(1, 8) * sgn(); q = any(1, 6) * sgn(); } while (p + q === 0); return [1, p + q, p * q, 0, 0]; }, squares = () => { const k = any(1, 4); let m; do m = any(2, 11); while (gcd(k, m) > 1); return [k * k, 0, -m * m, 0, 0]; },
    common = () => { const h = any(1, 6); return [h, h * any(1, 9) * sgn(), 0, 0, 0]; }, hidden = () => { const h = any(2, 6), m = any(1, 6); return [h, 0, -h * m * m, 0, 0]; }, move = () => { const [, b, c] = tri(); return rnd(2) ? [1, b, 0, 0, -c] : [1, 0, 0, -b, -c]; };
  const out = [tri(), tri(), squares(), common(), hidden(), move()]; for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j], out[i]]; } return out;
}
export const equation = ([a, b, c, d = 0, e = 0]) => `${poly(a, b, c)} = ${sum([['x', d], ['', e]])}`;

const fits = {length: x => x > 0, time: x => x >= 0}, WORD = {length: 'A length or a count must be more than 0.', time: 'Time starts at 0, so a negative time does not fit.'};
/** The answers that make sense in the situation. */
export const sensible = (list, means) => fits[means] ? list.filter(r => fits[means](r.x)) : list;

/** Full worked solution of ax² + bx + c = dx + e, with a > 0. */
export function steps(a, b, c, d = 0, e = 0, means = 'any') {
  const out = [], start = [a, b, c, d, e];
  if (d || e) { const t = [d ? sum([['x', Math.abs(d)]]) : '', e ? show(Math.abs(e)) : ''].filter(Boolean), acts = [d ? `${d > 0 ? 'take' : 'add'} ${t[0]} ${d > 0 ? 'from' : 'to'} both sides` : '', e ? `${e > 0 ? 'take' : 'add'} ${t[t.length - 1]} ${e > 0 ? 'from' : 'to'} both sides` : ''].filter(Boolean).join(', then ');
    out.push({do: `Make one side 0: ${acts}.`, maths: `${equation(start)}\n${poly(a, b - d, c - e)} = 0`, why: 'The zero rule only works when one side is 0. Factorising while the right side is not 0 does not help.'}); b -= d; c -= e; }
  const F = split(a, b, c), {list, front, h} = F, eq = poly(a, b, c), full = factored(a, b, c), roots = solve(a, b, c);
  if (!list) { const D = b * b - 4 * a * c, A = a / h, B = b / h, K = c / h; out.push({do: 'Try to factorise the left side.', maths: b ? `? × ? = ${show(A * K)}\n? + ? = ${show(B)}` : `${eq} is not one square minus another`, why: b ? `No pair of whole numbers multiplies to ${show(A * K)} and adds to ${show(B)}.` : c > 0 ? 'There is a plus between the terms, so the two-squares pattern does not work.' : 'At least one of the terms is not a square number.'});
    return [...out, D < 0 ? {do: 'Look at the graph.', maths: 'no solutions', why: 'The curve never reaches the x-axis, so the left side is never 0.'} : {do: 'Read rough answers from the graph.', maths: `x ${roots[0].text} or x ${roots[1].text}`, why: 'The curve still crosses the x-axis, but not at whole numbers or simple fractions. The quadratic formula finds these exactly.'}]; }
  if (F.kind === 'common') out.push({do: `Factorise. Both terms share ${line(list[0])}.`, maths: `${eq} = ${full}`, why: 'Do not divide both sides by x. That would lose the answer x = 0.'});
  else if (!b && !c) out.push({do: 'Factorise. There is only one term.', maths: `${eq} = ${a > 1 ? a + ' × ' : ''}x × x`});
  else { const [A, B, K] = [a / h, b / h, c / h], rest = poly(A, B, K); if (h > 1) out.push({do: `Take out the common factor ${h}.`, maths: `${eq} = ${h}(${rest})`, why: 'Smaller numbers are easier to work with.'});
    if (!b) out.push({do: 'Factorise with the difference of two squares.', maths: `${rest} = ${A > 1 ? `(${root(A)}x)²` : 'x²'} − ${root(-K)}²\n= ${factored(A, B, K)}`, why: 'a² − b² = (a + b)(a − b)'});
    else if (A === 1) out.push({do: `Factorise. Find two numbers that multiply to ${show(K)} and add to ${show(B)}.`, maths: `${show(F.u)} × ${inside(F.v)} = ${show(K)}\n${show(F.u)} + ${inside(F.v)} = ${show(B)}\n${rest} = ${factored(A, B, K)}`});
    else { const [f, g] = list, mono = sum([['x', g[0]]]); out.push({do: `Factorise. Find two numbers that multiply to ${A} × ${inside(K)} = ${show(A * K)} and add to ${show(B)}.`, maths: `${show(F.u)} and ${show(F.v)}\n${rest} = ${sum([['x²', A], ['x', F.u], ['x', F.v], ['', K]])}\n= ${mono}(${line(f)}) ${g[1] < 0 ? '−' : '+'} ${Math.abs(g[1])}(${line(f)})\n= ${factored(A, B, K)}`, why: 'The two numbers split the x term, so the left side can be factorised in pairs.'}); } }
  const same = roots.length === 1, [f, g] = list;
  out.push({do: same ? 'Set the factor equal to zero.' : 'Set each factor equal to zero.', maths: `${full} = 0\n${line(f)} = 0${same ? '' : `   or   ${line(g)} = 0`}`, why: `${same ? 'Both factors are the same, so there is one equation to solve.' : 'If a product is 0, at least one of its factors is 0.'}${front > 1 ? ` The ${front} in front is never 0, so it gives no answer.` : ''}`});
  const one = ([k, m]) => k === 1 && !m ? 'x = 0' : k === 1 || !m ? `${line([k, m])} = 0   →   x = ${frac(-m, k)}` : `${line([k, m])} = 0   →   ${sum([['x', k]])} = ${show(-m)}   →   x = ${frac(-m, k)}`;
  out.push({do: same ? 'Solve it.' : 'Solve the two short equations.', maths: same ? one(f) : `${one(f)}\n${one(g)}`, why: same ? 'This is a repeated answer. The graph touches the x-axis here and turns back.' : 'These are the two places where the graph crosses the x-axis.'});
  out.push({do: `Check ${same ? 'it' : 'both answers'} by substituting into ${eq}.`, maths: roots.map(r => checkLine(a, b, c, r)).join('\n')});
  if (fits[means]) { const ok = sensible(roots, means), no = roots.filter(r => !ok.includes(r)); out.push({do: 'Look back at the situation. Do the answers make sense?', maths: `${ok.length ? `Keep x = ${ok.map(r => r.text).join(' and x = ')}` : 'Neither answer fits'}${no.length && ok.length ? `\nReject x = ${no.map(r => r.text).join(' and x = ')}` : ''}`, why: no.length ? WORD[means] : 'Every answer is possible here, so keep them all.'}); }
  return out;
}
/** One line of checking by substitution, with exact fractions. */
export function checkLine(a, b, c, {p, q, text}) {
  const x = p < 0 || q > 1 ? `(${text})` : text, first = frac(a * p * p, q * q), second = frac(Math.abs(b) * p, q), neg = b * p < 0, parts = [`${a > 1 ? a + ' × ' : ''}${x}²`], vals = [first];
  if (b) { parts.push(`${b < 0 ? '−' : '+'} ${Math.abs(b) > 1 ? Math.abs(b) + ' × ' : ''}${x}`); vals.push(`${neg ? '−' : '+'} ${second.replace('−', '')}`); } if (c) { const t = `${c < 0 ? '−' : '+'} ${Math.abs(c)}`; parts.push(t); vals.push(t); }
  return `x = ${text}:  ${parts.join(' ')} = ${vals.length > 1 ? `${vals.join(' ')} = ` : ''}${show(round(a * p * p / (q * q) + b * p / q + c, 9))} ✓`;
}
