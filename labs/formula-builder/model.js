// Formulae from charges and valencies. Pure chemistry, no page code.
import {CATIONS, ANIONS, atoms, mr, AR, charge} from '../../kit/chem.js';
import {gcd, lcm, round} from '../../kit/num.js';
/** Most charge units one side of the picture can hold. Every formula made from charges 1 to 3 balances by 6. */
export const TRACK = 6;
/** One ion: symbol, size of its charge, name, whether it is a group of atoms, and how it is printed. */
export function ion(key, sign) { const [c, name, sym = key] = (sign > 0 ? CATIONS : ANIONS)[key]; return {key, sym, c, name, group: Object.keys(atoms(sym)).length > 1, label: sym.replace(/\d+/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) + charge(c, sign)}; }
const part = (i, n) => n === 1 ? i.sym : (i.group ? `(${i.sym})` : i.sym) + n;
/** The neutral compound of two ions, with the cross-over numbers before cancelling. */
export function ionic(cat, an) {
  const p = ion(cat, 1), q = ion(an, -1), total = lcm(p.c, q.c), np = total / p.c, nq = total / q.c, formula = part(p, np) + part(q, nq);
  return {p, q, np, nq, total, formula, name: `${p.name} ${q.name}`, swapped: [q.c, p.c], hcf: gcd(p.c, q.c), brackets: (p.group && np > 1) || (q.group && nq > 1), mr: mr(formula)};
}
/** How a student's own numbers of ions are doing. */
export function tally(cat, an, np, nq) { const k = ionic(cat, an), plus = np * k.p.c, minus = nq * k.q.c, net = plus - minus; return {plus, minus, net, balanced: !net, simplest: !net && np === k.np}; }
/** Atoms of one formula in the order they are written, with their share of the formula mass. */
export function massRows(f) { return Object.entries(atoms(f)).map(([e, n]) => ({e, n, ar: AR[e], mass: round(AR[e] * n, 4)})); }
export const VALENCY = {H: 1, F: 1, Cl: 1, O: 2, S: 2, N: 3, P: 3, C: 4};
export const NAME = {H: 'hydrogen', F: 'fluorine', Cl: 'chlorine', O: 'oxygen', S: 'sulfur', N: 'nitrogen', P: 'phosphorus', C: 'carbon'};
/** Two non-metals. `mid` is drawn in the middle and `add` joins on. `first` is written first. Every one of these follows the valency rule. */
export const COVALENT = {
  H2O: {name: 'water', mid: 'O', add: 'H', first: 'H', use: 'About 60% of your body is water.'},
  HCl: {name: 'hydrogen chloride', mid: 'Cl', add: 'H', first: 'H', use: 'Dissolved in water it is hydrochloric acid, the acid in your stomach.'},
  H2S: {name: 'hydrogen sulfide', mid: 'S', add: 'H', first: 'H', use: 'This poisonous gas smells of rotten eggs.'},
  NH3: {name: 'ammonia', mid: 'N', add: 'H', first: 'N', use: 'Most ammonia is made into fertiliser.'},
  CH4: {name: 'methane', mid: 'C', add: 'H', first: 'C', use: 'Methane is the main gas in a gas cooker or boiler.'},
  CO2: {name: 'carbon dioxide', mid: 'C', add: 'O', first: 'C', use: 'You breathe it out, and it makes the bubbles in fizzy drinks.'},
  CCl4: {name: 'tetrachloromethane', mid: 'C', add: 'Cl', first: 'C', use: 'It was once used for dry cleaning, but it harms the liver and the ozone layer.'},
  PCl3: {name: 'phosphorus trichloride', mid: 'P', add: 'Cl', first: 'P', use: 'Factories use it to make other chemicals, such as flame retardants.'},
  NF3: {name: 'nitrogen trifluoride', mid: 'N', add: 'F', first: 'N', use: 'It is used to clean equipment in factories that make screens and chips.'},
  CS2: {name: 'carbon disulfide', mid: 'C', add: 'S', first: 'C', use: 'It is used in making rayon, a fabric for clothes.'}};
/** Works out a covalent compound: how many atoms join on, and the numbers for the swap. */
export function covalent(f) {
  const c = COVALENT[f], second = c.first === c.mid ? c.add : c.mid, v = VALENCY[c.mid], u = VALENCY[c.add];
  return {f, ...c, mr: mr(f), second, v, u, need: v / u, swapped: [VALENCY[second], VALENCY[c.first]], hcf: gcd(v, u)};
}
/** Where you may have met the compound. */
export const USE = {NaCl: 'It is table salt, and the rock salt spread on icy roads.', NaF: 'It is used in many toothpastes to protect your teeth.', NaOH: 'It is in many drain cleaners and is very corrosive.', NaHCO3: 'It is baking soda, which makes cakes rise.', Na2CO3: 'It is washing soda, and it is used to make glass.', NaNO3: 'It is used as a fertiliser.', KCl: 'It is mixed into low-sodium salt for cooking.', KNO3: 'It is used in fertiliser and in fireworks.', KI: 'Tiny amounts are added to some table salt so people get enough iodine.', KOH: 'It is the alkali in alkaline batteries.', K2CO3: 'It is used to make some kinds of glass and soap.', Li2CO3: 'It is a raw material for the batteries in phones and electric cars.', AgNO3: 'Chemists use its solution to test for chloride ions.', AgCl: 'It is the white solid you see in the test for chloride ions.', Ag2S: 'It is the dark tarnish on silver jewellery.', Ag2O: 'It is used in the small button batteries in some watches.', Mg3N2: 'A little of it forms when magnesium burns in air.', AgBr: 'Light turns it dark, so it was used in camera film.', NH4NO3: 'It is a common fertiliser.', '(NH4)2SO4': 'It is a common fertiliser, also used on lawns.', NH4Cl: 'It is used in some dry batteries.', MgO: 'It does not melt until nearly 3,000 °C, so it lines furnaces.', 'Mg(OH)2': 'It is in some indigestion medicines.', MgSO4: 'With water in its crystals it is Epsom salts, used in baths.', MgCl2: 'It is found in sea water.', CaCO3: 'It is chalk, limestone and marble.', CaO: 'It is quicklime, used to make cement.', 'Ca(OH)2': 'Its solution is limewater, the test for carbon dioxide.', CaCl2: 'It is used to melt ice and to dry the air in damp rooms.', CaSO4: 'With water in its crystals it is gypsum, used to make plaster.', CaF2: 'It is the mineral fluorite.', 'Ca3(PO4)2': 'It is similar to the main mineral in bones and teeth.', 'Ca(HCO3)2': 'It is only found dissolved in water, where it makes water hard.', BaSO4: 'Hospital patients swallow it before some X-rays. It does not dissolve, so it is not absorbed.', ZnO: 'It is in many sun creams.', ZnCO3: 'It is the mineral smithsonite, an ore of zinc.', ZnS: 'It is the main ore of zinc.', CuO: 'It is a black powder often used to make copper salts.', CuSO4: 'With water in its crystals it is bright blue.', CuCO3: 'You may have heated this green powder in class. It leaves black copper(II) oxide.', FeSO4: 'It is in many iron tablets.', FeS: 'It is made by heating iron with sulfur.', Fe2O3: 'It is the main compound in iron ore, and rust is a damp form of it.', FeCl3: 'It is used to etch copper circuit boards.', 'Fe(OH)3': 'It is the rusty-brown solid you get from iron(III) ions and an alkali.', 'Fe(OH)2': 'It is a green solid that slowly turns brown in air.', 'Cu(OH)2': 'It is the blue solid you get from copper(II) ions and an alkali.', Al2O3: 'It is the hard grit on some sandpaper, and aluminium is made from it.', 'Al2(SO4)3': 'It is used to help clean drinking water.', 'Al(OH)3': 'It is in some indigestion medicines.'};
const ODD = [[/^(Al|Fe3)$/, /^(CO3|HCO3)$/, 'The charges do give this formula, but the compound is too unstable to exist in a bottle.'], [/^(Li|Mg|Ca|Ba|Zn|Cu|Fe2|Ag)$/, /^HCO3$/, 'This one is not found as a dry solid. At best it exists in solution.'], [/^NH4$/, /^(O|N)$/, 'The charges do give this formula, but the compound does not exist. The ammonium ion breaks down.'], [/^NH4$/, /^OH$/, 'This is a name sometimes used for ammonia dissolved in water. It is not a solid you can collect.'], [/^Ag$/, /^(OH|N)$/, 'This compound is very unstable, so you will not find it in a school.'], [/^(Na|K)$/, /^N$/, 'This compound is very unstable, so you will not find it in a school.'], [/^Cu$/, /^(I|N)$/, 'The charges do give this formula, but copper(II) ions do not form a stable compound with this ion.'], [/^Fe3$/, /^(I|N|S)$/, 'The charges do give this formula, but this compound is very hard to make because it breaks down.'], [/^Fe2$/, /^N$/, 'The charges do give this formula. Real compounds of iron and nitrogen have other formulae.']];
/** A plain warning for pairs that balance on paper but are not real, stable compounds. */
export const odd = (cat, an) => ODD.find(([a, b]) => a.test(cat) && b.test(an))?.[2] || '';
