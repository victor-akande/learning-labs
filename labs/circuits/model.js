import {sig, show} from '../../kit/num.js';
/** Each layout is a row of blocks in series. A block is a list of parallel branches, and a branch is a list of components in series. */
export const LAYOUTS = {one: [[[0]]], s2: [[[0]], [[1]]], s3: [[[0]], [[1]], [[2]]], p2: [[[0], [1]]], p3: [[[0], [1], [2]]], mixed: [[[0]], [[1], [2]]], mixed2: [[[0, 1], [2]]]};
export const count = layout => LAYOUTS[layout].flat(2).length;
const NAME = ['R₁', 'R₂', 'R₃'], sum = a => a.reduce((x, y) => x + y, 0);
const exact = (x, n) => Math.abs(sig(x, n) - x) <= 1e-9 * Math.abs(x);
/** Three significant figures, or up to five when that is the exact value. */
export const tidy = x => show(exact(x, 5) ? x : sig(x, 3), 6);
/** Four significant figures, for values that are used again in the working. */
export const long = x => show(exact(x, 5) ? x : sig(x, 4), 7);
export const amps = I => I && I < .1 ? `${tidy(sig(I * 1000, 3))} mA` : `${tidy(sig(I, 3))} A`;

/** Solves a circuit. S: {layout, V, R: [ohms], on, broken: index or -1}. Gives the total resistance, supply current, and I, V and P for each component. */
export function solve(S) {
  const blocks = LAYOUTS[S.layout], n = count(S.layout), r = i => i === S.broken ? Infinity : S.R[i];
  const branchR = b => sum(b.map(r)), blockR = k => { const g = sum(k.map(b => 1 / branchR(b))); return g ? 1 / g : Infinity; };
  const path = sum(blocks.map(blockR)), RT = S.on ? path : Infinity, I = S.V / RT, parts = Array.from({length: n}, () => ({I: 0, V: 0, P: 0, R: 0}));
  for (const k of blocks) {
    // With no current, all of the supply voltage is across the gap.
    const kR = blockR(k), across = !S.on ? 0 : path === Infinity ? (kR === Infinity ? S.V : 0) : I * kR;
    for (const b of k) { const bR = branchR(b), i = across / bR; for (const c of b) { const V = c === S.broken ? across : i * S.R[c]; parts[c] = {I: i, V, P: i * V, R: S.R[c]}; } }
  }
  return {RT, I, P: S.V * I, parts, live: I > 0};
}
/** The parts of the layout that can carry a current when one component is broken. */
export function living(layout, broken) {
  const out = LAYOUTS[layout].map(k => k.filter(b => !b.includes(broken))); return out.every(k => k.length) ? out : [];
}
/** A typical filament lamp: its resistance rises as the filament gets hotter. The values are chosen for this model. */
export const COLD = 1, HOT = 6, FULL = 12;
export const lampR = V => COLD + (HOT - COLD) * (V / FULL) ** .6;
export const curveI = (part, V, R) => part === 'lamp' ? V / lampR(V) : V / R;

export function working(S) { return S.mode === 'graph' ? graphSteps(S) : circuitSteps(S); }
function graphSteps(S) {
  const step = V => { const I = curveI(S.part, V, S.R); return {I, R: V / I, line: `V = ${long(V)} V, I = ${long(I)} A\nR = V ÷ I = ${long(V)} ÷ ${long(I)} = ${tidy(V / I)} Ω`}; }, half = S.V / 2, a = step(S.V), b = step(half);
  return [{do: 'Read the voltage and the current at the marked point. Then find the resistance.', maths: a.line, why: 'Ohm’s law is V = IR, so R = V ÷ I.'}, {do: 'Do the same at half the voltage.', maths: b.line},
    S.part === 'lamp' ? {do: 'Compare the two resistances.', maths: `${tidy(b.R)} Ω rises to ${tidy(a.R)} Ω`, why: 'More current makes the filament hotter, and a hot metal has more resistance. So the graph is a curve, not a straight line.'}
      : {do: 'Compare the two resistances.', maths: `both are ${tidy(a.R)} Ω`, why: 'The resistance stays constant, so the current is directly proportional to the voltage. The graph is a straight line through the origin.'},
    {do: 'Find the power at the marked point.', maths: `P = IV\nP = ${long(a.I)} × ${long(S.V)}\nP = ${tidy(a.I * S.V)} W`}];
}
function circuitSteps(S) {
  const s = solve(S), out = [], V = `${long(S.V)} V`;
  if (!S.on) return [{do: 'Look for a complete path from one end of the battery to the other.', maths: 'switch open: there is a gap', why: 'Charges can only flow round a complete circuit.'}, {do: 'Write down the current.', maths: 'I = 0 A everywhere'}, {do: 'Write down the voltages.', maths: `across each component: 0 V\nacross the battery: ${V}\nacross the open switch: ${V}`, why: 'The battery still has a voltage. Close the switch to let the charges flow.'}];
  if (!s.live) return [{do: 'Look for a complete path from one end of the battery to the other.', maths: `component ${S.broken + 1} is broken: there is a gap`, why: 'All the current has to pass through this component, so the whole circuit stops.'}, {do: 'Write down the current.', maths: 'I = 0 A everywhere'}, {do: 'Write down the voltages.', maths: `across the gap: ${V}\nacross the other components: 0 V`, why: 'V = IR gives 0 V where there is resistance but no current. A voltmeter across the gap reads the battery voltage, which is a good way to find the broken part.'}];
  const blocks = living(S.layout, S.broken), R = i => long(S.R[i]), r = b => sum(b.map(i => S.R[i])), names = b => b.map(i => NAME[i]), single = blocks.length === 1;
  if (S.broken >= 0) { const dead = LAYOUTS[S.layout].flat().find(b => b.includes(S.broken)), shut = dead.length > 1; out.push({do: `Leave out the branch with component ${S.broken + 1}. It is broken.`, maths: `I = 0 A in ${dead.map(i => NAME[i]).join(' and ')}`, why: shut ? 'The two components are in the same branch, so both stop. The other branch still has a complete path.' : 'The other branches still have a complete path, so they keep working.'}); }
  const all = blocks.flat(2);
  // Total resistance
  const pair = blocks.find(k => k.length > 1), RP = pair && 1 / sum(pair.map(b => 1 / r(b))), goal = single ? 'R_T' : 'R_P';
  if (pair) {
    const deep = pair.find(b => b.length > 1); if (deep) out.push({do: `Add the resistances in the branch with ${names(deep).join(' and ')}.`, maths: `${names(deep).join(' + ')} = ${deep.map(R).join(' + ')} = ${long(r(deep))} Ω`, why: 'Resistances in series add.'});
    out.push({do: single ? 'Find the total resistance of the parallel branches.' : 'Find the resistance of the parallel part, R_P.', maths: `1/${goal} = ${pair.map(b => b.length > 1 ? '1/(R₁ + R₂)' : `1/${NAME[b[0]]}`).join(' + ')}\n1/${goal} = ${pair.map(b => `1/${long(r(b))}`).join(' + ')} = ${long(1 / RP)}\n${goal} = 1 ÷ ${long(1 / RP)} = ${long(RP)} Ω`, why: 'Remember the last step: turn 1/R back into R. The answer is always smaller than the smallest branch.'});
  }
  if (!pair && all.length === 1) out.push({do: 'Find the total resistance.', maths: `R_T = ${NAME[all[0]]} = ${R(all[0])} Ω`, why: `There is only one ${S.broken >= 0 ? 'path left' : 'component'}.`});
  else if (!pair) out.push({do: 'Add the resistances to find the total resistance.', maths: `R_T = ${names(all).join(' + ')}\nR_T = ${all.map(R).join(' + ')}\nR_T = ${long(s.RT)} Ω`, why: 'In series the current has to pass through every component, one after the other.'});
  else if (!single) out.push({do: 'Add the part in series.', maths: `R_T = R₁ + R_P\nR_T = ${R(0)} + ${long(RP)}\nR_T = ${long(s.RT)} Ω`});
  out.push({do: 'Find the current from the battery.', maths: `I = V ÷ R_T\nI = ${long(S.V)} ÷ ${long(s.RT)}\nI = ${long(s.I)} A`, why: 'Ohm’s law, V = IR, works for the whole circuit when you use the total resistance.'});
  // Voltages and currents
  const VR = i => `V${NAME[i][1]} = ${long(s.parts[i].I)} × ${R(i)} = ${tidy(s.parts[i].V)} V`;
  if (all.length > 1) {
    if (!pair) out.push({do: 'The current is the same everywhere. Use V = IR to find the voltage across each component.', maths: `${all.map(VR).join('\n')}\ncheck: the voltages add up to ${V}`, why: 'Series components share the supply voltage. The biggest resistance gets the biggest share.'});
    else if (!single) { const P = s.I * RP; out.push({do: 'Find how the voltage is shared.', maths: `V₁ = ${long(s.I)} × ${R(0)} = ${tidy(s.parts[0].V)} V\nparallel part = ${long(S.V)} − ${tidy(s.parts[0].V)} = ${tidy(P)} V`, why: 'R₁ carries all of the current. The two branches both have the same voltage.'}, {do: 'Find the current in each branch.', maths: `${pair.map(([i]) => `I${NAME[i][1]} = ${long(P)} ÷ ${R(i)} = ${tidy(s.parts[i].I)} A`).join('\n')}\ncheck: the branch currents add up to ${tidy(s.I)} A`}); }
    else { out.push({do: `Every branch has the full ${V} across it. Find the current in each branch.`, maths: `${pair.map(b => b.length > 1 ? `I₁ = I₂ = ${long(S.V)} ÷ ${long(r(b))} = ${long(s.parts[b[0]].I)} A` : `I${NAME[b[0]][1]} = ${long(S.V)} ÷ ${R(b[0])} = ${tidy(s.parts[b[0]].I)} A`).join('\n')}\ncheck: the branch currents add up to ${tidy(s.I)} A`, why: 'The smallest resistance carries the biggest current.'});
      const deep = pair.find(b => b.length > 1); if (deep) out.push({do: 'Share the voltage in the branch with two components.', maths: `${deep.map(VR).join('\n')}\ncheck: these add up to ${V}`}); }
  }
  out.push({do: 'Find the power of each component with P = IV.', maths: `${all.map(i => `P${NAME[i][1]} = ${long(s.parts[i].I)} × ${long(s.parts[i].V)} = ${tidy(s.parts[i].P)} W`).join('\n')}${all.length > 1 ? `\ntotal = ${tidy(s.P)} W` : ''}`, why: S.kind === 'resistors' ? 'Resistors change electrical energy into heat.' : 'The more power a lamp has, the brighter it is.'});
  return out;
}
export {NAME};
