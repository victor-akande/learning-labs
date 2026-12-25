/** Chance of a win when `win` of `n` outcomes win and each winning outcome is `bias` times as likely as a losing one. */
export const chance = (n, win, bias = 1) => win * bias / (win * bias + (n - win));
export const expected = (p, trials) => p * trials;
/** One trial. Returns the index of the outcome; indexes below `win` are wins. */
export function trial(n, win, bias = 1, rand = Math.random) {
  if (win && rand() < chance(n, win, bias)) return Math.floor(rand() * win);
  return win + Math.floor(rand() * (n - win));
}
/** Where the share of wins usually lands after this many trials: about 19 experiments out of 20 end inside. */
export function usual(p, trials) { const d = 2 * Math.sqrt(p * (1 - p) / trials); return [Math.max(0, p - d), Math.min(1, p + d)]; }
