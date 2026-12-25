import {round, show, money} from '../../kit/num.js';
const tidy = x => round(x, 9);
/** Unitary method: n items go with an amount, so one item is amount ÷ n and m items are m times that. */
export const direct = (n, amount, m) => ({one: tidy(amount / n), result: tidy(amount / n * m)});
/** Price in pence for one unit: 100 g, 100 ml or 1 item. */
export const unitPrice = (size, pounds, per) => tidy(pounds * 100 / (size / per));
/** Which pack costs less for the same amount? 'A', 'B' or 'same'. */
export function better(a, b, per) { const x = unitPrice(a.size, a.price, per), y = unitPrice(b.size, b.price, per); return Math.abs(x - y) < 1e-6 ? 'same' : x < y ? 'A' : 'B'; }
/** Inverse proportion: the product stays the same. */
export const inverse = (x1, y1, x2) => ({total: tidy(x1 * y1), y2: tidy(x1 * y1 / x2)});
/** Plans are measured in metres and maps in kilometres. */
export const far = n => n >= 10000 ? {unit: 'km', cm: 100000} : {unit: 'm', cm: 100};
export const toReal = (cm, n) => tidy(cm * n / far(n).cm);
export const toMap = (real, n) => tidy(real * far(n).cm / n);
/** Speed, distance and time. Give two of them and it returns all three. Time is in hours, or in seconds for m/s. */
export function journey(find, {d, s, t}) { return find === 's' ? {d, t, s: tidy(d / t)} : find === 'd' ? {s, t, d: tidy(s * t)} : {d, s, t: tidy(d / s)}; }
/** 1.75 hours → 1 h 45 min. Rounded to the nearest minute, with ≈ when it is not exact. */
export function clock(h) { const m = Math.round(h * 60), H = Math.floor(m / 60), M = m % 60, about = Math.abs(h * 60 - m) > 1e-6 ? '≈ ' : ''; return about + (H && M ? `${H} h ${M} min` : H ? `${H} h` : `${M} min`); }
/** A number with its unit, and ≈ when it has been rounded. */
export const amt = (v, unit, dp = 2) => { const r = round(v, dp); return (Math.abs(r - v) > 1e-7 ? '≈ ' : '') + (unit === '£' ? money(r) : `${show(r, dp)}${unit ? ' ' + unit : ''}`); };
/** 35 → 35p, 120 → £1.20, 17.5 → 17.5p. */
export const pence = p => p >= 100 ? amt(p / 100, '£') : `${Math.abs(round(p, 1) - p) > 1e-7 ? '≈ ' : ''}${show(p, 1)}p`;
