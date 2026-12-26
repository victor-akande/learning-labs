import {AR, atoms, mr, pretty} from '../../kit/chem.js';
const TET = 109.47, rad = Math.PI / 180;
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const len = a => Math.hypot(...a);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Angle a–b–c in degrees. */
export const angle = (a, b, c) => { const u = unit(add(a, b, -1)), v = unit(add(c, b, -1)); return Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) / rad; };

/** Position of an atom bonded to c at length r, with angle b–c–new and twist a–b–c–new (0 is the same side as a). */
function next(c, r, b, deg, a, twist) {
  const x = unit(add(c, b, -1)); let n = cross(add(b, a, -1), x); if (len(n) < 1e-6) n = Math.abs(x[1]) < .9 ? cross([0, 1, 0], x) : cross([1, 0, 0], x);
  const z = unit(n), y = cross(z, x), s = Math.sin(deg * rad), q = -Math.cos(deg * rad), u = s * Math.cos(twist * rad), v = s * Math.sin(twist * rad);
  return [0, 1, 2].map(i => c[i] + r * (q * x[i] + u * y[i] + v * z[i]));
}
/** Builds a molecule from rows [element, bonded to, length, angle atom, angle, twist atom, twist, bond order]. Lengths are in ångströms (1 Å = 0.1 nm). */
function build(rows) {
  const p = [], el = [], bonds = [];
  rows.forEach(([e, c, r, b, deg, a, twist = 180, order = 1], i) => { el.push(e);
    p.push(c == null ? [0, 0, 0] : b == null ? [r, 0, 0] : next(p[c], r, p[b], deg, a == null ? add(p[b], [0, 1, 0]) : p[a], twist)); if (c != null) bonds.push([c, i, order]); });
  return {el, p, bonds};
}
/** Twist between two atoms on a pyramid whose three angles are all the same. */
const third = deg => { const c = Math.cos(deg * rad); return Math.acos(c / (1 + c)) / rad; };
const two = (e, r, order = 1, f = e) => build([[e], [f, 0, r, , , , , order]]);
const bent = (e, f, r, deg, order = 1) => build([[e], [f, 0, r, , , , , order], [f, 0, r, 1, deg, , , order]]);
const pyramid = (e, f, r, deg) => build([[e], [f, 0, r], [f, 0, r, 1, deg], [f, 0, r, 1, deg, 2, third(deg)]]);
const flat3 = (e, f, r, order) => build([[e], [f, 0, r, , , , , order], [f, 0, r, 1, 120, , , order], [f, 0, r, 1, 120, 2, 180, order]]);
const tetra = (e, f, r) => build([[e], [f, 0, r], [f, 0, r, 1, TET], [f, 0, r, 1, TET, 2, 120], [f, 0, r, 1, TET, 2, -120]]);
const methyl = (c, b, a, twist = 180) => [0, 120, -120].map(d => ['H', c, 1.09, b, TET, a, twist + d]);
/** Straight-chain alkane with n carbon atoms in a zigzag. */
function alkane(n) {
  const rows = [['C'], ['C', 0, 1.54]]; for (let i = 2; i < n; i++) rows.push(['C', i - 1, 1.54, i - 2, TET, i > 2 ? i - 3 : null, 180]);
  if (n === 2) return build([...rows, ['H', 0, 1.09, 1, TET], ['H', 0, 1.09, 1, TET, 2, 120], ['H', 0, 1.09, 1, TET, 2, -120], ...methyl(1, 0, 2)]);
  rows.push(...methyl(0, 1, 2)); for (let i = 1; i < n - 1; i++) rows.push(['H', i, 1.09, i - 1, TET, i + 1, 120], ['H', i, 1.09, i - 1, TET, i + 1, -120]); return build([...rows, ...methyl(n - 1, n - 2, n - 3)]);
}
/** Glucose as the six-sided "chair" ring, then nudged until every bond length and angle is right. */
function glucose() {
  const el = [], p = [], bonds = [], put = (e, at, to) => { el.push(e); p.push(at); if (to != null) bonds.push([to, p.length - 1, 1]); return p.length - 1; };
  const ring = [0, 1, 2, 3, 4, 5].map(k => { const t = (150 - 60 * k) * rad, up = k % 2 ? 1 : -1; return {e: k === 5 ? 'O' : 'C', at: [1.44 * Math.cos(t), up * .25, -1.44 * Math.sin(t)], out: [.943 * Math.cos(t), -up / 3, -.943 * Math.sin(t)], up}; });
  ring.forEach(q => put(q.e, q.at)); for (let k = 0; k < 6; k++) bonds.push([k, (k + 1) % 6, 1]);
  const arm = []; for (let k = 0; k < 5; k++) { arm.push(put(k === 4 ? 'C' : 'O', add(ring[k].at, ring[k].out, 1.45), k)); put('H', add(ring[k].at, [0, ring[k].up, 0], 1.09), k); }
  for (let k = 0; k < 4; k++) put('H', next(p[arm[k]], .96, p[k], 108, p[(k + 1) % 6], 60), arm[k]);
  const o6 = put('O', next(p[arm[4]], 1.43, p[4], TET, p[3], 180), arm[4]); put('H', next(p[arm[4]], 1.09, p[4], TET, p[3], 60), arm[4]); put('H', next(p[arm[4]], 1.09, p[4], TET, p[3], -60), arm[4]); put('H', next(p[o6], .96, p[arm[4]], 108, p[4], 180), o6);
  const L = {CC: 1.52, CO: 1.43, OC: 1.43, CH: 1.09, OH: .96}, near = p.map(() => []), rules = []; for (const [a, b] of bonds) { near[a].push(b); near[b].push(a); rules.push([a, b, L[el[a] + el[b]], 1]); }
  near.forEach((N, c) => { const deg = el[c] === 'O' ? near[c].some(i => el[i] === 'H') ? 108 : 112 : TET; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = L[el[c] + el[N[i]]], b = L[el[c] + el[N[j]]]; rules.push([N[i], N[j], Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * rad)), .4]); } });
  for (let k = 0; k < 600; k++) for (const [a, b, want, stiff] of rules) { const d = add(p[b], p[a], -1), l = len(d), m = stiff * (l - want) / l / 2; p[a] = add(p[a], d, m); p[b] = add(p[b], d, -m); }
  return {el, p, bonds};
}
/** Buckminsterfullerene: the 60 corners of a football. Each carbon has one double bond, between two hexagons. */
function ball60() {
  const g = (1 + Math.sqrt(5)) / 2, p = [], k = 1.43 / 2; for (const [a, b, c] of [[0, 1, 3 * g], [1, 2 + g, 2 * g], [g, 2, 2 * g + 1]]) for (const x of a ? [a, -a] : [0]) for (const y of [b, -b]) for (const z of [c, -c]) p.push([x, y, z], [y, z, x], [z, x, y]);
  const at = p.map(q => q.map(v => v * k)), near = at.map(a => at.map((b, j) => j).filter(j => at[j] !== a && dist(a, at[j]) < 1.6)), bonds = [];
  near.forEach((N, i) => { const five = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].find(([a, b]) => angle(at[N[a]], at[i], at[N[b]]) < 114), dbl = N[five[2]]; for (const j of N) if (i < j) bonds.push([i, j, j === dbl ? 2 : 1]); });
  return {el: at.map(() => 'C'), p: at, bonds};
}

/** Every substance. `angle` is [atom, middle atom, atom, degrees]. `flat` places atoms for the shared-pair picture: [joined to, direction in degrees]. */
export const M = {
  H2: {name: 'Hydrogen', f: 'H2', group: 'Elements', make: () => two('H', .74), shape: 'linear', flat: 1, use: 'A clean fuel. It burns to make only water.'},
  N2: {name: 'Nitrogen', f: 'N2', group: 'Elements', make: () => two('N', 1.1, 3), shape: 'linear', flat: 1, use: 'About 78% of the air. It fills crisp packets, because it keeps food from going stale.'},
  O2: {name: 'Oxygen', f: 'O2', group: 'Elements', make: () => two('O', 1.21, 2), shape: 'linear', flat: 1, use: 'About 21% of the air. You need it to breathe, and fuels need it to burn.'},
  F2: {name: 'Fluorine', f: 'F2', group: 'Elements', make: () => two('F', 1.42), shape: 'linear', flat: 1, use: 'A pale yellow gas, and the most reactive non-metal. Toothpaste uses fluoride compounds, not this gas.'},
  Cl2: {name: 'Chlorine', f: 'Cl2', group: 'Elements', make: () => two('Cl', 1.99), shape: 'linear', flat: 1, use: 'A poisonous green gas. Tiny, controlled amounts make drinking water safe.'},
  Br2: {name: 'Bromine', f: 'Br2', group: 'Elements', make: () => two('Br', 2.28), shape: 'linear', flat: 1, use: 'A red-brown liquid. Alkenes such as ethene take its colour away, which is a test for them.'},
  I2: {name: 'Iodine', f: 'I2', group: 'Elements', make: () => two('I', 2.67), shape: 'linear', flat: 1, use: 'A dark grey solid that gives a purple gas. Iodine solution turns blue-black with starch.'},
  C60: {name: 'Buckminsterfullerene', f: 'C60', group: 'Elements', make: ball60, shape: 'hollow ball', use: 'Sixty carbon atoms joined like the corners of a football. Scientists study it for carrying medicines.'},
  HCl: {name: 'Hydrogen chloride', f: 'HCl', group: 'Compounds', make: () => two('H', 1.27, 1, 'Cl'), shape: 'linear', flat: 1, use: 'A gas that dissolves in water to make hydrochloric acid, the acid in your stomach.'},
  H2O: {name: 'Water', f: 'H2O', group: 'Compounds', make: () => bent('O', 'H', .96, 104.5), apex: 1, angle: [1, 0, 2, 104.5], shape: 'angular (bent)', flat: [[], [0, 145], [0, 35]], use: 'About 60% of your body. Its two pairs of electrons that are not shared push the bonds into a bent shape.'},
  H2O2: {name: 'Hydrogen peroxide', f: 'H2O2', group: 'Compounds', make: () => build([['O'], ['O', 0, 1.47], ['H', 0, .97, 1, 100], ['H', 1, .97, 0, 100, 2, 112]]), angle: [2, 0, 1, 100], shape: 'twisted', flat: [[], [0, 0], [0, -120], [1, 60]], use: 'Bleaches hair. It breaks down into water and oxygen.'},
  NH3: {name: 'Ammonia', f: 'NH3', group: 'Compounds', make: () => pyramid('N', 'H', 1.01, 107), apex: 1, angle: [1, 0, 2, 107], shape: 'trigonal pyramidal', flat: [[], [0, 180], [0, 0], [0, 90]], use: 'Used to make fertilisers, so it helps to grow food for billions of people.'},
  CO: {name: 'Carbon monoxide', f: 'CO', group: 'Compounds', make: () => two('C', 1.13, 3, 'O'), odd: 1, shape: 'linear', use: 'A poisonous gas with no smell. It forms when a fuel burns without enough oxygen, so homes need a detector.'},
  CO2: {name: 'Carbon dioxide', f: 'CO2', group: 'Compounds', make: () => bent('C', 'O', 1.16, 180, 2), angle: [1, 0, 2, 180], shape: 'linear', flat: [[], [0, 180], [0, 0]], use: 'The gas in fizzy drinks, and in the air you breathe out. More of it in the air warms the planet.'},
  SO2: {name: 'Sulfur dioxide', f: 'SO2', group: 'Compounds', make: () => bent('S', 'O', 1.43, 119.5, 2), odd: 1, apex: 1, angle: [1, 0, 2, 119.5], shape: 'angular (bent)', use: 'Made when fuels that contain sulfur burn. It causes acid rain. A little keeps dried fruit fresh.'},
  CH4: {name: 'Methane', f: 'CH4', group: 'Carbon compounds', make: () => tetra('C', 'H', 1.09), angle: [1, 0, 2, 109.5], shape: 'tetrahedral', flat: [[], [0, -90], [0, 0], [0, 90], [0, 180]], use: 'The main part of natural gas, used in many cookers and boilers.'},
  C2H6: {name: 'Ethane', f: 'C2H6', group: 'Carbon compounds', make: () => alkane(2), angle: [3, 0, 1, 109.5], shape: 'tetrahedral at each C', flat: [[], [0, 0], [0, -90], [0, 90], [0, 180], [1, -90], [1, 90], [1, 0]], use: 'A small part of natural gas. It is used to make ethene for plastics.'},
  C3H8: {name: 'Propane', f: 'C3H8', group: 'Carbon compounds', make: () => alkane(3), angle: [0, 1, 2, 109.5], shape: 'tetrahedral at each C', use: 'Bottled gas for barbecues and caravans, often in red cylinders.'},
  C4H10: {name: 'Butane', f: 'C4H10', group: 'Carbon compounds', make: () => alkane(4), angle: [0, 1, 2, 109.5], shape: 'tetrahedral at each C', use: 'Fuel for lighters and camping stoves, often in blue cylinders.'},
  C2H4: {name: 'Ethene', f: 'C2H4', group: 'Carbon compounds', make: () => build([['C'], ['C', 0, 1.34, , , , , 2], ['H', 0, 1.09, 1, 121], ['H', 0, 1.09, 1, 121, 2, 180], ['H', 1, 1.09, 0, 121, 2, 0], ['H', 1, 1.09, 0, 121, 2, 180]]), angle: [2, 0, 1, 121], shape: 'flat', flat: [[], [0, 0], [0, -120], [0, 120], [1, -60], [1, 60]], use: 'Thousands of these join together to make poly(ethene), the plastic in carrier bags. It also ripens bananas.'},
  C2H5OH: {name: 'Ethanol', f: 'C2H5OH', group: 'Carbon compounds', make: () => build([['C'], ['C', 0, 1.51], ['O', 1, 1.43, 0, TET], ...methyl(0, 1, 2), ['H', 1, 1.09, 0, TET, 2, 120], ['H', 1, 1.09, 0, TET, 2, -120], ['H', 2, .96, 1, 108, 0, 180]]), angle: [0, 1, 2, 109.5], shape: 'tetrahedral at each C', use: 'The alcohol in hand gel and in alcoholic drinks. It is also added to petrol.'},
  CH3COOH: {name: 'Ethanoic acid', f: 'CH3COOH', group: 'Carbon compounds', make: () => build([['C'], ['C', 0, 1.5], ['O', 1, 1.21, 0, 126, , , 2], ['O', 1, 1.36, 0, 111, 2, 180], ['H', 3, .97, 1, 106, 2, 0], ...methyl(0, 1, 2, 0)]), angle: [0, 1, 2, 126], shape: 'flat round the C=O', use: 'The acid that gives vinegar its sharp taste.'},
  C6H12O6: {name: 'Glucose', f: 'C6H12O6', group: 'Carbon compounds', make: glucose, shape: 'ring', use: 'The sugar your cells use for energy. Plants make it by photosynthesis.'},
  OH: {name: 'Hydroxide ion', f: 'OH', q: -1, group: 'Group ions', make: () => two('O', .97, 1, 'H'), shape: 'linear', use: 'Found in alkalis such as sodium hydroxide. It is what makes a solution alkaline.'},
  NO3: {name: 'Nitrate ion', f: 'NO3', q: -1, group: 'Group ions', make: () => flat3('N', 'O', 1.25, 1.33), angle: [1, 0, 2, 120], shape: 'flat triangle', use: 'Found in fertilisers. Plants take it in through their roots to make protein.'},
  CO3: {name: 'Carbonate ion', f: 'CO3', q: -2, group: 'Group ions', make: () => flat3('C', 'O', 1.29, 1.33), angle: [1, 0, 2, 120], shape: 'flat triangle', use: 'Found in chalk, limestone and egg shell. Carbonates fizz with acid and give off carbon dioxide.'},
  SO4: {name: 'Sulfate ion', f: 'SO4', q: -2, group: 'Group ions', make: () => tetra('S', 'O', 1.49), angle: [1, 0, 2, 109.5], shape: 'tetrahedral', use: 'Found in copper sulfate crystals, plaster and Epsom salts.'},
  PO4: {name: 'Phosphate ion', f: 'PO4', q: -3, group: 'Group ions', make: () => tetra('P', 'O', 1.54), angle: [1, 0, 2, 109.5], shape: 'tetrahedral', use: 'Found in bones, teeth and fertilisers.'},
  NH4: {name: 'Ammonium ion', f: 'NH4', q: 1, group: 'Group ions', make: () => tetra('N', 'H', 1.03), angle: [1, 0, 2, 109.5], shape: 'tetrahedral', use: 'Found in fertilisers such as ammonium nitrate. It is the common group ion with a positive charge.'},
  NaCl: {name: 'Sodium chloride', f: 'NaCl', group: 'Giant structures', kind: 'ionic', next: 6, use: 'Table salt. Ions in a giant lattice, each held by six neighbours of the opposite charge.'},
  diamond: {name: 'Diamond', f: 'C', group: 'Giant structures', kind: 'network', next: 4, use: 'One of the hardest materials known, so it is used on drills and saws as well as in rings.'},
  graphite: {name: 'Graphite', f: 'C', group: 'Giant structures', kind: 'layers', next: 3, use: 'The "lead" in a pencil. It also conducts electricity, so it is used in batteries.'},
  SiO2: {name: 'Silicon dioxide', f: 'SiO2', group: 'Giant structures', kind: 'network', next: 4, use: 'Sand and quartz. Melted with other materials, it makes glass.'},
  Cu: {name: 'Copper', f: 'Cu', group: 'Giant structures', kind: 'metal', next: 12, use: 'Electrical wires and water pipes. Outer electrons move freely, so it conducts very well.'}};
export const VALENCY = {H: 1, F: 1, Cl: 1, Br: 1, I: 1, O: 2, N: 3, C: 4};
const OUTER = {H: 1, C: 4, N: 5, O: 6, F: 7, Cl: 7, Br: 7, I: 7};
const cache = {};
/** Elements, positions (centred, in ångströms) and bonds of a molecule or group ion. */
export function shape(id) {
  if (cache[id]) return cache[id]; const s = M[id], b = s.make(), n = b.p.length; let p = b.p;
  if (s.apex) { const m = p.slice(1).reduce((t, q) => add(t, q, 1 / (n - 1)), [0, 0, 0]), up = unit(add(p[0], m, -1)), side = unit(cross(up, unit(cross(add(p[1], p[0], -1), add(p[2], p[0], -1))))), out = cross(side, up); p = p.map(q => [side, up, out].map(a => q[0] * a[0] + q[1] * a[1] + q[2] * a[2])); }
  const mid = p.reduce((t, q) => add(t, q, 1 / n), [0, 0, 0]); return cache[id] = {...b, p: p.map(q => add(q, mid, -1))};
}
/** Total bonds at each atom, counting a double bond as two. */
export const joined = b => b.el.map((_, i) => b.bonds.reduce((t, [a, c, o]) => t + (a === i || c === i ? o : 0), 0));
/** Outer electrons for a molecule with a shared-pair picture: own, shared pairs, and lone pairs on each atom. */
export function electrons(id) { if (!M[id].flat) return null; const b = shape(id), j = joined(b); return b.el.map((e, i) => ({e, own: OUTER[e], pairs: j[i], lone: (OUTER[e] - j[i]) / 2, total: OUTER[e] + j[i]})); }

/** A piece of a giant structure. Returns elements, positions, bonds, the layer of each atom and one central atom with its nearest neighbours. */
export function lattice(id, size) {
  const el = [], p = [], layer = [], put = (e, q, l) => { el.push(e); p.push(q); layer.push(l); }; let reach;
  if (id === 'NaCl') { const n = [2, 4, 6][size], d = 2.82; reach = 2.9; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) put((x + y + z) % 2 ? 'Cl' : 'Na', [x * d, y * d, z * d], y); }
  else if (id === 'Cu') { const n = [3, 4, 6][size], d = 2.556, h = d / Math.SQRT2; reach = 2.6; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) put('Cu', [(x + y % 2 / 2) * d, y * h, (z + y % 2 / 2) * d], y); }
  else if (id === 'graphite') { const R = [3.3, 4.8, 6.6][size], n = [2, 3, 4][size], a = 1.42; reach = 1.5; for (let y = 0; y < n; y++) for (let i = -9; i < 10; i++) for (let j = -9; j < 10; j++) for (const k of [0, 1]) { const x = (i + j / 2) * a * Math.sqrt(3), z = (j * 1.5 + k) * a, o = a / 2; if (Math.hypot(x, z - o) < R) put('C', [x, y * 3.35, z + (y % 2 ? a : 0)], y); } }
  else { const a = id === 'SiO2' ? 1.61 * 8 / Math.sqrt(3) : 3.567, R = (id === 'SiO2' ? [.45, .98, 1.3] : [.98, 1.3, 1.62])[size] * a, S = [[0, 0, 0], [.5, .5, 0], [.5, 0, .5], [0, .5, .5]]; reach = a * Math.sqrt(3) / 4 + .05;
    const site = []; for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) for (let k = -3; k < 3; k++) for (const s of S) for (const q of [0, .25]) site.push([(i + s[0] + q) * a, (j + s[1] + q) * a, (k + s[2] + q) * a]);
    let keep = site.filter(q => len(q) < R); if (id === 'diamond') for (let k = 0; k < 2; k++) keep = keep.filter(q => keep.filter(o => o !== q && dist(o, q) < reach).length > 1);
    if (id === 'diamond') keep.forEach(q => put('C', q, 0)); else { keep.forEach(q => put('Si', q, 0)); site.forEach((q, i) => site.forEach((o, j) => { if (i < j && dist(o, q) < reach && (keep.includes(q) || keep.includes(o))) put('O', add(q, o).map(v => v / 2), 0); })); reach = 1.7; } }
  const mid = [0, 1, 2].map(i => (Math.min(...p.map(q => q[i])) + Math.max(...p.map(q => q[i]))) / 2), at = p.map(q => add(q, mid, -1)), bonds = [];
  if (id !== 'Cu') for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (el[i] + el[j] !== 'OO' && dist(at[i], at[j]) < reach) bonds.push([i, j, 1]);
  const near = i => at.map((_, j) => j).filter(j => j !== i && (el[i] + el[j] !== 'OO') && dist(at[i], at[j]) < reach);
  let centre = 0, best = -1; at.forEach((q, i) => { const k = near(i).length - len(q) / 100 - (el[i] === 'O' ? 9 : 0); if (k > best) { best = k; centre = i; } });
  return {el, p: at, bonds, layer, centre, near: near(centre), half: Math.ceil((Math.max(...layer) + 1) / 2)};
}
/** Where a push on the top moves an atom. `push` is 0 to 1. Returns the shift in ångströms. */
export function shift(id, layer, half, push) {
  if (id === 'graphite') return [layer * push * 2.46, 0, 0]; if (id === 'Cu') return [layer >= half ? push * 2.556 : 0, 0, 0];
  if (id === 'NaCl') return layer >= half ? [Math.min(1, push / .6) * 2.82, Math.max(0, push - .6) / .4 * 3, 0] : [0, 0, 0]; return [0, 0, 0];
}
/** Counts and formula mass for n molecules (or one formula unit). */
export function count(id, n = 1) { const f = M[id].f, a = atoms(f), one = Object.values(a).reduce((t, k) => t + k, 0); return {a, one, all: one * n, mr: mr(f), parts: Object.entries(a).map(([e, k]) => ({e, k, ar: AR[e], sum: AR[e] * k}))}; }
const UP = {'-1': '⁻', '-2': '²⁻', '-3': '³⁻', 1: '⁺'};
/** Formula as printed, with the charge on an ion. */
export const formula = id => pretty(M[id].f) + (UP[M[id].q] || '');
export const NAME = {H: 'hydrogen', C: 'carbon', N: 'nitrogen', O: 'oxygen', F: 'fluorine', Cl: 'chlorine', Br: 'bromine', I: 'iodine', S: 'sulfur', P: 'phosphorus', Si: 'silicon', Na: 'sodium', Cu: 'copper'};
/** Atoms of each element in n molecules: tally('NH3', 4) → {N: 4, H: 12}. */
export const tally = (id, n = 1) => Object.fromEntries(count(id).parts.map(q => [q.e, q.k * n]));
/** Shared pairs in one molecule. A double bond is two pairs. */
export const sharedPairs = id => shape(id).bonds.reduce((t, b) => t + b[2], 0);
/** The atom with the most outer electrons, which is the one worth looking at in the shared-pair picture. */
export const heavy = id => electrons(id).reduce((a, b) => b.own > a.own ? b : a);
