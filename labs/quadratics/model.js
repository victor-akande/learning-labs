import {gcd, show, round} from '../../kit/num.js';

/* Exact fractions, held as [top, bottom] with a positive bottom. */
export function q(n, d = 1) { while (!Number.isInteger(n) || !Number.isInteger(d)) { n = round(n * 10, 6); d = round(d * 10, 6); } const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g || 0, s * d / g]; }
const is = x => Array.isArray(x) ? x : q(x);
export const num = a => { a = is(a); return a[0] / a[1]; };
export const add = (a, b) => { a = is(a); b = is(b); return q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); };
export const mul = (a, b) => { a = is(a); b = is(b); return q(a[0] * b[0], a[1] * b[1]); };
export const neg = a => mul(a, -1);
export const over = (a, b) => { b = is(b); return mul(a, [b[1] * Math.sign(b[0]), Math.abs(b[0])]); };
/** Always a fraction: 5/2, −21/4. */
export const fr = a => { a = is(a); return `${a[0] < 0 ? '−' : ''}${a[1] === 1 ? show(Math.abs(a[0])) : `${Math.abs(a[0])}/${a[1]}`}`; };
/** A decimal when it is short and exact, otherwise a fraction. */
export const val = a => { a = is(a); return 100 % a[1] === 0 ? show(a[0] / a[1]) : fr(a); };
const wrap = s => /^−|\//.test(s) ? `(${s})` : s, br = a => wrap(val(a)), bf = a => wrap(fr(a));
/** Rounded to a fixed number of decimal places: fixed(−0.8, 2) → −0.80. */
export const fixed = (x, dp) => { const s = Math.abs(round(x, dp)).toFixed(dp); return (x < 0 && Number(s) ? '−' : '') + s; };
/** Adds up terms the way a student writes them. */
export function lin(parts, say = val) {
  const out = []; for (const [c, letter] of parts) { const v = num(c); if (!v) continue; const size = say(v < 0 ? neg(c) : c), front = letter && size === '1' ? '' : letter && size.includes('/') ? `(${size})` : size; out.push([v < 0, front + letter]); }
  return out.length ? out.map(([n, t], i) => i ? `${n ? '−' : '+'} ${t}` : (n ? '−' : '') + t).join(' ') : '0';
}
export const expanded = ({a, b, c}) => lin([[a, 'x²'], [b, 'x'], [c, '']]);
const root = n => { const s = Math.round(Math.sqrt(n)); return s * s === n ? s : null; };
/** √n as k√m with m as small as possible: surd(72) → {k: 6, m: 2}. */
export function surd(n) { let k = 1, m = n; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (m % (i * i) === 0) { k = i; m = n / (i * i); break; } return {k, m}; }
const root2 = (k, m) => `${k === 1 && m !== 1 ? '' : k}${m === 1 ? '' : `√${m}`}`;

/** Everything about y = ax² + bx + c. a can be a half; b and c are whole numbers, so b² − 4ac is always whole. */
export function quad({a, b, c}) {
  const D = b * b - 4 * a * c, xv = q(-b, 2 * a), yv = q(4 * a * c - b * b, 4 * a), kind = D > 0 ? 'two' : D ? 'none' : 'equal', s = D >= 0 ? root(D) : null, rational = s != null;
  let P = -b, N = 2 * a; if (N < 0) { P = -P; N = -N; } let exact = '', roots = [];
  if (D >= 0) { const w = Math.sqrt(D) / N; roots = [P / N - w, P / N + w]; }
  const pair = rational ? [q(P - s, N), q(P + s, N)] : null;
  if (rational) exact = D ? `${val(pair[0])} and ${val(pair[1])}` : val(pair[0]); else if (D > 0) { let {k, m} = surd(D); const g = gcd(gcd(P, k), N); const t = P / g, u = root2(k / g, m), n = N / g; exact = n === 1 ? `${t ? show(t) + ' ' : ''}±${t ? ' ' : ''}${u}` : t ? `(${show(t)} ± ${u}) ÷ ${n}` : `±${u} ÷ ${n}`; }
  return {a, b, c, D, xv, yv, kind, roots, rational, pair, exact, up: a > 0};
}
export const NATURE = {two: 'two different real roots', equal: 'equal roots', none: 'no real roots'};
/** The same quadratic with whole numbers that share no factor, and what was taken out: 2x² + 8x − 10 → 2 × (x² + 4x − 5). */
export function tidy({a, b, c}) { const t = Number.isInteger(a) ? 1 : 2, g = gcd(gcd(a * t, b * t), c * t) * Math.sign(a); return {A: a * t / g, B: b * t / g || 0, C: c * t / g || 0, out: g / t}; }
/** Pairs of whole numbers that multiply to T, with the signs that could add to B. */
export function pairs(T, B) { if (!T) return [[0, B]]; const out = [], s = B < 0 ? -1 : 1, n = Math.abs(T); for (let d = 1; d * d <= n; d++) if (n % d === 0) out.push(T > 0 ? [s * d, s * n / d] : [-s * d, s * n / d]); return out; }
/** The pair that multiplies to AC and adds to B, or null. */
export function match(S) { const {A, B, C} = tidy(S), s = B * B - 4 * A * C, r = s < 0 ? null : root(s); if (r == null) return null; const x = (B + r) / 2, y = (B - r) / 2; return Math.abs(x) <= Math.abs(y) ? [x, y] : [y, x]; }
const bracket = r => r[0] ? `(${lin([[r[1], 'x'], [-r[0], '']])})` : `${r[1] === 1 ? '' : r[1]}x`;
/** Factorised form, or null when it needs surds. */
export function factorised(S) { const Q = quad(S); if (!Q.rational) return null; const {out} = tidy(S), front = out === 1 ? '' : out === -1 ? '−' : val(out), [r, s] = Q.pair; if (!Q.D) return r[0] ? `${front}${bracket(r)}²` : lin([[S.a, 'x²']]); return front + (r[0] ? s[0] ? bracket(s) + bracket(r) : bracket(s) + bracket(r) : bracket(r) + bracket(s)); }
/** Completed-square form a(x + p)² + q, with fractions kept as fractions. */
export function completed(S) { const Q = quad(S), p = neg(Q.xv), front = S.a === 1 ? '' : S.a === -1 ? '−' : val(S.a), body = p[0] ? `(${lin([[1, 'x'], [p, '']], fr)})²` : 'x²', c = Q.yv; return `${front}${body}${c[0] ? ` ${c[0] < 0 ? '−' : '+'} ${fr(c[0] < 0 ? neg(c) : c)}` : ''}`; }
/** The sum you do to put one x-value into the quadratic. */
export function put({a, b, c}, x) { const v = wrap(val(x)), t = [`${a === 1 ? '' : `${val(a)} × `}${v}²`]; if (b) t.push(`${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} × `}${v}`); if (c) t.push(`${c < 0 ? '−' : '+'} ${show(Math.abs(c))}`); return t.join(' '); }
export const at = (S, x) => S.a * x * x + S.b * x + S.c;
const point = (x, y, f = val) => `(${f(x)}, ${f(y)})`;
const said = (Q, dp) => Q.kind === 'none' ? '' : Q.rational ? (Q.D ? `x = ${val(Q.pair[0])} or x = ${val(Q.pair[1])}` : `x = ${val(Q.pair[0])}`) : `x = ${fixed(Q.roots[0], dp)} or x = ${fixed(Q.roots[1], dp)} (${dp} d.p.)`;
export const answers = said;

/** Says how a square root was tidied: √12 = 2√3, √(5/2) = √10 ÷ 2. */
function same(r) { const {k, m} = surd(r[0] * r[1]), g = gcd(k, r[1]), n = r[1] / g, u = root2(k / g, m); return k === 1 && r[1] === 1 ? '' : `√${wrap(fr(r))} = ${u}${n > 1 ? ` ÷ ${n}` : ''}.`; }

/* ---------- worked solutions ---------- */
function shape(S) {
  const Q = quad(S), dp = Number(S.dp), f = factorised(S), steps = [{do: 'Look at the sign in front of x².', maths: `y = ${expanded(S)}`, why: Q.up ? 'It is positive, so the curve is a U shape with a lowest point.' : 'It is negative, so the curve is an upside-down U with a highest point.'},
    {do: 'Put x = 0 to find the y-intercept.', maths: `y = ${show(S.c)}\ny-intercept (0, ${show(S.c)})`, why: 'Every x term becomes 0, so only the number on its own is left.'}];
  if (Q.kind === 'none') steps.push({do: 'Put y = 0 to look for roots.', maths: `b² − 4ac = ${show(Q.D)}`, why: 'This is negative, so there are no real roots. The curve never reaches the x-axis.'});
  else if (f) steps.push({do: 'Put y = 0 and factorise to find the roots.', maths: `${f} = 0\n${said(Q, dp)}`, why: Q.D ? 'Each bracket can be 0. The sign flips: x + 3 = 0 gives x = −3.' : 'Both brackets are the same, so the curve only touches the x-axis.'});
  else steps.push({do: 'Put y = 0. This one does not factorise, so use the quadratic formula.', maths: `x = ${Q.exact}\n${said(Q, dp)}`, why: 'Choose “Formula” above to see that working in full.'});
  steps.push(Q.rational && Q.D ? {do: 'The axis of symmetry is halfway between the roots.', maths: `x = (${val(Q.pair[0])} + ${br(Q.pair[1])}) ÷ 2 = ${val(Q.xv)}`} : {do: 'Find the axis of symmetry.', maths: `x = −b ÷ 2a = ${val(-S.b || 0)} ÷ ${br(2 * S.a)} = ${val(Q.xv)}`, why: 'This gives the middle of the curve, with or without roots.'});
  steps.push({do: `Put x = ${val(Q.xv)} into the equation to find the turning point.`, maths: `y = ${put(S, Q.xv)} = ${val(Q.yv)}\nturning point ${point(Q.xv, Q.yv)}`, why: Q.up ? 'This is a minimum: the lowest point on the curve.' : 'This is a maximum: the highest point on the curve.'}); return steps;
}
function factor(S) {
  const {A, B, C, out} = tidy(S), Q = quad(S), dp = Number(S.dp), small = {a: A, b: B, c: C}, T = A * C, pair = match(S), full = `${expanded(S)} = 0`, now = `${expanded(small)} = 0`, steps = [], turn = Math.abs(out) < 1;
  steps.push(out === 1 ? {do: 'Write the equation with 0 on one side.', maths: full} : {do: `${turn ? `Multiply both sides by ${val(1 / out)}` : `Divide both sides by ${val(out)}`} to make it simpler.`, maths: `${full}\n${now}`, why: `${turn ? '0 times any number' : `0 ÷ ${br(out)}`} is still 0, so the roots do not change.`});
  if (!pair) { const list = pairs(T, B).slice(0, 6); return [...steps, {do: `Look for two numbers that multiply to ${show(T)} and add to ${show(B)}.`, maths: list.map(([m, n]) => `${show(m)} + ${br(n)} = ${show(m + n)}`).join('\n'), why: `None of these pairs adds to ${show(B)}, so it does not factorise with whole numbers.${Math.sign(T) < 0 ? ' Swapping the signs only changes the sign of the sum.' : ''}`}, Q.D < 0 ? {do: 'Work out b² − 4ac to see why.', maths: `b² − 4ac = ${show(Q.D)}`, why: 'It is negative, so there are no real roots at all.'} : {do: 'Use the quadratic formula or complete the square instead.', maths: `x = ${Q.exact}\n${said(Q, dp)}`}]; }
  if (!B && !C) return [...steps, {do: 'Only 0 squared is 0.', maths: 'x² = 0\nx = 0', why: 'The two roots are equal.'}];
  const f = factorised(small), [m, n] = pair, sa = root(A), sc = root(-C);
  if (!C) steps.push({do: 'x is in every term, so take it out.', maths: `${f} = 0`, why: 'This is a common factor.'});
  else if (!B && sa && sc) steps.push({do: 'This is a difference of two squares.', maths: `${lin([[sa, 'x']]).replace(/^(\d+x)$/, '($1)')}² − ${sc}² = 0\n${f} = 0`, why: 'a² − b² = (a + b)(a − b).'});
  else { steps.push({do: `Find two numbers that multiply to ${show(T)} and add to ${show(B)}.`, maths: `${show(m)} × ${br(n)} = ${show(T)}\n${show(m)} + ${br(n)} = ${show(B)}`, why: A > 1 ? `With a number in front of x², multiply it by the last number first: ${A} × ${br(C)} = ${show(T)}.` : T > 0 ? 'The product is positive, so both numbers have the same sign.' : 'The product is negative, so one number is positive and one is negative.'});
    if (A > 1) { const g = gcd(A, m), h = n / (A / g), inner = lin([[A / g, 'x'], [m / g, '']]); steps.push({do: 'Split the middle term with those numbers, then factorise in pairs.', maths: `${lin([[A, 'x²'], [m, 'x'], [n, 'x'], [C, '']])} = 0\n${lin([[g, 'x']])}(${inner}) ${h < 0 ? '−' : '+'} ${Math.abs(h)}(${inner}) = 0`, why: `Both parts now have the bracket (${inner}).`}); }
    steps.push({do: 'Write it as two brackets.', maths: `${f} = 0`, why: 'Multiply the brackets out again to check.'}); }
  const [r, s] = Q.pair, line = z => { const t = z[0] ? lin([[z[1], 'x'], [-z[0], '']]) : lin([[z[1], 'x']]); return t === 'x' ? 'x = 0' : `${t} = 0, so x = ${val(z)}`; };
  steps.push({do: Q.D ? 'Each part can be 0. Solve both.' : 'Both brackets are the same, so there is one answer.', maths: Q.D ? [r, s].map(line).join('\n') : line(r), why: 'If two things multiply to 0, at least one of them must be 0.'});
  const t = r[0] ? r : s; steps.push({do: `Check by putting x = ${val(t)} into the first equation.`, maths: `${put(S, t)} = 0 ✓`}); return steps;
}
function square(S) {
  const Q = quad(S), dp = Number(S.dp), {a, b, c} = S, p = neg(Q.xv), P = q(b, a), pp = mul(p, p), done = completed(S), front = a === 1 ? '' : a === -1 ? '−' : val(a), start = expanded(S), tail = c ? ` ${c < 0 ? '−' : '+'} ${show(Math.abs(c))}` : '', steps = [], bit = `(${lin([[1, 'x'], [p, '']], fr)})²`;
  const turn = {do: 'Read off the turning point.', maths: `${point(Q.xv, Q.yv, fr)}\naxis of symmetry x = ${fr(Q.xv)}`, why: `A square is never less than 0. It is 0 when x = ${fr(Q.xv)}, so y has its ${Q.up ? 'least' : 'greatest'} value there: ${fr(Q.yv)}.`};
  const r = over(neg(Q.yv), a), L = p[0] ? lin([[1, 'x'], [p, '']], fr) : 'x', sq = p[0] ? bit : 'x²', solve = () => Q.D < 0 ? {do: 'Now solve y = 0.', maths: `${sq} = ${fr(r)}`, why: 'A square cannot be negative, so there are no real roots. The curve does not reach the x-axis.'}
    : !Q.D ? {do: 'Now solve y = 0.', maths: `${sq} = 0\nx = ${fr(Q.xv)}`, why: 'There is only one answer. The roots are equal.'}
    : {do: 'Now solve y = 0. Square root both sides and keep the ±.', maths: Q.rational ? `${sq} = ${fr(r)}\n${L} = ±${fr([root(r[0]), root(r[1])])}\nx = ${Q.pair.map(fr).join(' or x = ')}` : `${sq} = ${fr(r)}\n${L} = ±√${wrap(fr(r))}\nx = ${Q.exact}\n${said(Q, dp)}`, why: same(r)};
  if (!b) return [{do: 'There is no x term, so nothing needs halving.', maths: `y = ${start}`, why: 'It is already a square plus a number.'}, turn, solve()];
  if (a !== 1) steps.push({do: `Take ${val(a)} out of the first two terms only.`, maths: `${start} = ${front}(${lin([[1, 'x²'], [P, 'x']], fr)})${tail}`, why: c ? 'The number on its own stays outside the bracket.' : ''});
  steps.push({do: 'Halve the number in front of x. That goes in the bracket.', maths: `${fr(P)} ÷ 2 = ${fr(p)}, so use ${bit}`}, {do: 'Squaring the bracket makes an extra number. Take it away.', maths: `${lin([[1, 'x²'], [P, 'x']], fr)} = ${bit} − ${fr(pp)}`, why: `${bit} = ${lin([[1, 'x²'], [P, 'x'], [pp, '']], fr)}. The extra number is ${bf(p)}² = ${fr(pp)}.`});
  const m = mul(a, pp), minus = `${m[0] > 0 ? '−' : '+'} ${fr(m[0] < 0 ? neg(m) : m)}`; steps.push({do: a === 1 ? (c ? 'Put the last number back and tidy up.' : 'There is no last number to put back.') : `Multiply the ${fr(neg(pp))} by ${val(a)}, then tidy up.`, maths: [`y = ${a === 1 ? bit + ` ${minus}` : `${front}[${bit} − ${fr(pp)}]`}${tail}`, a === 1 || !c ? '' : `y = ${front}${bit} ${minus}${tail}`, `y = ${done}`].filter((t, i, z) => t && t !== z[i - 1]).join('\n')});
  return [...steps, turn, solve()];
}
function formula(S) {
  const Q = quad(S), dp = Number(S.dp), {a, b, c, D} = Q, n = 2 * a, sD = Math.sqrt(D), {k, m} = D > 0 ? surd(D) : {k: 1, m: 1}, f = 4 * a * c;
  const steps = [{do: 'Write down a, b and c with their signs.', maths: `${expanded(S)} = 0\na = ${val(a)}, b = ${show(b)}, c = ${show(c)}`}, {do: 'Work out the discriminant, b² − 4ac.', maths: `b² − 4ac = ${br(b)}² − 4 × ${br(a)} × ${br(c)}\n= ${show(b * b)} ${f < 0 ? '+' : '−'} ${show(Math.abs(f))} = ${show(D)}`, why: D > 0 ? 'It is more than 0, so there are two different real roots.' : D ? 'It is less than 0, so there are no real roots.' : 'It is exactly 0, so the roots are equal.'}];
  if (D < 0) return [...steps, {do: 'Stop here. The formula needs the square root of a negative number.', maths: `√(${show(D)}) is not a real number`, why: 'On the graph, the curve does not reach the x-axis.'}];
  steps.push({do: 'Put the numbers into the formula.', maths: `x = (−b ± √(b² − 4ac)) ÷ 2a\nx = (${b < 0 ? `−(${show(b)})` : b ? `−${b}` : '0'} ± √${D}) ÷ (2 × ${br(a)})\nx = (${show(-b)} ± √${D}) ÷ ${br(n)}`, why: b < 0 ? `b is negative, so −b is positive: −(${show(b)}) = ${show(-b)}.` : ''});
  if (!D) return [...steps, {do: 'Adding 0 and subtracting 0 give the same answer.', maths: `x = ${show(-b)} ÷ ${br(n)} = ${val(Q.pair[0])}`, why: 'The curve touches the x-axis at one point.'}];
  if (!Q.rational && (k > 1 || gcd(gcd(b, k), n) > 1)) steps.push({do: 'Simplify the surd for an exact answer.', maths: `${k > 1 ? `√${D} = ${root2(k, m)}\n` : ''}x = ${Q.exact}`});
  const one = (s, r) => `x = (${show(-b)} ${s} ${Q.rational ? sD : fixed(sD, 3)}) ÷ ${br(n)} = ${Q.rational ? val(r) : fixed(num(r), dp)}`, plus = Q.rational ? q(-b + sD, n) : (-b + sD) / n, less = Q.rational ? q(-b - sD, n) : (-b - sD) / n;
  steps.push({do: Q.rational ? `Use √${D} = ${sD}. Work out one answer with + and one with −.` : 'Work out one answer with + and one with −.', maths: `${one('+', plus)}\n${one('−', less)}`, why: `The answers are the same distance either side of x = ${val(Q.xv)}, the axis of symmetry.${Q.rational ? ' The discriminant is a square number, so this one also factorises.' : ` Rounded to ${dp} decimal place${dp > 1 ? 's' : ''}.`}`}); return steps;
}
export const working = S => ({shape, factor, square, formula})[S.view](S);
