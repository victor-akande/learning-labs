// Reacting masses from a balanced equation. Pure chemistry, no page code.
import {mr, pretty, atoms} from '../../kit/chem.js';
import {gcd} from '../../kit/num.js';
const R = (title, left, right, note) => { const all = [...left, ...right].map(x => { const [, c, f, st, name] = x.match(/^(\d*)([A-Z][A-Za-z0-9()]*) (\w+) (.+)$/); return {c: Number(c || 1), f, st, name, M: mr(f), single: Object.keys(atoms(f)).length === 1 && Object.values(atoms(f))[0] === 1}; }); return {title, n: left.length, s: all, note}; };
/** Balanced reactions. The number of reactants comes first in every list. */
export const REACT = {
  mgo: R('Burning magnesium', ['2Mg s magnesium', 'O2 g oxygen'], ['2MgO s magnesium oxide'], 'The white ash is heavier than the metal, because oxygen from the air has joined it.'),
  water: R('Burning hydrogen', ['2H2 g hydrogen', 'O2 g oxygen'], ['2H2O l water'], 'Hydrogen is very light, so a few grams need a lot of oxygen.'),
  caco3: R('Heating limestone', ['CaCO3 s calcium carbonate'], ['CaO s calcium oxide', 'CO2 g carbon dioxide'], 'The solid gets lighter because carbon dioxide gas escapes.'),
  nh3: R('Making ammonia', ['N2 g nitrogen', '3H2 g hydrogen'], ['2NH3 g ammonia'], 'In a real factory only some of the gas turns into ammonia each time it goes round.'),
  ch4: R('Burning methane', ['CH4 g methane', '2O2 g oxygen'], ['CO2 g carbon dioxide', '2H2O l water'], 'The carbon dioxide weighs more than the fuel, because oxygen has joined the carbon.'),
  nahco3: R('Heating baking soda', ['2NaHCO3 s sodium hydrogencarbonate'], ['Na2CO3 s sodium carbonate', 'H2O g water', 'CO2 g carbon dioxide'], 'The carbon dioxide makes bubbles, so a cake rises.'),
  ethanol: R('Burning ethanol', ['C2H5OH l ethanol', '3O2 g oxygen'], ['2CO2 g carbon dioxide', '3H2O l water'], 'Some camping stoves burn a fuel that is mostly ethanol.'),
  thermite: R('Thermite', ['2Al s aluminium', 'Fe2O3 s iron(III) oxide'], ['Al2O3 s aluminium oxide', '2Fe l iron'], 'The iron comes out as a white-hot liquid.'),
  fe2o3: R('Iron from its ore', ['2Fe2O3 s iron(III) oxide', '3C s carbon'], ['4Fe l iron', '3CO2 g carbon dioxide'], 'A simple version of what happens in a blast furnace.'),
  ferment: R('Fermenting glucose', ['C6H12O6 aq glucose'], ['2C2H5OH aq ethanol', '2CO2 g carbon dioxide'], 'Yeast does this without oxygen. It also makes the bubbles in bread dough.'),
  mghcl: R('Magnesium and acid', ['Mg s magnesium', '2HCl aq hydrochloric acid'], ['MgCl2 aq magnesium chloride', 'H2 g hydrogen'], 'The mass of acid here means the hydrogen chloride only, not the water it is dissolved in.')};
/** Everything that reacts and is made when `moles` of substance number `i` reacts completely. `runs` is how many times over the equation happens. */
export function fromMoles(q, i, moles) { const runs = moles / q.s[i].c, rows = q.s.map(x => ({...x, moles: x.c * runs, mass: x.c * runs * x.M})), sum = (a, b) => rows.slice(a, b).reduce((t, r) => t + r.mass, 0); return {runs, rows, before: sum(0, q.n), after: sum(q.n)}; }
export const fromMass = (q, i, g) => fromMoles(q, i, g / q.s[i].M);
/** Two reactants with their own masses: which one runs out, what is made and what is left. One reactant always runs out by itself. */
export function limiting(q, grams) { const start = q.s.slice(0, q.n).map((x, i) => ({...x, mass: grams[i], moles: grams[i] / x.M, runs: grams[i] / x.M / x.c})), runs = Math.min(...start.map(x => x.runs)), tie = start.length > 1 && Math.abs(start[0].runs - start[1].runs) < 1e-9 * runs, k = tie || start.length < 2 ? -1 : start.findIndex(x => x.runs === runs);
  return {runs, first: k, tie, start: start.map(x => { const used = runs * x.c, left = Math.max(0, x.moles - used); return {...x, used, usedMass: used * x.M, left: left < 1e-9 ? 0 : left, leftMass: left < 1e-9 ? 0 : left * x.M}; }), made: q.s.slice(q.n).map(x => ({...x, moles: runs * x.c, mass: runs * x.c * x.M}))}; }
/** The mole ratio of two substances in its simplest form. */
export const ratio = (q, a, b) => { const x = q.s[a].c, y = q.s[b].c, g = gcd(x, y); return {x, y, sx: x / g, sy: y / g, simpler: g > 1}; };
export const equation = q => { const one = x => (x.c > 1 ? x.c : '') + pretty(x.f); return `${q.s.slice(0, q.n).map(one).join(' + ')} → ${q.s.slice(q.n).map(one).join(' + ')}`; };
/** Four significant figures: more than a school answer needs, so rounding never hides a pattern. */
export const tidy = x => x ? Number(x.toPrecision(4)) : 0;
/** Adds up a formula mass the way it is written in class: 24 + 16 = 40. */
export const sumLine = (f, table) => { const parts = Object.entries(atoms(f)); return parts.length === 1 && parts[0][1] === 1 ? `${mr(f)}` : `${parts.map(([e, n]) => n > 1 ? parts.length > 1 ? `(${n} × ${table[e]})` : `${n} × ${table[e]}` : table[e]).join(' + ')} = ${mr(f)}`; };
