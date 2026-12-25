/** Share an amount in a ratio. `known` says what the amount is: total, first, second or diff. */
export function share(parts, known, amount) {
  const sum = parts.reduce((a, b) => a + b, 0), per = {total: sum, first: parts[0], second: parts[1], diff: Math.abs(parts[0] - parts[1])}[known];
  if (!per) return null;
  const one = amount / per; return {one, per, sum, shares: parts.map(p => p * one), total: sum * one};
}
/** n items go with `amount`; how much goes with m items? */
export const scale = (n, amount, m) => ({one: amount / n, result: amount / n * m});
