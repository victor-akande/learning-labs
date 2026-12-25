import {sig} from '../../kit/num.js';
const TAU = 2 * Math.PI, rad = Math.PI / 180;
/** Speed in cm/s for a depth in mm, from v = √(g × depth) with g taken as 10. A good guide for long waves in shallow water. */
export const speed = depth => 10 * Math.sqrt(depth);
/** Wavelength in cm. The dipper sets the frequency and the depth sets the speed. */
export const lambda = (f, depth) => speed(depth) / f;
/** Direction (degrees from the normal) after waves meet a slower or faster region at `turn` degrees. Null if they cannot get in. */
export function bend(turn, v1, v2) { const s = Math.sin(turn * rad) * v2 / v1; return s > 1 ? null : Math.asin(s) / rad; }
/** What a strobe lamp shows. waves = how many waves pass between flashes; drift = how fast the pattern seems to move, in waves per second. */
export function strobe(f, flashes) { const waves = f / flashes, n = Math.round(waves); return {waves, still: n > 0 && Math.abs(waves - n) < 1e-9, drift: n > 0 ? f - n * flashes : f, ghost: Math.abs(waves * 2 % 2 - 1) < 1e-9}; }
/** How much waves spread after a gap, judged by gap ÷ wavelength. */
export const spread = (gap, l) => gap / l <= 1.25 ? 'a lot' : gap / l <= 3 ? 'some' : 'a little';
/** The first and last moment of a burst. Three waves are sent when `few` is set; otherwise the dipper never stops. */
const inBurst = (t, f, few) => t >= 0 && (!few || t <= 3 / f);

/**
 * Works out the wave pattern once, so each frame is quick to draw. Every cell holds one or two waves, each stored as
 * a·cos(ωt) + b·sin(ωt) with the moment `d` (seconds) when it first arrives. Lengths are in cm.
 */
export function field(S, nx, ny, W, H) {
  const N = nx * ny, one = {a: new Float32Array(N), b: new Float32Array(N), d: new Float32Array(N).fill(1e9)}, waves = [one], v1 = speed(S.depth), om = TAU * S.f, X = i => (i + .5) / nx * W, Y = j => (j + .5) / ny * H;
  const set = (w, n, amp, delay) => { w.a[n] = -amp * Math.sin(om * delay); w.b[n] = amp * Math.cos(om * delay); w.d[n] = delay; };
  const mid = H / 2, sx = S.mode === 'open' && S.source === 'point' ? .12 * W : 0, xb = wallAt(W, S.mode);
  if (S.mode === 'open') for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = S.source === 'point' ? Math.hypot(X(i) - sx, Y(j) - mid) : X(i); set(one, j * nx + i, S.source === 'point' ? Math.min(1, Math.sqrt(2.5 / (r + .8))) : 1, r / v1); }
  if (S.mode === 'step') { const v2 = speed(S.shallow), c = Math.cos(S.turn * rad), s = Math.sin(S.turn * rad), along = -s / v1, across = Math.sqrt(Math.max(0, 1 / (v2 * v2) - along * along));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X(i) - xb, y = Y(j) - mid, n = x * c + y * s, t = -x * s + y * c; set(one, j * nx + i, 1, n < 0 ? X(i) / v1 : xb / v1 + n * across + t * along); } }
  if (S.mode === 'wall') { const two = {a: new Float32Array(N), b: new Float32Array(N), d: new Float32Array(N).fill(1e9)}, c = Math.cos(S.turn * rad), s = Math.sin(S.turn * rad); waves.push(two);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X(i) - xb, y = Y(j) - mid, n = x * c + y * s; if (n > 0) continue; const k = j * nx + i, my = Y(j) - 2 * n * s, mx = X(i) - 2 * n * c, edge = Math.max(0, Math.min(1, Math.min(my, H - my) + .5)); set(one, k, 1, X(i) / v1); if (edge) set(two, k, .8 * edge, mx / v1); } }
  if (S.mode === 'gap') { const part = S.block === 'gap' ? one : {a: new Float32Array(N), b: new Float32Array(N), d: new Float32Array(N).fill(1e9)}, sign = S.block === 'gap' ? 1 : -1; if (part !== one) waves.push(part);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (X(i) < xb || S.block === 'post') set(one, j * nx + i, 1, X(i) / v1);
    huygens(S, part, sign, nx, ny, W, H, xb, v1, om); }
  return {waves, om, f: S.f, nx, ny};
}
/** Where the barrier or the edge of the shallow part meets the middle of the tank, in cm. */
export const wallAt = (W, mode) => W * (mode === 'wall' ? .62 : mode === 'gap' ? .3 : .5);
/** Adds up small circular waves from every part of a gap (Huygens). The slow part is worked out on a coarse grid and filled in between. */
function huygens(S, w, sign, nx, ny, W, H, xb, v, om) {
  const k = om / v, half = S.gap / 2, mid = H / 2, m = Math.max(3, Math.ceil(S.gap / (TAU / k) * 5)), ds = S.gap / m, q = Math.max(2, Math.round(nx / 90)), cx = Math.ceil(nx / q) + 2, cy = Math.ceil(ny / q) + 2, re = new Float32Array(cx * cy), im = new Float32Array(cx * cy);
  const path = (x, y) => { const out = Math.max(0, Math.abs(y - mid) - half); return Math.hypot(x, out); }, front = Math.sqrt(k / TAU) * ds;
  for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) { const x = (i * q + .5) / nx * W - xb, y = (j * q + .5) / ny * H; if (x < -W / cx * 1.5) continue; const px = Math.max(x, .12), d = path(px, y); let r = 0, u = 0;
    for (let n = 0; n < m; n++) { const dy = y - (mid - half + (n + .5) * ds), L = Math.sqrt(px * px + dy * dy), g = front * (1 + px / L) / 2 / Math.sqrt(L), p = -k * (L - d) + Math.PI / 4; r += g * Math.cos(p); u += g * Math.sin(p); } re[j * cx + i] = r; im[j * cx + i] = u; }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i + .5) / nx * W - xb; if (x < 0) continue; const gx = i / q, gy = j / q, a = Math.floor(gx), b = Math.floor(gy), s = gx - a, t = gy - b, o = b * cx + a, mix = z => (z[o] * (1 - s) + z[o + 1] * s) * (1 - t) + (z[o + cx] * (1 - s) + z[o + cx + 1] * s) * t;
    const R = mix(re) * sign, I = mix(im) * sign, d = path(x, (j + .5) / ny * H), p = om * (xb + d) / v, c = Math.cos(p), e = Math.sin(p), n = j * nx + i; /* Im[(R + iI)·e^(i(ωt − p))] */ w.a[n] = I * c - R * e; w.b[n] = R * c + I * e; w.d[n] = (xb + d) / v; }
}
/** Height of the water in one cell at time t (seconds since the dipper started). Still water is 0. */
export function height(F, n, t, few) { let h = 0; for (const w of F.waves) if (inBurst(t - w.d[n], F.f, few)) h += w.a[n] * Math.cos(F.om * t) + w.b[n] * Math.sin(F.om * t); return h; }
/** Seconds for a crest to travel along the middle of the tank from x = a to x = b (cm). */
export function travel(S, W, a, b) { const at = x => { const edge = wallAt(W, 'step'); if (S.mode !== 'step' || x <= edge) return x / speed(S.depth); const v1 = speed(S.depth), v2 = speed(S.shallow), c = Math.cos(S.turn * rad), s = Math.sin(S.turn * rad), al = -s / v1, ac = Math.sqrt(Math.max(0, 1 / (v2 * v2) - al * al)); return edge / v1 + (x - edge) * (c * ac - s * al); }; return Math.abs(at(b) - at(a)); }
export const s3 = x => sig(x, 3);
