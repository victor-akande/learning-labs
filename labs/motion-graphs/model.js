import {show, sig, round} from '../../kit/num.js';
/** A result for reading: exact when it is short, otherwise 3 significant figures. */
export const num = x => round(x, 2) === round(x, 6) ? show(x, 2) : show(sig(x, 3), 5);
export const SECTIONS = ['ab', 'bc', 'cd'], NAMES = {ab: 'A to B', bc: 'B to C', cd: 'C to D'};
/** The four corners of the velocity–time graph as [time in s, velocity in m s⁻¹]. */
export const corners = S => [[0, S.va], [S.tb, S.vb], [S.tc, S.vc], [S.td, S.vd]];
/** Splits the area between a straight line and the time axis into rectangles and triangles. Areas below the axis are negative. */
export function areas(u, v, t) {
  if (u * v < 0) { const t1 = t * Math.abs(u) / (Math.abs(u) + Math.abs(v)), t2 = t - t1; return [{kind: 'triangle', w: t1, h: u, area: t1 * u / 2}, {kind: 'triangle', w: t2, h: v, area: t2 * v / 2}]; }
  const low = Math.abs(u) < Math.abs(v) ? u : v, high = low === u ? v : u, out = [];
  if (low) out.push({kind: 'rectangle', w: t, h: low, area: low * t});
  if (high !== low) out.push({kind: 'triangle', w: t, h: high - low, area: (high - low) * t / 2});
  return out;
}
/** The three straight sections: start and end velocity, time taken, acceleration, areas, displacement s and distance d. */
export function sections(S) {
  const P = corners(S); return SECTIONS.map((id, i) => { const [t0, u] = P[i], [t1, v] = P[i + 1], t = t1 - t0, parts = areas(u, v, t);
    return {id, name: NAMES[id], t0, t1, u, v, t, a: (v - u) / t, parts, s: parts.reduce((n, p) => n + p.area, 0), d: parts.reduce((n, p) => n + Math.abs(p.area), 0)}; });
}
/** Totals for the whole journey. */
export function journey(S) { const L = sections(S), s = L.reduce((n, x) => n + x.s, 0), d = L.reduce((n, x) => n + x.d, 0); return {L, s, d, t: S.td, mean: s / S.td}; }
/** Velocity and displacement at time t. */
export function at(S, t) { let s = 0; for (const x of sections(S)) { if (t <= x.t1 || x.id === 'cd') { const k = Math.min(Math.max(t - x.t0, 0), x.t); return {v: x.u + x.a * k, s: s + x.u * k + x.a * k * k / 2, a: x.a, id: x.id}; } s += x.s; } return null; }
/** Words for what the object is doing in a section. */
export function describe(u, v) { if (u === v) return u === 0 ? 'stays still' : u < 0 ? 'moves backwards at a steady speed' : 'moves at a steady velocity'; if (u * v < 0) return 'slows down, stops for an instant and goes the other way'; return Math.abs(v) > Math.abs(u) ? 'speeds up' : v === 0 ? 'slows down and stops' : 'slows down'; }

/** Speed of a card through a light gate. Length in cm, time the beam is blocked in s. */
export const gateSpeed = (cm, t) => cm / 100 / t;
/** Everything the timing experiments give. */
export function timing(S) { if (S.meas === 'average') return {mean: S.d / S.t}; const u = gateSpeed(S.len, S.t1); if (S.meas === 'one') return {u}; const v = gateSpeed(S.len, S.t2); return {u, v, a: (v - u) / S.tg, gap: (u + v) / 2 * S.tg}; }
/** A ride of distance d in time t that starts from rest: the part of the distance done, and the speed as a multiple of the average, after a part k of the time. */
export const ride = k => ({x: 1.5 * (k - (1 - (1 - k) ** 3) / 3), f: 1.5 * (1 - (1 - k) ** 2)});

export const HEAD = {N: 0, E: 90, S: 180, W: 270}, WORD = {N: 'north', E: 'east', S: 'south', W: 'west'};
/** A walk of two legs at right angles. Bearings are clockwise from north. */
export function walk({dir, turn, d1, d2, tw}) {
  const h1 = HEAD[dir], h2 = (h1 + (turn === 'right' ? 90 : 270)) % 360, rad = x => x * Math.PI / 180, x1 = Math.round(Math.sin(rad(h1))) * d1, y1 = Math.round(Math.cos(rad(h1))) * d1, x2 = x1 + Math.round(Math.sin(rad(h2))) * d2, y2 = y1 + Math.round(Math.cos(rad(h2))) * d2;
  const size = Math.hypot(d1, d2), angle = Math.atan2(d2, d1) * 180 / Math.PI, bearing = (h1 + (turn === 'right' ? angle : -angle) + 360) % 360;
  return {x1, y1, x2, y2, h1, h2, way1: WORD[dir], way2: WORD[Object.keys(HEAD).find(k => HEAD[k] === h2)], distance: d1 + d2, size, angle, bearing, speed: (d1 + d2) / tw, velocity: size / tw};
}
/** A bearing with three figures: 37 → 037°. */
export const three = b => { const r = Math.round(b) % 360; return String(r).padStart(3, '0') + '°'; };
