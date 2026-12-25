/** Flame colour words follow the SQA data booklet wording used in class. */
export const IONS = {
  Li: {sym: 'Li⁺', name: 'lithium', word: 'red', hex: '#ff1626'}, Na: {sym: 'Na⁺', name: 'sodium', word: 'yellow', hex: '#ffc014'}, K: {sym: 'K⁺', name: 'potassium', word: 'lilac', hex: '#b78bff'},
  Ca: {sym: 'Ca²⁺', name: 'calcium', word: 'orange-red', hex: '#ff7a14'}, Sr: {sym: 'Sr²⁺', name: 'strontium', word: 'red', hex: '#ff1a1a'}, Ba: {sym: 'Ba²⁺', name: 'barium', word: 'green', hex: '#63d936'}, Cu: {sym: 'Cu²⁺', name: 'copper(II)', word: 'blue-green', hex: '#10c48c'}};
/** What is seen. `residue` is an ion left on a loop that was not cleaned. */
export function observe(ion, residue, air) {
  if (air < .5) return {clear: false, why: 'air'};
  if (residue && IONS[residue].word !== IONS[ion].word) return {clear: false, why: 'dirty', words: [IONS[residue].word, IONS[ion].word]};
  return {clear: true, word: IONS[ion].word};
}
/** Every ion that matches a colour word, because two ions share red. */
export const matching = word => Object.keys(IONS).filter(k => IONS[k].word === word);
