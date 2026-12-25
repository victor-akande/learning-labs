import test from 'node:test'; import assert from 'node:assert/strict';
import {FAMILY, isTrig, show, value, parentValue, slope, equation, equation2, second, crossings, xcuts, ycuts, feature, moves, working} from '../../labs/graph-explorer/model.js';
const D = {f: 'quadratic', m: 2, c: 1, a: 1, b: 1, h: 0, hd: 0, k: 0, base: 2, r: 5, g: 'none', gt: 'none', p: 1, q: 0, t: 2, td: 30, side: 'up', tan: false};
const S = o => ({...D, ...o}), near = (a, b, e = 1e-6, m = '') => assert.ok(Math.abs(a - b) < e, `${a} is not ${b} ${m}`), text = s => working(s).map(x => [x.do, x.maths, x.why].join('\n')).join('\n');

test('hand-worked points on every family', () => {
  assert.equal(value(S({f: 'line', m: -2, c: 5}), 4), -3); assert.equal(value(S({a: 2, h: 3, k: -4}), 5), 4); assert.equal(value(S({f: 'cubic', a: .5, h: -1, k: 4}), 1), 8); assert.equal(value(S({f: 'reciprocal', a: 4, h: 2, k: 1}), 4), 3);
  assert.equal(value(S({f: 'exponential', a: 6, base: .5, k: 2}), 2), 3.5); assert.equal(value(S({f: 'root', a: 2, b: -1, h: 3, k: -4}), -1), 0); assert.equal(value(S({f: 'sine', a: 2, b: 3, hd: 30, k: 1}), 60), 3); assert.equal(value(S({f: 'cosine', a: -4, k: 5}), 120), 7); assert.equal(value(S({f: 'tangent'}), 45), 1);
  assert.equal(value(S({f: 'circle'}), 3), 4); assert.equal(value(S({f: 'circle'}), 3, true), -4); assert.equal(parentValue(S({f: 'exponential', base: 3}), 2), 9);
});
test('gaps have no value and no gradient', () => {
  for (const [o, x] of [[{f: 'reciprocal', h: 2}, 2], [{f: 'root', h: 2}, 1], [{f: 'tangent'}, 90], [{f: 'tangent', b: 2, hd: -45}, 0], [{f: 'circle'}, 6]]) { assert.ok(Number.isNaN(value(S(o), x)), JSON.stringify(o)); assert.ok(Number.isNaN(slope(S(o), x))); }
  assert.ok(Number.isNaN(slope(S({f: 'circle'}), 5))); assert.equal(slope(S({f: 'circle'}), 3), -.75); assert.deepEqual(ycuts(S({f: 'reciprocal'})), []);
});
test('equations are written the usual way', () => {
  const E = o => equation(S(o)); assert.equal(E({h: 3, k: -4}), 'y = (x − 3)² − 4'); assert.equal(E({a: -2, b: 2, h: -4, k: 9}), 'y = −2[2(x + 4)]² + 9'); assert.equal(E({f: 'line', m: 1, c: 0}), 'y = x'); assert.equal(E({f: 'line', m: 0, c: -3}), 'y = −3'); assert.equal(E({f: 'line', m: -1, c: 2}), 'y = −x + 2');
  assert.equal(E({f: 'reciprocal', a: 4, h: 2, k: 1}), 'y = 4/(x − 2) + 1'); assert.equal(E({f: 'exponential', a: 3}), 'y = 3 × 2ˣ'); assert.equal(E({f: 'sine', a: 2, hd: 30}), 'y = 2 sin (x − 30°)'); assert.equal(E({f: 'cosine', b: 4}), 'y = cos 4x'); assert.equal(E({f: 'circle', h: 2, k: -1}), '(x − 2)² + (y + 1)² = 25'); assert.equal(E({f: 'root'}), 'y = √x');
  assert.equal(equation2(S({g: 'line', p: 3, q: 4})), 'y = 3x + 4'); assert.equal(equation2(S({f: 'cosine', gt: 'line', p: 0, q: 7})), 'y = 7');
});
test('numbers round and scale properly', () => { assert.equal(show(-.625, 2), '−0.63'); assert.equal(show(.625, 2), '0.63'); assert.equal(show(-.001, 2), '0'); assert.equal(show(4 ** 60, 2), '1.33 × 10³⁶'); assert.equal(show(-9.999e8, 2), '−1 × 10⁹'); assert.equal(show(1234.5, 2), '1,234.5'); });
test('key features and crossings', () => {
  assert.equal(feature(S({a: -2, h: 1, k: 3})).text, '(1, 3) maximum'); assert.deepEqual(xcuts(S({h: 3, k: -4})), [1, 5]); assert.deepEqual(xcuts(S({f: 'circle'})), [-5, 5]); assert.deepEqual(xcuts(S({f: 'sine'})), [-360, -180, 0, 180, 360]); assert.deepEqual(xcuts(S({f: 'exponential', k: -8})), [3]); assert.deepEqual(xcuts(S({k: 1})), []);
  assert.deepEqual(crossings(S({g: 'line', p: 1, q: 2})), [[-1, 1], [2, 4]]); assert.deepEqual(crossings(S({f: 'circle', g: 'line', p: 1, q: 1})), [[-4, -3], [3, 4]]); assert.deepEqual(crossings(S({f: 'exponential', a: 6, base: .5, k: 2, g: 'line', p: 0, q: 5})), [[1, 5]]); assert.equal(crossings(S({f: 'line', m: 3, c: 4, g: 'line', p: 3, q: 4})), 'same');
  assert.deepEqual(crossings(S({f: 'line', m: 3, c: 4, g: 'line', p: 3, q: 1})), []); assert.deepEqual(crossings(S({g: 'line', p: 2, q: -1})), [[1, 1]]); assert.equal(crossings(S({f: 'cosine', a: -4, k: 5, gt: 'line', p: 0, q: 7})).length, 4); assert.equal(moves(S({})).length, 0);
});
const calc = s => { const t = s.replace(/[−]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/,(?=\d{3})/g, '').replace(/°/g, '').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)').replace(/(\(-?[\d.]+\)|[\d.]+)²/g, '(($1)**2)').replace(/(\(-?[\d.]+\)|[\d.]+)³/g, '(($1)**3)'); return /^(Math\.sqrt|[-\d.()+*/\s])+$/.test(t) ? Function(`return (${t})`)() : null; };
test('sweep: roots, crossings, slopes and every line of arithmetic', () => {
  let n = 0, sums = 0; const pick = l => l[(n * 7 + n % 11 * 3 + (n >> 3)) % l.length];
  for (const f of Object.keys(FAMILY)) for (let i = 0; i < 260; i++) { n++;
    const T = isTrig(f), s = S({f, m: pick([-6, -1, -.5, 0, .5, 1, 4]), c: (n * 3) % 21 - 10, a: pick([-10, -2.5, -1, .5, 1, 3, 7.5]), b: [1, -1, 2, -.5, 1.5, 4, -3][(n * 5) % 7], h: (n * 13) % 21 - 10, hd: 15 * ((n * 11) % 25 - 12), k: (n * 17) % 21 - 10, base: [.5, 1, 1.5, 2, 3, 4][n % 6], r: n % 12 + 1, t: ((n * 19) % 81 - 40) / 2, td: 15 * ((n * 23) % 97 - 48), side: n % 2 ? 'up' : 'low', tan: n % 3 === 0, g: ['none', 'line', 'quadratic', 'reciprocal', 'exponential'][n % 5], gt: ['none', 'line', 'sine', 'cosine'][n % 4], p: pick([-6, -.5, 0, 1, 2.5]), q: (n * 5) % 21 - 10}), where = JSON.stringify(s), x = T ? s.td : s.t, low = f === 'circle' && s.side === 'low';
    for (const v of xcuts(s)) if (Math.abs(v) < 400) { const y = f === 'circle' ? Math.min(Math.abs(value(s, v)), Math.abs(value(s, v, true))) : value(s, v); if (Number.isFinite(y)) near(y, 0, 2e-3 * Math.max(1, Math.abs(slope(s, v) || 1)), where); }
    const c = i % 4 ? [] : crossings(s); if (c !== 'same') for (const [u, y] of c) { near(second(s, u), y, 1e-3 * Math.max(1, Math.abs(y)), where); const y1 = [value(s, u), value(s, u, true)]; assert.ok(y1.some(v => Math.abs(v - y) < 1e-2 * Math.max(1, Math.abs(y))), where + u); }
    const e = 1e-5, m = slope(s, x, low), d = (value(s, x + e, low) - value(s, x - e, low)) / (2 * e); if (Number.isFinite(m) && Number.isFinite(d) && Math.abs(m) < 1e4) near(m, d, 1e-2 * Math.max(1, Math.abs(m)), where);
    const w = i % 4 ? [] : working(s), all = w.map(z => [z.do, z.maths, z.why].join('\n')).join('\n'); if (w.length) assert.ok(w.length >= 3 && w.length <= 7, `${w.length} steps ${where}`); assert.ok(!/NaN|undefined|Infinity|null|--|− −|\+ −|−0(?![.\d])/.test(all), all + where);
    for (const l of w.flatMap(z => (z.maths || '').split('\n'))) { if (/×\s10[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(l)) continue; const parts = l.replace(/^(x|y|gradient|radius|tangent)(:|\s(?=[=≈]))\s*[=≈]?\s*/, '').split(/\s[=≈]\s/); for (let j = 1; j < parts.length; j++) { const A = calc(parts[j - 1]), B = calc(parts[j]); if (A === null || B === null || !Number.isFinite(A)) continue; sums++; near(A, B, .0051 + Math.abs(A) * 2e-3 + (/≈/.test(l) ? .0006 * 12 : 0), `${l} ${where}`); } } }
  assert.ok(sums > 700, String(sums)); assert.ok(text(S({f: 'line'})).includes('y = mx + c'));
});
