import {round, show, money} from '../../kit/num.js';
const tidy = x => round(x, 9);
/** What you multiply by: 15% up → 1.15, 15% down → 0.85. */
export const multiplier = (dir, pc) => tidy(1 + (dir === 'down' ? -pc : pc) / 100);
export const change = (start, dir, pc) => tidy(start * multiplier(dir, pc));
/** Change ÷ original × 100. Negative means a decrease. */
export const percentChange = (old, now) => tidy((now - old) / old * 100);
/** Works backwards: final ÷ multiplier. */
export const original = (final, dir, pc) => tidy(final / multiplier(dir, pc));
/** The amount at the end of every year, starting with year 0. Nothing is rounded on the way. */
export const compound = (P, dir, rate, n) => Array.from({length: n + 1}, (_, i) => tidy(P * multiplier(dir, rate) ** i));
/** Simple interest: the same amount is added (or taken) every year. It cannot fall below 0. */
export const simple = (P, dir, rate, n) => Array.from({length: n + 1}, (_, i) => tidy(Math.max(0, P + (dir === 'down' ? -1 : 1) * P * rate / 100 * i)));
/** An amount with its unit, and ≈ when it has been rounded. People are counted in whole numbers. */
export const amt = (v, unit, dp = unit === 'people' ? 0 : 2) => { const r = round(v, dp); return (Math.abs(r - v) > 1e-6 ? '≈ ' : '') + (unit === '£' ? money(r) : `${show(r, dp)} ${unit}`); };
export const pct = v => `${Math.abs(round(v, 2) - v) > 1e-6 ? '≈ ' : ''}${show(v, 2)}%`;
/** A hint for doing it without a calculator, when the percentage is easy to build. */
export function mental(start, pc, unit) {
  const a = p => amt(start * p / 100, unit, 2).replace('≈ ', ''); if (pc === 50) return '50% is a half.'; if (pc === 25) return '25% is a quarter.'; if (pc === 10) return '10% means divide by 10.';
  if (!pc || pc % 5 || pc > 95) return null; const t = Math.floor(pc / 10); return `Without a calculator: 10% is ${a(10)}${pc % 10 ? `, 5% is ${a(5)}` : ''}${t > 1 ? `, ${t * 10}% is ${a(t * 10)}` : ''}.`;
}
