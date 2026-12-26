import {show, sig, round} from '../../kit/num.js';
/** A result for reading: exact when it is short, otherwise 3 significant figures. */
export const num = x => round(x, 2) === round(x, 6) ? show(x, 2) : show(sig(x, 3), 5);

/** A push against friction. A crate at rest stays at rest until the push beats friction, and friction only ever matches the push. */
export function slide({F, f, m, u}) {
  const still = u === 0 && F <= f, grip = still ? F : f, R = F - grip, a = R / m, stop = a < 0 ? u / -a : null;
  return {still, grip, R, a, stop, steady: !still && R === 0};
}
/** Speed and distance after t seconds. A crate that slows to a stop stays stopped. */
export function slideAt(S, t) { const k = slide(S), T = k.stop == null ? t : Math.min(t, k.stop); return {v: Math.max(0, S.u + k.a * T), s: S.u * T + k.a * T * T / 2, done: k.stop != null && t >= k.stop}; }

/** Gravitational field strength in N kg⁻¹, as on the SQA National 5 data sheet. */
export const WORLDS = {earth: ['Earth', 9.8], moon: ['the Moon', 1.6], mars: ['Mars', 3.7], jupiter: ['Jupiter', 23], mercury: ['Mercury', 3.7], venus: ['Venus', 8.9], saturn: ['Saturn', 9], uranus: ['Uranus', 8.7], neptune: ['Neptune', 11]};
export const weight = (m, world) => round(m * WORLDS[world][1], 6);
/** Air resistance = k v². These two values give a skydiver of 80 kg about 55 m s⁻¹ before the parachute opens and 5 m s⁻¹ after. */
export const BODY = .26, CHUTE = 31, OPENING = 5;
const factor = (S, t) => !S.para || t < S.open ? BODY : BODY + (CHUTE - BODY) * Math.min(1, (t - S.open) / OPENING) ** 3;
let last = {key: ''};
/** The whole jump in steps of 0.05 s: velocity, distance fallen and air resistance. */
export function jump(S) {
  const key = [S.mf, S.para, S.open].join(); if (last.key === key) return last.run; const g = WORLDS.earth[1], h = .005, run = [{v: 0, s: 0, R: 0}]; let v = 0, s = 0;
  for (let i = 1; i <= 40 / h; i++) { const t = i * h, k = factor(S, t); v += h * (g - k * v * v / S.mf); if (v < 0) v = 0; s += v * h; if (i % 10 === 0) run.push({v, s, R: k * v * v}); }
  last = {key, run}; return run;
}
export const air = S => S.world === 'earth' && S.air;
/** The falling object at time t. Air resistance is given to the nearest newton, as it is printed. */
export function fallAt(S, t) {
  const W = weight(S.mf, S.world), g = WORLDS[S.world][1]; if (!air(S)) return {W, R: 0, net: W, a: g, v: g * t, s: g * t * t / 2};
  const run = jump(S), i = Math.min(run.length - 1, Math.max(0, Math.round(t / .05))), {v, s, R} = run[i], r = Math.round(R); return {W, R: r, net: W - r, a: (W - r) / S.mf, v, s};
}
export const terminal = (m, k) => Math.sqrt(m * WORLDS.earth[1] / k);

/** Two skaters push each other with the same force. */
export const skaters = ({ma, mb, P}) => ({aA: P / ma, aB: P / mb});
/** A rocket near the Earth. It stays on the pad when the thrust does not beat the weight. */
export function rocket({mr, thrust}) { const W = round(mr * WORLDS.earth[1], 6), up = thrust > W; return {W, up, net: up ? thrust - W : 0, a: up ? (thrust - W) / mr : 0}; }

/** Two forces at right angles: size of the resultant, and its angle from the first force. */
export const right = ({f1, f2, mm}) => { const R = Math.hypot(f1, f2); return {R, angle: R ? Math.atan2(f2, f1) * 180 / Math.PI : 0, a: R / mm}; };
