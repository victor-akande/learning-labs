// Chemistry helpers with no page code: relative atomic masses, formulae and ions.
import {round} from './num.js';
/** Relative atomic masses rounded the way school data booklets round them. Mg is 24, as used in class. */
export const AR = {H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Sc: 45, Ti: 48, V: 51, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 58.5, Cu: 63.5, Zn: 65.5, Ga: 69.5, Ge: 72.5, As: 75, Se: 79, Br: 80, Kr: 84, Rb: 85.5, Sr: 87.5, Ag: 108, Cd: 112.5, Sn: 118.5, I: 127, Xe: 131.5, Ba: 137.5, Pt: 195, Au: 197, Hg: 200.5, Pb: 207};
/** Counts atoms: atoms('Ca(OH)2') → {Ca: 1, O: 2, H: 2}. Returns null when the formula cannot be read. */
export function atoms(f) {
  const s = String(f).replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)); let i = 0;
  const num = () => { let n = ''; while (/\d/.test(s[i] || '')) n += s[i++]; return n ? Number(n) : 1; };
  const group = depth => { const out = {}, add = (o, k) => { for (const e in o) out[e] = (out[e] || 0) + o[e] * k; };
    while (i < s.length) { if (s[i] === '(') { i++; const g = group(depth + 1); if (!g || s[i] !== ')') return null; i++; const k = num(); if (!k) return null; add(g, k); } else if (s[i] === ')') return depth ? out : null; else { const m = s.slice(i).match(/^[A-Z][a-z]?/); if (!m) return null; i += m[0].length; const k = num(); if (!k) return null; add({[m[0]]: 1}, k); } } return depth ? null : out; };
  const r = group(0); return r && Object.keys(r).length ? r : null;
}
/** Relative formula mass. NaN when an element is missing from the table. */
export const mr = (f, table = AR) => { const a = atoms(f); return a ? round(Object.entries(a).reduce((t, [e, n]) => t + table[e] * n, 0), 4) : NaN; };
/** Small numbers written properly: pretty('Ca(OH)2') → Ca(OH)₂. */
export const pretty = f => String(f).replace(/([A-Za-z)])(\d+)/g, (_, before, d) => before + [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
/** Ions: formula, charge, name. Ones with more than one atom need brackets when there are two or more. */
export const CATIONS = {Na: [1, 'sodium'], K: [1, 'potassium'], Li: [1, 'lithium'], Ag: [1, 'silver(I)'], NH4: [1, 'ammonium'], Mg: [2, 'magnesium'], Ca: [2, 'calcium'], Ba: [2, 'barium'], Zn: [2, 'zinc'], Cu: [2, 'copper(II)'], Fe2: [2, 'iron(II)', 'Fe'], Fe3: [3, 'iron(III)', 'Fe'], Al: [3, 'aluminium']};
export const ANIONS = {Cl: [1, 'chloride'], Br: [1, 'bromide'], I: [1, 'iodide'], F: [1, 'fluoride'], OH: [1, 'hydroxide'], NO3: [1, 'nitrate'], HCO3: [1, 'hydrogencarbonate'], O: [2, 'oxide'], S: [2, 'sulfide'], CO3: [2, 'carbonate'], SO4: [2, 'sulfate'], N: [3, 'nitride'], PO4: [3, 'phosphate']};
/** Charge as printed: charge(2, 1) → ²⁺, charge(1, -1) → ⁻. */
export const charge = (n, sign) => (n > 1 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[n] : '') + (sign > 0 ? '⁺' : '⁻');
/** Colours used for atoms in every chemistry lab, close to the usual model-kit colours. Always print the symbol too. */
export const ATOM = {H: '#f2f4f7', C: '#3a3f4a', N: '#3b6fe0', O: '#d9302c', F: '#8fce3a', Na: '#a067e0', Mg: '#4f9e3a', Al: '#9aa3ad', Si: '#c9a26b', P: '#e58a1f', S: '#e6c21f', Cl: '#2fae4a', K: '#7b45c4', Ca: '#5fae7d', Fe: '#c0632a', Cu: '#c47a45', Zn: '#7f8fb0', Br: '#99312a', Ag: '#b9c0c9', I: '#6b2fa0', Ba: '#3f8f4d', Li: '#c77ee0', Pb: '#5b6470'};
