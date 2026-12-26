import DATA from './data.js';
import {round, gcd} from '../../kit/num.js';
import {AR, atoms, charge, pretty} from '../../kit/chem.js';
/** Rounded to the nearest 0.5, the way a school data booklet prints it. Unstable elements show the mass number of a long-lived isotope. */
const booklet = (sym, mass, unstable) => unstable ? mass : AR[sym] ?? Math.round(mass * 2) / 2;
export const ELEMENTS = DATA.map(([sym, name, mass, unstable, type, col, period, shells, melt, boil, density, gas, en, radius, ionise, year, isotopes, look, use, origin], i) => ({z: i + 1, sym, name, mass, unstable: !!unstable, ar: booklet(sym, mass, unstable), type, col, period, shells, melt, boil, density, gas: !!gas, en, radius, ionise, year, isotopes, look, use, origin}));
export const BY = Object.fromEntries(ELEMENTS.map(e => [e.sym, e]));
export const TYPES = {alkali: 'Alkali metals', earth: 'Alkaline earth metals', transition: 'Transition metals', lanth: 'Lanthanides', actin: 'Actinides', metal: 'Other metals', metalloid: 'Metalloids', nonmetal: 'Other non-metals', halogen: 'Halogens', noble: 'Noble gases', unknown: 'Not yet known'};
export const METALS = new Set(['alkali', 'earth', 'transition', 'lanth', 'actin', 'metal']);
/** Where an element sits: [column 1 to 18, row 1 to 9]. Rows 8 and 9 are the two strips at the bottom. */
export const place = e => e.type === 'lanth' ? [e.z - 57 + 3, 8] : e.type === 'actin' ? [e.z - 89 + 3, 9] : [e.col, e.period];
/** School group: 1 to 7 and 0. Transition metals have none, and neither does hydrogen. */
export const school = e => e.z === 1 ? null : e.col === 18 ? 0 : e.col === 1 || e.col === 2 ? e.col : e.col >= 13 ? e.col - 10 : null;
/** Solid, liquid or gas at a temperature in °C and normal pressure. Null when nobody has measured it. */
export function state(e, t) {
  if (e.z > 99) return null; if (e.z === 2) return t >= e.boil ? 'gas' : 'liquid';
  if (e.melt == null) return e.boil == null ? null : t >= e.boil ? 'gas' : 'solid';
  return t < e.melt ? 'solid' : e.boil == null || t < e.boil ? 'liquid' : 'gas';
}
/** The simple ion an element forms, as a signed charge, or 0 when it does not form one in school chemistry. */
export function ion(e) {
  if (e.z === 1) return 1; if (e.sym === 'Be' || e.z > 88 || ['Po', 'At', 'Te', 'As', 'Fr'].includes(e.sym)) return 0; if (e.sym === 'Al') return 3;
  if (e.col === 1) return 1; if (e.col === 2) return 2; if (e.col === 17) return -1; if (e.col === 16) return -2; if (e.sym === 'N' || e.sym === 'P') return -3; return 0;
}
/** Electrons per shell once the ion has formed. */
export function ionShells(e) { const q = ion(e), s = [...e.shells]; s[s.length - 1] -= q; if (!s.at(-1)) s.pop(); return s; }
/** The commonest natural isotope, or the usual mass number of an unstable element. */
export const commonest = e => e.isotopes.length ? e.isotopes.reduce((a, b) => b[1] > a[1] ? b : a)[0] : Math.round(e.mass);
/** Weighted mean of mass numbers: Σ(mass number × share) ÷ Σ share. */
export const meanMass = list => list.reduce((t, [a, p]) => t + a * p, 0) / list.reduce((t, x) => t + x[1], 0);
/** The natural isotopes as [mass number, %]. With exactly two, the share of the lighter one can be changed. */
export const shares = (e, share) => { const l = e.isotopes; return l.length === 2 ? [[l[0][0], share], [l[1][0], round(100 - share, 2)]] : l; };
/** The elements in the same column (`group`) or row (`period`) as this one, in order. */
export function line(e, along) { const [c, r] = place(e); if (along === 'period') return ELEMENTS.filter(x => x.period === e.period); return r > 7 ? ELEMENTS.filter(x => x.type === e.type) : ELEMENTS.filter(x => { const p = place(x); return p[0] === c && p[1] <= 7 && (x.z > 1 || e.z === 1); }); }
/** How a property changes from this element to the next one down the group or across the period: 1, −1, 0, or null when it cannot be told. */
export function nextStep(e, along, k) { const l = line(e, along), to = l[l.indexOf(e) + 1]; if (!to || value(to, k) == null || value(e, k) == null) return null; return {to, way: Math.sign(value(to, k) - value(e, k))}; }
/** Relative formula mass broken into one row per element. Null when the formula cannot be read. */
export function formula(f) {
  const a = atoms(String(f).replace(/\s/g, '')); if (!a) return null; const rows = Object.entries(a).map(([sym, n]) => ({sym, n, e: BY[sym]})); if (rows.some(r => !r.e)) return {unknown: rows.filter(r => !r.e).map(r => r.sym)};
  return {rows, total: round(rows.reduce((t, r) => t + r.n * r.e.ar, 0), 2), count: rows.reduce((t, r) => t + r.n, 0)};
}
/** What two elements make by passing electrons across: a main-group metal with a non-metal. Null when school rules do not predict a simple ionic compound. */
export function react(a, b) {
  const [m, n] = METALS.has(a.type) ? [a, b] : [b, a], p = ion(m), q = -ion(n);
  if (!METALS.has(m.type) || METALS.has(n.type) || p <= 0 || q <= 0 || n.z === 1) return null;
  if (q === 3 && !(n.sym === 'N' && ['Li', 'Mg', 'Ca', 'Sr', 'Ba'].includes(m.sym))) return null;
  if (m.sym === 'Al' && !['O', 'F'].includes(n.sym)) return null;
  const g = gcd(p, q), x = q / g, y = p / g; return {metal: m, non: n, p, q, x, y, formula: pretty(m.sym + (x > 1 ? x : '') + n.sym + (y > 1 ? y : '')), ions: [m.sym + charge(p, 1), n.sym + charge(q, -1)]};
}
/** The properties students can colour and plot. */
export const PROPS = {melt: ['Melting point', '°C'], boil: ['Boiling point', '°C'], density: ['Density', 'g/cm³'], en: ['Electronegativity', ''], radius: ['Atomic radius', 'pm'], ionise: ['First ionisation energy', 'kJ mol⁻¹']};
/** A property value for colouring and plotting. Gas densities are stored per litre, so they are changed to g/cm³ here. */
export const value = (e, k) => k === 'density' && e.gas && e.density != null ? e.density / 1000 : e[k];
/** Is an element a transition metal, lanthanide or actinide? Their outer shells do not follow the simple group rule. */
export const middle = e => ['transition', 'lanth', 'actin', 'unknown'].includes(e.type) && !(e.col >= 13);
