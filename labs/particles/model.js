import {round, show} from '../../kit/num.js';
/** Melting and boiling points in °C at normal air pressure. `sub` is the temperature where a solid turns straight into a gas. */
export const SUBS = {
  water: {name: 'water', f: 'H₂O', mp: 0, bp: 100, lo: -60, hi: 160, color: '#3f8fe0', mol: 'H2O', part: 'molecule', as: ['ice', 'water', 'steam']},
  oxygen: {name: 'oxygen', f: 'O₂', mp: -219, bp: -183, lo: -270, hi: 40, color: '#d9534f', mol: 'O2', part: 'molecule'},
  nitrogen: {name: 'nitrogen', f: 'N₂', mp: -210, bp: -196, lo: -270, hi: 40, color: '#3b6fe0', mol: 'N2', part: 'molecule'},
  co2: {name: 'carbon dioxide', f: 'CO₂', sub: -78, lo: -130, hi: 40, color: '#6b7688', mol: 'CO2', part: 'molecule', as: ['dry ice', '', 'carbon dioxide gas']},
  iodine: {name: 'iodine', f: 'I₂', mp: 114, bp: 184, vapour: 40, lo: 0, hi: 240, color: '#7a3fb0', mol: 'I2', part: 'molecule'},
  ethanol: {name: 'ethanol', f: 'C₂H₅OH', mp: -114, bp: 78, lo: -160, hi: 120, color: '#2f9e8f', mol: 'C2H5OH', part: 'molecule'},
  mercury: {name: 'mercury', f: 'Hg', mp: -39, bp: 357, lo: -100, hi: 420, color: '#a9b4c2', part: 'atom'},
  iron: {name: 'iron', f: 'Fe', mp: 1538, bp: 2861, lo: 0, hi: 3100, color: '#c0632a', part: 'atom'},
  salt: {name: 'sodium chloride', f: 'NaCl', mp: 801, bp: 1465, lo: 0, hi: 1650, color: '#a067e0', two: '#2fae4a', part: 'ion'}};
export const NAMES = {s: 'solid', l: 'liquid', g: 'gas'};
/** Share of the particles in each state at temperature T. At a melting or boiling point two states exist together. */
export function stateAt(id, T) {
  const m = SUBS[id], is = (s, l, g, key) => ({s, l, g, key});
  if (m.sub != null) return T < m.sub ? is(1, 0, 0, 's') : T > m.sub ? is(0, 0, 1, 'g') : is(.5, 0, .5, 'sg');
  if (T < m.mp) { const v = m.vapour != null && T > m.vapour ? round(.08 + .2 * (T - m.vapour) / (m.mp - m.vapour), 3) : 0; return is(1 - v, 0, v, v ? 'sv' : 's'); }
  return T === m.mp ? is(.5, .5, 0, 'sl') : T < m.bp ? is(0, 1, 0, 'l') : T === m.bp ? is(0, .5, .5, 'lg') : is(0, 0, 1, 'g');
}
/** The changes of state passed on the way from one temperature to another, and whether energy goes in or comes out. */
export function changes(id, a, b) {
  const m = SUBS[id], up = b > a, lo = Math.min(a, b), hi = Math.max(a, b), at = m.sub != null ? [[m.sub, 'sublimation', 'deposition']] : [[m.mp, 'melting', 'freezing'], [m.bp, 'boiling', 'condensation']], list = at.filter(([t]) => t > lo && t <= hi || t === lo && !up && lo !== hi).filter(([t]) => up ? t > a : t < a).map(q => up ? q[1] : q[2]);
  return {list: up ? list : list.reverse(), energy: up ? 'in' : 'out'};
}
/** All six changes. */
export const SIX = {melting: ['solid', 'liquid', 'in'], boiling: ['liquid', 'gas', 'in'], evaporation: ['liquid', 'gas', 'in'], sublimation: ['solid', 'gas', 'in'], freezing: ['liquid', 'solid', 'out'], condensation: ['gas', 'liquid', 'out'], deposition: ['gas', 'solid', 'out']};
/** Heating curve as sections of [start %, end %, start °C, end °C, state]. The widths are chosen for a clear picture, not measured. */
export function curve(id) { const m = SUBS[id]; return m.sub != null ? [[0, 28, m.lo, m.sub, 's'], [28, 72, m.sub, m.sub, 'sg'], [72, 100, m.sub, m.hi, 'g']] : [[0, 14, m.lo, m.mp, 's'], [14, 34, m.mp, m.mp, 'sl'], [34, 56, m.mp, m.bp, 'l'], [56, 86, m.bp, m.bp, 'lg'], [86, 100, m.bp, m.hi, 'g']]; }
/** Temperature and shares after `q` percent of the heating. */
export function curveAt(id, q) {
  const C = curve(id), c = C.find(x => q <= x[1]) || C.at(-1), u = (q - c[0]) / (c[1] - c[0]), T = c[2] + (c[3] - c[2]) * u, k = c[4], S = {s: [1, 0, 0], sl: [1 - u, u, 0], l: [0, 1, 0], lg: [0, 1 - u, u], sg: [1 - u, 0, u], g: [0, 0, 1]}[k]; return {T: round(T, 1), key: k, u, s: S[0], l: S[1], g: S[2]};
}
export const kelvin = T => T + 273;
/** Volume left, in percent, when the pressure is p times normal air pressure. Solids and liquids use typical values for iron and water. */
export const squash = (st, p) => st === 'g' ? 100 / p : 100 * (1 - (p - 1) * (st === 'l' ? 4.6e-5 : 6e-7));
/** Pressure of the vapour that water gives off, in kilopascals (Buck's formula). It reaches normal air pressure at 100 °C. */
export const vapour = T => .61121 * Math.exp((18.678 - T / 234.5) * (T / (257.14 + T)));
/** Speed of drying compared with 20 °C, still air and the same dish. `wind` in metres per second, `wide` as a multiple of the dish area. The wind factor is the usual one for open water. */
export const drying = (T, wind = 0, wide = 1) => vapour(T) / vapour(20) * (1 + .54 * wind) * wide;
/** Smells. D is how fast they spread through still air at 20 °C, in cm² per second. */
export const SMELLS = {ammonia: {name: 'ammonia (cleaning spray)', short: 'ammonia', mr: 17, D: .23}, perfume: {name: 'a perfume molecule', short: 'perfume', mr: 150, D: .06}};
/** Typical time in seconds for a smell to drift `metres` by diffusion alone (distance² ÷ 2D). */
export const spreadTime = (id, T, metres) => (metres * 100) ** 2 / (2 * SMELLS[id].D * (kelvin(T) / 293) ** 1.75);
export const sayTime = s => s < 90 ? `${Math.round(s)} seconds` : s < 5400 ? `${Math.round(s / 60)} minutes` : s < 129600 ? `${Math.round(s / 3600)} hours` : `${show(s / 86400, s < 864000 ? 1 : 0)} days`;
/** One step of a random walk along a room from 0 to L. `drift` is moving air. Returns the new place, bouncing off the walls. */
export function walk(x, L, size, r, drift = 0) { x += (r * 2 - 1) * size + drift; return x < 0 ? -x : x > L ? 2 * L - x : x; }
/** Particles that touch one particle, `deep` layers below the surface. In this simple model each has up to 6 neighbours. */
export const pulls = deep => ({up: deep > 0 ? 1 : 0, side: 4, down: 1, net: deep > 0 ? 0 : 1});
/** What dissolves, and what the particles become. */
export const SOLUTES = {salt: {name: 'salt', f: 'NaCl', eq: 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)', bits: ['Na⁺', 'Cl⁻'], colors: ['#a067e0', '#2fae4a'], ok: true}, sugar: {name: 'sugar', f: 'C₁₂H₂₂O₁₁', eq: 'C₁₂H₂₂O₁₁(s) → C₁₂H₂₂O₁₁(aq)', bits: ['sugar molecule'], colors: ['#f4efe4'], ok: true}, sand: {name: 'sand', f: 'SiO₂', eq: 'SiO₂(s) stays as SiO₂(s)', bits: ['grain'], colors: ['#c9a26b'], ok: false}};
/** Speed of dissolving compared with 20 °C and no stirring. A made-up rule that shows the right trend. */
export const dissolving = (T, stir) => 2 ** ((T - 20) / 25) * (stir ? 4 : 1);
/** Average speed of a gas particle in metres per second: √(8RT ÷ πM). */
export const speedOf = (mr, T) => Math.sqrt(8 * 8.314 * kelvin(T) / (Math.PI * mr / 1000));
/** Share of particles at each energy, for the energy graph. `hot` is the temperature compared with 20 °C (in kelvin). */
export const energyShare = (E, hot) => 2 / Math.sqrt(Math.PI) * Math.sqrt(E) / hot ** 1.5 * Math.exp(-E / hot);
