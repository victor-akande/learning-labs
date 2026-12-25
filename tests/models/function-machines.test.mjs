import test from 'node:test'; import assert from 'node:assert/strict';
import {R, val, say, apply, run, undo, rule, sum, steepness, sameRule, secret} from '../../labs/function-machines/model.js';
const out = (ops, x) => val(run(ops, R(x)).pop());
test('function machines: known answers', () => {
  assert.equal(out([['+', 9]], 4), 13); assert.equal(out([['÷', 4]], 18), 4.5); assert.equal(out([['×', 4], ['−', 3]], 6), 21); assert.equal(out([['+', 5], ['×', 2]], 4), 18); assert.equal(out([['−', 5], ['÷', 2]], 30), 12.5);
  assert.deepEqual(run([['×', 3], ['+', 4]], R(7)).map(say), ['7', '21', '25']); assert.deepEqual(undo([['×', 3], ['+', 4]]), [['−', 4], ['÷', 3]]); });
test('function machines: the way numbers and rules are written', () => {
  assert.equal(say(R(10, 3)), '10/3'); assert.equal(say(R(-7, 2)), '−3.5'); assert.equal(say(R(0, 5)), '0'); assert.equal(say(R(3600)), '3,600'); assert.equal(sum(['÷', 2], R(10, 3)), '(10/3) ÷ 2 = 5/3');
  assert.equal(rule([['×', 2], ['+', 3]]), 'output = input × 2 + 3'); assert.equal(rule([['+', 3], ['×', 2]]), 'output = (input + 3) × 2'); assert.equal(rule([['+', 3], ['−', 1]]), 'output = input + 3 − 1');
  assert.equal(rule([['×', 2], ['+', 3]], true), 'y = 2x + 3'); assert.equal(rule([['+', 3], ['×', 2]], true), 'y = 2(x + 3)'); assert.equal(rule([['÷', 2], ['−', 1]], true), 'y = x/2 − 1'); assert.equal(rule([['−', 1], ['÷', 2]], true), 'y = (x − 1)/2'); assert.equal(rule([['×', 2], ['÷', 5]], true), 'y = 2x/5'); assert.equal(rule([['×', 2], ['×', 5]], true), 'y = 5 × 2x'); });
test('function machines: running backwards always returns the input, and equal rules agree everywhere', () => {
  const signs = ['+', '−', '×', '÷'], nums = [1, 2, 7, 12], inputs = [-20, -3, 0, 5, 37];
  for (const a of signs) for (const b of signs) for (const p of nums) for (const q of nums) { const ops = [[a, p], [b, q]], swap = [[b, q], [a, p]], mixed = '+−'.includes(a) !== '+−'.includes(b), k = '+−'.includes(a) ? q : p;
    for (const x of inputs) { assert.deepEqual(run(undo(ops), run(ops, R(x)).pop()).pop(), R(x)); assert.ok(Math.abs(out(ops, x + 1) - out(ops, x) - val(steepness(ops))) < 1e-9); if (sameRule(ops, swap)) assert.ok(Math.abs(out(ops, x) - out(swap, x)) < 1e-9); }
    assert.equal(sameRule(ops, swap), !mixed || k === 1); } });
test('function machines: every mystery rule is different', () => { for (const two of [false, true]) for (let i = 1; i <= 10; i++) for (let j = i + 1; j <= 10; j++) assert.ok(!sameRule(secret(i, two), secret(j, two))); });
