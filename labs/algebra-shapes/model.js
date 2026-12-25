import {show, inside, frac, round} from '../../kit/num.js';
/** A side such as 3x + 2 is stored as [3, 2]. */
export const at = ([a, b], x) => a * x + b;
const term = (k, l) => (Math.abs(k) === 1 ? '' : show(Math.abs(k))) + l;
/** Writes ax² + bx + c the way a student would: 6x² + x − 2. */
export function poly(A, B, C) { let s = ''; for (const [k, l] of [[A, 'x²'], [B, 'x'], [C, '']]) { if (!k) continue; const t = l ? term(k, l) : show(Math.abs(k)); s += s ? ` ${k < 0 ? '−' : '+'} ${t}` : `${k < 0 ? '−' : ''}${t}`; } return s || '0'; }
export const lin = ([a, b]) => poly(0, a, b);
/** An expression with a number in place of x: 2 × 3 + 5. */
export function filled(A, B, C, x) { let s = ''; for (const [k, l] of [[A, `${inside(x)}²`], [B, inside(x)], [C, '']]) { if (!k) continue; const n = Math.abs(k), t = !l ? show(n) : n === 1 ? l : `${show(n)} × ${l}`; s += s ? ` ${k < 0 ? '−' : '+'} ${t}` : `${k < 0 ? '−' : ''}${t}`; } return s || '0'; }
/** The sides you walk along, once round the shape. */
export const around = (shape, l, w, t) => shape === 'square' ? [l, l, l, l] : shape === 'rectangle' ? [l, w, l, w] : [l, w, t];
/** Perimeter as [number of x, number]. */
export const perimeter = (...s) => around(...s).reduce(([p, q], [a, b]) => [p + a, q + b], [0, 0]);
/** Area as [x² term, x term, number]. A triangle is half of the rectangle around it. */
export function area(shape, l, w) { const [a, b] = l, [c, d] = shape === 'square' ? l : w, h = shape === 'triangle' ? .5 : 1; return [a * c * h, (a * d + b * c) * h, b * d * h]; }
/** The four products of the grid method, leaving out empty rows and columns. */
export const grid = (l, w) => ({cols: [[l[0], 'x'], [l[1], '']].filter(q => q[0]), rows: [[w[0], 'x'], [w[1], '']].filter(q => q[0])});
export const product = ([a, p], [b, q]) => [a * b, p + q === 'xx' ? 'x²' : p + q];
export const part = ([k, l]) => l ? `${k < 0 ? '−' : ''}${term(k, l)}` : show(k);
/** Do three lengths make a triangle? The two shorter ones together must beat the longest. */
export const meets = s => { const [a, b, c] = [...s].sort((p, q) => p - q); return a > 0 && a + b > c + 1e-9; };
/** Solves ax + b = t exactly. */
export const solveLinear = ([a, b], t) => ({value: (t - b) / a, text: Number.isInteger(round((t - b) * 100 / a, 6)) ? show((t - b) / a, 2) : frac(t - b, a)});
/** The value of x that gives this area with both sides positive. Each side grows with x, so there is exactly one. */
export function solveArea([A, B, C], t, sides) { if (!A) return solveLinear([B, C], t); const r = (-B + Math.sqrt(B * B - 4 * A * (C - t))) / (2 * A), ok = sides.every(s => at(s, r) > 0); return {value: r, text: Number.isInteger(round(r * 2, 6)) ? show(r, 1) : `≈ ${show(r, 2)}`, quadratic: true, ok}; }
/** Whole numbers to try, from just below the answer to just above it. */
export function tries(value) { const n = Math.floor(value + 1e-9), exact = Math.abs(value - Math.round(value)) < 1e-9; return (exact ? [n - 2, n - 1, n] : [n - 1, n, n + 1]).filter(v => v > 0); }
