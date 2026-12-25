import {round, show, sig} from '../../kit/num.js';
const {PI, abs, sqrt, floor, min, max} = Math, RAD = PI / 180;
export const sin = d => d === 180 ? 0 : d === 30 || d === 150 ? .5 : Math.sin(d * RAD), cos = d => d === 90 ? 0 : d === 60 ? .5 : d === 120 ? -.5 : Math.cos(d * RAD);
const inside1 = x => max(-1, min(1, x)), asin = x => abs(x - 1) < 1e-9 ? 90 : round(Math.asin(inside1(x)) / RAD, 9), acos = x => round(Math.acos(inside1(x)) / RAD, 9);
const L = ['A', 'B', 'C'], low = X => X.toLowerCase(), up = x => x.toUpperCase(), rest = X => L.filter(Y => Y !== X);
/** The angle opposite side x when all three sides are known. */
export const angleFrom = (x, y, z) => acos((y * y + z * z - x * x) / (2 * y * z));
/** The side opposite angle X, which is between sides y and z. */
export const sideFrom = (y, z, X) => sqrt(max(0, y * y + z * z - 2 * y * z * cos(X)));
export const sss = (a, b, c) => ({a, b, c, A: angleFrom(a, b, c), B: angleFrom(b, a, c), C: angleFrom(c, a, b)});
export const area = t => t.a * t.b * sin(t.C) / 2;
/** Every triangle with angle A, side a opposite it and side b. There can be none, one or two. */
export function ambiguous(A, a, b) { const s = b * sin(A) / a; if (s > 1 + 1e-9 || (A >= 90 && a <= b)) return []; const B = asin(s), make = B => { const C = round(180 - A - B, 9); return {A, B, C, a, b, c: a * sin(C) / sin(A)}; }; return [make(B), ...(A < 90 && a < b && B !== 90 ? [make(180 - B)] : [])]; }
/** Triangles that fit the settings. The first is the one with the acute angle. */
export function fits(q) {
  if (q.mode === 'which') return [solved(q)]; const {a, b, c, angA: A, angB: B, angC: C} = q;
  if (q.mode === 'sine') { if (q.fs === 'angle') return ambiguous(A, a, b); const D = 180 - A - B, k = a / sin(A); return [{A, B, C: D, a, b: k * sin(B), c: k * sin(D)}]; }
  if (q.mode === 'cosine') return [q.fc === 'side' ? {...sss(sideFrom(b, c, A), b, c), A} : sss(a, b, c)];
  if (q.fa === 'sides') return [sss(a, b, c)]; const from = (a, C) => ({...sss(a, b, sideFrom(a, b, C)), C});
  if (q.fa === 'angle') { const s = 2 * q.area / (a * b); if (s > 1 + 1e-9) return []; const C1 = asin(s); return C1 === 90 ? [from(a, 90)] : [from(a, C1), from(a, 180 - C1)]; }
  return [from(q.fa === 'side' ? 2 * q.area / (b * sin(C)) : a, C)]; }
/** The triangle drawn in bold. */
export const chosen = q => { const f = fits(q); return f[q.pick === 'obtuse' && f[1] ? 1 : 0] || null; };
/** The facts given in each mode, and what to find. */
export function question(q) {
  const {a, b, c, angA: A, angB: B, angC: C} = q; if (q.mode === 'which') { const t = shape(q.n), K = {}; for (const X of L) { if (q['k' + X]) K[X] = round(t[X], 0); if (q['s' + X]) K[low(X)] = round(t[low(X)], 1); } return {K, want: q.want}; }
  if (q.mode === 'sine') return q.fs === 'side' ? {K: {A, B, a}, want: 'b'} : {K: {A, a, b}, want: 'B'}; if (q.mode === 'cosine') return q.fc === 'side' ? {K: {A, b, c}, want: 'a'} : {K: {a, b, c}, want: 'A'};
  return {area: {K: {a, b, C}, want: 'area'}, side: {K: {b, C, area: q.area}, want: 'a'}, angle: {K: {a, b, area: q.area}, want: 'C'}, sides: {K: {a, b, c}, want: 'area'}}[q.fa]; }

/** Everything that can be worked out in one move from the known facts K. */
export function moves(K) {
  const out = [], has = k => K[k] != null; for (const X of L) if (!has(X) && rest(X).every(has)) out.push({get: X, by: 'sum', use: rest(X)});
  for (const X of L) { const x = low(X); for (const Y of rest(X)) { const y = low(Y); if (!has(y) || !has(Y)) continue; if (!has(x) && has(X)) out.push({get: x, by: 'sineSide', use: [Y, y, X]}); if (!has(X) && has(x)) out.push({get: X, by: 'sineAngle', use: [Y, y, x]}); } }
  for (const X of L) { const x = low(X), [y, z] = rest(X).map(low); if (!has(x) && has(y) && has(z) && has(X)) out.push({get: x, by: 'cosSide', use: [y, z, X]}); if (!has(X) && has(x) && has(y) && has(z)) out.push({get: X, by: 'cosAngle', use: [x, y, z]}); }
  if (!has('area')) for (const X of ['C', 'B', 'A']) { const [y, z] = rest(X).map(low); if (has(X) && has(y) && has(z)) { out.push({get: 'area', by: 'area', use: [y, z, X]}); break; } } return out; }
/** The value found by one move. `like` settles which angle is meant when sin⁻¹ allows two. */
export function carry(m, K, like) {
  const [p, q, r] = m.use.map(k => K[k]); if (m.by === 'sum') return round(180 - p - q, 9); if (m.by === 'sineSide') return q * sin(r) / sin(p); if (m.by === 'cosSide') return sideFrom(p, q, r); if (m.by === 'cosAngle') return angleFrom(p, q, r); if (m.by === 'area') return p * q * sin(r) / 2;
  const B = asin(min(1, r * sin(p) / q)); return like != null && like > 90 ? 180 - B : B; }
/** The shortest chain of moves from the known facts to the wanted one. Null when the facts are not enough. */
export function plan(K, want, like = {}) {
  if (K[want] != null) return []; let layer = [{K, path: []}]; for (let d = 0; d < 4; d++) { const next = []; for (const s of layer) for (const m of moves(s.K)) { const v = carry(m, s.K, like[m.get]), path = [...s.path, {...m, K: s.K, v}]; if (m.get === want) return path; if (m.get !== 'area') next.push({K: {...s.K, [m.get]: v}, path}); } layer = next.slice(0, 300); } return null; }

/** The question's triangle worked out from the rounded facts, so the picture and the written answer agree. */
export function solved(q) { const {K, want} = question(q), t = shape(q.n), out = {...K}; for (const k of [want, 'A', 'B', 'C', 'a', 'b', 'c']) if (k !== 'area' && out[k] == null) { const p = plan(out, k, t); if (!p) return t; out[k] = p.at(-1).v; } return out; }

const rand = seed => { let s = seed * 7919 + 17; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** Triangle number n, 1 to 40. Its angles are whole numbers, between 28° and 124°, and never close to 90°. */
export function shape(n) { const r = rand(n); r(); for (;;) { const A = 28 + floor(r() * 97), B = 28 + floor(r() * 97), C = 180 - A - B; if (C < 28 || [A, B, C].some(x => abs(x - 90) < 5) || abs(A - B) < 4 || abs(B - C) < 4 || abs(A - C) < 4) continue; const k = (6 + r() * 10) / sin(max(A, B, C)); return {A, B, C, a: k * sin(A), b: k * sin(B), c: k * sin(C)}; } }
const KINDS = [['A', 'B', 'a', 'b'], ['b', 'c', 'A', 'a'], ['a', 'b', 'c', 'A'], ['A', 'a', 'b', 'B'], ['a', 'b', 'C', 'area'], ['A', 'B', 'c', 'a'], ['b', 'c', 'A', 'B'], ['a', 'b', 'c', 'area']];
/** Question n: which facts are given and what is wanted. The letters are shuffled. */
export function ask(n) { const kind = KINDS[(n - 1) % KINDS.length], t = shape(n), r = rand(n + 100); r(); let p = [...L].sort(() => r() - .5); if (kind === KINDS[3] && t[low(p[0])] < t[low(p[1])]) p = [p[1], p[0], p[2]];
  const to = k => k === 'area' ? k : k === up(k) ? p[L.indexOf(k)] : low(p[L.indexOf(up(k))]), known = kind.slice(0, 3).map(to); return {n, want: to(kind[3]), ...Object.fromEntries(L.flatMap(X => [['k' + X, known.includes(X)], ['s' + X, known.includes(low(X))]]))}; }

/** Corner positions with one side along the base. order = [left, right, top] corners. */
export function corners(t, [l, r, u]) { const base = t[low(u)], arm = t[low(r)], X = t[l]; return {[l]: [0, 0], [r]: [base, 0], [u]: [arm * cos(X), arm * sin(X)]}; }
/** The triangle through three points, given as {A: [x, y], …}. */
export function measure(p) { const d = (P, Q) => Math.hypot(p[P][0] - p[Q][0], p[P][1] - p[Q][1]); return sss(d('B', 'C'), d('A', 'C'), d('A', 'B')); }

/** Three significant figures, keeping the last zero: 4.7 → 4.70. */
export function sf3(x) { const v = sig(x, 3); if (!v) return '0'; const dp = max(0, 2 - floor(Math.log10(abs(v)) + 1e-12)); return (v < 0 ? '−' : '') + abs(v).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}); }
/** One decimal place, keeping a last zero when the angle was rounded: 42.03 → 42.0°. */
export const deg = x => `${abs(x - Math.round(x)) < 1e-6 ? show(x, 0) : show(x, 1) + (Number.isInteger(round(x, 1)) ? '.0' : '')}°`;
/** A calculator value cut off after 4 figures, with … to show that it goes on. */
export function mid(x) { if (!x) return '0'; const dp = max(0, 3 - floor(Math.log10(abs(x)) + 1e-12)), f = 10 ** dp, near = Math.round(x * f) / f; if (abs(near - x) < 1e-7 * max(1, abs(x))) return show(near, dp); const t = Math.trunc(x * f) / f; return (x < 0 ? '−' : '') + abs(t).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}) + '…'; }
