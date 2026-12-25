import {gcd, lcm, show} from '../../kit/num.js';
/** Every square number above 1 that divides n, smallest first. */
export const squareFactors = n => { const out = []; for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) out.push(k * k); return out; };
/** √n = out√inn with the largest square taken out: simplest(72) → {out: 6, inn: 2}. */
export function simplest(n) { const s = squareFactors(n).pop() || 1; return {out: Math.sqrt(s), inn: n / s}; }
export const isSquare = n => Number.isInteger(Math.sqrt(n));
/** A sum of surds is a list of terms [top, bottom, n], each worth (top/bottom)√n. This collects like surds, whole numbers first. */
export function collect(terms) {
  const by = new Map(); for (const [t, b, n] of terms) { const {out, inn} = simplest(n), [p, q] = by.get(inn) || [0, 1], top = p * b + t * out * q, low = q * b, g = gcd(top, low) || 1; by.set(inn, [top / g, low / g]); }
  return [...by].filter(([, [t]]) => t).sort((a, b) => (a[0] !== 1) - (b[0] !== 1)).map(([n, [t, b]]) => b < 0 ? [-t, -b, n] : [t, b, n]);
}
/** One term as text: 6√2, √3, −4. */
export const term = (c, n) => n === 1 ? show(c) : `${c === 1 ? '' : c === -1 ? '−' : show(c)}√${n}`;
/** Joins signed terms: [[5, 1], [−2, 3]] → 5 − 2√3. */
export const join = list => list.length ? list.map(([c, n], i) => i ? `${c < 0 ? '−' : '+'} ${term(Math.abs(c), n)}` : term(c, n)).join(' ') : '0';
/** The collected sum over one bottom number: {top: '3 + √5', bottom: 2, text: '(3 + √5)/2'}. */
export function form(terms) {
  const list = collect(terms), D = list.reduce((d, [, b]) => lcm(d, b), 1), top = join(list.map(([t, b, n]) => [t * D / b, n])); return {top, bottom: D, text: D === 1 ? top : list.length > 1 ? `(${top})/${D}` : `${top}/${D}`};
}
export const value = terms => terms.reduce((s, [t, b, n]) => s + t / b * Math.sqrt(n), 0);
export const times = (A, B) => A.flatMap(([t, b, n]) => B.map(([u, c, m]) => [t * u, b * c, n * m]));
/** a√p ÷ b√q with no surd left on the bottom. */
export const divide = (a, p, b, q) => collect([[a, b * q, p * q]]);
/** (u + v√r) ÷ (c + d√r), rationalised. `by` is what top and bottom are multiplied by, as [whole, roots]. */
export function rationalise(u, v, c, d, r) {
  if (!c && !d) return null; const by = !d ? [1, 0] : c ? [c, -d] : [0, 1], [m, k] = by, bottom = c * m + d * k * r + 0, whole = u * m + v * k * r, roots = u * k + v * m;
  return {by, bottom, whole: whole || 0, roots: roots || 0, exact: collect([[whole, bottom, 1], [roots, bottom, r]])};
}
