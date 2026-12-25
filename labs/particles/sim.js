// A small box of particles that can be solid, liquid or gas. No page code. One unit of length is the width of a particle.
/** Repeatable random numbers, so a test always sees the same motion. */
export const seeded = (s = 7) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
export const SOLID = 0, LIQUID = 1, GAS = 2;
/** `side` particles along each edge of the block. The box runs from −w to w across, and from 0 up to h. */
export function box({side = 5, w = 3.6, h = 11, seed = 7} = {}) {
  const rnd = seeded(seed), n = side ** 3, P = [], home = [], V = [], st = [], order = [], mid = (side - 1) / 2;
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) for (let z = 0; z < side; z++) { const q = [(x - mid) * 1.03, .5 + y * 1.03, (z - mid) * 1.03]; home.push(q); P.push([...q]); V.push([0, 0, 0]); st.push(SOLID); }
  /** Melting starts at the outside of the block and freezing starts in the middle. */
  const rank = home.map((q, i) => [Math.hypot(q[0], q[1] * .8, q[2]) + (i * .618 % 1) * .3, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); rank.forEach((i, k) => { order[i] = k; });
  return {n, side, P, V, st, home, order, rnd, w, h, t: 0, bubbles: [], solid: n, gas: 0, skip: false, hot: .3, slow: 1, lean: 0, boil: false, open: false, wind: 0, out: 0, budget: 0, passed: 0};
}
const tally = (s, k) => { let c = 0; for (const x of s.st) if (x === k) c++; return c; };
/** Moves one particle towards the state wanted: `solid` and `gas` are how many of each there should be. */
function swap(s) {
  const now = [tally(s, SOLID), 0, tally(s, GAS)], pick = (k, score) => { let best = -1, top = -Infinity; for (let i = 0; i < s.n; i++) if (s.st[i] === k) { const v = score(i); if (v > top) { top = v; best = i; } } return best; };
  if (now[SOLID] > s.solid) { const i = pick(SOLID, i => s.order[i]); s.st[i] = s.skip ? GAS : LIQUID; if (s.skip) launch(s, i); return true; }
  if (now[SOLID] < s.solid) { const i = pick(s.skip ? GAS : LIQUID, i => -s.order[i]); if (i >= 0) { s.st[i] = SOLID; return true; } }
  if (now[GAS] < s.gas) { const i = pick(LIQUID, i => s.P[i][1] + s.rnd() * (s.boil ? 3 : .5)); if (i >= 0) { s.st[i] = GAS; launch(s, i); return true; } }
  if (now[GAS] > s.gas) { const i = pick(GAS, i => -s.P[i][1]); s.st[i] = LIQUID; s.V[i] = s.V[i].map(v => v * .2); return true; }
  return false;
}
const speed = s => 3 + 5 * s.hot;
function launch(s, i) { const a = s.rnd() * 6.283, u = .35 + s.rnd() * .6, c = Math.sqrt(1 - u * u), v = speed(s); s.V[i] = [v * c * Math.cos(a), v * u, v * c * Math.sin(a)]; }
/** Puts every particle straight into the wanted states, with liquid and gas spread through the box. */
export function settle(s, seconds = 2.5) { for (let k = 0; k < s.n * 3 && swap(s); k++); for (let i = 0; i < s.n; i++) if (s.st[i] === GAS) { s.P[i] = [(s.rnd() * 2 - 1) * (s.w - .5), .5 + s.rnd() * (s.h - 1), (s.rnd() * 2 - 1) * (s.w - .5)]; launch(s, i); } for (let t = 0; t < seconds; t += 1 / 30) step(s, 1 / 30); return s; }
export function step(s, dt) {
  dt = Math.min(dt, 1 / 30); s.t += dt; s.budget = Math.min(3, s.budget + dt * 45); while (s.budget >= 1 && swap(s)) s.budget--;
  const {P, V, st, home, n, w} = s, r = .5, W = w - r, old = P.map(q => [...q]), amp = .035 + .13 * s.hot, kick = (3 + 7 * s.hot) * Math.sqrt(dt * 30), gx = 20 * Math.sin(s.lean), gy = -20 * Math.cos(s.lean);
  if (s.boil && s.bubbles.length < 4 && s.rnd() < dt * 5 && tally(s, LIQUID) > 12) s.bubbles.push({p: [(s.rnd() * 2 - 1) * (W - .4), .1, (s.rnd() * 2 - 1) * (W - .4)], r: .2});
  let top = 0, liquids = 0; for (let i = 0; i < n; i++) if (st[i] === LIQUID) { liquids++; top += P[i][1]; } const level = liquids ? Math.min(s.h, top / liquids * 2) : 0;
  for (const b of s.bubbles) { b.p[1] += dt * 2.6; b.r = Math.min(.95, b.r + dt * .7); if (b.p[1] > level + .3) b.gone = true; } s.bubbles = s.boil ? s.bubbles.filter(b => !b.gone) : [];
  for (let i = 0; i < n; i++) { const p = P[i], v = V[i];
    if (st[i] === SOLID) { const q = home[i], f = 9 + i % 5, k = 1 - Math.exp(-dt * 6); for (let a = 0; a < 3; a++) p[a] += (q[a] + amp * Math.sin(s.t * (f + a * 1.7) * 1.6 + i * (1.3 + a)) - p[a]) * (Math.abs(p[a] - q[a]) > .4 ? k : Math.min(1, k * 4)); v[0] = v[1] = v[2] = 0; }
    else if (st[i] === LIQUID) { v[0] += gx * dt + (s.rnd() - .5) * kick; v[1] += gy * dt + (s.rnd() - .5) * kick * .45; v[2] += (s.rnd() - .5) * kick; const l = Math.hypot(...v), m = l > 7 ? 7 / l : 1; for (let a = 0; a < 3; a++) p[a] += v[a] * m * dt; }
    else { if (s.open) v[0] += s.wind * dt * 6; const l = Math.hypot(...v) || 1, m = 1 + (speed(s) / l - 1) * Math.min(1, dt * 2); for (let a = 0; a < 3; a++) { v[a] *= m; p[a] += v[a] * dt; } } }
  for (let round = 0; round < 3; round++) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = st[i], b = st[j]; if (a === SOLID && b === SOLID || a === 9 || b === 9) continue; const p = P[i], q = P[j], x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], d2 = x * x + y * y + z * z; if (d2 >= 1 || d2 < 1e-9) continue; const d = Math.sqrt(d2), nx = x / d, ny = y / d, nz = z / d;
      if (a === GAS || b === GAS) { if (round) continue; const u = V[i], t = V[j], rel = (t[0] - u[0]) * nx + (t[1] - u[1]) * ny + (t[2] - u[2]) * nz; if (rel < 0) { if (a === GAS && b === GAS) { u[0] += rel * nx; u[1] += rel * ny; u[2] += rel * nz; t[0] -= rel * nx; t[1] -= rel * ny; t[2] -= rel * nz; } else { const g = a === GAS ? u : t, k = a === GAS ? 1 : -1, c = 2 * (g[0] * nx + g[1] * ny + g[2] * nz); if (c * k > 0) { g[0] -= c * nx; g[1] -= c * ny; g[2] -= c * nz; } } } continue; }
      const push = 1 - d, fa = a === SOLID ? 0 : b === SOLID ? 1 : .5, fb = 1 - fa; p[0] -= nx * push * fa; p[1] -= ny * push * fa; p[2] -= nz * push * fa; q[0] += nx * push * (b === SOLID ? 0 : fb); q[1] += ny * push * (b === SOLID ? 0 : fb); q[2] += nz * push * (b === SOLID ? 0 : fb); }
    for (const b of s.bubbles) for (let i = 0; i < n; i++) if (st[i] === LIQUID) { const p = P[i], x = p[0] - b.p[0], y = p[1] - b.p[1], z = p[2] - b.p[2], d = Math.hypot(x, y, z) || .01, m = b.r + .4 - d; if (m > 0) { p[0] += x / d * m * .5; p[1] += y / d * m * .5; p[2] += z / d * m * .5; } }
    for (let i = 0; i < n; i++) { const p = P[i], v = V[i]; if (st[i] === SOLID || st[i] === 9) continue; if (st[i] === GAS && s.open && (p[1] > s.h - 1 || Math.abs(p[0]) > w + 6)) { st[i] = 9; s.out++; p[1] = -99; continue; }
      if (st[i] === GAS && s.open && p[1] > s.rim) continue;
      for (const a of [0, 2]) if (Math.abs(p[a]) > W) { p[a] = Math.sign(p[a]) * W; if (st[i] === GAS) v[a] = -Math.sign(p[a]) * Math.abs(v[a]); } if (p[1] < r) { p[1] = r; if (st[i] === GAS) v[1] = Math.abs(v[1]); } if (p[1] > s.h - r) { p[1] = s.h - r; if (st[i] === GAS) v[1] = -Math.abs(v[1]); } } }
  for (let i = 0; i < n; i++) if (st[i] === LIQUID) for (let a = 0; a < 3; a++) V[i][a] = Math.max(-7, Math.min(7, (P[i][a] - old[i][a]) / dt)) * .965;
  s.level = level; return s;
}
export const counts = s => [tally(s, SOLID), tally(s, LIQUID), tally(s, GAS)];
/** A drop with no weight: every particle pulls its neighbours in, so any starting shape becomes a ball. */
export function drop(seed = 5) { const r = seeded(seed), P = []; for (let x = 0; x < 11; x++) for (let z = 0; z < 5; z++) for (let y = 0; y < 2; y++) P.push([(x - 5) * 1.05 + r() * .1, (y - .5) * 1.05, (z - 2) * 1.05 + r() * .1]); return {P, rnd: r}; }
export function dropStep(d, dt, pull) { const {P, rnd} = d, n = P.length; dt = Math.min(dt, 1 / 30); for (const p of P) { const l = Math.hypot(...p) || 1, f = pull * dt * Math.min(1, l / 2) / l; for (let a = 0; a < 3; a++) p[a] += -p[a] * f + (rnd() - .5) * dt * 2.4; }
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = P[i], q = P[j], x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], e = x * x + y * y + z * z; if (e >= 1 || e < 1e-9) continue; const l = Math.sqrt(e), m = (1 - l) / l / 2; p[0] -= x * m; p[1] -= y * m; p[2] -= z * m; q[0] += x * m; q[1] += y * m; q[2] += z * m; } }
/** How far from round the drop is: longest side ÷ shortest side. */
export const stretch = d => { const s = [0, 1, 2].map(a => Math.sqrt(d.P.reduce((t, p) => t + p[a] * p[a], 0))); return Math.max(...s) / Math.min(...s); };
