import {gcd, lcm, show, round} from '../../kit/num.js';

/* Exact fractions, held as [top, bottom] with a positive bottom. */
export function q(n, d = 1) { while (!Number.isInteger(n) || !Number.isInteger(d)) { n = round(n * 10, 6); d = round(d * 10, 6); } const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g || 0, s * d / g]; }
const is = x => Array.isArray(x) ? x : q(x);
export const add = (a, b) => { a = is(a); b = is(b); return q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); };
export const mul = (a, b) => { a = is(a); b = is(b); return q(a[0] * b[0], a[1] * b[1]); };
export const neg = a => mul(a, -1);
export const minus = (a, b) => add(a, neg(b));
export const over = (a, b) => { b = is(b); return mul(a, [b[1] * Math.sign(b[0]), Math.abs(b[0])]); };
export const num = a => { a = is(a); return a[0] / a[1]; };
/** 3, −1.5 or 12/7: a decimal only when it is exact and short. */
export const val = a => { a = is(a); return 100 % a[1] === 0 ? show(a[0] / a[1]) : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}/${a[1]}`; };
/** The same, with a rounded decimal after a fraction. */
/** Two decimal places, with halves rounded away from 0 for negatives too. */
export const near = x => (x < 0 && round(-x, 2) ? '−' : '') + show(Math.abs(x), 2);
export const full = a => { a = is(a); return 100 % a[1] === 0 ? val(a) : `${val(a)} ≈ ${near(num(a))}`; };
/** a ÷ b with its result, or just the result when the division is already the fraction. */
const quot = (a, b) => { const v = over(a, b); return val(v).replace('−', '') === `${val(a)}/${val(b)}`.replace(/−/g, '') ? full(v) : `${val(a)} ÷ ${br(b)} = ${full(v)}`; };
const br = a => num(a) < 0 || val(a).includes('/') ? `(${val(a)})` : val(a);

/** Adds up terms the way a student writes them: lin([[2, 'x'], [-1, 'y']]) → 2x − y. */
export function lin(parts) {
  const out = []; for (const [c, letter] of parts) { const v = num(c); if (!v) continue; const size = val(v < 0 ? neg(c) : c), front = letter && size === '1' ? '' : letter && size.includes('/') ? `(${size})` : size; out.push([v < 0, front + letter]); }
  return out.length ? out.map(([n, t], i) => i ? `${n ? '−' : '+'} ${t}` : (n ? '−' : '') + t).join(' ') : '0';
}
const std = e => `${lin([[e.a, 'x'], [e.b, 'y']])} = ${val(e.c)}`;

/** The two equations as shown, and both again as whole-number ax + by = c. */
export function equations(S) {
  const line = (m, k) => { const t = Number.isInteger(m) ? 1 : 2; return {y: true, m, k, shown: `y = ${lin([[m, 'x'], [k, '']])}`, a: -m * t || 0, b: t, c: k * t}; }, plain = (a, b, c) => ({a, b, c, shown: std({a, b, c})});
  return [S.form === 'std' ? plain(S.a1, S.b1, S.c1) : line(S.m1, S.k1), S.form === 'lines' ? line(S.m2, S.k2) : plain(S.a2, S.b2, S.c2)];
}
/** One crossing point, none (parallel) or the same line twice. */
export function solve(e, f) {
  const det = e.a * f.b - f.a * e.b; if (det) return {kind: 'one', x: q(e.c * f.b - f.c * e.b, det), y: q(e.a * f.c - f.a * e.c, det)};
  return {kind: e.a * f.c === f.a * e.c && e.b * f.c === f.b * e.c ? 'same' : 'none'};
}
const L = {a: 'x', b: 'y'}, other = t => t === 'a' ? 'b' : 'a';
/** The least work that removes one letter: what to multiply by, whether to add or subtract, and what is left. */
export function plan(e, f, want = 'auto') {
  const E = [e, f], single = E.findIndex(z => !z.a || !z.b);
  if (single >= 0) { const o = E[single].a ? 'a' : 'b'; return {direct: true, i: single, o, t: other(o), E}; }
  const cost = t => { const p = Math.abs(e[t]), r = Math.abs(f[t]), m = lcm(p, r); return (m > p) + (m > r) + m / 1000; }, t = want === 'x' ? 'a' : want === 'y' ? 'b' : cost('b') <= cost('a') ? 'b' : 'a', o = other(t);
  const m = lcm(e[t], f[t]), k = [m / Math.abs(e[t]), m / Math.abs(f[t])], M = E.map((z, i) => ({a: z.a * k[i], b: z.b * k[i], c: z.c * k[i]})), op = Math.sign(e[t]) === Math.sign(f[t]) ? 'subtract' : 'add';
  let first = 0; if (op === 'subtract' && (M[0][o] < M[1][o] || (M[0][o] === M[1][o] && M[0].c < M[1].c))) first = 1;
  const A = M[first], B = M[1 - first], s = op === 'add' ? 1 : -1, name = [k[0] > 1 ? '(3)' : '(1)', k[1] > 1 ? (k[0] > 1 ? '(4)' : '(3)') : '(2)'];
  return {t, o, k, M, E, op, first, name, coef: A[o] + s * B[o], total: A.c + s * B.c};
}
export const firstMove = p => p.direct ? `(${p.i + 1}) has only ${L[p.o]}` : [p.k[0] > 1 ? `(1) × ${p.k[0]}` : '', p.k[1] > 1 ? `(2) × ${p.k[1]}` : ''].filter(Boolean).join(', ') + (p.k[0] * p.k[1] > 1 ? ', then ' : '') + p.op;

/** c × v as it is written; after = true when it follows a + or − sign, so a negative needs brackets. */
const times = (c, v, after) => { const n = num(c); return n === 1 ? (after ? br(v) : val(v)) : n === -1 ? (num(v) < 0 || val(v).includes('/') ? `−${br(v)}` : `−${val(v)}`) : `${val(c)} × ${br(v)}`; };
/** Puts known letter u = U into the equation cu·u + cv·v = c and finds v. */
function putBack(e, o, U, where) {
  const v = other(o), cu = e[o], cv = e[v], done = mul(cu, U), rest = minus(e.c, done), V = over(rest, cv), left = lin([[cv, L[v]]]), lines = [];
  const known = c => times(c, U), size = lin([[Math.abs(cv), L[v]]]); lines.push(`${!cu ? left : o === 'a' ? `${known(cu)} ${cv < 0 ? '−' : '+'} ${size}` : `${left} ${cu < 0 ? '−' : '+'} ${times(Math.abs(cu), U, 1)}`} = ${val(e.c)}`);
  if (num(done)) lines.push(`${left} = ${val(e.c)} − ${br(done)} = ${val(rest)}`); if (cv !== 1) lines.push(`${L[v]} = ${quot(rest, cv)}`);
  return {step: {do: `Put ${L[o]} = ${val(U)} into equation ${where} to find ${L[v]}.`, maths: lines.join('\n'), why: 'The answer needs both letters, so do not stop at one.'}, V};
}
const left = (e, x, y) => { const p = [e.a ? times(e.a, x) : '', e.b ? times(Math.abs(e.b), y, e.a || e.b < 0) : '']; return p[0] && p[1] ? `${p[0]} ${e.b < 0 ? '−' : '+'} ${p[1]}` : p[0] || (e.b < 0 ? '−' : '') + p[1]; };
const check = (e, name, x, y) => ({do: `Check both values in equation ${name}, which you have not just used.`, maths: e.y ? `${times(e.m, x)}${e.k ? ` ${e.k < 0 ? '−' : '+'} ${val(Math.abs(e.k))}` : ''} = ${val(y)}, and y = ${val(y)} ✓` : `${left(e, x, y)} = ${val(e.c)} ✓`, why: `So the solution is x = ${full(x)} and y = ${full(y)}. The lines cross there.`});
const dead = (kind, a, b) => kind === 'same' ? {do: 'Both letters have gone, and what is left is always true.', maths: `${a} = ${b}`, why: 'The two equations are the same line written in two ways. Every point on the line is a solution.'}
  : {do: 'Both letters have gone, and what is left is never true.', maths: `${a} = ${b}`, why: 'No values of x and y can fit both equations. The lines are parallel, so there is no solution.'};
/** One equation has a single letter, so that letter can be found straight away. */
function straight(e, f) {
  const E = [e, f], sol = solve(e, f), i = E.findIndex(z => !z.a || !z.b), o = E[i].a ? 'a' : 'b', g = E[1 - i], U = over(E[i].c, E[i][o]), find = (z, n) => ({do: `Equation (${n}) has only ${L[o]} in it, so it gives ${L[o]} straight away.`, maths: `${lin([[z[o], L[o]]])} = ${val(z.c)}${z[o] === 1 ? '' : `\n${L[o]} = ${quot(z.c, z[o])}`}`});
  if (!g[other(o)]) return [find(E[i], i + 1), find(g, 2 - i), dead(sol.kind, val(U), val(over(g.c, g[o])))];
  const b = putBack(g, o, U, `(${2 - i})`), [x, y] = o === 'a' ? [U, b.V] : [b.V, U]; return [find(E[i], i + 1), b.step, {...check(g, `(${2 - i})`, x, y), do: 'Check both values in both equations.', maths: E.map(z => `${left(z, x, y)} = ${val(z.c)} ✓`).join('\n')}];
}
const label = (e, f) => `${e} (1)\n${f} (2)`;

/** Full elimination working for any pair. */
export function elimination(S) {
  const [e, f] = equations(S), P = plan(e, f, S.kill), steps = [{do: 'Write the equations one under the other and label them.', maths: label(e.shown, f.shown)}];
  if (e.y || f.y) steps.push({do: 'Move the x term so that x and y are both on the left.', maths: label(std(e), std(f)), why: (e.y && e.b > 1) || (f.y && f.b > 1) ? 'An equation with a half in it was also doubled, so every number is whole.' : 'Now the letters line up in columns.'});
  if (P.direct) return [...steps, ...straight(e, f)];
  const {t, o, k, M, op, first, name, coef, total} = P, T = L[t], O = L[o], up = [0, 1].filter(i => k[i] > 1), sol = solve(e, f);
  if (up.length) steps.push({do: `Make the ${T} terms match. Multiply ${up.map(i => `every term of (${i + 1}) by ${k[i]}`).join(' and ')}.`, maths: up.map(i => `(${i + 1}) × ${k[i]}: ${std(M[i])} ${name[i]}`).join('\n'), why: `The total must be multiplied too, or the equation is no longer true.`});
  else steps[steps.length - 1].why = `The ${T} terms already match in size, so there is nothing to multiply.`;
  const A = M[first], B = M[1 - first], sg = op === 'add' ? '+' : '−', gone = lin([[A[t], T]]), way = `${op === 'add' ? 'Add' : 'Subtract'} ${name[1 - first]} ${op === 'add' ? 'to' : 'from'} ${name[first]}`;
  const zero = op === 'add' ? `${gone} and ${lin([[B[t], T]])} have opposite signs, so they add to 0.` : `Both have ${gone}, and ${gone.startsWith('−') ? `${gone} − (${gone})` : `${gone} − ${gone}`} = 0.`;
  const line = `(${lin([[A.a, 'x'], [A.b, 'y']])}) ${sg} (${lin([[B.a, 'x'], [B.b, 'y']])}) = ${val(A.c)} ${sg} ${br(B.c)}`;
  if (!coef) return [...steps, {do: `${way}.`, maths: line, why: zero}, dead(sol.kind, '0', val(total))];
  const U = over(total, coef); steps.push({do: `${way}. The ${T} terms disappear.`, maths: `${line}\n${lin([[coef, O]])} = ${val(total)}`, why: zero}); if (coef !== 1) steps.push({do: `Divide by ${val(coef)}.`, maths: `${O} = ${quot(total, coef)}`});
  const E = [e, f], j = Math.abs(e[t]) < Math.abs(f[t]) || (Math.abs(e[t]) === Math.abs(f[t]) && Math.abs(e[o]) <= Math.abs(f[o])) ? 0 : 1, back = putBack(E[j], o, U, `(${j + 1})`);
  return [...steps, back.step, check(E[1 - j], `(${2 - j})`, sol.x, sol.y)];
}

/** Which expression replaces which letter, and every line that follows. Used by the picture and by the working. */
export function swap(S) {
  const [e, f] = equations(S), sol = solve(e, f);
  if (S.form === 'std' && (!e.a || !e.b || !f.a || !f.b)) return {direct: true, sol};
  let v = 'b', M, K, n = 1, from = 1, src = e, into = f, p, w, r;
  if (e.y) { M = q(e.m); K = q(e.k); } else {
    const all = [[e, 1], [f, 2]].flatMap(([z, i]) => ['b', 'a'].map(t => ({z, i, t, rank: z[t] === 1 ? 0 : z[t] === -1 ? 1 : Math.abs(z[t]) + 1}))).sort((a, b) => a.rank - b.rank)[0];
    v = all.t; from = all.i; src = all.z; into = from === 1 ? f : e; const s = Math.sign(src[v]); n = Math.abs(src[v]); M = q(-src[other(v)] * s); K = q(src.c * s); }
  const u = other(v), body = !e.y && num(M) < 0 && num(K) > 0 ? lin([[K, ''], [M, L[u]]]) : lin([[M, L[u]], [K, '']]), expr = n > 1 ? `(${body}) ÷ ${n}` : body, res = {v: L[v], u: L[u], from, to: 3 - from, src, into, body, expr, n, sol, lines: []};
  if (into.y) { // y = … into y = …
    const m2 = q(into.m), k2 = q(into.k), up = num(M) >= num(m2), hi = up ? [M, K] : [m2, k2], lo = up ? [m2, k2] : [M, K], D = minus(hi[0], lo[0]), N = minus(lo[1], hi[1]);
    Object.assign(res, {pre: '', post: ` = ${lin([[m2, 'x'], [k2, '']])}`, wrap: false, coef: D, total: N, rhs: lin([[m2, 'x'], [k2, '']]), collect: num(D) ? `${lin([[hi[0], 'x'], [neg(lo[0]), 'x']])} = ${lin([[lo[1], ''], [neg(hi[1]), '']])}` : ''});
  } else { p = into[u]; w = into[v]; r = into.c; const a = mul(p, n), bm = mul(w, M), bk = mul(w, K), D = add(a, bm), rr = mul(r, n), N = minus(rr, bk), wt = lin([[Math.abs(w), L[v]]]).slice(0, -1);
    const around = c => { const sign = w < 0 ? '−' : '+'; return v === 'a' ? [(w < 0 ? '−' : '') + wt, num(c) ? ` ${num(c) < 0 ? '−' : '+'} ${lin([[Math.abs(num(c)), L[u]]])}` : ''] : [(num(c) ? `${lin([[c, L[u]]])} ${sign} ` : w < 0 ? '−' : '') + wt, '']; }, [pre, tail] = around(p), grown = around(a), ex = v === 'a' && num(K) ? [[bm, L[u]], [bk, ''], [a, L[u]]] : v === 'a' ? [[bm, L[u]], [a, L[u]]] : [[a, L[u]], [bm, L[u]], [bk, '']];
    Object.assign(res, {pre, post: `${tail} = ${val(r)}`, wrap: true, coef: D, total: N, expand: `${lin(ex)} = ${val(rr)}`, gather: `${lin([[D, L[u]], [bk, '']])} = ${val(rr)}`, constant: bk, rr,
      clear: n > 1 ? `${grown[0]}(${body})${grown[1]} = ${val(rr)}` : ''}); }
  res.joined = `${res.pre}${res.wrap ? `(${body})${n > 1 ? ` ÷ ${n}` : ''}` : body}${res.post}`; const D = res.coef;
  if (num(D)) { res.U = over(res.total, D); res.tidy = `${lin([[D, res.u]])} = ${val(res.total)}`; res.answer = `${res.u} = ${full(res.U)}`; const V = over(add(mul(M, res.U), K), n), turned = !e.y && num(M) < 0 && num(K) > 0;
    const core = !num(M) ? val(K) : !num(K) ? times(M, res.U) : turned ? `${val(K)} − ${times(neg(M), res.U, 1)}` : `${times(M, res.U)} ${num(K) < 0 ? '−' : '+'} ${val(num(K) < 0 ? neg(K) : K)}`, shown = n > 1 ? `(${core}) ÷ ${n}` : core; res.V = V; res.back = `${res.v} = ${shown}${shown === val(V) ? '' : ` = ${full(V)}`}`; }
  return res;
}
/** Full substitution working for any pair. */
export function substitution(S) {
  const [e, f] = equations(S), W = swap(S), steps = [{do: 'Label the equations.', maths: label(e.shown, f.shown)}]; if (W.direct) return [...steps, ...straight(e, f)];
  const {v, u, sol, n} = W, same = W.into.y;
  if (!e.y) steps.push({do: `Rearrange (${W.from}) to get ${v} on its own.`, maths: `${v} = ${W.expr}`, why: n > 1 ? 'No letter stands alone here, so this gives a fraction. Elimination would be less work.' : `${v} has no number in front of it there, so it is the easiest letter to get alone.`});
  steps.push(same ? {do: 'Both equations say what y is, so the two right-hand sides are equal.', maths: W.joined} : {do: `Replace ${v} in (${W.to}) with ${W.expr}. Keep it in brackets.`, maths: W.joined, why: `${v} and ${W.expr} are the same number, so you can swap one for the other. Now there is only one letter.`});
  if (W.clear) steps.push({do: `Multiply every term by ${n} to clear the fraction.`, maths: W.clear});
  if (!num(W.coef)) { if (!same) steps.push({do: 'Multiply out the brackets.', maths: W.expand}); return [...steps, same ? {...dead(sol.kind, val(q(e.k)), val(q(f.k))), do: `Take ${lin([[e.m, 'x']])} from both sides. What is left is ${sol.kind === 'same' ? 'always' : 'never'} true.`} : dead(sol.kind, val(W.constant), val(W.rr))]; }
  const D = W.coef, end = `${u} = ${quot(W.total, D)}`, uniq = a => a.filter((t, i) => t && t !== a[i - 1]).join('\n');
  if (same) steps.push({do: 'Get the x terms on one side and the numbers on the other. Then divide.', maths: uniq([W.collect, W.tidy, num(D) === 1 ? '' : end])});
  else if (W.clear) steps.push({do: `Multiply out the brackets, collect the ${u} terms and solve.`, maths: uniq([W.expand, W.gather, W.tidy, num(D) === 1 ? '' : end])});
  else steps.push({do: `Multiply out the brackets and collect the ${u} terms.`, maths: uniq([W.expand, W.gather])}, {do: `Solve for ${u}.`, maths: uniq([W.tidy, num(D) === 1 ? '' : end])});
  return [...steps, {do: `Put ${u} = ${val(W.U)} back into (${W.from}) to find ${v}.`, maths: W.back}, check(W.into, `(${W.to})`, sol.x, sol.y)];
}

/** Two easy points for drawing a line by hand. */
function how(e, n) {
  if (e.y) return {do: `Draw line (${n}) from its gradient and y-intercept.`, maths: `${e.shown}\ngradient ${val(e.m)}, y-intercept ${val(e.k)}`};
  if (!e.b) return {do: `Line (${n}) has no y, so it is vertical.`, maths: `x = ${val(over(e.c, e.a))}`}; if (!e.a) return {do: `Line (${n}) has no x, so it is horizontal.`, maths: `y = ${val(over(e.c, e.b))}`};
  const second = e.c ? `y = 0: ${lin([[e.a, 'x']])} = ${val(e.c)}, so x = ${full(over(e.c, e.a))}` : `x = ${Math.abs(e.b)}: y = ${val(over(-e.a * Math.abs(e.b), e.b))}`;
  return {do: `Find two points on line (${n}) and draw it.`, maths: `${e.shown}\nx = 0: ${lin([[e.b, 'y']])} = ${val(e.c)}, so y = ${full(over(e.c, e.b))}\n${second}`, why: e.c ? 'Putting 0 in for one letter gives the points on the axes.' : 'This line goes through the origin, so a second point is needed.'};
}
export const slope = e => e.b ? val(over(-e.a, e.b)) : 'vertical';
/** Working for the graph method. */
export function graphing(S) {
  const [e, f] = equations(S), sol = solve(e, f), steps = [how(e, 1), how(f, 2)];
  if (sol.kind !== 'one') return [...steps, {do: 'Compare the two lines.', maths: `gradients: ${slope(e)} and ${slope(f)}`, why: sol.kind === 'same' ? 'They are the same line, so every point on it is a solution.' : 'The gradients match but the lines are in different places. They are parallel and never cross, so there is no solution.'}];
  const exact = [sol.x, sol.y].every(z => z[1] === 1);
  return [...steps, {do: 'Read off the point where the lines cross.', maths: `x = ${full(sol.x)}\ny = ${full(sol.y)}`, why: exact ? 'This is the only point on both lines.' : 'These are not whole numbers. From a hand-drawn graph you could only estimate them, so use algebra to be exact.'},
    {do: 'Check the point in both equations.', maths: [e, f].map(z => z.y ? `${times(z.m, sol.x)}${z.k ? ` ${z.k < 0 ? '−' : '+'} ${val(Math.abs(z.k))}` : ''} = ${val(sol.y)} ✓` : `${left(z, sol.x, sol.y)} = ${val(z.c)} ✓`).join('\n')}];
}
export const working = S => S.how === 'graph' ? graphing(S) : S.how === 'sub' ? substitution(S) : elimination(S);
