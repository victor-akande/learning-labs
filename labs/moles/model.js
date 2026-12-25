// Mass, moles and particles. Pure chemistry, no page code.
import {atoms, mr} from '../../kit/chem.js';
import {round, sup} from '../../kit/num.js';
/** Particles in one mole. */
export const NA = 6.02e23;
/** The most moles the picture can hold. */
export const MOST = 10;
/** Everyday name, what one particle is called, state at room temperature, colour for the jar, density in g/cm³ (gases have none here). */
export const SUB = {
  H2O: {name: 'water', kind: 'molecule', state: 'l', color: '#9fcbf0', d: 1},
  NaCl: {name: 'salt (sodium chloride)', short: 'salt', kind: 'formula unit', state: 's', color: '#e9edf3', d: 2.17},
  C6H12O6: {name: 'glucose', kind: 'molecule', state: 's', color: '#f1ede2', d: 1.54},
  C12H22O11: {name: 'table sugar (sucrose)', short: 'sugar', kind: 'molecule', state: 's', color: '#efe7d3', d: 1.59},
  CaCO3: {name: 'chalk (calcium carbonate)', short: 'chalk', kind: 'formula unit', state: 's', color: '#dfe3e8', d: 2.71},
  NaOH: {name: 'sodium hydroxide', kind: 'formula unit', state: 's', color: '#e4e8ee', d: 2.13},
  C8H9NO2: {name: 'paracetamol', kind: 'molecule', state: 's', color: '#edf0f4', d: 1.29},
  C2H5OH: {name: 'ethanol', kind: 'molecule', state: 'l', color: '#c9e4ee', d: .79},
  C: {name: 'carbon', kind: 'atom', state: 's', color: '#4a5160', d: 2.2},
  S: {name: 'sulfur', kind: 'atom', state: 's', color: '#f0d23c', d: 2.07},
  Mg: {name: 'magnesium', kind: 'atom', state: 's', color: '#b9c2cc', d: 1.74},
  Al: {name: 'aluminium', kind: 'atom', state: 's', color: '#c3cad3', d: 2.7},
  Fe: {name: 'iron', kind: 'atom', state: 's', color: '#8b929c', d: 7.87},
  Cu: {name: 'copper', kind: 'atom', state: 's', color: '#d08a5b', d: 8.96},
  Au: {name: 'gold', kind: 'atom', state: 's', color: '#e8bf3a', d: 19.3},
  He: {name: 'helium', kind: 'atom', state: 'g', color: '#f3dfe9'},
  CH4: {name: 'methane', kind: 'molecule', state: 'g', color: '#dfeedd'},
  O2: {name: 'oxygen', kind: 'molecule', state: 'g', color: '#d9ebf8'},
  CO2: {name: 'carbon dioxide', kind: 'molecule', state: 'g', color: '#e6e4ee'}};
export const SETS = {everyday: ['H2O', 'NaCl', 'CaCO3', 'C12H22O11'], metals: ['Al', 'Fe', 'Cu', 'Au'], gases: ['He', 'CH4', 'O2', 'CO2']};
/** All three amounts from the one that is known. `p` is the number of particles in units of 10²³. */
export function amounts(f, know, v) { const M = mr(f), n = know === 'mass' ? v / M : know === 'particles' ? v / 6.02 : v; return {M, n, mass: n * M, p: n * 6.02, count: n * NA}; }
/** Volume in cm³ at room temperature. One mole of any gas fills about 24 litres. */
export const volume = (f, n) => SUB[f].state === 'g' ? n * 24000 : n * mr(f) / SUB[f].d;
/** The calculations on the way from one amount to another, in order. */
export const route = (know, want) => know === want ? [] : know === 'moles' ? [want === 'mass' ? 'n>m' : 'n>p'] : want === 'moles' ? [know === 'mass' ? 'm>n' : 'p>n'] : know === 'mass' ? ['m>n', 'n>p'] : ['p>n', 'n>m'];
/** Standard form: std(1.204e24) → 1.204 × 10²⁴. */
export function std(x, sf = 4) { if (!(x > 0)) return '0'; let e = Math.floor(Math.log10(x)), a = Number((x / 10 ** e).toPrecision(sf)); if (a >= 10) { a /= 10; e++; } if (a < 1) { a *= 10; e--; } return `${Number(a.toPrecision(sf))} × 10${sup(e)}`; }
/** Trims an amount to something a student would write. */
export const neat = x => x >= 1000 ? round(x, 1) : x >= 1 ? round(x, 2) : Number(x.toPrecision(3));
/** Atoms of each element in one particle, or null for a single atom. */
export const inside = f => { const a = atoms(f), n = Object.values(a).reduce((s, k) => s + k, 0); return n > 1 ? {a, n} : null; };
