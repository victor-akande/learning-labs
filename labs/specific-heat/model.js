import {round, sig, show, inside} from '../../kit/num.js';
/** Specific heat capacities in J per kg per °C. `lo` and `hi` are the temperatures the lab allows. `end` is what happens at `hi`. */
export const MATERIALS = {
  water: {name: 'Water', c: 4200, lo: 0, hi: 100, liquid: true, end: 'boil', tint: '#cfe4f7'},
  ice: {name: 'Ice', c: 2100, lo: -60, hi: 0, end: 'melt', tint: '#e4f1fb'},
  oil: {name: 'Cooking oil', c: 2130, lo: 0, hi: 200, liquid: true, end: 'cut', tint: '#fbeec2'},
  aluminium: {name: 'Aluminium', c: 900, lo: -20, hi: 600, end: 'cut', tint: '#e6eaf0'},
  copper: {name: 'Copper', c: 385, lo: -20, hi: 600, end: 'cut', tint: '#f3d2bd'},
  iron: {name: 'Iron', c: 480, lo: -20, hi: 600, end: 'cut', tint: '#d5d9e0'},
  lead: {name: 'Lead', c: 128, lo: -20, hi: 300, end: 'cut', tint: '#c9ccd6'},
  glass: {name: 'Glass', c: 500, lo: -20, hi: 400, end: 'cut', tint: '#dff0ec'},
  concrete: {name: 'Concrete', c: 880, lo: -20, hi: 600, end: 'cut', tint: '#e2e0da'},
  brick: {name: 'Brick', c: 840, lo: -20, hi: 600, end: 'cut', tint: '#f0cfc4'},
  sand: {name: 'Dry sand', c: 830, lo: -20, hi: 600, end: 'cut', tint: '#f6e6bf'},
  filling: {name: 'Fruit pie filling', c: 3500, lo: 0, hi: 100, end: 'boil', tint: '#f3c9cf'},
  pastry: {name: 'Pastry', c: 1700, lo: 0, hi: 200, end: 'cut', tint: '#f7e2bd'},
  mystery: {name: 'Mystery metal', c: 128, lo: -20, hi: 300, end: 'cut', tint: '#c9ccd6'}};
/** Things cooling in a race stop here: nothing cools below the temperature of its surroundings. */
export const ROOM = 5;
export const energy = (c, m, dT) => c * m * dT, rise = (E, c, m) => E / (c * m), massOf = (E, c, dT) => E / (c * dT), capacity = (E, m, dT) => E / (m * dT);

/** Joules to the nearest joule, or a short decimal when small. */
export const joules = x => `${Math.abs(x) >= 100 ? show(x, 0) : tidy(x)} J`;
/** A number in full when it is short, otherwise to 3 significant figures. */
export const tidy = x => Math.abs(sig(x, 5) - x) < 1e-9 * Math.abs(x) + 1e-12 ? show(x, 6) : show(sig(x, 3), 6);
const places = d => Math.abs(d) >= 10 || !d ? 1 : Math.abs(d) >= 1 ? 2 : 3;
/** A temperature change, and a temperature shown to match it. */
export const deg = (T, d = T) => show(T, places(d));
const long = t => t >= 60 ? ` (${tidy(sig(t / 60, 3))} minutes)` : '';
const times = (a, b) => a / b >= 1.05 ? `${tidy(sig(a / b, 2))} times` : 'about the same';

/** Heats (or cools) one sample with a fixed energy, stopping at its limit. */
export function heat(key, m, T1, E, cool = false) {
  const M = MATERIALS[key], limit = cool ? ROOM : M.hi, most = energy(M.c, m, Math.max(0, cool ? T1 - limit : limit - T1)), capped = E > most + 1e-6, used = capped ? most : E;
  return {M, m, cm: M.c * m, used, spare: E - used, capped, dT: used / (M.c * m), T2: T1 + (cool ? -1 : 1) * used / (M.c * m)};
}
/** Everything the picture and the working need, for any settings. */
export function solve(S) {
  if (S.mode === 'race') { const E = S.P * S.t, cool = S.way === 'cool', a = heat(S.a, S.m, S.T1, E, cool), b = heat(S.b, S.m, S.T1, E, cool); return {race: true, cool, E, t: S.t, a, b}; }
  const M = MATERIALS[S.mat], keep = 1 - S.loss / 100, name = M.name.toLowerCase();
  if (S.find === 'energy') { const dT = S.T2 - S.T1, cool = dT < 0, Eh = energy(M.c, S.m, Math.abs(dT)), E = cool ? Eh : Eh / keep; return {M, name, m: S.m, cm: M.c * S.m, cool, dT: Math.abs(dT), T2: S.T2, Eh, E, lost: E - Eh, t: E / S.P, cost: E / 3.6e6 * S.price}; }
  const E = S.P * S.t, Eh = E * keep;
  if (S.find === 'mass') { const dT = S.T2 - S.T1, m = dT > 0 ? massOf(Eh, M.c, dT) : 0; return {M, name, m, cm: M.c * m, dT, T2: S.T2, E, Eh, lost: E - Eh, t: S.t}; }
  const r = heat(S.mat, S.m, S.T1, Eh), used = r.capped ? r.used / keep : E;
  const out = {M, name, m: S.m, cm: r.cm, dT: r.dT, T2: r.T2, E, Eh, lost: E - Eh, t: S.t, capped: r.capped, need: r.used, spare: r.spare, stop: used / S.P, supplied: used};
  if (S.find === 'c') { const d = Number(sig(r.dT, 4)); out.read = d; out.measured = d > 0 ? capacity(used, S.m, d) : null; } return out;
}
/** Temperature at a fraction p of the time, for drawing. */
export const at = (r, T1, p, cool) => { const f = r.capped ? Math.min(1, p * (r.used + r.spare) / Math.max(r.used, 1e-9)) : p; return T1 + (r.T2 - T1) * (r.used === 0 ? 0 : f); };
const closest = c => Object.values(MATERIALS).filter(x => x.name !== 'Mystery metal').reduce((a, b) => Math.abs(b.c - c) < Math.abs(a.c - c) ? b : a);
const UNIT = 'J kg⁻¹ °C⁻¹';

/** The full worked solution. E_h is turned into E with a small h by the page. */
export function working(S) {
  const r = solve(S), T1 = show(S.T1);
  if (r.race) return race(S, r);
  const M = r.M, c = show(M.c), m = tidy(S.m), know = (...x) => ({do: 'Write down what you know, in kg, seconds and °C.', maths: x.join('\n')}), P = `P = ${show(S.P)} W`, t = `t = ${show(S.t)} s${long(S.t)}`;
  const supply = {do: 'Find the energy supplied by the heater.', maths: `E = Pt\nE = ${show(S.P)} × ${show(S.t)}\nE = ${joules(r.E)}`, why: '1 watt means 1 joule every second.'};
  const lose = S.loss ? [{do: `Take off the heat lost to the surroundings: ${S.loss}% of it.`, maths: `E_h = ${100 - S.loss}% of ${joules(r.E)}\nE_h = ${joules(r.Eh)}`, why: `Only this energy heats the ${r.name}.`}] : [];
  if (S.find === 'energy') { const d = tidy(r.dT);
    if (!r.dT) return [{do: 'Find the change in temperature.', maths: `ΔT = ${show(S.T2)} − ${inside(S.T1)} = 0 °C`, why: 'The temperature does not change, so no energy is needed. Move one of the temperatures.'}];
    const first = [know(`m = ${m} kg   c = ${c} ${UNIT}`, `start ${T1} °C, end ${show(S.T2)} °C`), {do: 'Find the change in temperature.', maths: r.cool ? `ΔT = ${T1} − ${inside(S.T2)} = ${d} °C` : `ΔT = ${show(S.T2)} − ${inside(S.T1)} = ${d} °C`, why: r.cool ? 'It is cooling, so take the smaller temperature from the bigger one.' : null},
      {do: 'Put the numbers into E_h = cmΔT.', maths: `E_h = cmΔT\nE_h = ${c} × ${m} × ${d}\nE_h = ${joules(r.Eh)}`, why: r.cool ? 'This is the energy given out to the surroundings as it cools.' : `c × m tells you that each 1 °C needs ${joules(r.cm)}.`}];
    if (r.cool) return first;
    return [...first, ...(S.loss ? [{do: `${S.loss}% of the heat is lost, so the heater must supply more than this.`, maths: `E = ${joules(r.Eh)} ÷ ${tidy(1 - S.loss / 100)}\nE = ${joules(r.E)}`, why: `Only ${100 - S.loss}% of the supplied energy heats the ${r.name}.`}] : []),
      {do: 'Use the power to find the time.', maths: `t = E ÷ P\nt = ${show(round(r.E, 0))} ÷ ${show(S.P)}\nt = ${tidy(r.t)} s${long(r.t)}`},
      {do: 'Find the cost. 1 kWh is 3,600,000 J.', maths: `${show(round(r.E, 0))} ÷ 3,600,000 = ${tidy(sig(r.E / 3.6e6, 3))} kWh\n${tidy(sig(r.E / 3.6e6, 3))} × ${show(S.price)}p = ${tidy(sig(r.cost, 3))}p`}]; }
  if (S.find === 'mass') return [know(`${P}   ${t}`, `c = ${c} ${UNIT}`, `ΔT = ${show(S.T2)} − ${inside(S.T1)} = ${tidy(r.dT)} °C`), supply, ...lose, {do: 'Put the numbers into E_h = cmΔT.', maths: `E_h = cmΔT\n${show(round(r.Eh, 0))} = ${c} × m × ${tidy(r.dT)}\n${show(round(r.Eh, 0))} = ${tidy(M.c * r.dT)} × m`}, {do: 'Divide to find the mass.', maths: `m = ${show(round(r.Eh, 0))} ÷ ${tidy(M.c * r.dT)}\nm = ${tidy(sig(r.m, 3))} kg`, why: 'Everything that multiplies m moves across as a division.'}];
  if (S.find === 'c') { if (!r.measured) return [{do: 'Look at the thermometer.', maths: `ΔT = 0 °C`, why: `There is no rise in temperature, because the ${r.name} is already at ${show(M.hi)} °C. Lower the start temperature.`}];
    const cut = r.capped, d = tidy(r.read), T = tidy(round(S.T1 + r.read, 4)), E = show(round(r.supplied, 0)), hot = S.loss > 0, near = closest(r.measured);
    return [know(cut ? `${P}\nheated until ${show(M.hi)} °C, which takes ${tidy(sig(r.stop, 3))} s` : `${P}   ${t}`, `m = ${m} kg`), {do: 'Find the energy supplied by the heater.', maths: cut ? `E = Pt\nE = ${E} J` : `E = Pt\nE = ${show(S.P)} × ${show(S.t)}\nE = ${E} J`, why: cut ? `Stop the clock at ${show(M.hi)} °C. ${stops(M)}` : 'In class a joulemeter can measure this for you.'},
      {do: 'Read the thermometer before and after.', maths: `ΔT = ${T} − ${inside(S.T1)} = ${d} °C`}, {do: 'Put the numbers into E_h = cmΔT and divide to find c.', maths: `E_h = cmΔT\n${E} = c × ${m} × ${d}\nc = ${E} ÷ ${tidy(round(S.m * r.read, 6))}\nc = ${show(sig(r.measured, 3))} ${UNIT}`},
      S.mat === 'mystery' && !hot ? {do: 'Compare with the table of values.', maths: `${near.name}: ${show(near.c)} ${UNIT}`, why: 'The closest match tells you what the metal is likely to be.'} : hot ? {do: 'Compare with the value in the table.', maths: S.mat === 'mystery' ? `measured ${show(sig(r.measured, 3))}, true value smaller` : `measured ${show(sig(r.measured, 3))}, table ${c}`, why: 'The measured value is too big. Some heat was lost to the surroundings, so the energy that heated the material was less than E = Pt says. Insulation makes the result better.'} : {do: 'Compare with the value in the table.', maths: `measured ${show(sig(r.measured, 3))}, table ${c}`, why: 'They agree because no heat was lost to the surroundings.'}]; }
  const base = [know(`${P}   ${t}`, `m = ${m} kg   c = ${c} ${UNIT}`), supply, ...lose];
  if (r.capped) return [...base, {do: `Find the energy needed to reach ${show(M.hi)} °C.`, maths: `E_h = cmΔT\nE_h = ${c} × ${m} × ${tidy(M.hi - S.T1)}\nE_h = ${joules(r.need)}`, why: `${stops(M)}`}, {do: 'Compare the two energies.', maths: `${joules(r.Eh)} is more than ${joules(r.need)}\nfinal temperature = ${show(M.hi)} °C`, why: M.end === 'cut' ? 'The heater switches off before it has supplied all of the energy.' : `The other ${joules(r.spare)} ${M.end === 'boil' ? 'turns some of the liquid into gas' : 'melts some of the ice'}. It does not raise the temperature.`}];
  const d = deg(r.dT);
  return [...base, {do: 'Put the numbers into E_h = cmΔT, then divide to find ΔT.', maths: `E_h = cmΔT\n${show(round(r.Eh, 0))} = ${c} × ${m} × ΔT\nΔT = ${show(round(r.Eh, 0))} ÷ ${tidy(r.cm)}\nΔT = ${d} °C`, why: `c × m is the energy for each 1 °C: ${joules(r.cm)}.`}, {do: 'Add the rise to the start temperature.', maths: `${T1} + ${d} = ${deg(r.T2, r.dT)} °C`}];
}
/** What happens at the top temperature of a material. */
export const stops = M => M.end === 'boil' ? `At ${show(M.hi)} °C it starts to boil, and the temperature stays the same while it boils.` : M.end === 'melt' ? 'At 0 °C ice starts to melt, and the temperature stays the same while it melts.' : `A safety cut-out switches this heater off at ${show(M.hi)} °C.`;
function race(S, r) {
  const m = tidy(S.m), E = show(r.E), one = x => { const n = x.M.name, d = deg(x.dT); if (x.capped) return {do: r.cool ? `${n}: check the energy it can give out before it reaches ${ROOM} °C.` : `${n}: check the energy needed to reach ${show(x.M.hi)} °C.`, maths: `E_h = cmΔT\nE_h = ${show(x.M.c)} × ${m} × ${tidy(Math.abs(x.T2 - S.T1))} = ${joules(x.used)}\nit stops at ${show(x.T2)} °C`, why: r.cool ? `That is less than ${joules(r.E)}. It reaches the temperature of its surroundings and stops cooling.` : `That is less than ${joules(r.E)}. ${stops(x.M)}`};
    return {do: `${n}: find the ${r.cool ? 'fall' : 'rise'} in temperature.`, maths: `ΔT = E_h ÷ (c × m)\nΔT = ${E} ÷ (${show(x.M.c)} × ${m}) = ${d} °C\n${show(S.T1)} ${r.cool ? '−' : '+'} ${d} = ${deg(x.T2, x.dT)} °C`}; };
  const [big, small] = r.a.M.c >= r.b.M.c ? [r.a, r.b] : [r.b, r.a], same = big.M.c === small.M.c;
  return [{do: r.cool ? 'Find the energy each one gives out.' : 'Find the energy given to each one.', maths: `E = Pt\nE = ${show(S.P)} × ${show(S.t)}\nE = ${joules(r.E)}`, why: 'Both have the same mass and the same energy, so this is a fair test.'}, one(r.a), one(r.b),
    {do: 'Compare the specific heat capacities.', maths: same ? `both ${show(big.M.c)} ${UNIT}` : `${show(big.M.c)} ÷ ${show(small.M.c)} = ${tidy(sig(big.M.c / small.M.c, 3))}`, why: same ? 'They are the same, so the temperatures change by the same amount.' : `${big.M.name} needs ${times(big.M.c, small.M.c)} ${big.M.c / small.M.c >= 1.05 ? 'as much energy' : 'energy'} for each 1 °C, so its temperature changes less.`}];
}
