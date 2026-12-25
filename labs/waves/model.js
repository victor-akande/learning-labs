import {sig, show} from '../../kit/num.js';
/** Wave speeds in metres per second. The rope and spring are typical classroom values; the sound speeds are the ones National 5 uses. */
export const MEDIA = {slack: {name: 'slack rope', v: 3}, tight: {name: 'tight rope', v: 6}, spring: {name: 'slinky spring', v: 4}, air: {name: 'air', v: 340, sound: true}, water: {name: 'water', v: 1500, sound: true}, steel: {name: 'steel', v: 5200, sound: true}};
/** Sound is far too quick to watch, so its picture runs this many times slower. */
export const SOUND_SLOW = 500;
const TAU = 2 * Math.PI;
/** Everything that follows from the settings: medium, speed (m/s), frequency (Hz), period (s), wavelength (m) and amplitude (m). */
export function wave(S) {
  const id = S.kind === 'long' ? S.stuff : S.rope, own = id === 'own', m = MEDIA[id], sound = !own && !!m.sound, v = own ? S.v : m.v, f = sound ? S.fs : S.f, lambda = v / f;
  const name = own ? S.kind === 'both' ? 'rope and spring' : S.kind === 'long' ? 'spring' : 'rope' : S.kind === 'both' ? `${m.name} and spring` : m.name;
  // Coils of a spring touch when they move further than about λ ÷ 2π, so the picture holds them just below that.
  const real = sound ? S.as * 1e-6 : S.a / 100, most = .85 * lambda / TAU, spring = sound ? Math.min(.45, most) * S.as / 10 : Math.min(real, most);
  return {id, name, sound, v, f, T: 1 / f, lambda, A: real, spring, held: !sound && S.kind !== 'trans' && real > most, slow: (sound ? SOUND_SLOW : 1) / S.pace, one: S.send === 'one'};
}
/** How far a particle of a transverse wave is from rest, for a source that starts at x = 0 and t = 0. With `one` set, a single complete wave is sent. */
export function sideways(A, w, x, t) { const p = w.f * (t - x / w.v); return w.one && (p < 0 || p > 1) ? 0 : A * Math.sin(TAU * p); }
/** The same for a longitudinal wave, measured along the direction of travel. A single push moves each particle forward and back again. */
export function along(A, w, x, t) { const p = w.f * (t - x / w.v); return w.one ? p < 0 || p > 1 ? 0 : A * (1 - Math.cos(TAU * p)) / 2 : A * Math.sin(TAU * p); }
/** How squashed a longitudinal wave is at x: 1 in the middle of a compression, −1 in the middle of a rarefaction, 0 when undisturbed. */
export function squash(w, x, t) { const p = w.f * (t - x / w.v); return w.one ? p < 0 || p > 1 ? 0 : Math.sin(TAU * p) : Math.cos(TAU * p); }
/** Positions between 0 and `span` where the wave is at a chosen point of its cycle: phase 0.25 is a crest, 0.75 a trough. */
export function points(w, t, span, phase) { const out = [], last = w.f * t - phase; for (let n = Math.floor(last); n >= (w.one ? 0 : -1e9); n--) { const x = (last - n) * w.lambda; if (x > span) break; if (!w.one || n === 0) out.push(x); if (out.length > 400) break; } return out; }
/** What a ruler of length d tells you: how many wavelengths it covers, if it is close to a whole number or a half. */
export function judge(d, lambda) { const n = d / lambda; for (const k of [.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) if (Math.abs(n - k) <= .035 * Math.max(1, k * .5)) return k; return null; }
/** A quantity with a sensible unit: seconds or milliseconds, metres or centimetres. */
export const secs = T => T < .1 ? `${show(sig(T * 1000, 3))} ms` : `${show(sig(T, 3))} s`;
export const metres = L => L < 1 ? `${show(sig(L * 100, 3))} cm` : `${show(sig(L, 3))} m`;
/** Wave count and the time it takes, for a stopwatch that runs for `time` seconds: only complete waves are counted. */
export function count(f, time) { const N = Math.max(1, Math.floor(f * time + 1e-9)); return {N, t: N / f}; }
/** The three rearrangements of v = fλ. Values are rounded the way they are written down, so the arithmetic on the page works. */
export function solve(find, w) { const v = w.v, f = w.f, l = sig(w.lambda, 4); return find === 'l' ? sig(v / f, 3) : find === 'f' ? sig(v / l, 3) : sig(f * l, 3); }
