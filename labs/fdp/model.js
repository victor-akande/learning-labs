import {gcd, round, show, money} from '../../kit/num.js';
/** A fraction in its simplest form with the number it was divided by: simplest(6, 8) → [3, 4, 2]. */
export const simplest = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g, g]; };
/** True when n ÷ d stops, which happens when the simplest bottom number is made of 2s and 5s only. */
export const ends = (n, d) => { let b = simplest(n, d)[1]; for (const f of [2, 5]) while (b % f === 0) b /= f; return b === 1; };
/** The decimal as a student writes it: exact when it stops, or rounded to 3 decimal places with ≈ in front. */
export const decimal = (n, d) => ends(n, d) ? show(n / d, 8) : `≈ ${show(n / d, 3)}`;
export const percent = (n, d) => ends(n, d) ? `${show(100 * n / d, 6)}%` : `≈ ${show(100 * n / d, 1)}%`;
/** The first few digits of a decimal that never stops: 0.333… (not rounded). */
export const digits = (n, d) => { const s = Math.floor(n / d * 1000 + 1e-9); return `${Math.floor(s / 1000)}.${String(s % 1000).padStart(3, '0')}…`; };
/** The settings as a fraction before it is simplified. 35% → 35/100 and 12.5% → 125/1000. */
export function raw({from, n, d, dec, pc}) {
  if (from === 'fraction') return [n, d];
  const t = Math.round(from === 'decimal' ? dec * 1000 : pc * 10); return t % 10 ? [t, 1000] : [t / 10, 100];
}
/** The nearest fraction with a bottom number of 100 or less. Used when a student swaps from a decimal back to a fraction. */
export function nearFraction(v) { let [n, d] = simplest(Math.round(v * 1000), 1000); if (d > 100) [n, d] = simplest(Math.round(v * 100), 100); return d === 1 ? [2 * n, 2] : [n, d]; }
/** The easy blocks that build a percentage: 35 → [[10, 3], [5, 1]]. 25% and 75% use the quarter. */
export function blocks(p) {
  if (p === 25) return [[25, 1]]; if (p === 75) return [[50, 1], [25, 1]];
  const out = []; let left = p; for (const b of [100, 50, 10, 5, 1, .5]) { const k = Math.floor(left / b + 1e-9); if (k) { out.push([b, k]); left = round(left - k * b, 4); } } return out;
}
export const HOW = {100: a => `${a}`, 50: a => `${a} ÷ 2`, 25: a => `${a} ÷ 4`, 10: a => `${a} ÷ 10`, 5: (a, u) => `half of ${u(10)}`, 1: a => `${a} ÷ 100`, 0.5: (a, u) => `half of ${u(1)}`};
/** An amount with its unit, and ≈ when it has been rounded. */
export const amt = (v, unit) => { const r = round(v), t = unit === '£' ? money(r) : `${show(r, 2)}${unit ? ' ' + unit : ''}`; return (Math.abs(r - v) > 1e-7 ? '≈ ' : '') + t; };
/** The value shown by the settings: 6/8, 0.75 and 75% all give 0.75. */
export const value = S => { const [n, d] = raw(S); return n / d; };
/** A fraction as text in its simplest form, or a whole number: 6/8 → 3/4 and 8/8 → 1. */
export const simple = (n, d) => { const [a, b] = simplest(n, d); return b === 1 ? String(a) : `${a}/${b}`; };
