import test from 'node:test'; import assert from 'node:assert/strict';
import {FLIP, holds, compare, num, lin, solve, stages, wholes, act, doing} from '../../labs/inequalities/model.js';
const answer = (...a) => { const s = solve(...a); return `x ${s.rel} ${num(s.n, s.d)}`; };
test('inequalities: solved by hand', () => {
  assert.equal(answer(3, 4, '>', 19), 'x > 5'); assert.equal(answer(4, 2, '≤', 20), 'x ≤ 4.5'); assert.equal(answer(-2, 0, '<', 8), 'x > −4'); assert.equal(answer(-3, 12, '<', -6), 'x > 6'); assert.equal(answer(-3, 10, '>', 1), 'x < 3'); assert.equal(answer(3, 0, '≥', -10), 'x ≥ −10/3'); assert.equal(answer(1, 0, '<', 7), 'x < 7'); });
test('inequalities: the ends count only with ≤ and ≥', () => { assert.ok(holds(120, '≥', 120)); assert.ok(!holds(120, '>', 120)); assert.ok(holds(3, '≤', 3)); assert.ok(!holds(3, '<', 3));
  assert.deepEqual(wholes(-2, '≤', 4, '<'), [-2, -1, 0, 1, 2, 3]); assert.deepEqual(wholes(5, '≤', 5, '≤'), [5]); assert.deepEqual(wholes(5, '<', 5, '≤'), []); assert.deepEqual(wholes(1, '<', 2, '<'), []); });
test('inequalities: written neatly', () => { assert.equal(lin(2, 3), '2x + 3'); assert.equal(lin(-1, 5), '5 − x'); assert.equal(lin(-4, -5), '−4x − 5'); assert.equal(lin(1, -4), 'x − 4'); assert.equal(lin(-1, 0), '−x'); assert.equal(num(-7, 2), '−3.5'); assert.equal(num(4, -6), '−2/3'); assert.equal(num(0, -3), '0'); assert.equal(doing('+', -3), '− 3'); assert.equal(doing('÷', -2), '÷ (−2)'); });
test('inequalities: every line of a solution is true for exactly the same values of x', () => {
  for (const rel of Object.keys(FLIP)) for (let p = -6; p <= 6; p++) for (let q = -12; q <= 12; q += 3) for (let r = -20; r <= 20; r += 4) { if (!p) continue; const lines = stages(p, q, rel, r);
    for (let x = -15; x <= 15; x += 2.5) { const want = holds(p * x + q, rel, r); for (const s of lines) assert.equal(holds(s.p * x + s.q, s.rel, s.n / s.d), want, `${p}x + ${q} ${rel} ${r} at ${x}`); } } });
test('inequalities: only a negative multiplier swaps the order', () => { for (let a = -10; a <= 10; a += 2) for (let b = -9; b <= 10; b += 3) for (let m = -5; m <= 5; m++) for (const op of ['×', '÷', '+']) { if (op === '÷' && !m) continue; const [p, s] = act(op, m, a), [q, t] = act(op, m, b), before = compare(a, b), after = compare(p / s, q / t);
  assert.equal(after, op !== '+' && m === 0 ? '=' : before === '=' || op === '+' || m > 0 ? before : FLIP[before]); } });
