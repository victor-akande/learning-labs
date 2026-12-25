import test from 'node:test'; import assert from 'node:assert/strict';
import {LAYOUTS, count, solve, living, working, lampR, curveI, amps, tidy} from '../../labs/circuits/model.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} should be ${b}`);
const at = (layout, V, R, more = {}) => solve({layout, V, R, on: true, broken: -1, ...more});
test('circuits: one component', () => { const s = at('one', 6, [12]); near(s.RT, 12); near(s.I, .5); near(s.P, 3); near(s.parts[0].V, 6); });
test('circuits: series shares the voltage', () => { const s = at('s2', 9, [10, 20]); near(s.RT, 30); near(s.I, .3); near(s.parts[0].V, 3); near(s.parts[1].V, 6); near(s.parts[1].P, 1.8); const t = at('s3', 12, [2, 4, 6]); near(t.I, 1); near(t.parts[2].V, 6); });
test('circuits: parallel branches add their currents', () => { const s = at('p2', 12, [12, 4]); near(s.RT, 3); near(s.I, 4); near(s.parts[0].I, 1); near(s.parts[1].I, 3); near(at('p3', 6, [6, 3, 2]).RT, 1); near(at('p3', 6, [6, 3, 2]).I, 6); });
test('circuits: mixed layouts', () => { const s = at('mixed', 12, [4, 6, 3]); near(s.RT, 6); near(s.I, 2); near(s.parts[0].V, 8); near(s.parts[1].V, 4); near(s.parts[1].I, 2 / 3); near(s.parts[2].I, 4 / 3); const t = at('mixed2', 12, [2, 4, 3]); near(t.RT, 2); near(t.parts[0].I, 2); near(t.parts[0].V, 4); near(t.parts[1].V, 8); near(t.parts[2].I, 4); });
test('circuits: a gap', () => { const off = at('s2', 6, [5, 5], {on: false}); assert.equal(off.I, 0); assert.equal(off.parts[0].V, 0); const s = at('s3', 6, [5, 5, 5], {broken: 1}); assert.deepEqual([s.I, s.parts[0].V, s.parts[1].V, s.parts[1].I], [0, 0, 6, 0]);
  const p = at('p3', 6, [6, 6, 6], {broken: 0}); near(p.I, 2); near(p.parts[1].I, 1); near(p.parts[0].V, 6); assert.equal(p.parts[0].P, 0); const m = at('mixed', 12, [4, 6, 8], {broken: 1}); near(m.I, 1); near(m.parts[1].V, 8); assert.equal(at('mixed', 12, [4, 6, 8], {broken: 0}).I, 0); const q = at('mixed2', 12, [2, 4, 3], {broken: 0}); near(q.I, 4); near(q.parts[0].V, 12); near(q.parts[1].V, 0); assert.deepEqual(living('mixed2', 0), [[[2]]]); assert.deepEqual(living('s2', 0), []); });
test('circuits: a filament lamp heats up, a resistor does not change', () => { near(lampR(12), 6); near(curveI('lamp', 12), 2); near(curveI('resistor', 6, 12), .5); let last = 0, R = 0; for (let V = .5; V <= 12; V += .5) { const I = curveI('lamp', V); assert.ok(I > last && lampR(V) > R); last = I; R = lampR(V); } });
test('circuits: numbers', () => { assert.equal(amps(.25), '0.25 A'); assert.equal(amps(.05), '50 mA'); assert.equal(amps(0), '0 A'); assert.equal(tidy(2 / 3), '0.667'); });
test('circuits: energy and voltage balance, and clear working, for every layout', () => {
  for (const layout of Object.keys(LAYOUTS)) for (const V of [1.5, 5, 24]) for (const R1 of [1, 7, 60]) for (const R2 of [1, 13, 60]) for (const R3 of [3, 50]) for (const on of [true, false]) for (let broken = -1; broken < count(layout); broken++) {
    const S = {mode: 'circuit', layout, V, R: [R1, R2, R3], on, broken}, s = solve(S); near(s.parts.reduce((a, p) => a + p.P, 0), s.P, 1e-9);
    if (s.live || on) near(LAYOUTS[layout].reduce((a, k) => a + k[0].reduce((x, c) => x + s.parts[c].V, 0), 0), V, 1e-9);
    for (const k of LAYOUTS[layout]) near(k.reduce((a, b) => a + s.parts[b[0]].I, 0), s.I, 1e-9);
    const w = working(S), t = JSON.stringify(w); assert.ok(w.length >= 3 && w.length <= 7, `${layout} ${broken} ${w.length}`); assert.ok(!/NaN|undefined|Infinity|∞/.test(t), t); }
  for (const part of ['lamp', 'resistor']) for (const V of [.5, 6, 12]) for (const R of [2, 24]) { const w = working({mode: 'graph', part, V, R}); assert.equal(w.length, 4); assert.ok(!/NaN|undefined/.test(JSON.stringify(w))); } });
