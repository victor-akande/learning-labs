import {round} from '../../kit/num.js';
/** Running totals: [4, 11, 17] → [4, 15, 32]. */
export const running = f => { let s = 0; return f.map(v => s += v); };
/** Points for the graph, starting at (lowest boundary, 0). at is 'upper' (right) or 'mid' (the common mistake). */
export const points = (start, width, f, at = 'upper') => [[start, 0], ...running(f).map((c, i) => [start + width * (i + (at === 'mid' ? .5 : 1)), c])];
/** A curve that goes through every point and never goes down. smooth false joins the points with straight lines. */
export function curve(P, smooth = true) {
  const n = P.length - 1, h = [], s = []; for (let i = 0; i < n; i++) { h.push(P[i + 1][0] - P[i][0]); s.push((P[i + 1][1] - P[i][1]) / h[i]); }
  const end = (a, b, p, q) => { const v = ((2 * p + q) * a - p * b) / (p + q); return Math.max(0, Math.min(3 * a, v)); }, m = Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) if (s[i - 1] > 0 && s[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); } if (n > 1) { m[0] = end(s[0], s[1], h[0], h[1]); m[n] = end(s[n - 1], s[n - 2], h[n - 1], h[n - 2]); } else m[0] = m[1] = s[0];
  const y = x => { if (x <= P[0][0]) return 0; if (x >= P[n][0]) return P[n][1]; let i = 0; while (x > P[i + 1][0]) i++; const u = (x - P[i][0]) / h[i], [a, b] = [P[i][1], P[i + 1][1]]; if (!smooth) return a + (b - a) * u;
    return (1 + 2 * u) * (1 - u) ** 2 * a + u * (1 - u) ** 2 * h[i] * m[i] + u * u * (3 - 2 * u) * b + u * u * (u - 1) * h[i] * m[i + 1]; };
  /** The value reached at cumulative frequency c: read across, then down. */
  const x = c => { let i = 0; while (i < n - 1 && P[i + 1][1] < c) i++; if (c <= P[i][1]) return P[i][0]; let lo = P[i][0], hi = P[i + 1][0]; for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2; y(mid) < c ? lo = mid : hi = mid; } return (lo + hi) / 2; };
  return {x, y, total: P[n][1]};
}
/** Median, quartiles and interquartile range, read at n ÷ 4, n ÷ 2 and 3n ÷ 4. */
export function quartiles(c) { const n = c.total; if (!n) return null; const [lq, med, uq] = [n / 4, n / 2, 3 * n / 4].map(c.x); return {n, lq, med, uq, iqr: uq - lq}; }
/** Which group is higher on average and which is more consistent, judged on the rounded readings. 0 means no difference. */
export const compare = (a, b, dp = 1) => ({average: Math.sign(round(a.med, dp) - round(b.med, dp)), spread: Math.sign(round(round(a.uq, dp) - round(a.lq, dp), dp) - round(round(b.uq, dp) - round(b.lq, dp), dp))});
