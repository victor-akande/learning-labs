import test from 'node:test'; import assert from 'node:assert/strict';
import {name, expanded, factored, inline, simplify, join, at, valueOf, simplifySteps, pairSteps, slipSteps, slipValues, slipText, SLIPS, how} from '../../labs/algebraic-fractions/model.js';
test('algebraic fractions: writing', () => {
  assert.equal(name(-3), 'x − 3'); assert.equal(name(0), 'x'); assert.equal(expanded(1, [2, 5]), 'x² + 7x + 10'); assert.equal(expanded(4, [0, 3]), '4x² + 12x'); assert.equal(expanded(1, [8, -8]), 'x² − 64'); assert.equal(expanded(4, [0]), '4x');
  assert.equal(factored(1, [2, 5]), '(x + 2)(x + 5)'); assert.equal(factored(4, [0, 3]), '4x(x + 3)'); assert.equal(factored(1, [5]), 'x + 5'); assert.equal(factored(1, [3, 3]), '(x + 3)²'); assert.equal(factored(2, [3]), '2(x + 3)'); assert.equal(factored(1, [0, 0]), 'x²');
  assert.equal(inline(1, [5], 1, []), 'x + 5'); assert.equal(inline(1, [5], 1, [-3]), '(x + 5) / (x − 3)'); assert.equal(inline(3, [5], 2, [-3]), '3(x + 5) / [2(x − 3)]'); assert.equal(inline(1, [], 1, [2]), '1 / (x + 2)'); assert.equal(inline(1, [1, 2], 1, [0]), '(x + 1)(x + 2) / x'); assert.equal(inline(1, [1], 1, [3, 3]), '(x + 1) / (x + 3)²');
});
test('algebraic fractions: answers worked out by hand', () => {
  assert.equal(simplify(1, [2, 8], 1, [2]).text, 'x + 8'); assert.equal(simplify(4, [0, 3], 4, [0]).text, 'x + 3'); assert.equal(simplify(1, [9, -7], 1, [9, -9]).text, '(x − 7) / (x − 9)'); assert.equal(simplify(6, [1, 2], 4, [2]).text, '3(x + 1) / 2'); assert.equal(simplify(1, [2], 1, [2, 3]).text, '1 / (x + 3)'); assert.equal(simplify(1, [2, 3], 1, [2, 3]).text, '1');
  assert.deepEqual(simplify(1, [9, -7], 1, [9, -9]).banned, [-9, 9]); assert.deepEqual(simplify(1, [2, 2], 1, [2]).top, [2]); assert.deepEqual(simplify(1, [0, 5], 1, [0]).banned, [0]);
  const d = join(true, 1, [4], 1, [-1], 4, 6); assert.equal(simplify(d.A, d.top, d.B, d.bot).text, '(x + 6) / (x − 1)'); assert.deepEqual(d.banned, [-6, -4, 1]);
});
test('algebraic fractions: both forms agree at every allowed value', () => {
  for (const A of [1, 2, 6]) for (const B of [1, 4]) for (let p = -5; p <= 5; p += 2) for (let q = -4; q <= 6; q += 2) for (let r = -5; r <= 5; r++) for (const s of [-4, 0, 3]) { const k = simplify(A, [p, q], B, [r, s]); for (let x = -12; x <= 12; x++) { const v = at(A, [p, q], B, [r, s], x); assert.equal(v == null, k.banned.includes(x)); if (v != null) assert.equal(v, at(k.A, k.top, k.B, k.bot, x), `${p} ${q} ${r} ${s} ${x}`); } }
  for (const div of [true, false]) for (let p = -3; p <= 3; p++) for (let s = -3; s <= 3; s++) for (let u = -3; u <= 3; u++) { const j = join(div, 2, [p, 1], 4, [2], s, u), k = simplify(j.A, j.top, j.B, j.bot); for (let x = -8; x <= 8; x++) if (!j.banned.includes(x)) { const f = (2 * (x + p) * (x + 1)) / (4 * (x + 2)), g = (x + s) / (x + u); assert.ok(Math.abs((div ? f / g : f * g) - valueOf(k.A, k.top, x) / valueOf(k.B, k.bot, x)) < 1e-9); } }
});
test('algebraic fractions: cancelling a term gives a different value', () => {
  assert.deepEqual([slipValues('each', 7, 4, 4).rightText, slipValues('each', 7, 4, 4).wrongText], ['8', '11']); assert.equal(slipValues('part', 2, 10, 8).rightText, '13'); assert.equal(slipValues('part', 2, 10, 8).wrongText, '18'); assert.equal(slipValues('both', 6, 3, 1).rightText, '7/4'); assert.equal(slipValues('square', 5, 1, 2).rightText, '9/5');
  assert.equal(slipValues('each', 7, 4, 1).same, true); assert.equal(slipValues('both', 5, 5, 3).same, true); assert.equal(slipText('both', 6, 3), '(x + 6) / (x + 3)'); assert.equal(slipText('each', 1, 3), '(x + 3) / x');
});
test('algebraic fractions: worked solutions are complete for every setting', () => {
  const ok = s => { const t = JSON.stringify(s); assert.ok(!/NaN|undefined|null|Infinity|\+ −|− −/.test(t), t); assert.ok(s.length >= 4 && s.length <= 7); };
  for (const [A, B] of [[1, 1], [6, 4], [3, 3]]) for (const top of [[2], [0], [0, 0], [3, -3], [2, 5], [0, -4], [-1, -1]]) for (const bot of [[2], [0], [3, 5], [0, 2], [-1, -1], [3, -3]]) for (const x of [-5, -2, 0, 1, 4]) { ok(simplifySteps(A, top, B, bot, x)); for (const d of [true, false]) ok(pairSteps(d, A, top, B, bot.slice(0, 1), 2, -4, x)); }
  for (const id of Object.keys(SLIPS)) for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) for (const x of [1, 3, 12]) ok(slipSteps(id, a, b, x)); assert.match(how(1, [3, -3]), /square/);
});
