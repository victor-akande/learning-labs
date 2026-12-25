import {gcd} from '../../kit/num.js';
/** Share an amount in a ratio. `known` says what the amount is: total, first, second or diff. */
export function share(parts, known, amount) {
  const sum = parts.reduce((a, b) => a + b, 0), per = {total: sum, first: parts[0], second: parts[1], diff: Math.abs(parts[0] - parts[1])}[known];
  if (!per) return null;
  const one = amount / per; return {one, per, sum, shares: parts.map(p => p * one), total: sum * one};
}
/** n items go with `amount`; how much goes with m items? */
export const scale = (n, amount, m) => ({one: amount / n, result: amount / n * m});
/** Whole amounts in the same unit → the highest common factor and the ratio in its simplest form. */
export function simplify(amounts) { const hcf = amounts.reduce((a, b) => gcd(a, b)); return {hcf, parts: amounts.map(v => v / hcf)}; }
/** Measure each amount with a block of size d: how many whole blocks, and what is left over. */
export const blocks = (amounts, d) => amounts.map(v => ({whole: Math.floor(v / d), left: v % d}));
/** Every whole number that divides all the amounts, smallest first. */
export function common(amounts) { const {hcf} = simplify(amounts), out = []; for (let i = 1; i <= hcf; i++) if (hcf % i === 0) out.push(i); return out; }
