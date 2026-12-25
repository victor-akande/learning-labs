import {round, sig, show} from '../../kit/num.js';
export const ROOT2 = Math.SQRT2, MAINS = 230;
export const tidy = x => Math.abs(sig(x, 5) - x) < 1e-9 * Math.abs(x) + 1e-12 ? show(x, 6) : show(sig(x, 3), 6);
/** Current in A, or in mA when it is small. */
export const amps = I => I === 0 ? '0 A' : I < 1 ? `${tidy(sig(I * 1000, 3))} mA` : `${tidy(sig(I, 3))} A`;
/** Power in W, kW or MW. */
export const watts = P => P >= 1e6 ? `${tidy(sig(P / 1e6, 3))} MW` : P >= 1e4 ? `${tidy(sig(P / 1e3, 3))} kW` : `${tidy(sig(P, 3))} W`;

/** What an oscilloscope shows. V is the quoted voltage, f the frequency in Hz, div the time base in ms, vdiv the gain in volts, both for each division. */
export function scope(S) {
  if (S.supply === 'dc') return {dc: true, V: S.V, peak: S.V, tall: S.V / S.vdiv, at: () => S.V};
  const peak = S.V * ROOT2, T = 1 / S.f; return {dc: false, V: S.V, peak, T, tall: peak / S.vdiv, wide: T * 1000 / S.div, turns: 2 * S.f, at: t => peak * Math.sin(2 * Math.PI * S.f * t)};
}
export const LINES = [25, 33, 132, 275, 400];
/** Power sent along a line. P in MW, kV in thousands of volts, R in ohms. */
export function grid(P, kV, R) { const p = P * 1e6, V = kV * 1000, I = p / V, loss = I * I * R; return {p, V, I, loss, share: loss / p * 100, arrive: p - loss}; }

/** Values chosen for this model: resistance of the earth path, of a short circuit, the breaker rating and the RCD trip current. */
export const EARTH = 1, SHORT = .5, BREAKER = 32, TRIP = .03;
/** The first instant of a fault: every current, what is live, and which devices switch the supply off. */
export function fault(S) {
  const over = S.fault === 'over', normal = (over ? S.total : S.P) / MAINS, fuse = Number(S.fuse), metal = S.kind !== 'double', out = {normal, fuse, earth: 0, person: 0, short: 0, caseLive: false};
  if (S.fault === 'case' && metal) { if (S.kind === 'earthed') out.earth = MAINS / EARTH; else out.caseLive = true; }
  if (S.fault === 'short') out.short = MAINS / SHORT;
  if (S.touch && S.fault === 'case' && out.caseLive) out.person = MAINS / (S.body * 1000);
  out.live = normal + out.earth + out.person + out.short; out.neutral = normal + out.short; out.diff = out.earth + out.person;
  out.acts = [out.live > fuse * 1.05 && 'fuse', out.live > BREAKER && 'breaker', S.rcd && out.diff >= TRIP && 'RCD'].filter(Boolean); out.off = out.acts.length > 0; return out;
}
/** Plain facts about current through the body. Limits vary from person to person. */
export const effect = I => I < .001 ? 'too small to feel' : I < .01 ? 'a tingle or a painful shock' : I < TRIP ? 'a painful shock, and muscles may not let go' : 'enough to be fatal';
const and = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`; export {and};

export function working(S) { return S.mode === 'acdc' ? trace(S) : S.mode === 'grid' ? lines(S) : safety(S); }
function trace(S) {
  const r = scope(S), div = n => `${tidy(sig(n, 3))} division${Math.abs(n - 1) < 1e-9 ? '' : 's'}`;
  if (r.dc) return [{do: 'Look at the shape of the trace.', maths: 'a flat line: direct current (d.c.)', why: 'The voltage does not change, so the electrons always move in the same direction.'}, {do: 'Read the height and multiply by the volts for each division.', maths: `V = ${div(r.tall)} × ${show(S.vdiv)} V\nV = ${tidy(S.V)} V`}, {do: 'Look for a repeating wave.', maths: 'no wave, so no period and no frequency', why: 'A battery is a d.c. supply.'}];
  return [{do: 'Find how many divisions one complete wave covers.', maths: `1 wave = ${div(r.wide)}`, why: 'One wave goes up, down past the middle, and back to where it started.'}, {do: 'Multiply by the time for each division to get the period, T.', maths: `T = ${tidy(sig(r.wide, 3))} × ${show(S.div)} ms\nT = ${tidy(sig(r.T * 1000, 3))} ms = ${tidy(sig(r.T, 3))} s`}, {do: 'Turn the period into a frequency.', maths: `f = 1 ÷ T\nf = 1 ÷ ${tidy(sig(r.T, 3))}\nf = ${show(S.f)} Hz`, why: `There are ${show(S.f)} waves every second. The current changes direction twice in each wave, so ${show(r.turns)} times a second.`},
    {do: 'Read the height of the peak and multiply by the volts for each division.', maths: `peak = ${div(r.tall)} × ${show(S.vdiv)} V\npeak = ${tidy(sig(r.peak, 3))} V`}, {do: 'Compare with the quoted value.', maths: `quoted value = ${tidy(S.V)} V\npeak ÷ √2 = ${tidy(sig(r.peak, 3))} ÷ 1.41 = ${tidy(S.V)} V`, why: 'The quoted value is always less than the peak. It is the size of d.c. supply that would light a lamp equally brightly. The √2 rule goes beyond National 5.'}];
}
function lines(S) {
  const r = grid(S.P, S.kV, S.R), b = grid(S.P, 25, S.R), k = S.kV / 25, I = tidy(sig(r.I, 4));
  const out = [{do: 'Change the units to watts and volts.', maths: `P = ${show(S.P)} MW = ${show(r.p)} W\nV = ${show(S.kV)} kV = ${show(r.V)} V`}, {do: 'Find the current in the lines.', maths: `I = P ÷ V\nI = ${show(r.p)} ÷ ${show(r.V)}\nI = ${I} A`, why: 'For the same power, a bigger voltage means a smaller current.'}, {do: 'Find the power lost as heat in the lines.', maths: `P = I²R\nP = ${I}² × ${tidy(S.R)}\nP = ${watts(r.loss)}`, why: 'The current is squared, so a small cut in the current gives a big cut in the loss.'}, {do: 'Write the loss as a percentage of the power sent.', maths: `${watts(r.loss)} ÷ ${show(S.P)} MW × 100 = ${tidy(sig(r.share, 3))}%`}];
  return S.kV === 25 ? [...out, {do: 'Now predict what a step-up transformer to 400 kV would do.', maths: '400 ÷ 25 = 16 times the voltage\n1 ÷ 16 of the current\n1 ÷ 16² = 1 ÷ 256 of the loss', why: 'Choose 400 kV to check.'}] : [...out, {do: 'Compare with sending it at 25 kV, straight from the generator.', maths: `${show(S.kV)} ÷ 25 = ${tidy(sig(k, 3))} times the voltage\nloss at 25 kV: ${watts(b.loss)} (${tidy(sig(b.share, 3))}%)\nloss is ${tidy(sig(k, 3))}² = ${tidy(sig(k * k, 3))} times smaller`, why: 'This is why the National Grid uses very high voltages.'}];
}
function safety(S) {
  const r = fault(S), over = S.fault === 'over', P = over ? S.total : S.P, i = amps(r.normal), out = [{do: over ? 'Find the total current in the extension lead.' : 'Find the current in normal use.', maths: `I = P ÷ V\nI = ${show(P)} ÷ 230\nI = ${i}`}];
  if (S.fault === 'none') out.push({do: 'Compare the live and neutral currents.', maths: `live ${i}, neutral ${i}, difference 0 A`, why: 'All the current that goes in along the live wire comes back along the neutral wire.'}, {do: 'Decide if the case is safe to touch.', maths: 'the case is at 0 V', why: S.kind === 'double' ? 'It is plastic, with two layers of insulation.' : S.kind === 'earthed' ? 'The case is joined to earth and no live part touches it.' : 'It is safe only while nothing goes wrong. The earth wire is broken, so there is no protection.'});
  if (over) out.push({do: `Compare it with the ${r.fuse} A fuse in the plug.`, maths: `${i} is ${r.live > r.fuse * 1.05 ? 'more' : 'not more'} than ${r.fuse} A`, why: r.live > r.fuse * 1.05 ? 'The fuse melts before the lead gets hot enough to start a fire. A small overload can take several minutes to melt it.' : 'The lead can carry this safely.'}, {do: 'Check the RCD.', maths: `live ${i} − neutral ${i} = 0 A`, why: 'The two currents are equal, so an RCD does nothing here. An overload is a job for a fuse or a circuit breaker.'});
  if (S.fault === 'short') out.push({do: 'Find the current when live touches neutral. The path has a very small resistance, 0.5 Ω in this model.', maths: `I = V ÷ R\nI = 230 ÷ 0.5\nI = 460 A`}, {do: `Compare it with the ${r.fuse} A fuse.`, maths: `460 A is far more than ${r.fuse} A`, why: 'The fuse melts, or the circuit breaker trips, in a small fraction of a second.'}, {do: 'Check the RCD.', maths: 'live − neutral = 0 A', why: 'The current goes out and back along the two wires, so an RCD does not notice this fault.'});
  if (S.fault === 'case') { if (S.kind === 'earthed') out.push({do: 'Find the current that flows to earth. The earth path has a small resistance, 1 Ω in this model.', maths: 'I = V ÷ R\nI = 230 ÷ 1\nI = 230 A'}, {do: `Compare it with the ${r.fuse} A fuse.`, maths: `${amps(r.live)} is far more than ${r.fuse} A`, why: 'The fuse melts, or the circuit breaker trips, and the case is no longer live.'}, S.rcd ? {do: 'Check the RCD.', maths: `${amps(r.live)} − ${amps(r.neutral)} = 230 A`, why: 'That is far more than 30 mA, so the RCD trips as well.'} : null, S.touch ? {do: 'Think about the person who is touching the case.', maths: 'earth wire: 1 Ω\nperson: thousands of ohms', why: 'Nearly all of the current takes the low-resistance earth wire, and the supply is cut off very quickly.'} : null);
    else if (S.kind === 'double') out.push({do: 'Check what the loose live wire touches.', maths: 'plastic, not metal', why: 'Plastic is an insulator, so no current flows to the outside. There is still a second layer of insulation.'}, {do: 'Decide if the case is live.', maths: 'the case stays at 0 V', why: 'This is why a double insulated appliance does not need an earth wire. It should still be repaired or replaced.'});
    else if (!S.touch) out.push({do: 'Look for a path to earth.', maths: 'the earth wire is broken, so no extra current flows', why: 'The fuse does not melt and the appliance seems normal.'}, {do: 'Find the voltage of the case.', maths: 'the case is at 230 V', why: 'This is a hidden danger. Nobody can see that the case is live.'});
    else out.push({do: `Find the current through the person. The path has a resistance of ${show(S.body)} kΩ here.`, maths: `I = V ÷ R\nI = 230 ÷ ${show(S.body * 1000)}\nI = ${tidy(sig(r.person, 3))} A = ${amps(r.person)}`, why: `This is ${effect(r.person)}. Wet skin has a much smaller resistance, so the current is bigger.`}, {do: `Compare the live current with the ${r.fuse} A fuse.`, maths: `${tidy(sig(r.live, 4))} A is ${r.live > r.fuse * 1.05 ? 'more' : 'less'} than ${r.fuse} A`, why: r.acts.includes('fuse') ? 'The appliance itself uses too much current for this fuse.' : 'The fuse does not melt. A fuse protects cables, not people.'}, S.rcd ? {do: 'Check the RCD. It compares the live and neutral currents.', maths: `difference = ${amps(r.diff)}`, why: r.diff >= TRIP ? 'That is at least 30 mA, so the RCD switches off in a few hundredths of a second. This can save a life.' : 'That is less than 30 mA, so this RCD does not trip. An RCD is an extra safety net, not a reason to take risks.'} : {do: 'Look for anything else that could switch it off.', maths: 'no RCD fitted', why: 'Nothing cuts off the supply. Tick “RCD fitted” to see the difference.'}); }
  return out.filter(Boolean);
}
