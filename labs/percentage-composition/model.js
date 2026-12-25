// Percentage composition by mass. Pure chemistry, no page code.
import {AR, atoms, mr} from '../../kit/chem.js';
/** Compounds in the picker. `main` is the element people usually ask about. `kind` groups them. */
export const CMP = {
  nh4no3: {f: 'NH4NO3', name: 'Ammonium nitrate', main: 'N', kind: 'fert', use: 'A common fertiliser. Plants need nitrogen to make proteins.'},
  urea: {f: 'CO(NH2)2', name: 'Urea', main: 'N', kind: 'fert', use: 'Nearly half of urea is nitrogen, so farmers have less to carry.'},
  amsul: {f: '(NH4)2SO4', name: 'Ammonium sulfate', main: 'N', kind: 'fert', use: 'Often used on lawns. It gives plants sulfur as well as nitrogen.'},
  dap: {f: '(NH4)2HPO4', name: 'Diammonium phosphate', main: 'N', kind: 'fert', use: 'A fertiliser that gives plants phosphorus as well as nitrogen.'},
  canit: {f: 'Ca(NO3)2', name: 'Calcium nitrate', main: 'N', kind: 'fert', use: 'A fertiliser that gives plants calcium as well as nitrogen.'},
  kno3: {f: 'KNO3', name: 'Potassium nitrate', main: 'N', kind: 'fert', use: 'A fertiliser that gives plants more potassium than nitrogen.'},
  fe2o3: {f: 'Fe2O3', name: 'Haematite, iron(III) oxide', main: 'Fe', kind: 'ore', use: 'An ore of iron. Real rock also holds sand and clay, so it has less iron than this.'},
  fe3o4: {f: 'Fe3O4', name: 'Magnetite', main: 'Fe', kind: 'ore', use: 'A magnetic ore of iron. Real rock also holds other minerals, so it has less iron than this.'},
  al2o3: {f: 'Al2O3', name: 'Aluminium oxide', main: 'Al', kind: 'ore', use: 'The useful part of bauxite, the main ore of aluminium.'},
  cufes2: {f: 'CuFeS2', name: 'Chalcopyrite', main: 'Cu', kind: 'ore', use: 'A common ore of copper. Most of the rock around it is waste, so a real mine gets far less copper.'},
  pbs: {f: 'PbS', name: 'Galena, lead(II) sulfide', main: 'Pb', kind: 'ore', use: 'The main ore of lead. One lead atom is much heavier than one sulfur atom.'},
  caco3: {f: 'CaCO3', name: 'Calcium carbonate', main: 'Ca', kind: 'med', use: 'Used in calcium tablets and some indigestion tablets. Chalk and limestone are mostly this too.'},
  mgoh2: {f: 'Mg(OH)2', name: 'Magnesium hydroxide', main: 'Mg', kind: 'med', use: 'Used in some indigestion remedies, because it neutralises stomach acid.'},
  feso4: {f: 'FeSO4', name: 'Iron(II) sulfate', main: 'Fe', kind: 'med', use: 'Used in iron tablets. Real tablets hold some water as well, so they have a little less iron than this.'},
  aspirin: {f: 'C9H8O4', name: 'Aspirin', main: 'C', kind: 'med', use: 'There are nearly as many hydrogen atoms as carbon atoms, but they add very little mass.'},
  para: {f: 'C8H9NO2', name: 'Paracetamol', main: 'C', kind: 'med', use: 'Hydrogen has the most atoms here and the smallest share of the mass.'},
  h2o: {f: 'H2O', name: 'Water', main: 'H', kind: 'day', use: 'Two out of three atoms are hydrogen, but they are very light.'},
  co2: {f: 'CO2', name: 'Carbon dioxide', main: 'O', kind: 'day', use: 'The gas we breathe out and the gas in fizzy drinks.'},
  ch4: {f: 'CH4', name: 'Methane', main: 'H', kind: 'day', use: 'Natural gas is mostly methane. Four out of five atoms are hydrogen, but they are very light.'},
  nacl: {f: 'NaCl', name: 'Table salt', main: 'Na', kind: 'day', use: 'Food labels may list salt or sodium. Sodium is only part of the salt.'},
  nahco3: {f: 'NaHCO3', name: 'Baking soda', main: 'Na', kind: 'day', use: 'Sodium hydrogencarbonate. It helps cakes to rise.'},
  c6h12o6: {f: 'C6H12O6', name: 'Glucose', main: 'C', kind: 'day', use: 'Half of the atoms are hydrogen, but over half of the mass is oxygen.'},
  sio2: {f: 'SiO2', name: 'Sand, silicon dioxide', main: 'Si', kind: 'day', use: 'Most sand is this. More than half of its mass is oxygen.'},
  so2: {f: 'SO2', name: 'Sulfur dioxide', main: 'S', kind: 'day', use: 'Used to preserve dried fruit. One sulfur atom weighs the same as two oxygen atoms.'},
  naf: {f: 'NaF', name: 'Sodium fluoride', main: 'F', kind: 'day', use: 'Used in many toothpastes to protect teeth.'}};
/** Every element in a formula, in the order it is written: atoms, Ar, mass in the formula and share of the total. */
export function parts(f) { const a = atoms(f), M = mr(f), all = Object.values(a).reduce((x, y) => x + y, 0); return {M, all, rows: Object.entries(a).map(([e, n]) => ({e, n, A: AR[e], mass: n * AR[e], share: n * AR[e] / M, count: n / all}))}; }
/** The rows with the element people ask about first. The buttons use this order. */
export const ordered = c => { const r = parts(c.f).rows; return [...r.filter(x => x.e === c.main), ...r.filter(x => x.e !== c.main)]; };
/** What a bag of fertiliser gives: nitrogen in the bag, nitrogen for each £1 and the cost of 1 kg of nitrogen. */
export function bag(f, kg, price) { const s = parts(f).rows.find(x => x.e === 'N').share, n = s * kg; return {share: s, n, perPound: n * 1000 / price, perKg: price / n}; }
/** Which of two bags is better value. 0 means there is nothing between them. */
export const better = (a, b) => Math.abs(a.perPound - b.perPound) < 5e-4 * a.perPound ? 0 : a.perPound > b.perPound ? 1 : 2;
/** The formula mass written out the way it is done in class. */
export function sumLine(f) { const {M, rows} = parts(f), many = rows.length > 1, a = rows.map(r => r.n > 1 ? many ? `(${r.n} × ${r.A})` : `${r.n} × ${r.A}` : `${r.A}`).join(' + '), b = rows.map(r => r.mass).join(' + '); return a === b ? `${a} = ${M}` : `${a}\n= ${b} = ${M}`; }
export const one = x => Math.round(x * 1000) / 10;
export const exact = share => Math.abs(share * 100 - one(share)) < 1e-9;
export const tidy = x => x ? Number(x.toPrecision(4)) : 0;
