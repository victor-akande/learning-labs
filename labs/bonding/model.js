import {round, gcd, sub} from '../../kit/num.js';
import {pretty, charge} from '../../kit/chem.js';

/* ---------- covalent: sharing ---------- */
/** Electrons in the outer shell of a single atom. */
export const OUTER = {H: 1, C: 4, N: 5, O: 6, Cl: 7};
export const NAME = {H: 'hydrogen', C: 'carbon', N: 'nitrogen', O: 'oxygen', Cl: 'chlorine'};
/** A full outer shell: 2 for hydrogen, 8 for the others here. */
export const full = e => e === 'H' ? 2 : 8;
/** The first atom sits in the middle (or on the left). `at` gives the direction of each partner in degrees, clockwise from the right. */
export const MOL = {
  H2: {name: 'hydrogen', a: 'H', b: 'H', at: [0], order: 1}, HCl: {name: 'hydrogen chloride', a: 'Cl', b: 'H', at: [0], order: 1}, Cl2: {name: 'chlorine', a: 'Cl', b: 'Cl', at: [0], order: 1},
  H2O: {name: 'water', a: 'O', b: 'H', at: [145, 35], order: 1}, NH3: {name: 'ammonia', a: 'N', b: 'H', at: [180, 0, 90], order: 1}, CH4: {name: 'methane', a: 'C', b: 'H', at: [180, 0, 90, 270], order: 1},
  O2: {name: 'oxygen', a: 'O', b: 'O', at: [0], order: 2}, N2: {name: 'nitrogen', a: 'N', b: 'N', at: [0], order: 3}, CO2: {name: 'carbon dioxide', a: 'C', b: 'O', at: [180, 0], order: 2}};
export const BOND = ['no bond', 'single bond', 'double bond', 'triple bond'];
/** The most pairs each bond could hold. An atom cannot share electrons that it does not have. */
export const most = id => { const m = MOL[id]; return Math.min(3, Math.floor(OUTER[m.a] / m.at.length), OUTER[m.b]); };
/** Counts outer electrons when every bond in the molecule has `p` shared pairs. Shared electrons count for both atoms. */
export function share(id, p) {
  const m = MOL[id], atom = (e, bonds) => { const own = OUTER[e], used = p * bonds, count = own + used, want = full(e); return {e, bonds, own, used, count, want, state: count === want ? 'full' : count < want ? 'short' : 'over'}; };
  const a = atom(m.a, m.at.length), b = atom(m.b, 1); return {m, a, b, bonds: m.at.length, pairs: p * m.at.length, need: m.order * m.at.length, ok: a.state === 'full' && b.state === 'full'};
}
/** How the electrons an atom keeps to itself sit in its shell: pairs and singles. Singles are used up first when it shares. */
export function kept(e, used) { const own = OUTER[e], s0 = own <= 4 ? own : 8 - own, left = own - used; return used <= s0 ? {singles: s0 - used, pairs: (own - s0) / 2} : {singles: left % 2, pairs: Math.floor(left / 2)}; }

/* ---------- ionic: transferring ---------- */
/** Metals: charge of the ion and electron arrangement. Sizes are ionic radii in nanometres × 10. */
export const METAL = {Li: {name: 'lithium', n: 1, shells: [2, 1], r: .76}, Na: {name: 'sodium', n: 1, shells: [2, 8, 1], r: 1.02}, K: {name: 'potassium', n: 1, shells: [2, 8, 8, 1], r: 1.38}, Mg: {name: 'magnesium', n: 2, shells: [2, 8, 2], r: .72}, Ca: {name: 'calcium', n: 2, shells: [2, 8, 8, 2], r: 1}, Al: {name: 'aluminium', n: 3, shells: [2, 8, 3], r: .54}};
export const NON = {F: {name: 'fluorine', ion: 'fluoride', n: 1, shells: [2, 7], r: 1.33}, Cl: {name: 'chlorine', ion: 'chloride', n: 1, shells: [2, 8, 7], r: 1.81}, Br: {name: 'bromine', ion: 'bromide', n: 1, shells: [2, 8, 18, 7], r: 1.96}, O: {name: 'oxygen', ion: 'oxide', n: 2, shells: [2, 6], r: 1.4}, S: {name: 'sulfur', ion: 'sulfide', n: 2, shells: [2, 8, 6], r: 1.84}};
/** The compounds offered, as metal-nonmetal. */
export const SALT = ['Na-Cl', 'Li-F', 'K-Br', 'Mg-O', 'Ca-S', 'Na-F', 'Li-Cl', 'Mg-Cl', 'Ca-F', 'Na-O', 'K-S', 'Li-O', 'Al-F', 'Al-O'];
export const parts = salt => { const [m, x] = salt.split('-'); return {m, x, M: METAL[m], X: NON[x]}; };
/** Simplest whole-number ratio of ions that makes the charges cancel. */
export function ratio(salt) { const {M, X} = parts(salt), g = gcd(M.n, X.n); return [X.n / g, M.n / g]; }
export const formula = salt => { const {m, x} = parts(salt), [a, b] = ratio(salt); return `${m}${a > 1 ? sub(a) : ''}${x}${b > 1 ? sub(b) : ''}`; };
export const saltName = salt => { const {M, X} = parts(salt); return `${M.name} ${X.ion}`; };
export const ion = (s, n, sign) => n ? s + charge(n, sign) : s;
/** The most electrons that have somewhere to go. */
export const room = (salt, nM, nX) => { const {M, X} = parts(salt); return Math.min(nM * M.n, nX * X.n); };
/** Moves electrons one at a time, emptying the first metal atom first and filling the first non-metal atom first. */
export function transfer(salt, nM, nX, moved) {
  const {m, x, M, X} = parts(salt), k = Math.min(moved, room(salt, nM, nX)), lost = Array.from({length: nM}, (_, i) => Math.max(0, Math.min(M.n, k - i * M.n))), gained = Array.from({length: nX}, (_, i) => Math.max(0, Math.min(X.n, k - i * X.n)));
  const metals = lost.every(v => v === M.n), nons = gained.every(v => v === X.n); return {m, x, M, X, lost, gained, moved: k, metals, nons, ok: metals && nons, left: nM * M.n - k, gaps: nX * X.n - k};
}

/* ---------- metallic ---------- */
export const SEA = {Na: {name: 'sodium', n: 1, mp: 98}, Mg: {name: 'magnesium', n: 2, mp: 650}, Al: {name: 'aluminium', n: 3, mp: 660}};

/* ---------- properties ---------- */
export const KIND = {mol: 'covalent molecular', net: 'covalent network', ion: 'ionic lattice', met: 'metallic lattice'};
/** Melting and boiling points in °C, rounded. null means above the 2000 °C the lab furnace reaches. dis: what happens when stirred into water. */
export const SUB = {
  methane: {name: 'methane', f: 'CH4', kind: 'mol', mp: -182, bp: -161, dis: false}, water: {name: 'water', f: 'H2O', kind: 'mol', mp: 0, bp: 100, dis: true}, ethanol: {name: 'ethanol (alcohol)', f: 'C2H5OH', kind: 'mol', mp: -114, bp: 78, dis: true}, iodine: {name: 'iodine', f: 'I2', kind: 'mol', mp: 114, bp: 184, dis: false},
  salt: {name: 'sodium chloride', f: 'NaCl', kind: 'ion', mp: 801, bp: 1465, dis: true}, magnesia: {name: 'magnesium oxide', f: 'MgO', kind: 'ion', mp: null, real: 2850, bp: null, dis: false},
  diamond: {name: 'diamond', f: 'C', kind: 'net', mp: null, real: 3500, bp: null, dis: false}, silica: {name: 'silicon dioxide (sand)', f: 'SiO2', kind: 'net', mp: 1710, bp: null, dis: false}, graphite: {name: 'graphite', f: 'C', kind: 'net', mp: null, real: 3600, bp: null, dis: false, free: true},
  copper: {name: 'copper', f: 'Cu', kind: 'met', mp: 1085, bp: null, dis: false}, aluminium: {name: 'aluminium', f: 'Al', kind: 'met', mp: 660, bp: null, dis: false}, mercury: {name: 'mercury', f: 'Hg', kind: 'met', mp: -39, bp: 357, dis: false},
  A: {name: 'mystery A', kind: 'ion', mp: 605, bp: 1380, dis: true, secret: 'lithium chloride'}, B: {name: 'mystery B', kind: 'net', mp: null, real: 2700, bp: null, dis: false, secret: 'silicon carbide'}, C: {name: 'mystery C', kind: 'mol', mp: 80, bp: 218, dis: false, secret: 'naphthalene'}, D: {name: 'mystery D', kind: 'met', mp: 232, bp: null, dis: false, secret: 'tin'}};
/** solid, liquid or gas at a temperature in °C. */
export const state = (s, T) => s.mp == null || T < s.mp ? 'solid' : s.bp == null || T < s.bp ? 'liquid' : 'gas';
/** What carries the current: 'electrons', 'ions' or null. how is 'heat' (on its own) or 'water' (stirred into water). */
export function carrier(s, T, how) {
  if (how === 'water') return s.kind === 'ion' && s.dis ? 'ions' : null; const k = state(s, T);
  return k === 'gas' ? null : s.kind === 'met' || s.free ? 'electrons' : s.kind === 'ion' && k === 'liquid' ? 'ions' : null;
}
/** Which structure fits the evidence: melting point in °C, and whether it conducts as a solid and as a liquid. */
export const deduce = ({mp, solid, liquid}) => solid ? 'met' : liquid ? 'ion' : mp > 1000 ? 'net' : 'mol';
export const tidyT = T => round(T, 0) < 0 ? `−${Math.abs(round(T, 0))}` : String(round(T, 0));
export {pretty};
