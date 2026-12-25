import {gcd, frac, show, sup} from '../../kit/num.js';
/** A power the way it is written: x⁵, x, 1. */
export const term = (base, e) => e === 0 ? '1' : e === 1 ? String(base) : `${base}${sup(e)}`;
/** The same power as repeated factors: x × x × x, 1/(x × x), 1. */
export function spell(base, e) {
  const row = Array(Math.abs(e)).fill(base).join(' × '); return e === 0 ? '1' : e > 0 ? row : e === -1 ? `1/${base}` : `1/(${row})`;
}
/** A number power as [top, bottom]: ipow(2, −3) → [1, 8]. */
export const ipow = (base, e) => e < 0 ? [1, base ** -e] : [base ** e, 1];
export const exact = ([n, d]) => { const g = gcd(n, d) || 1, [a, b] = [n / g, d / g]; return b === 1 ? show(a) : `${show(a).replaceAll(',', '')}/${show(b).replaceAll(',', '')}`; };
/** Works on k·xᵃ·yᵇ with k = [top, bottom]. op is 'mul', 'div' or 'pow'; for 'pow', B is the outside power. */
export function combine(op, A, B) {
  const cut = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
  if (op === 'mul') return {k: cut(A.k[0] * B.k[0], A.k[1] * B.k[1]), x: A.x + B.x, y: A.y + B.y};
  if (op === 'div') return {k: cut(A.k[0] * B.k[1], A.k[1] * B.k[0]), x: A.x - B.x, y: A.y - B.y};
  return {k: cut(A.k[0] ** B, A.k[1] ** B), x: A.x * B || 0, y: A.y * B || 0};
}
/** 12x⁵y² on one line, keeping negative powers. */
export function mono({k: [n, d], x, y}) {
  const letters = (x ? term('x', x) : '') + (y ? term('y', y) : ''); if (!letters) return d === 1 ? show(n) : `${n}/${d}`; return (d === 1 ? (n === 1 ? '' : show(n)) : `(${n}/${d})`) + letters;
}
/** The same thing with positive powers only: 2x⁻³ → 2/x³. */
export function positive({k: [n, d], x, y}) {
  const part = s => (x * s > 0 ? term('x', x * s) : '') + (y * s > 0 ? term('y', y * s) : ''), top = (n === 1 && part(1) ? '' : n) + part(1), low = part(-1);
  if (d === 1 && !low) return n === 1 ? top : show(n) + part(1); const bottom = (d === 1 ? '' : d) + low, many = (d > 1) + (x < 0) + (y < 0) > 1; return `${top}/${many ? `(${bottom})` : bottom}`;
}
/** The whole number r with rᵈ = a, or null when there is none. */
export function wholeRoot(a, d) { const r = Math.round(a ** (1 / d)); return r ** d === a ? r : null; }
/** (p/q)^(n/d). Simplifies the power, then flips, roots and raises, in the order taught. value is null when the root is not exact. */
export function fracPower([p, q], n, d) {
  const g = gcd(n, d) || 1, tn = n / g, td = d / g, flip = n < 0, base = flip ? [q, p] : [p, q], r = base.map(v => wholeRoot(v, td)), root = r.includes(null) ? null : r, e = Math.abs(tn);
  return {cut: g > 1, n: tn, d: td, flip, base, root, power: e, value: root && root.map(v => v ** e), approx: (p / q) ** (n / d)};
}
/** One step on the multiplying scale from 1 to p/q in d equal steps. */
export const step = ([p, q], d) => { const a = wholeRoot(p, d), b = wholeRoot(q, d); return {exact: a != null && b != null ? [a, b] : null, value: (p / q) ** (1 / d)}; };
export {frac};
