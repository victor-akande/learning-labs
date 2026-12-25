import {AR, mr} from '../../kit/chem.js';
/** Volume of one mole of any gas at room temperature, in cm³. */
export const MOLAR = 24000;
/** The three reactions. `gas` is the gas given off, `perSolid` and `perLiquid` are the moles of gas from one mole of each reactant. */
export const REACT = {
  mg: {name: 'magnesium + acid', eq: 'Mg + 2HCl → MgCl₂ + H₂', solid: 'magnesium', liquid: 'hydrochloric acid', short: 'acid', gas: 'H2', gasName: 'hydrogen', sizes: {large: 'ribbon', small: 'turnings', powder: 'powder'}, ar: AR.Mg, solidF: 'Mg', liquidF: 'HCl', perSolid: 1, perLiquid: .5, span: 180},
  chips: {name: 'marble chips + acid', eq: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', solid: 'calcium carbonate', liquid: 'hydrochloric acid', short: 'acid', gas: 'CO2', gasName: 'carbon dioxide', sizes: {large: 'lumps', small: 'small chips', powder: 'powder'}, ar: mr('CaCO3'), solidF: 'CaCO₃', liquidF: 'HCl', perSolid: 1, perLiquid: .5, span: 600},
  peroxide: {name: 'hydrogen peroxide', eq: '2H₂O₂ → 2H₂O + O₂', liquid: 'hydrogen peroxide', short: 'hydrogen peroxide', gas: 'O2', gasName: 'oxygen', liquidF: 'H₂O₂', perLiquid: .5, span: 300}};
/** How many times more surface a solid has once every cube is cut this many times along each edge. */
export const CUT = {large: 1, small: 3, powder: 10};
/** Made-up speed constants, chosen so the times feel like a school experiment. mg and chips: mol of gas per second for 1 g of large pieces in 1 mol l⁻¹ acid at 20 °C. peroxide: fraction used per second. */
const SPEED = {mg: 25 / MOLAR, chips: .25 / MOLAR, none: .00002, lumps: .006, powder: .02};
/** How many times faster the peroxide goes with each form of catalyst. */
export const CAT = {none: 1, lumps: SPEED.lumps / SPEED.none, powder: SPEED.powder / SPEED.none};
/** Simple rule: the rate doubles for every 10 °C. */
export const heat = T => 2 ** ((T - 20) / 10);
/** One experiment. q = {react, T, conc (mol per litre), vol (cm³), mass (g), size, cat}. Amounts are moles of gas. */
export function experiment(q) {
  const R = REACT[q.react], liquid = q.conc * q.vol / 1000, solid = R.ar ? q.mass / R.ar : Infinity, fromLiquid = liquid * R.perLiquid, fromSolid = solid, X = Math.min(fromLiquid, fromSolid),
    limit = !R.ar ? 'liquid' : Math.abs(fromLiquid - fromSolid) < 1e-9 ? 'both' : fromLiquid < fromSolid ? 'liquid' : 'solid',
    r0 = R.ar ? SPEED[q.react] * q.mass * CUT[q.size] * q.conc * heat(q.T) : SPEED[q.cat] * fromLiquid * heat(q.T);
  // The rate falls as the liquid is used up, and as the solid shrinks: area goes with (amount left) to the power 2/3.
  // Time is added up over 600 slices of the reaction, bunched near the end where it slows down.
  const N = 600, xs = [0], ts = [0], slow = u => { const left = (1 - u) ** 3, x = X * (1 - left), a = R.ar ? 1 - x / fromLiquid : left, s = R.ar ? limit === 'liquid' ? 1 - x / fromSolid : left : 1; return 3 * X * (1 - u) ** 2 / (r0 * a * s ** (2 / 3)); };
  for (let i = 1; i <= N; i++) { const a = (i - 1) / N * .99, b = i / N * .99; xs.push(X * (1 - (1 - b) ** 3)); ts.push(ts[i - 1] + (b - a) / 6 * (slow(a) + 4 * slow((a + b) / 2) + slow(b))); }
  const at = (v, from, to, end) => { if (v <= 0) return 0; if (v >= from[N]) return end; let lo = 0, hi = N; while (hi - lo > 1) { const m = lo + hi >> 1; if (from[m] <= v) lo = m; else hi = m; } return to[lo] + (to[hi] - to[lo]) * (v - from[lo]) / (from[hi] - from[lo]); };
  return {R, X, limit, r0, liquid, solid, /** moles of gas after t seconds */ gas: t => at(t, ts, xs, X), /** seconds until 99% of the gas has formed */ done: at(X * .99, xs, ts, ts[N])};
}
/** What the instrument shows: cm³ in a syringe, or grams lost from a balance. */
export const units = how => how === 'syringe' ? {unit: 'cm³', dp: 1, name: 'Volume of gas'} : {unit: 'g', dp: 2, name: 'Mass lost'};
export const reading = (react, how, mol) => how === 'syringe' ? mol * MOLAR : mol * mr(REACT[react].gas);
/** The settings a student chose, in the shape experiment() wants. */
export const setup = S => ({react: S.react, T: S.temp, conc: S.react === 'peroxide' ? S.perox : S.conc, vol: S.vol, mass: S.react === 'mg' ? S.mg : S.how === 'balance' ? S.rocks : S.chips, size: S.size, cat: S.cat});
const FINER = {large: 'small', small: 'powder', powder: 'powder', none: 'lumps', lumps: 'powder'};
/** The same experiment with one variable changed, and what to call it. */
export function rival(q, kind) { const p = {...q}, liquidOnly = q.react === 'peroxide';
  if (kind === 'hot') { p.T += 10; return [p, `10 °C hotter (${p.T} °C)`]; }
  if (kind === 'double') { p.conc *= 2; return [p, 'twice the concentration']; }
  if (kind === 'small') { if (liquidOnly) { p.cat = FINER[q.cat]; return [p, p.cat === q.cat ? 'same (already powder)' : q.cat === 'none' ? 'with lumps of catalyst' : 'with powdered catalyst']; } p.size = FINER[q.size]; return [p, p.size === q.size ? 'same (already powder)' : p.size === 'powder' ? 'crushed to powder' : `cut into ${REACT[q.react].sizes[p.size]}`]; }
  if (kind === 'half') { if (liquidOnly) { p.vol /= 2; return [p, 'half the solution']; } p.mass /= 2; return [p, `half the ${q.react === 'mg' ? 'magnesium' : 'marble'}`]; }
  return null; }
