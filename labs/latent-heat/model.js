import {round, sig, show, inside} from '../../kit/num.js';
/** Rounded values. mp and bp in °C, c in J kg⁻¹ °C⁻¹ for solid, liquid, gas, and l in J kg⁻¹ for fusion and vaporisation. */
export const SUBSTANCES = {
  water: {name: 'Water', states: ['ice', 'water', 'steam'], mp: 0, bp: 100, c: [2100, 4200, 2000], l: [334000, 2260000], lo: -40, hi: 140},
  ethanol: {name: 'Alcohol (ethanol)', states: ['solid', 'liquid', 'gas'], mp: -114, bp: 78, c: [1900, 2440, 1430], l: [108000, 846000], lo: -140, hi: 120},
  lead: {name: 'Lead', states: ['solid', 'liquid', 'gas'], mp: 328, bp: 1750, c: [128, 147, 100], l: [25000, 858000], lo: 20, hi: 1900},
  aluminium: {name: 'Aluminium', states: ['solid', 'liquid', 'gas'], mp: 660, bp: 2470, c: [900, 1180, 770], l: [395000, 10500000], lo: 20, hi: 2600},
  copper: {name: 'Copper', states: ['solid', 'liquid', 'gas'], mp: 1085, bp: 2560, c: [385, 517, 330], l: [205000, 4730000], lo: 20, hi: 2700},
  nitrogen: {name: 'Nitrogen', states: ['solid', 'liquid', 'gas'], mp: -210, bp: -196, c: [1650, 2040, 1040], l: [25700, 199000], lo: -220, hi: 30}};
const UP = ['melts', 'boils'], DOWN = ['freezes', 'condenses'], KIND = ['fusion', 'vaporisation'];
export const tidy = x => Math.abs(sig(x, 5) - x) < 1e-9 * Math.abs(x) + 1e-12 ? show(x, 6) : show(sig(x, 3), 6);
export const joules = x => `${Math.abs(x) >= 100 ? show(x, 0) : tidy(x)} J`;
/** Kilojoules for labels on the picture. */
export const kilo = x => `${Math.abs(x) >= 1e5 ? show(x / 1000, 0) : tidy(sig(x / 1000, 3))} kJ`;

/** Splits a journey from T1 to T2 into stages. A sample that starts at a melting or boiling point has not started to change.
 *  `finish` says whether a change of state at the final temperature is completed. */
export function stages(key, m, T1, T2, finish = true) {
  const s = SUBSTANCES[key], down = T2 < T1, out = [], points = [s.mp, s.bp];
  const warm = (k, from, to) => { if (from !== to) out.push({kind: 'warm', state: k, from, to, c: s.c[k], dT: Math.abs(to - from), E: s.c[k] * m * Math.abs(to - from), label: `${s.states[k]} ${down ? 'cools' : 'warms'}`}); };
  const turn = i => out.push({kind: 'turn', i, from: points[i], to: points[i], l: s.l[i], fusion: KIND[i], state: down ? i + 1 : i, next: down ? i : i + 1, E: m * s.l[i], label: `${s.states[down ? i + 1 : i]} ${(down ? DOWN : UP)[i]}`});
  let T = T1; if (!down) { [0, 1].forEach(i => { const P = points[i]; if (P < T1 || P > T2) return; warm(i, T, P); T = P; if (P < T2 || finish) turn(i); }); warm(stateAt(s, T, T2), T, T2); }
  else { [1, 0].forEach(i => { const P = points[i]; if (P > T1 || P < T2) return; warm(i + 1, T, P); T = P; if (P > T2 || finish) turn(i); }); warm(stateAt(s, T2, T), T, T2); }
  let E = 0; for (const q of out) { q.start = E; E += q.E; q.end = E; } return {s, m, down, list: out, total: E};
}
/** Which state fills the gap between two temperatures. */
const stateAt = (s, a, b) => { const mid = (a + b) / 2; return mid < s.mp ? 0 : mid < s.bp ? 1 : 2; };
/** The temperature and the state after an energy E has gone in (or out). `part` is how much of a change of state is done. */
export function atEnergy(J, E, T1) {
  if (!J.list.length) return {T: T1, stage: -1, state: stateAt(J.s, T1, T1), part: 0};
  let k = J.list.findIndex(q => E < q.end - 1e-9); if (k < 0) k = J.list.length - 1; const q = J.list[k], part = Math.max(0, Math.min(1, (E - q.start) / q.E));
  return {T: q.from + (q.to - q.from) * part, stage: k, q, part, state: q.kind === 'warm' ? q.state : part >= 1 ? q.next : q.state, next: q.next};
}
/** One change of state. The room is at 20 °C, so it takes heat from hot samples and gives heat to cold ones. */
export function single(S) {
  const s = SUBSTANCES[S.sub], i = S.change === 'fusion' ? 0 : 1, T = [s.mp, s.bp][i], l = s.l[i], cold = T < 20, f = S.loss / 100, keep = cold ? 1 + f : 1 - f;
  if (S.find === 'E') { const Eh = S.m * l; return {s, i, T, l, cold, m: S.m, Eh, E: Eh, t: Eh / S.P, keep: 1}; }
  const E = S.P * S.t, Eh = E * keep, most = Eh / l, all = most > S.m0 + 1e-9, m = all ? S.m0 : most, out = {s, i, T, l, cold, E, Eh, keep, m, all, t: S.t, stop: m * l / keep / S.P};
  if (S.find === 'l') { out.read = Number(sig(m, 4)); out.used = S.P * out.stop; out.measured = out.used / out.read; } return out;
}
const secs = t => `${tidy(t)} s${t >= 60 ? ` (${tidy(sig(t / 60, 3))} minutes)` : ''}`, C1 = 'J kg⁻¹ °C⁻¹', cap = t => t[0].toUpperCase() + t.slice(1);
/** The full worked solution. E_h is turned into E with a small h by the page. */
export function working(S) { return S.mode === 'curve' ? journey(S) : one(S); }
function journey(S) {
  const J = stages(S.sub, S.m, S.T1, S.T2, S.finish), m = tidy(S.m), word = J.down ? 'given out' : 'needed';
  if (!J.list.length) return [{do: 'Compare the start and final temperatures.', maths: `ΔT = ${show(S.T2)} − ${inside(S.T1)} = 0 °C`, why: 'Nothing changes, so no energy is needed. Move one of the temperatures.'}];
  const steps = J.list.map((q, i) => { const n = J.list.length > 1 ? `Stage ${i + 1}: ` : '', E = J.list.length > 1 ? `E${'₁₂₃₄₅'[i]}` : 'E_h';
    return q.kind === 'warm' ? {do: `${n}${q.label} from ${show(q.from)} °C to ${show(q.to)} °C. Use E_h = cmΔT.`, maths: `c = ${show(q.c)} ${C1}\n${E} = ${show(q.c)} × ${m} × ${show(q.dT)}\n${E} = ${joules(q.E)}`, why: i === 0 || J.list[i - 1].kind === 'turn' ? `ΔT = ${show(Math.max(q.from, q.to))} − ${inside(Math.min(q.from, q.to))} = ${show(q.dT)} °C. The state stays the same.` : null}
      : {do: `${n}${q.label} at ${show(q.from)} °C. Use E_h = ml.`, maths: `l (${q.fusion}) = ${show(q.l)} J kg⁻¹\n${E} = ${m} × ${show(q.l)}\n${E} = ${joules(q.E)}`, why: 'The temperature stays the same, so there is no ΔT.'}; });
  steps.forEach(x => { x.do = x.do.replace(/^(Stage \d: )?(.)/, (a, p = '', c) => p + (p ? c : c.toUpperCase())); });
  if (J.list.length > 1) steps.unshift({do: 'Split the journey into stages: one for each change in temperature and one for each change of state.', maths: J.list.map((q, i) => `${i + 1}. ${q.label}: ${q.kind === 'warm' ? 'E_h = cmΔT' : 'E_h = ml'}`).join('\n')});
  const time = `t = E ÷ P = ${show(round(J.total, 0))} ÷ ${show(S.P)} = ${secs(J.total / S.P)}`, why = J.down ? null : `At ${show(S.P)} W, with no heat lost.`;
  if (J.list.length > 1) steps.push({do: `Add the stages to find the total energy ${word}${J.down ? '' : ', then find the time'}.`, maths: `E_h = ${J.list.map(q => show(round(q.E, 0))).join(' + ')}\nE_h = ${joules(J.total)}${J.down ? '' : `\n${time}`}`, why: why || 'All of this energy goes to the surroundings.'}); else if (!J.down) steps.push({do: 'Use the power to find the time.', maths: time, why});
  return steps;
}
function one(S) {
  const r = single(S), kind = KIND[r.i], L = `l = ${show(r.l)} J kg⁻¹`, verb = UP[r.i], state = r.s.states[r.i], m = tidy(sig(r.m, 4)), P = `P = ${show(S.P)} W`, t = `t = ${show(S.t)} s${S.t >= 60 ? ` (${tidy(sig(S.t / 60, 3))} minutes)` : ''}`;
  const supply = {do: 'Find the energy supplied by the heater.', maths: `E = Pt\nE = ${show(S.P)} × ${show(S.t)}\nE = ${joules(r.E)}`, why: '1 watt means 1 joule every second.'};
  if (S.find === 'E') return [{do: 'Write down what you know.', maths: `m = ${m} kg\n${L}`, why: `This is the specific latent heat of ${kind}, because the ${state} ${verb}.`}, {do: 'Put the numbers into E_h = ml. There is no ΔT, because the temperature stays the same.', maths: `E_h = ml\nE_h = ${m} × ${show(r.l)}\nE_h = ${joules(r.Eh)}`}, {do: 'Use the power to find the time.', maths: `t = E ÷ P\nt = ${show(round(r.Eh, 0))} ÷ ${show(S.P)}\nt = ${secs(r.t)}`, why: 'This is for a heater that wastes no energy.'}];
  const room = S.loss ? {do: r.cold ? `The room is warmer than the ${state}, so extra heat gets in: ${S.loss}% more.` : `Take off the heat lost to the surroundings: ${S.loss}% of it.`, maths: `E_h = ${tidy(r.keep)} × ${joules(r.E)}\nE_h = ${joules(r.Eh)}`} : null;
  if (S.find === 'm') return [{do: 'Write down what you know.', maths: `${P}   ${t}\n${L}`}, supply, ...(room ? [room] : []), {do: 'Put the numbers into E_h = ml, then divide to find m.', maths: `E_h = ml\n${show(round(r.Eh, 0))} = m × ${show(r.l)}\nm = ${show(round(r.Eh, 0))} ÷ ${show(r.l)}\nm = ${tidy(sig(r.Eh / r.l, 3))} kg`}, ...(r.all ? [{do: 'Compare with the mass you started with.', maths: `only ${tidy(S.m0)} kg to begin with`, why: `All of the ${state} has changed after ${secs(r.stop)}. The rest of the energy raises the temperature of the ${r.s.states[r.i + 1]}.`}] : [])];
  const E = show(round(r.used, 0)), before = tidy(S.m0), after = tidy(round(S.m0 - r.read, 6));
  return [{do: 'Find the energy supplied by the heater.', maths: r.all ? `it takes ${tidy(sig(r.stop, 3))} s for all of it to change\nE = Pt = ${E} J` : `E = Pt\nE = ${show(S.P)} × ${show(S.t)}\nE = ${E} J`, why: r.all ? 'Stop the clock when none is left.' : 'In class a joulemeter can measure this for you.'},
    {do: r.i ? 'Use the balance to find the mass that boiled away.' : 'Use the balance to find the mass that melted.', maths: r.i ? `m = ${before} − ${after} = ${m} kg` : `m = ${m} kg`, why: r.i ? 'The balance reading falls as the vapour leaves.' : 'The melted liquid drips into a beaker on the balance.'}, {do: 'Put the numbers into E_h = ml and divide to find l.', maths: `E_h = ml\n${E} = ${m} × l\nl = ${E} ÷ ${m}\nl = ${show(sig(r.measured, 3))} J kg⁻¹`},
    {do: 'Compare with the value in the table.', maths: `measured ${show(sig(r.measured, 3))}, table ${show(r.l)}`, why: !S.loss ? 'They agree because no heat was lost or gained.' : r.cold ? `The measured value is too small. The room is warmer than ${show(r.T)} °C, so heat from the room changed some of the ${state} as well.` : 'The measured value is too big. Some heat was lost to the surroundings, so less liquid changed than it should.'}];
}
export {cap, KIND, UP};
