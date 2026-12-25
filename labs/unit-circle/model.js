import {round, show, sig} from '../../kit/num.js';
const {PI, abs, floor} = Math, RAD = PI / 180;
export const NAMES = {sin: 'sin', cos: 'cos', tan: 'tan'};
/** The same direction between 0° and 360°. */
export const turn = a => ((a % 360) + 360) % 360;
/** sin, cos or tan of an angle in degrees. Values on the axes are exact, and tan 90° is null because it does not exist. */
export function trig(f, a) {
  const t = turn(a); if (f === 'tan') { if (t === 90 || t === 270) return null; if (t % 180 === 0) return 0; if (t % 45 === 0) return t % 90 && (t === 45 || t === 225) ? 1 : -1; return Math.tan(t * RAD); }
  if (f === 'cos') return trig('sin', t + 90); if (t % 180 === 0) return 0; if (t === 90) return 1; if (t === 270) return -1; if (t === 30 || t === 150) return .5; if (t === 210 || t === 330) return -.5; return Math.sin(t * RAD); }
/** The acute angle between the radius and the x-axis. */
export const acute = a => { const t = turn(a); return round(t <= 90 ? t : t <= 180 ? 180 - t : t <= 270 ? t - 180 : 360 - t, 6); };
/** Quarter 1 to 4, or 0 when the point is on an axis. */
export const quarter = a => { const t = turn(a); return t % 90 ? floor(t / 90) + 1 : 0; };
const EXACT = {sin: {0: '0', 30: '½', 45: '√2/2', 60: '√3/2', 90: '1'}, cos: {0: '1', 30: '√3/2', 45: '√2/2', 60: '½', 90: '0'}, tan: {0: '0', 30: '√3/3', 45: '1', 60: '√3', 90: 'undefined'}};
/** Exact value as text for angles based on 0°, 30°, 45°, 60° and 90°. Null for every other angle. */
export function exact(f, a) { const e = EXACT[f][acute(a)]; if (!e || e === '0' || e === 'undefined') return e ?? null; return (trig(f, a) < 0 ? '−' : '') + e; }
/** Every solution of f(x) = k from lo to hi, in order. */
export function solve(f, k, lo, hi) {
  if (f !== 'tan' && abs(k) > 1) return []; const first = round({sin: Math.asin, cos: Math.acos, tan: Math.atan}[f](k) / RAD, 9), base = f === 'sin' ? [first, 180 - first] : f === 'cos' ? [first, -first] : [first, first + 180], out = [];
  for (const b of base) for (let n = -4; n <= 4; n++) { const x = round(b + 360 * n, 9); if (x >= lo - 1e-9 && x <= hi + 1e-9 && !out.some(y => abs(y - x) < 1e-6)) out.push(x); } return out.sort((a, b) => a - b); }
/** The calculator's answer to sin⁻¹, cos⁻¹ or tan⁻¹, in degrees. */
export const inverse = (f, k) => round({sin: Math.asin, cos: Math.acos, tan: Math.atan}[f](k) / RAD, 9);
/** Which two sides each ratio uses: top ÷ bottom. */
export const RATIO = {sin: {top: 'opposite', bottom: 'hypotenuse', code: 'SOH'}, cos: {top: 'adjacent', bottom: 'hypotenuse', code: 'CAH'}, tan: {top: 'opposite', bottom: 'adjacent', code: 'TOA'}};
/** All of a right-angled triangle from one ratio. find is top, bottom or angle. `a` is the known side, or the top side when finding the angle, and `b` is the bottom side. */
export function triangle(f, find, angle, a, b) { let top, bottom, t = angle; if (find === 'angle') { top = a; bottom = b; t = inverse(f, a / b); } else if (find === 'top') { bottom = a; top = a * trig(f, t); } else { top = a; bottom = a / trig(f, t); }
  const hyp = f === 'tan' ? Math.hypot(top, bottom) : bottom, opp = f === 'cos' ? Math.sqrt(Math.max(0, hyp * hyp - top * top)) : top, adj = f === 'sin' ? Math.sqrt(Math.max(0, hyp * hyp - top * top)) : f === 'cos' ? top : bottom; return {angle: t, opp, adj, hyp, top, bottom}; }
/** Three significant figures, keeping the last zero: 4.7 → 4.70. */
export function sf3(x) { const v = sig(x, 3); if (!v) return '0'; const dp = Math.max(0, 2 - floor(Math.log10(abs(v)) + 1e-12)); return (v < 0 ? '−' : '') + abs(v).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}); }
/** One decimal place, keeping a last zero when the angle was rounded: 14.036 → 14.0°. */
export const deg = x => `${abs(x - Math.round(x)) < 1e-6 ? show(x, 0) : show(x, 1) + (Number.isInteger(round(x, 1)) ? '.0' : '')}°`;
