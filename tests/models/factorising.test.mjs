import test from 'node:test'; import assert from 'node:assert/strict';
import {poly, product, factorise, answer, pairs, ordered, check, guide, commonSteps, trinomialSteps, expand} from '../../labs/factorising/model.js';
test('factorising: writing expressions', () => {
  assert.equal(poly(1, -5, 6), 'x² − 5x + 6'); assert.equal(poly(2, 1, 0), '2x² + x'); assert.equal(poly(1, 0, -9), 'x² − 9'); assert.equal(poly(0, 0, 0), '0'); assert.equal(poly(0, -1, 4), '−x + 4');
  assert.equal(product(3, [[1, 0], [2, 5]]), '3x(2x + 5)'); assert.equal(product(1, [[1, 3], [1, 3]]), '(x + 3)²'); assert.equal(product(1, [[1, 0], [1, 0]]), 'x²'); assert.equal(product(1, [[1, 0], [1, -4]]), 'x(x − 4)');
});
test('factorising: answers worked out by hand', () => {
  const by = [[1, 7, 10, '(x + 5)(x + 2)'], [1, -9, 14, '(x − 2)(x − 7)'], [1, 3, -18, '(x + 6)(x − 3)'], [1, -2, -24, '(x + 4)(x − 6)'], [1, 0, -64, '(x + 8)(x − 8)'], [5, 0, -45, '5(x + 3)(x − 3)'], [9, 0, -16, '(3x + 4)(3x − 4)'],
    [2, 7, 3, '(x + 3)(2x + 1)'], [3, 10, -8, '(x + 4)(3x − 2)'], [2, 10, 12, '2(x + 3)(x + 2)'], [6, 9, 0, '3x(2x + 3)'], [1, 10, 25, '(x + 5)²'], [1, 2, 5, 'x² + 2x + 5'], [2, 4, 10, '2(x² + 2x + 5)'], [4, 0, 9, '4x² + 9']];
  for (const [a, b, c, want] of by) { const got = answer(a, b, c), sort = s => s.split(/(?=\()/).sort().join(''); assert.equal(sort(got), sort(want), `${a} ${b} ${c}`); }
});
test('factorising: pairs of numbers', () => {
  assert.deepEqual(pairs(10, 7), [[1, 10], [2, 5]]); assert.deepEqual(pairs(10, -7), [[-1, -10], [-2, -5]]); assert.deepEqual(pairs(-4, 3), [[-1, 4], [1, -4], [-2, 2]]); assert.deepEqual(pairs(0, 3), []); assert.equal(ordered(9, 1).length, 3);
  assert.deepEqual(check(1, 7, 10, 2, 5), {x: 7, one: 10, xOK: true, oneOK: true, fits: true}); assert.equal(check(2, 7, 3, 1, 3).fits, true); assert.equal(check(2, 7, 3, 3, 1).fits, false);
});
test('factorising: expanding always gives the start back, and nothing is missed', () => {
  for (let a = 1; a <= 9; a++) for (let b = -20; b <= 20; b++) for (let c = -36; c <= 36; c++) {
    const F = factorise(a, b, c), d = F.b * F.b - 4 * F.a * F.c;
    if (F.f) { assert.ok(F.f.flat().every(Number.isInteger)); assert.deepEqual(expand(...F.f).map(x => x * F.h + 0), [a, b, c].map(x => x + 0)); } else assert.ok(d < 0 || !Number.isInteger(Math.sqrt(d)), `${a} ${b} ${c}`);
    if (a === 1 && b && c) assert.equal(!!F.f, pairs(c, b).some(([p, q]) => p + q === b), `${b} ${c}`);
  }
});
test('factorising: every worked solution is complete and ends in a check or a clear no', () => {
  for (let a = 1; a <= 9; a++) for (let b = -20; b <= 20; b++) for (let c = -36; c <= 36; c += a > 3 ? 5 : 1) { const s = trinomialSteps(a, b, c), all = s.map(x => x.do + (x.maths || '') + (x.why || '')).join(' ');
    assert.ok(!/NaN|undefined|null|\+ −|− −|1x|--|-\d/.test(all.replace(/\d1x/g, '')), `${a} ${b} ${c}: ${all}`); if (b || c) assert.equal(/✓$/.test(s[s.length - 1].maths), !!factorise(a, b, c).f, `${a} ${b} ${c}`); assert.ok(s.length <= 7);
    const g = guide(a, b, c); assert.equal(g.ok, !!factorise(a, b, c).f, `guide ${a} ${b} ${c}`); assert.equal(g.steps[g.steps.length - 1].now, g.full); }
  for (const quad of [true, false]) for (let a = 1; a <= 12; a++) for (let b = -20; b <= 20; b++) { const s = commonSteps(quad, a, b); assert.ok(s.length >= 1 && !/NaN|undefined/.test(JSON.stringify(s))); }
});
test('factorising: the guide takes a common factor out before anything else', () => {
  const g = guide(5, 0, -45); assert.deepEqual(g.steps.map(s => s.yes), [true, true]); assert.equal(g.steps[0].now, '5(x² − 9)'); assert.deepEqual(guide(1, 0, 9).steps.map(s => s.yes), [false, false, false]); assert.deepEqual(guide(6, 9, 0).steps.map(s => s.yes), [true]);
});
