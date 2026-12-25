/** Box size, particle radius, and the size of one small cube of solid. Lengths and energies are made-up units. */
export const BOX = [4.6, 3.2, 3.2], R = .11, CUBE = .32;
/** Average energy scale at a temperature in °C. The effect of heating is exaggerated so it can be seen: 1 at 20 °C, 2 at 60 °C, 3 at 100 °C. */
export const heat = T => .5 + T / 40;
/** The barrier a hit must beat. In this model a catalyst halves it. */
export const barrier = (Ea, cat) => cat ? Ea / 2 : Ea;
/** Share of hits with at least the barrier energy. True for hits measured along the line joining the two centres. */
export const share = (Ea, kT) => Math.exp(-Ea / kT);
const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Centres of the 64 small cubes. pieces = 1, 8 or 64 equal blocks, spread out. */
export function solid(pieces) { const n = {1: 4, 8: 2, 64: 1}[pieces], gap = {1: 0, 8: .55, 64: .34}[pieces], out = [], at = i => (i - 1.5) * CUBE + (Math.floor(i / n) - (4 / n - 1) / 2) * gap; for (let i = 0; i < 64; i++) out.push([at(i % 4), at((i >> 2) % 4), at(i >> 4)]); return out; }
/** Faces of small cubes on the outside: 6 for each cube, less two for every pair that touch. */
export function faces(cubes) { let n = cubes.length * 6; for (let i = 0; i < cubes.length; i++) for (let j = 0; j < i; j++) if (cubes[i].reduce((t, v, k) => t + Math.abs(v - cubes[j][k]), 0) < CUBE * 1.01) n -= 2; return n; }
/** Expected hits each second at the start, from the kinetic theory of gases. */
export function hitRate({mode, nA, nB, pieces, T}) { const kT = heat(T), V = BOX.reduce((v, s) => v * (s - 2 * R), 1);
  if (mode === 'mix') return nA * nB * Math.PI * 4 * R * R * Math.sqrt(16 * kT / Math.PI) / V * (1 - R * BOX.reduce((t, s) => t + 1 / (s - 2 * R), 0)); // fewer partners beside a wall
  const s = {1: 4, 8: 2, 64: 1}[pieces] * CUBE, area = pieces * (6 * s * s + 6 * Math.PI * s * R + 4 * Math.PI * R * R), taken = pieces * (s ** 3 + 6 * s * s * R + 3 * Math.PI * s * R * R + 4 / 3 * Math.PI * R ** 3); return nA * Math.sqrt(8 * kT / Math.PI) * area / 4 / (V - taken); }
/**
 * A box of moving particles. Every setting always gives the same run, because the random numbers come from a fixed seed.
 * kind: 0 blue reactant, 1 orange reactant, 2 used (now product), 4 catalyst. Equal masses of 1, perfectly bouncy.
 */
export function world({mode, nA, nB, pieces, T, Ea, cat, renew}, seed = 41) {
  const rnd = random(seed), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), kT = heat(T), need = barrier(Ea, cat), cubes = mode === 'solid' ? solid(pieces).map(c => ({c, live: true})) : [], P = [], C6 = cat ? 6 : 0,
    kinds = [...Array(nA).fill(0), ...Array(mode === 'mix' ? nB : 0).fill(1), ...Array(C6).fill(4)];
  const cubeGap = (p, q) => { let d = 0; for (let k = 0; k < 3; k++) { const e = Math.max(0, Math.abs(p[k] - q[k]) - CUBE / 2); d += e * e; } return Math.sqrt(d); };
  for (const kind of kinds) { let p; for (let i = 0; i < 400; i++) { p = BOX.map(s => (rnd() - .5) * (s - 2 * R)); if (P.every(o => Math.hypot(...o.p.map((v, k) => v - p[k])) > 2.1 * R) && cubes.every(o => cubeGap(p, o.c) > 1.1 * R)) break; } P.push({kind, was: kind, p, v: [gauss(), gauss(), gauss()], back: 0}); }
  const E = P.reduce((t, o) => t + o.v.reduce((a, v) => a + v * v / 2, 0), 0), f = Math.sqrt(1.5 * kT * P.length / E); for (const o of P) o.v = o.v.map(v => v * f);
  const W = {P, cubes, need, kT, t: 0, hits: 0, good: 0, used: 0, events: []}, use = o => { o.kind = 2; o.back = .5; W.used++; }, log = (p, e) => { W.hits++; const ok = e >= need; if (ok) W.good++; W.events.push({p, e, ok}); return ok; };
  W.step = dt => { W.t += dt;
    for (const o of P) { for (let k = 0; k < 3; k++) { const lim = BOX[k] / 2 - R; o.p[k] += o.v[k] * dt; if (o.p[k] > lim) { o.p[k] = lim; o.v[k] = -Math.abs(o.v[k]); } else if (o.p[k] < -lim) { o.p[k] = -lim; o.v[k] = Math.abs(o.v[k]); } } if (renew && o.back > 0 && (o.back -= dt) <= 0) o.kind = o.was; }
    if (cubes.length) for (const o of P) { let best = null, d = R; for (const b of cubes) if (b.live && Math.abs(b.c[0] - o.p[0]) < CUBE && Math.abs(b.c[1] - o.p[1]) < CUBE && Math.abs(b.c[2] - o.p[2]) < CUBE) { const g = cubeGap(o.p, b.c); if (g < d) { d = g; best = b; } } if (!best) continue;
      let n = o.p.map((v, k) => { const e = v - best.c[k]; return Math.sign(e) * Math.max(0, Math.abs(e) - CUBE / 2); }), len = Math.hypot(...n); if (!len) { n = o.p.map((v, k) => v - best.c[k]); len = Math.hypot(...n) || 1; } n = n.map(v => v / len); const vn = n[0] * o.v[0] + n[1] * o.v[1] + n[2] * o.v[2]; if (vn >= 0) continue; for (let k = 0; k < 3; k++) o.v[k] -= 2 * vn * n[k];
      if (o.kind === 0 && log(o.p.map((v, k) => v - n[k] * R), vn * vn / 2)) { use(o); if (!renew) best.live = false; else best.flash = W.t; } }
    for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const a = P[i], b = P[j], x = a.p[0] - b.p[0]; if (x > 2 * R || x < -2 * R) continue; const y = a.p[1] - b.p[1]; if (y > 2 * R || y < -2 * R) continue; const z = a.p[2] - b.p[2], q = x * x + y * y + z * z; if (q > 4 * R * R || !q) continue;
      // Step back to the moment they touched, so the hit angle and energy are right. Then bounce: equal masses swap their speeds along the line of centres.
      const r = [x, y, z], v = a.v.map((u, k) => u - b.v[k]), dot = x * v[0] + y * v[1] + z * v[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], ago = (dot + Math.sqrt(dot * dot - vv * (q - 4 * R * R))) / vv; if (!(dot < 0 || ago <= dt)) continue;
      const back = Math.min(ago, dt), n = r.map((u, k) => u - v[k] * back), len = Math.hypot(...n), vn = n.reduce((t, u, k) => t + u * v[k], 0) / len; if (vn >= 0) continue; for (let k = 0; k < 3; k++) { const d = vn * n[k] / len; a.v[k] -= d; b.v[k] += d; a.p[k] -= d * back; b.p[k] += d * back; }
      if (a.kind + b.kind === 1 && log(a.p.map((v, k) => (v + b.p[k]) / 2), vn * vn / 4)) { use(a); use(b); } } };
  /** Moves on by s seconds in small equal steps. */
  W.run = s => { for (let i = Math.round(s * 120); i > 0; i--) W.step(1 / 120); return W; };
  return W; }
/** Height of the energy hill at x from 0 (reactants) to 1 (products). Products end 1.5 units below the reactants. */
export const hill = (x, Ea) => { const s = u => u * u * (3 - 2 * u); return x <= .22 ? 0 : x < .5 ? Ea * s((x - .22) / .28) : x < .78 ? Ea - (Ea + 1.5) * s((x - .5) / .28) : -1.5; };
