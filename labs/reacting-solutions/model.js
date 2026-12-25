import {mr} from '../../kit/chem.js'; import {round} from '../../kit/num.js';
/** Titrations. n is the big number in the balanced equation. */
export const PAIR = {
  hcl: {name: 'sodium hydroxide + hydrochloric acid', eq: 'NaOH + HCl → NaCl + H₂O', acid: ['HCl', 1, 'hydrochloric acid'], base: ['NaOH', 1, 'sodium hydroxide']},
  koh: {name: 'potassium hydroxide + nitric acid', eq: 'KOH + HNO₃ → KNO₃ + H₂O', acid: ['HNO3', 1, 'nitric acid'], base: ['KOH', 1, 'potassium hydroxide']},
  h2so4: {name: 'sodium hydroxide + sulfuric acid', eq: 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O', acid: ['H2SO4', 1, 'sulfuric acid'], base: ['NaOH', 2, 'sodium hydroxide']},
  na2co3: {name: 'sodium carbonate + hydrochloric acid', eq: 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂', acid: ['HCl', 2, 'hydrochloric acid'], base: ['Na2CO3', 1, 'sodium carbonate'], best: 'orange'},
  vinegar: {name: 'sodium hydroxide + ethanoic acid (in vinegar)', eq: 'CH₃COOH + NaOH → CH₃COONa + H₂O', acid: ['CH3COOH', 1, 'ethanoic acid'], base: ['NaOH', 1, 'sodium hydroxide'], best: 'phph'}};
/** A solid with an acid. Each entry is [formula, big number, name]. */
export const SOLID = {
  mg: {name: 'magnesium + hydrochloric acid', eq: 'Mg + 2HCl → MgCl₂ + H₂', solid: ['Mg', 1, 'magnesium'], acid: ['HCl', 2, 'hydrochloric acid'], salt: ['MgCl2', 1, 'magnesium chloride'], gas: 'hydrogen', hex: '#aab4c1'},
  zn: {name: 'zinc + sulfuric acid', eq: 'Zn + H₂SO₄ → ZnSO₄ + H₂', solid: ['Zn', 1, 'zinc'], acid: ['H2SO4', 1, 'sulfuric acid'], salt: ['ZnSO4', 1, 'zinc sulfate'], gas: 'hydrogen', hex: '#8792a5'},
  caco3: {name: 'calcium carbonate + hydrochloric acid', eq: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', solid: ['CaCO3', 1, 'calcium carbonate'], acid: ['HCl', 2, 'hydrochloric acid'], salt: ['CaCl2', 1, 'calcium chloride'], gas: 'carbon dioxide', hex: '#efe7d3'},
  cuo: {name: 'copper(II) oxide + sulfuric acid', eq: 'CuO + H₂SO₄ → CuSO₄ + H₂O', solid: ['CuO', 1, 'copper(II) oxide'], acid: ['H2SO4', 1, 'sulfuric acid'], salt: ['CuSO4', 1, 'copper(II) sulfate'], hex: '#1f2126', turns: '#2f86e0'},
  mgo: {name: 'magnesium oxide + hydrochloric acid', eq: 'MgO + 2HCl → MgCl₂ + H₂O', solid: ['MgO', 1, 'magnesium oxide'], acid: ['HCl', 2, 'hydrochloric acid'], salt: ['MgCl2', 1, 'magnesium chloride'], hex: '#f7f8fa'},
  soda: {name: 'baking soda + sulfuric acid', eq: '2NaHCO₃ + H₂SO₄ → Na₂SO₄ + 2H₂O + 2CO₂', solid: ['NaHCO3', 2, 'sodium hydrogencarbonate'], acid: ['H2SO4', 1, 'sulfuric acid'], salt: ['Na2SO4', 1, 'sodium sulfate'], gas: 'carbon dioxide', hex: '#fbfbfd'}};
/** Hidden concentrations for the mystery samples, in mol per litre. */
export const SAMPLES = [.084, .062, .096, .051, .073, .088, .045, .068, .079, .057];
/** q = {rx, flask: 'base' or 'acid', cF, vF, cB}: concentrations in mol per litre, volumes in cm³. F is in the flask, B is in the burette. */
export function titration(q) { const p = PAIR[q.rx], F = p[q.flask], B = p[q.flask === 'base' ? 'acid' : 'base'], nF = q.cF * q.vF / 1000, nB = nF * B[1] / F[1]; return {p, F, B, nF, nB, need: nB / q.cB * 1000}; }
/** pH of the mixture once v cm³ has run in. Solves the charge balance, so weak acids and carbonate behave properly. */
export function pH(q, v) { const {F, B} = titration(q), L = (q.vF + v) / 1000, f = q.cF * q.vF / 1000 / L, b = q.cB * v / 1000 / L, amount = {[F[0]]: f, [B[0]]: b}, a = k => amount[k] || 0, plus = a('NaOH') + a('KOH') + 2 * a('Na2CO3'), minus = a('HCl') + a('HNO3') + 2 * a('H2SO4');
  const left = p => { const h = 10 ** -p, c = a('Na2CO3'), k1 = 4.3e-7, k2 = 4.7e-11, d = h * h + k1 * h + k1 * k2; return plus + h - 1e-14 / h - minus - a('CH3COOH') * 1.74e-5 / (1.74e-5 + h) - c * (k1 * h + 2 * k1 * k2) / d; };
  let lo = -1, hi = 15; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (left(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const RAINBOW = [[1, '#e0342b', 'red'], [3, '#ee6a24', 'orange'], [5, '#f2c230', 'yellow'], [7, '#3fa34d', 'green'], [9, '#2f7f9e', 'blue-green'], [11, '#2f55b5', 'blue'], [13, '#5b2f98', 'purple']];
/** Indicators. turn is the pH at which a student sees the change. */
export const INDICATOR = {phph: {name: 'phenolphthalein', turn: 8.2, base: 'pink', acid: 'colourless'}, orange: {name: 'methyl orange', turn: 4, base: 'yellow', acid: 'red'}, universal: {name: 'universal indicator', turn: 7, base: 'blue or purple', acid: 'red or orange'}};
/** What the flask looks like: a word, a colour and how strong it is (0 to 1). */
export function look(ind, p) { if (ind === 'phph') { const f = 1 / (1 + 10 ** (1.4 * (9 - p))); return {word: p < 8.2 ? 'colourless' : f < .5 ? 'pale pink' : 'pink', hex: mix('#e4f0fb', '#ee3f97', Math.min(1, f * 1.1)), strong: .12 + .6 * f}; }
  if (ind === 'orange') { const f = 1 / (1 + 10 ** (3.7 - p)); return {word: p < 3.2 ? 'red' : p < 4.4 ? 'orange' : 'yellow', hex: f < .5 ? mix('#e2402f', '#f08a24', f * 2) : mix('#f08a24', '#f4cf3a', f * 2 - 1), strong: .62}; }
  let i = 0; while (i < RAINBOW.length - 2 && p > RAINBOW[i + 1][0]) i++; const [a, b] = [RAINBOW[i], RAINBOW[i + 1]], t = Math.min(1, Math.max(0, (p - a[0]) / 2)); return {word: (t < .5 ? a : b)[2], hex: mix(a[1], b[1], t), strong: .62}; }
/** The first burette drop (0.05 cm³ steps) at which the indicator changes. Null when it never does. */
export function endPoint(q, ind) { const {need} = titration(q), turn = INDICATOR[ind].turn, down = q.flask === 'base', past = v => down ? pH(q, v) <= turn : pH(q, v) >= turn; let lo = 0, hi = Math.ceil(need * 20 * 5) + 400; if (past(0)) return 0; if (!past(hi / 20)) return null; while (hi - lo > 1) { const m = lo + hi >> 1; if (past(m / 20)) hi = m; else lo = m; } return round(hi / 20, 2); }
/** Solid with solution. find is 'mass', 'volume' or 'product'. Amounts in g, cm³ and mol per litre. */
export function solidSum({rx, find, cA, vA, mS}) { const p = SOLID[rx], M = mr(p.solid[0]), P = mr(p.salt[0]);
  if (find === 'volume') { const known = mS / M, want = known * p.acid[1] / p.solid[1]; return {p, M, P, known, want, K: p.solid, W: p.acid, answer: want / cA * 1000, unit: 'cm³'}; }
  const known = cA * vA / 1000, W = find === 'mass' ? p.solid : p.salt, want = known * W[1] / p.acid[1]; return {p, M, P, known, want, K: p.acid, W, answer: want * mr(W[0]), unit: 'g'}; }
