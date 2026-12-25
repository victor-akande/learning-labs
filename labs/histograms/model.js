/** edges has one more entry than freqs. Returns one bar per class. */
export const bars = (edges, freqs) => freqs.map((f, i) => ({lo: edges[i], hi: edges[i + 1], f, width: edges[i + 1] - edges[i], fd: f / (edges[i + 1] - edges[i])}));
/** Estimated frequency between lo and hi, assuming values are spread evenly inside each class. */
export const between = (bs, lo, hi) => bs.reduce((s, b) => s + b.fd * Math.max(0, Math.min(hi, b.hi) - Math.max(lo, b.lo)), 0);
export function median(bs) { const half = bs.reduce((s, b) => s + b.f, 0) / 2; if (!half) return NaN; let run = 0; for (const b of bs) { if (run + b.f >= half) return b.lo + (half - run) / b.fd; run += b.f; } }
