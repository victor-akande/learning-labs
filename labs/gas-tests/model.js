export const MOLAR = 24000; // cm³ of any gas per mole at room temperature
export const GAS = {
  h2: {name: 'hydrogen', eq: 'Mg + 2HCl → MgCl₂ + H₂', solid: 'magnesium', gfm: 24, maxMass: .24}, co2: {name: 'carbon dioxide', eq: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', solid: 'calcium carbonate', gfm: 100, maxMass: 1},
  o2: {name: 'oxygen', eq: '2H₂O₂ → 2H₂O + O₂', solid: 'manganese dioxide catalyst', maxMass: 1}};
/** Moles and volume of gas made. mass in g, conc in mol/l, vol in cm³. */
export function yieldOf(g, mass, conc, vol) {
  const nl = conc * vol / 1000; if (g === 'o2') return {n: nl / 2, cm3: nl / 2 * MOLAR, limit: 'hydrogen peroxide'};
  const ns = mass / GAS[g].gfm, n = Math.min(ns, nl / 2), even = Math.abs(ns - nl / 2) < 1e-9; return {n, cm3: n * MOLAR, limit: even ? 'neither' : ns < nl / 2 ? GAS[g].solid : 'acid'};
}
/** Simplified rate constant per second: teaching model only, not measured data. */
export const speed = (g, mass, conc, powder) => (g === 'o2' ? .035 * Math.sqrt(mass / .5) : (g === 'h2' ? .06 : .03) * conc) * (powder ? 2.5 : 1);
export const volumeAt = (max, k, t) => max * (1 - Math.exp(-k * t));
/** How well a method catches a gas: good, part or none. */
export const CATCH = {
  water: {h2: ['good', 'Hydrogen is almost insoluble, so it bubbles up and pushes the water out.'], o2: ['good', 'Oxygen is only very slightly soluble, so it pushes the water out.'], co2: ['part', 'Some of the carbon dioxide dissolves in the water, so the volume reads too low.']},
  down: {h2: ['good', 'Hydrogen is much lighter than air, so it fills the upside-down tube from the top.'], o2: ['none', 'Oxygen is slightly heavier than air, so it falls out of the upside-down tube.'], co2: ['none', 'Carbon dioxide is heavier than air, so it falls out of the upside-down tube.']},
  up: {h2: ['none', 'Hydrogen is lighter than air, so it rises straight out of the open jar.'], o2: ['part', 'Oxygen is only slightly heavier than air, so it mixes with the air in the jar.'], co2: ['good', 'Carbon dioxide is heavier than air, so it sinks and fills the jar from the bottom.']},
  syringe: {h2: ['good', 'The gas pushes the plunger out.'], o2: ['good', 'The gas pushes the plunger out.'], co2: ['good', 'The gas pushes the plunger out and cannot dissolve.']}};
export const measures = m => m === 'water' || m === 'syringe';
/** Result of testing what was caught. Returns [sentence, positive?]. */
export function test(g, how, caught) {
  if (caught === 'none') return [how === 'lime' ? 'The limewater stays clear. The tube only has air in it.' : how === 'lit' ? 'The splint keeps burning as normal. The tube only has air in it.' : 'The splint just glows. The tube only has air in it.', false];
  if (how === 'glow') return g === 'o2' ? caught === 'part' ? ['The splint glows brighter but does not relight. The oxygen is mixed with air.', false] : ['The glowing splint relights.', true] : ['The glowing splint does not relight.', false];
  if (how === 'lit') return g === 'h2' ? ['A squeaky pop.', true] : g === 'co2' ? ['The lit splint goes out.', false] : ['The lit splint burns more brightly.', false];
  return g === 'co2' ? ['The limewater turns cloudy.', true] : ['The limewater stays clear.', false];
}
/** Facts used to choose a method. */
export const FACTS = {h2: {soluble: 'almost insoluble in water', air: 'much lighter than air', ideal: 'over water'}, o2: {soluble: 'only very slightly soluble', air: 'slightly heavier than air', ideal: 'over water'}, co2: {soluble: 'fairly soluble in water', air: 'heavier than air', ideal: 'upward displacement of air'}};
/** The one positive test for each gas. */
export const PROOF = {h2: ['lit splint at the mouth of the tube', 'squeaky pop'], o2: ['glowing splint inside the tube', 'splint relights'], co2: ['bubble through limewater', 'turns cloudy']};
/** Choosing a way to collect a gas: over water if it hardly dissolves, otherwise by displacing air. */
export const choose = (insoluble, lighter) => insoluble ? 'over water' : lighter ? 'downward displacement of air' : 'upward displacement of air';
