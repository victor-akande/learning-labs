import {round, sig, show} from '../../kit/num.js';
import {AR, atoms, mr, pretty} from '../../kit/chem.js';
/** Solutes. `cap` is the strongest solution offered, in mol per litre (below the solubility at 20 °C). `k` sets how fast the colour deepens; it is chosen for a clear picture. */
export const SOLUTES = {
  NaCl: {name: 'sodium chloride', f: 'NaCl', cap: 2, ball: '#f0a020', use: 'table salt'},
  CuSO4: {name: 'copper sulfate', f: 'CuSO4', cap: 1.2, k: 2.4, tint: '#1467d8', hue: 'blue', ball: '#1f6fc4', use: 'growing blue crystals'},
  KMnO4: {name: 'potassium permanganate', f: 'KMnO4', cap: .4, k: 14, tint: '#7a1fa2', hue: 'purple', ball: '#8e24aa', use: 'showing how colour spreads in water'},
  Na2CO3: {name: 'sodium carbonate', f: 'Na2CO3', cap: 1.6, ball: '#f0a020', use: 'washing soda'},
  NaOH: {name: 'sodium hydroxide', f: 'NaOH', cap: 2, ball: '#f0a020', use: 'drain cleaner'},
  glucose: {name: 'glucose', f: 'C6H12O6', cap: 2, ball: '#f0a020', use: 'sports drinks'},
  HCl: {name: 'hydrogen chloride', f: 'HCl', cap: 2, ball: '#f0a020', gas: true, use: 'hydrochloric acid'}};
export const massOf = id => mr(SOLUTES[id].f);
/** Relative formula mass laid out as a sum: 23 + 35.5 = 58.5. */
export const mrSum = id => { const f = SOLUTES[id].f; return `${Object.entries(atoms(f)).map(([e, n]) => n > 1 ? `(${n} × ${AR[e]})` : AR[e]).join(' + ')} = ${massOf(id)}`; };
export const nice = id => pretty(SOLUTES[id].f);
export const litres = cm3 => cm3 / 1000;
/** Everything about one solution. `want` is the unknown: c, n, V or m. `from` says whether the solute is given in moles or in grams. */
export function solve({solute, want, from, n, m, c, V}) {
  const M = massOf(solute); let L = V / 1000;
  if (want === 'c' || want === 'V') { n = from === 'mass' ? m / M : n; if (want === 'c') c = n / L; else L = n / c; } else n = c * L;
  return {n, c, L, cm3: L * 1000, m: n * M, M};
}
/** Adding water: the moles stay the same, so c₁V₁ = c₂V₂. Volumes in cm³. */
export const dilute = (c, V, water) => ({n: c * V / 1000, V: V + water, c: c * V / (V + water)});
/** Water to add to reach a weaker concentration. */
export const waterFor = (c, V, target) => c * V / target - V;
/** Depth of colour from 0 (clear) to 1. */
export const depth = (id, c) => SOLUTES[id].k ? 1 - Math.exp(-SOLUTES[id].k * c) : 0;
export const shade = (id, c) => { const s = SOLUTES[id], d = depth(id, c); return !s.k ? 'colourless' : `${d < .25 ? 'very pale' : d < .5 ? 'pale' : d < .8 ? 'medium' : 'deep'} ${s.hue}`; };
/** Typical width of a volumetric flask's neck in mm. */
export const NECK = {100: 12, 250: 14, 500: 18, 1000: 20};
/** A standard solution made in a volumetric flask. `mm` is how far the water is above the line. Leaving the beaker unrinsed is taken to lose 2% of the solute. */
export function standard({solute, c, flask, mm, rinse}) {
  const M = massOf(solute), n = c * flask / 1000, extra = Math.PI * (NECK[flask] / 20) ** 2 * mm / 10, got = n * (rinse ? 1 : .98), V = flask + extra, made = got / (V / 1000);
  return {M, n, m: n * M, extra, V, got, made, off: 100 * (made / c - 1)};
}
/** One ball in the picture stands for this many moles. */
export const BALL = .005;
export const balls = n => n > 0 ? Math.max(1, Math.round(n / BALL)) : 0;
/** Up to `d` significant figures, without spare zeros. Whole numbers are never cut short. */
export const fig = (x, d = 3) => Math.abs(x) >= 10 ** d ? show(x, 0) : show(sig(x, d), 6);
/** Did rounding to `d` figures change the number? */
export const cut = (x, d = 3) => Math.abs(round(x, 7) - (Math.abs(x) >= 10 ** d ? round(x, 0) : sig(x, d))) > 1e-7;
/** Outline of a volumetric flask as [radius, height], smoothed from a few measured points. The line on the neck is at LINE. */
const KEY = [[.72, 0], [.9, .07], [1.02, .32], [1.05, .72], [.94, 1.15], [.64, 1.52], [.3, 1.78], [.15, 1.98], [.13, 2.2], [.13, 3.1]], bend = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
export const LINE = 2.55, FLASK = [[0, 0]];
KEY.slice(0, -1).forEach((_, i) => { const at = k => KEY[Math.max(0, Math.min(KEY.length - 1, k))]; for (let j = 0; j < 6; j++) FLASK.push([Math.max(.13, bend(at(i - 1)[0], at(i)[0], at(i + 1)[0], at(i + 2)[0], j / 6)), KEY[i][1] + (KEY[i + 1][1] - KEY[i][1]) * j / 6]); });
FLASK.push([.13, 3.1], [.18, 3.16]);
/** Radius of the flask at a height. */
export function wide(y) { for (let i = 2; i < FLASK.length - 1; i++) { const [a, b] = FLASK[i - 1], [r, h] = FLASK[i]; if (y <= h) return a + (r - a) * Math.max(0, (y - b) / (h - b)); } return .13; }
