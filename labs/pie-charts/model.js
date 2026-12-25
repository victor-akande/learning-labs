import {round, show, frac} from '../../kit/num.js';
const tidy = x => round(x, 9);
export const sum = a => a.reduce((x, y) => x + y, 0);
/** number ÷ total × 360 */
export const angle = (n, total) => total ? tidy(n / total * 360) : 0;
export const angles = list => { const t = sum(list); return list.map(n => angle(n, t)); };
/** angle ÷ 360 × total */
export const people = (deg, total) => tidy(deg / 360 * total);
/** Works backwards from one sector to the whole survey. */
export const whole = (n, deg) => tidy(n / deg * 360);
/** The last sector: whatever is left of the 360°. */
export const rest = known => 360 - sum(known);
export const isWhole = x => Math.abs(x - Math.round(x)) < 1e-6;
/** An angle to 1 decimal place, with ≈ when it has been rounded. */
export const deg = v => `${Math.abs(round(v, 1) - v) > 1e-6 ? '≈ ' : ''}${show(v, 1)}°`;
export const num = (v, dp = 1) => `${Math.abs(round(v, dp) - v) > 1e-6 ? '≈ ' : ''}${show(v, dp)}`;
export const part = (n, d) => frac(Math.round(n * 1e6), Math.round(d * 1e6));
/** Moves the edge after slice i to a new place, taking from one neighbour and giving to the other. The total stays the same and no slice goes above max. */
export function moveEdge(list, i, deg360, max = Infinity) { const t = sum(list), before = sum(list.slice(0, i)), both = list[i] + list[i + 1], a = Math.max(0, both - max, Math.min(both, max, Math.round(deg360 / 360 * t) - before)); return list.map((v, k) => k === i ? a : k === i + 1 ? both - a : v); }
