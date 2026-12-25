import test from 'node:test'; import assert from 'node:assert/strict';
import {poly, split, factored, solve, value, firstMove, cards, equation, sensible, steps, checkLine, line} from '../../labs/solving-quadratics/model.js';
const xs = (...a) => solve(...a).map(r => r.text).sort();
test('solving: answers worked out by hand', () => {
  assert.deepEqual(xs(1, 3, -10), ['2', '−5']); assert.deepEqual(xs(1, -4, -21), ['7', '−3']); assert.deepEqual(xs(1, 0, -100), ['10', '−10']); assert.deepEqual(xs(5, -35, 0), ['0', '7']); assert.deepEqual(xs(5, -20, 15), ['1', '3']);
  assert.deepEqual(xs(9, 0, -4), ['2/3', '−2/3']); assert.deepEqual(xs(2, 5, -3), ['1/2', '−3']); assert.deepEqual(xs(1, -10, 25), ['5']); assert.deepEqual(xs(3, 0, 0), ['0']); assert.deepEqual(xs(1, 2, 5), []); assert.deepEqual(xs(1, 0, -5), ['≈ 2.24', '≈ −2.24']);
});
test('solving: factorised form', () => { assert.equal(factored(1, 3, -10), '(x + 5)(x − 2)'); assert.equal(factored(2, -14, 0), '2x(x − 7)'); assert.equal(factored(5, 0, -45), '5(x + 3)(x − 3)'); assert.equal(factored(1, -10, 25), '(x − 5)²'); assert.equal(factored(1, 0, 0), 'x²'); assert.equal(factored(1, 1, 1), 'x² + x + 1'); assert.equal(line([1, 0]), 'x'); });
test('solving: every exact answer makes the left side zero, and the factors multiply back', () => {
  for (let a = 1; a <= 9; a++) for (let b = -20; b <= 20; b++) for (let c = -45; c <= 45; c++) { const F = split(a, b, c); for (const r of solve(a, b, c)) assert.ok(Math.abs(value(a, b, c, r.x)) < 1e-6, `${a} ${b} ${c}`);
    if (F.list) { const [[k, m], [p, q]] = F.list; assert.deepEqual([F.front * k * p, F.front * (k * q + m * p) + 0, F.front * m * q + 0], [a, b, c]); } else assert.ok(c); }
});
test('solving: choosing the first move', () => { assert.equal(firstMove(1, 5, 0, 0, 14), 'move'); assert.equal(firstMove(3, 0, -27), 'common'); assert.equal(firstMove(1, 0, -9), 'squares'); assert.equal(firstMove(1, -7, 0), 'common'); assert.equal(firstMove(1, 2, -3), 'tri'); assert.equal(firstMove(1, 0, 9), 'none');
  for (let s = 1; s <= 60; s++) { const list = cards(s); assert.equal(list.length, 6); assert.deepEqual(list, cards(s)); for (const [a, b, c, d, e] of list) { assert.ok(firstMove(a, b, c, d, e) !== 'none'); assert.ok(split(a, b - d, c - e).list, equation([a, b, c, d, e])); assert.ok(!/1x/.test(equation([a, b, c, d, e]).replace(/\d1x/g, ''))); } } });
test('solving: only answers that fit the situation are kept', () => { assert.deepEqual(sensible(solve(1, 3, -40), 'length').map(r => r.text), ['5']); assert.equal(sensible(solve(1, -7, 0), 'time').length, 2); assert.equal(sensible(solve(1, -7, 0), 'length').length, 1); });
test('solving: checking by substitution', () => { assert.equal(checkLine(1, 3, -10, solve(1, 3, -10)[0]), 'x = −5:  (−5)² + 3 × (−5) − 10 = 25 − 15 − 10 = 0 ✓'); assert.equal(checkLine(9, 0, -4, solve(9, 0, -4)[1]), 'x = 2/3:  9 × (2/3)² − 4 = 4 − 4 = 0 ✓'); });
test('solving: worked solutions are complete for every setting', () => {
  for (const [a, d, e] of [[1, 0, 0], [2, 0, 0], [5, 0, 0], [1, 3, 14], [1, -4, 0], [1, 0, -9]]) for (let b = -20; b <= 20; b++) for (let c = -45; c <= 45; c += 3) for (const m of ['any', 'length', 'time']) { const s = steps(a, b, c, d, e, m), all = JSON.stringify(s); assert.ok(s.length >= 2 && s.length <= 8, all); assert.ok(!/NaN|undefined|null|Infinity|\+ −|− −/.test(all), all); for (const l of all.match(/= [^=]* ✓/g) || []) assert.equal(l, '= 0 ✓'); }
});
