import test from 'node:test'; import assert from 'node:assert/strict'; import {experiment, reading, heat, rival, REACT, CUT} from '../../labs/rates/model.js';
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} is not ${b}`), base = {react: 'mg', T: 20, conc: 1, vol: 50, mass: .06, size: 'large', cat: 'none'};
test('rates: final amounts worked out by hand', () => {
  near(reading('mg', 'syringe', experiment(base).X), 60); // 0.06 ÷ 24 = 0.0025 mol, × 24,000 = 60 cm³
  assert.equal(experiment(base).limit, 'solid');
  const weak = experiment({...base, conc: .1, vol: 20}); near(reading('mg', 'syringe', weak.X), 24); assert.equal(weak.limit, 'liquid'); // 0.002 mol HCl gives 0.001 mol H₂
  near(reading('chips', 'balance', experiment({...base, react: 'chips', mass: 10}).X), 1.1); // 0.05 mol HCl gives 0.025 mol CO₂, × 44
  near(reading('peroxide', 'syringe', experiment({...base, react: 'peroxide', conc: .1, cat: 'powder'}).X), 60); // 0.005 mol gives 0.0025 mol O₂
  assert.equal(experiment({...base, mass: .06, conc: .1, vol: 50}).limit, 'both'); });
test('rates: each factor changes the starting rate, not the final volume', () => { const a = experiment(base);
  for (const [q, k] of [[{T: 30}, 2], [{T: 10}, .5], [{conc: 2}, 2], [{size: 'powder'}, 10], [{size: 'small'}, 3]]) { const b = experiment({...base, ...q}); near(b.r0 / a.r0, k); near(b.X, a.X); assert.equal(b.done < a.done, k > 1); }
  near(heat(50), 8); near(experiment({...base, mass: .03}).X, a.X / 2); });
test('rates: a shrinking solid in plenty of acid follows the known curve', () => { const q = {...base, conc: 2, vol: 5e6}, e = experiment(q); // x = X(1 − (1 − r₀t ÷ 3X)³)
  for (const t of [5, 20, 40]) near(e.gas(t), e.X * (1 - (1 - e.r0 * t / 3 / e.X) ** 3), 1e-4); });
test('rates: hydrogen peroxide dies away exponentially, and a catalyst keeps the same total', () => { const q = {...base, react: 'peroxide', conc: .1, cat: 'powder'}, e = experiment(q), k = e.r0 / e.X; for (const t of [10, 60, 200]) near(e.gas(t), e.X * (1 - Math.exp(-k * t)), 1e-4); near(experiment({...q, cat: 'none'}).X, e.X); assert.ok(experiment({...q, cat: 'none'}).gas(300) < e.X * .02); });
test('rates: gas never falls and never passes the total', () => { for (const react of Object.keys(REACT)) for (const T of [10, 35, 60]) for (const conc of [.02, .1, 1, 2]) for (const vol of [10, 50]) for (const mass of [.02, .1, 20]) for (const size of Object.keys(CUT)) for (const cat of ['none', 'lumps', 'powder']) { const e = experiment({react, T, conc, vol, mass, size, cat}); let last = 0; for (const t of [0, .5, 3, 20, 100, 600, 1200, 1e7]) { const x = e.gas(t); assert.ok(Number.isFinite(x) && x >= last - 1e-15 && x <= e.X + 1e-15, `${react} ${t}`); last = x; } assert.ok(e.done > 0 && Number.isFinite(e.done)); } });
test('rates: a rival changes one variable only', () => { for (const k of ['hot', 'double', 'small', 'half']) for (const react of Object.keys(REACT)) { const q = {...base, react, cat: 'lumps'}, [p] = rival(q, k); assert.equal(Object.keys(q).filter(i => q[i] !== p[i]).length, 1); } assert.match(rival({...base, size: 'powder'}, 'small')[1], /same/); });
