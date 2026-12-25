// Averages: lists, frequency tables and grouped data. No page code here.
export const sum = a => a.reduce((t, x) => t + x, 0);
export const mean = a => a.length ? sum(a) / a.length : NaN;
export const sorted = a => [...a].sort((x, y) => x - y);
/** The middle value, or halfway between the two middle values. */
export const median = a => { if (!a.length) return NaN; const s = sorted(a), n = s.length; return (s[(n - 1) >> 1] + s[n >> 1]) / 2; };
export const spread = a => a.length ? Math.max(...a) - Math.min(...a) : NaN;
/** Positions (from 1) of the middle value or values: middles(9) → [5], middles(20) → [10, 11]. */
export const middles = n => n < 1 ? [] : n % 2 ? [(n + 1) / 2] : [n / 2, n / 2 + 1];
/** Indexes that share the highest frequency. */
export const tallest = f => { const top = Math.max(0, ...f); return top ? f.map((x, i) => x === top ? i : -1).filter(i => i >= 0) : []; };
/** Every value that appears most often. Empty when all the values are different, because then there is no mode. */
export const modes = a => { const s = sorted(a), v = s.filter((x, i) => x !== s[i - 1]), f = v.map(x => s.filter(y => y === x).length); return Math.max(0, ...f) === 1 && v.length > 1 ? [] : tallest(f).map(i => v[i]); };
/** Total distance of the values on each side of a pivot. The two totals match only at the mean. */
export const arms = (a, pivot) => ({left: sum(a.filter(x => x < pivot).map(x => pivot - x)), right: sum(a.filter(x => x > pivot).map(x => x - pivot))});
export const running = f => f.map((x, i) => sum(f.slice(0, i + 1)));
/** The row of a table that holds the value in position p. */
export const rowOf = (f, p) => running(f).findIndex(c => c >= p);
export const expand = (x, f) => x.flatMap((v, i) => Array(f[i]).fill(v));

/** A frequency table with values low, low + 1, low + 2 and so on. */
export function table(low, f) {
  const x = f.map((_, i) => low + i), data = expand(x, f), n = data.length, fx = x.map((v, i) => v * f[i]);
  return {x, f, fx, n, total: sum(fx), mean: mean(data), median: median(data), modes: modes(data), range: spread(data), cum: running(f), mid: middles(n), rows: middles(n).map(p => rowOf(f, p))};
}
/** Grouped data: class i holds values above start + i × width, up to and including the next boundary. */
export function grouped(start, width, f) {
  const lo = f.map((_, i) => start + i * width), hi = lo.map(a => a + width), m = lo.map(a => a + width / 2), fm = m.map((v, i) => v * f[i]), n = sum(f), used = f.map((x, i) => x ? i : -1).filter(i => i >= 0);
  const a = used[0], b = used[used.length - 1];
  return {lo, hi, m, f, fm, n, total: sum(fm), mean: n ? sum(fm) / n : NaN, modal: tallest(f), cum: running(f), mid: middles(n), rows: middles(n).map(p => rowOf(f, p)), used,
    least: n ? Math.max(0, lo[b] - hi[a]) : NaN, most: n ? hi[b] - lo[a] : NaN};
}
/** One possible set of real values for grouped data, the same every time for the same seed. Values are rounded to one decimal place. */
export function sample(start, width, f, seed) {
  let s = seed * 7919 + 17; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; rnd();
  return f.map((k, i) => Array.from({length: k}, () => Math.round((start + i * width) * 10 + 1 + Math.floor(rnd() * width * 10)) / 10));
}
