import {sig, show, sup} from '../../kit/num.js';
/** Every quantity: symbol, name, base unit and the other units a question may use, each with its size in base units. */
const u = (name, size) => [name, size];
export const Q = {
  v: {sym: 'v', name: 'Speed', units: [u('m/s', 1)]}, d: {sym: 'd', name: 'Distance', units: [u('m', 1), u('cm', 1e-2), u('km', 1e3)]}, t: {sym: 't', name: 'Time', units: [u('s', 1), u('ms', 1e-3), u('min', 60), u('h', 3600)]},
  f: {sym: 'f', name: 'Frequency', units: [u('Hz', 1), u('kHz', 1e3), u('MHz', 1e6), u('GHz', 1e9)]}, lam: {sym: 'λ', name: 'Wavelength', units: [u('m', 1), u('cm', 1e-2), u('mm', 1e-3), u('nm', 1e-9)]}, T: {sym: 'T', name: 'Period', units: [u('s', 1), u('ms', 1e-3), u('μs', 1e-6)]}, N: {sym: 'N', name: 'Number of waves', units: [u('', 1)]},
  V: {sym: 'V', name: 'Voltage', units: [u('V', 1), u('mV', 1e-3), u('kV', 1e3)]}, I: {sym: 'I', name: 'Current', units: [u('A', 1), u('mA', 1e-3), u('μA', 1e-6)]}, R: {sym: 'R', name: 'Resistance', units: [u('Ω', 1), u('kΩ', 1e3), u('MΩ', 1e6)]}, P: {sym: 'P', name: 'Power', units: [u('W', 1), u('mW', 1e-3), u('kW', 1e3)]}, Q: {sym: 'Q', name: 'Charge', units: [u('C', 1), u('mC', 1e-3)]},
  E: {sym: 'E', name: 'Energy', units: [u('J', 1), u('kJ', 1e3), u('MJ', 1e6)]}, m: {sym: 'm', name: 'Mass', units: [u('kg', 1), u('g', 1e-3)]}, c: {sym: 'c', name: 'Specific heat capacity', units: [u('J/kg °C', 1)]}, dT: {sym: 'ΔT', name: 'Temperature change', units: [u('°C', 1)]}, l: {sym: 'l', name: 'Specific latent heat', units: [u('J/kg', 1)]},
  W: {sym: 'W', name: 'Weight', units: [u('N', 1), u('kN', 1e3)]}, g: {sym: 'g', name: 'Gravitational field strength', units: [u('N/kg', 1)]}, F: {sym: 'F', name: 'Force', units: [u('N', 1), u('kN', 1e3)]}, h: {sym: 'h', name: 'Height', units: [u('m', 1), u('cm', 1e-2)]}, a: {sym: 'a', name: 'Acceleration', units: [u('m/s²', 1)]}};
/**
 * The relationships. Every one has the form s = k × product of powers, so any letter can be made the subject.
 * by: for each letter, how it is written as the subject ({x} marks a letter), any lines in between, and what was done.
 * set: slider settings for each letter as [smallest, largest, step, start].
 */
const div = a => `Divide both sides by ${a}.`;
export const FORMULAS = [
  {id: 'vdt', topic: 'Speed', text: 'v = d ÷ t', s: 'v', k: 1, p: {d: 1, t: -1}, note: 'The SQA relationships sheet writes this as d = v t.', by: {v: ['{d} ÷ {t}'], d: ['{v} × {t}', [], 'Multiply both sides by t.'], t: ['{d} ÷ {v}', ['v × t = d'], 'Multiply both sides by t, then divide both sides by v.']}, set: {v: [.5, 100, .5, 5], d: [1, 1000, 1, 100], t: [1, 200, 1, 20]}},
  {id: 'vfl', topic: 'Wave speed', text: 'v = f λ', s: 'v', k: 1, p: {f: 1, lam: 1}, by: {v: ['{f} × {lam}'], f: ['{v} ÷ {lam}', [], div('λ')], lam: ['{v} ÷ {f}', [], div('f')]}, set: {v: [.5, 6000, .5, 340], f: [1, 1000, 1, 170], lam: [.1, 1000, .1, 2]}, units: {v: [['m/s', 1], ['× 10⁸ m/s', 1e8]]}, note: 'For light, radio and all electromagnetic waves, v = 3 × 10⁸ m/s.'},
  {id: 'fT', topic: 'Frequency and period', text: 'f = 1 ÷ T', s: 'f', k: 1, p: {T: -1}, by: {f: ['1 ÷ {T}'], T: ['1 ÷ {f}', ['f × T = 1'], 'Multiply both sides by T, then divide both sides by f.']}, set: {f: [.1, 1000, .1, 2], T: [.1, 100, .1, .5]}, note: 'The SQA relationships sheet writes this as T = 1 ÷ f.'},
  {id: 'fNt', topic: 'Counting waves', text: 'f = N ÷ t', s: 'f', k: 1, p: {N: 1, t: -1}, by: {f: ['{N} ÷ {t}'], N: ['{f} × {t}', [], 'Multiply both sides by t.'], t: ['{N} ÷ {f}', ['f × t = N'], 'Multiply both sides by t, then divide both sides by f.']}, set: {f: [.1, 100, .1, 1.5], N: [1, 500, 1, 12], t: [1, 120, 1, 8]}},
  {id: 'VIR', topic: 'Ohm’s law', text: 'V = I R', s: 'V', k: 1, p: {I: 1, R: 1}, by: {V: ['{I} × {R}'], I: ['{V} ÷ {R}', [], div('R')], R: ['{V} ÷ {I}', [], div('I')]}, set: {V: [.5, 250, .5, 12], I: [.1, 20, .1, 2], R: [1, 1000, 1, 6]}},
  {id: 'PIV', topic: 'Power, from I and V', text: 'P = I V', s: 'P', k: 1, p: {I: 1, V: 1}, by: {P: ['{I} × {V}'], I: ['{P} ÷ {V}', [], div('V')], V: ['{P} ÷ {I}', [], div('I')]}, set: {P: [1, 3000, 1, 920], I: [.1, 20, .1, 4], V: [.5, 250, .5, 230]}},
  {id: 'PIR', topic: 'Power, from I and R', text: 'P = I² R', s: 'P', k: 1, p: {I: 2, R: 1}, by: {P: ['{I}² × {R}'], R: ['{P} ÷ {I}²', [], div('I²')], I: ['√({P} ÷ {R})', ['I² = P ÷ R'], 'Divide both sides by R, then take the square root.']}, set: {P: [1, 3000, 1, 40], I: [.1, 20, .1, 2], R: [1, 1000, 1, 10]}},
  {id: 'PVR', topic: 'Power, from V and R', text: 'P = V² ÷ R', s: 'P', k: 1, p: {V: 2, R: -1}, by: {P: ['{V}² ÷ {R}'], V: ['√({P} × {R})', ['V² = P × R'], 'Multiply both sides by R, then take the square root.'], R: ['{V}² ÷ {P}', ['P × R = V²'], 'Multiply both sides by R, then divide both sides by P.']}, set: {P: [1, 3000, 1, 36], V: [.5, 250, .5, 12], R: [1, 1000, 1, 4]}},
  {id: 'EPt', topic: 'Energy and power', text: 'E = P t', s: 'E', k: 1, p: {P: 1, t: 1}, note: 'The SQA relationships sheet writes this as P = E ÷ t.', by: {E: ['{P} × {t}'], P: ['{E} ÷ {t}', [], div('t')], t: ['{E} ÷ {P}', [], div('P')]}, set: {E: [1, 10000, 1, 120, 'kJ'], P: [1, 3000, 1, 2000], t: [1, 600, 1, 60]}},
  {id: 'QIt', topic: 'Charge', text: 'Q = I t', s: 'Q', k: 1, p: {I: 1, t: 1}, by: {Q: ['{I} × {t}'], I: ['{Q} ÷ {t}', [], div('t')], t: ['{Q} ÷ {I}', [], div('I')]}, set: {Q: [1, 1000, 1, 30], I: [.1, 20, .1, .5], t: [1, 600, 1, 60]}},
  {id: 'Ecm', topic: 'Heating', text: 'E_h = c m ΔT', s: 'E', k: 1, p: {c: 1, m: 1, dT: 1}, syms: {E: 'E_h'}, names: {E: 'Heat energy'}, note: 'Some books and lessons write Q in place of E_h. It means the same thing here.', by: {E: ['{c} × {m} × {dT}'], c: ['{E} ÷ ({m} × {dT})', [], div('m and by ΔT')], m: ['{E} ÷ ({c} × {dT})', [], div('c and by ΔT')], dT: ['{E} ÷ ({c} × {m})', [], div('c and by m')]}, set: {E: [1, 10000, 1, 500, 'kJ'], c: [100, 5000, 5, 4200], m: [.1, 10, .1, 1.5], dT: [1, 200, 1, 80]}},
  {id: 'Eml', topic: 'Changing state', text: 'E_h = m l', s: 'E', k: 1, p: {m: 1, l: 1}, syms: {E: 'E_h'}, names: {E: 'Heat energy'}, note: 'Some books and lessons write Q in place of E_h. The temperature does not change while the state changes.', by: {E: ['{m} × {l}'], m: ['{E} ÷ {l}', [], div('l')], l: ['{E} ÷ {m}', [], div('m')]}, set: {E: [1, 10000, 1, 167, 'kJ'], m: [.1, 10, .1, .5], l: [1e4, 25e5, 1e3, 334e3]}},
  {id: 'Wmg', topic: 'Weight', text: 'W = m g', s: 'W', k: 1, p: {m: 1, g: 1}, by: {W: ['{m} × {g}'], m: ['{W} ÷ {g}', [], div('g')], g: ['{W} ÷ {m}', [], div('m')]}, set: {W: [1, 2500, 1, 588], m: [.1, 200, .1, 60], g: [1, 25, .1, 9.8]}},
  {id: 'EFd', topic: 'Work done', text: 'E_w = F d', s: 'E', k: 1, p: {F: 1, d: 1}, syms: {E: 'E_w'}, names: {E: 'Work done'}, by: {E: ['{F} × {d}'], F: ['{E} ÷ {d}', [], div('d')], d: ['{E} ÷ {F}', [], div('F')]}, set: {E: [1, 10000, 1, 200], F: [1, 1000, 1, 50], d: [.1, 100, .1, 4]}},
  {id: 'Ek', topic: 'Kinetic energy', text: 'E_k = ½ m v²', s: 'E', k: .5, p: {m: 1, v: 2}, syms: {E: 'E_k'}, names: {E: 'Kinetic energy'}, by: {E: ['½ × {m} × {v}²'], m: ['2 × {E} ÷ {v}²', ['2 × E_k = m × v²'], 'Multiply both sides by 2, then divide both sides by v².'], v: ['√(2 × {E} ÷ {m})', ['2 × E_k = m × v²', 'v² = 2 × E_k ÷ m'], 'Multiply both sides by 2, divide both sides by m, then take the square root.']}, set: {E: [1, 10000, 1, 50, 'kJ'], m: [.1, 2000, .1, 1000], v: [.5, 60, .5, 10]}},
  {id: 'Ep', topic: 'Potential energy', text: 'E_p = m g h', s: 'E', k: 1, p: {m: 1, g: 1, h: 1}, syms: {E: 'E_p'}, names: {E: 'Potential energy'}, note: 'The full name is gravitational potential energy.', by: {E: ['{m} × {g} × {h}'], m: ['{E} ÷ ({g} × {h})', [], div('g and by h')], g: ['{E} ÷ ({m} × {h})', [], div('m and by h')], h: ['{E} ÷ ({m} × {g})', [], div('m and by g')]}, set: {E: [1, 10000, 1, 98], m: [.1, 200, .1, 5], g: [1, 25, .1, 9.8], h: [.1, 500, .1, 2]}},
  {id: 'Fma', topic: 'Force and acceleration', text: 'F = m a', s: 'F', k: 1, p: {m: 1, a: 1}, note: 'F is the unbalanced force.', by: {F: ['{m} × {a}'], m: ['{F} ÷ {a}', [], div('a')], a: ['{F} ÷ {m}', [], div('m')]}, set: {F: [1, 10000, 1, 2000], m: [.1, 2000, .1, 1000], a: [.1, 30, .1, 2]}}];
export const byId = Object.fromEntries(FORMULAS.map(F => [F.id, F]));
export const letters = F => [F.s, ...Object.keys(F.p)];
export const sym = (F, x) => F.syms?.[x] || Q[x].sym;
export const nameOf = (F, x) => F.names?.[x] || Q[x].name;
export const unitsOf = (F, x) => F.units?.[x] || Q[x].units;
const tidy = x => Number(x.toPrecision(12));
/** Works out letter x from the others (all in base units). */
export function solve(F, x, val) { if (x === F.s) return tidy(Object.entries(F.p).reduce((a, [y, p]) => a * val[y] ** p, F.k)); const rest = Object.entries(F.p).reduce((a, [y, p]) => y === x ? a : a * val[y] ** p, F.k); return tidy((val[F.s] / rest) ** (1 / F.p[x])); }
/** x is proportional to y to this power: 2 means doubling y makes x four times as big. */
export const power = (F, x, y) => x === F.s ? F.p[y] : y === F.s ? 1 / F.p[x] : -F.p[y] / F.p[x];
/** What doubling does, in words. */
export const doubled = e => ({1: 'doubles', 2: 'becomes 4 times as big', '-1': 'halves', '-2': 'becomes a quarter', 0.5: 'becomes about 1.4 times as big', '-0.5': 'becomes about 0.7 of what it was'})[e];
export const factor = e => ({1: '× 2', 2: '× 4', '-1': '÷ 2', '-2': '÷ 4', 0.5: '× 1.41', '-0.5': '÷ 1.41'})[e];
/** A number as you would write it in working: ordinary form, or standard form when it is very big or very small. */
export function num(x, sf = 6) { x = sig(x, sf); if (x && (Math.abs(x) >= 1e6 || Math.abs(x) < 1e-3)) { const [n, p] = x.toExponential().split('e'); return `${show(Number(n), 8)} × 10${sup(Number(p))}`; } return show(x, 10); }
/** The same number, with brackets if standard form would confuse the line it goes into. */
const put = x => { const s = num(x); return s.includes('×') ? `(${s})` : s; };
/** The letter as the subject, in symbols or with numbers put in. */
export const written = (F, x) => F.by[x][0].replace(/\{(\w+)\}/g, (_, y) => sym(F, y));
export const filled = (F, x, val) => F.by[x][0].replace(/\{(\w+)\}/g, (_, y) => put(val[y]));
const PRE = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'μ'], [1e-9, 'n']], TAKES = ['m', 's', 'Hz', 'V', 'A', 'Ω', 'W', 'C', 'J', 'N'];
/** The neatest prefix for an answer, as [size, unit]: 0.003 A gives [0.001, 'mA']. Units such as m/s and kg are left alone. */
export function prefix(x, unit) { if (unit === 'kg') return x < 1 ? [1e-3, 'g'] : [1, 'kg']; if (!TAKES.includes(unit) || !x) return [1, unit]; const q = PRE.filter(([, p]) => !((unit === 's' || unit === 'm') && 'GMk'.includes(p) && p) || (unit === 'm' && p === 'k')), [k, p] = q.find(([k]) => x >= k * .99999) || q.at(-1); return [k, p + unit]; }
export const withUnit = (x, unit, sf = 3) => `${num(x, sf)}${unit ? ' ' + unit : ''}`;
export function neat(x, unit, sf = 3) { const [k, n] = prefix(x, unit); return withUnit(x / k, n, sf); }
const MEAN = {k: 'kilo (k) means × 1,000', M: 'mega (M) means × 1,000,000', G: 'giga (G) means × 1,000,000,000', m: 'milli (m) means ÷ 1,000', μ: 'micro (μ) means ÷ 1,000,000', n: 'nano (n) means ÷ 1,000,000,000', c: 'centi (c) means ÷ 100'};
/** One line that changes a value into base units, or null when it is in them already. */
export function convert(F, x, n, unit) { const [name, k] = unitsOf(F, x).find(q => q[0] === unit), base = unitsOf(F, x)[0][0]; if (k === 1) return null; const how = name === 'min' ? '× 60' : name === 'h' ? '× 3,600' : name === 'g' ? '÷ 1,000' : name.startsWith('×') ? '× 10⁸' : `× 10${sup(Math.round(Math.log10(k)))}`; return {line: name.startsWith('×') ? `${sym(F, x)} = ${show(n)} × 10⁸ ${base}` : `${sym(F, x)} = ${show(n)} ${name} = ${show(n)} ${how} = ${num(n * k)} ${base}`, why: name === 'min' ? 'There are 60 seconds in a minute.' : name === 'h' ? 'There are 60 × 60 = 3,600 seconds in an hour.' : name === 'g' ? 'There are 1,000 grams in a kilogram.' : name.startsWith('×') ? '' : `${MEAN[name[0]]}.`}; }
/** Full working. raw: {letter: [number, unit]} for every letter except the one wanted. */
export function steps(F, x, raw, sf = 3) {
  const known = letters(F).filter(y => y !== x), val = {}, conv = known.map(y => { const [n, un] = raw[y], c = convert(F, y, n, un); val[y] = tidy(n * unitsOf(F, y).find(q => q[0] === un)[1]); return c; }).filter(Boolean), ans = solve(F, x, val), base = unitsOf(F, x)[0][0], S = sym(F, x), out = [];
  const line = y => { const [n, un] = raw[y]; return `${sym(F, y)} = ${show(n)}${un.startsWith('×') ? ' ' : un ? ' ' : ''}${un}`; }, whys = [...new Set(conv.map(c => c.why).filter(Boolean))];
  out.push({do: 'Write down what you know, with units, and what you want.', maths: [...known.map(line), `${S} = ?`].join('\n')});
  if (conv.length && conv.some(c => c.why)) out.push({do: 'Change to the units the relationship needs.', maths: conv.filter(c => c.why).map(c => c.line).join('\n'), why: whys.join(' ')});
  out.push({do: `Choose the relationship that links ${known.length > 1 ? `${known.slice(0, -1).map(y => sym(F, y)).join(', ')} and ${sym(F, known.at(-1))}` : sym(F, known[0])} to ${S}.`, maths: F.text, why: F.note});
  if (x !== F.s) out.push({do: `Rearrange it to make ${S} the subject.`, maths: [F.text, ...F.by[x][1], `${S} = ${written(F, x)}`].join('\n'), why: F.by[x][2]});
  const full = num(ans), short = num(ans, sf), nice = neat(ans, base, sf), plain = withUnit(ans, base, sf);
  out.push({do: 'Put in the numbers and work it out.', maths: `${S} = ${filled(F, x, val)}\n${S} = ${full}${full === short && base ? ' ' + base : ''}`, why: /²/.test(F.by[x][0]) ? 'Square first, then multiply or divide.' : undefined});
  if (full !== short) out.push({do: `Round to ${sf} significant figures and give the unit.`, maths: `${S} = ${plain}`, why: 'In an exam, match the least precise number in the question.'});
  if (nice !== plain) out.push({do: 'You can also write the answer with a prefix.', maths: `${S} = ${plain} = ${nice}`});
  return out; }
/** Relationships that give `want` from `have` in one step, and every pair that does it in two when one is not enough. g is always known on Earth. */
export function routes(want, have) {
  const know = new Set([...have.filter(x => x && x !== 'none' && x !== want), ...(want === 'g' ? [] : ['g'])]), gets = (F, set) => letters(F).filter(x => !set.has(x)), pairs = [], one = FORMULAS.filter(F => { const q = gets(F, know); return q.length === 1 && q[0] === want && letters(F).some(x => x !== 'g' && know.has(x)); }); if (one.length) return {one, pairs};
  for (const A of FORMULAS) { const q = gets(A, know); if (q.length !== 1 || q[0] === want || !letters(A).some(x => x !== 'g' && know.has(x))) continue; const more = new Set([...know, q[0]]); for (const B of FORMULAS) { if (B === A || !letters(B).includes(q[0])) continue; const z = gets(B, more); if (z.length === 1 && z[0] === want) pairs.push([A, q[0], B]); } } return {one, pairs}; }
export function finder(want, have) { const {one, pairs} = routes(want, have); return {one, two: pairs[0] || null}; }

/* ---------- what the controls say ---------- */
export const wantOf = S => S['find_' + S.f];
/** The known values as typed: {letter: [number, unit]}. */
export const rawOf = S => { const F = byId[S.f], x = wantOf(S), out = {}; for (const y of letters(F)) if (y !== x) out[y] = [S[`${F.id}_${y}`], unitsOf(F, y).length > 1 ? S[`${F.id}_${y}_u`] : unitsOf(F, y)[0][0]]; return out; };
export const sizeOf = (F, y, unit) => unitsOf(F, y).find(q => q[0] === unit)[1];
/** All the values in base units, with the wanted one worked out. */
export function inBase(F, x, raw) { const val = {}; for (const y in raw) val[y] = tidy(raw[y][0] * sizeOf(F, y, raw[y][1])); val[x] = solve(F, x, val); return val; }
export const valuesOf = S => inBase(byId[S.f], wantOf(S), rawOf(S));
/** The known value that is most useful to change first. */
const FIRST = {Ecm: 'dT', Ek: 'v', Ep: 'h'};
export const across = (F, x) => FIRST[F.id] && FIRST[F.id] !== x ? FIRST[F.id] : letters(F).find(y => y !== x);
/** Every usual way to type a relationship: V = I R, V = IR, V = R × I, R = V ÷ I and so on. */
export function spellings(F) {
  const orders = a => a.length < 2 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map(o => [x, ...o])), out = new Set([F.text]), two = y => sym(F, y) + (Math.abs(F.p[y]) === 2 ? '²' : ''), half = F.k === .5 ? ['½', '0.5', '1/2'] : [''];
  const top = Object.keys(F.p).filter(y => F.p[y] > 0), low = Object.keys(F.p).filter(y => F.p[y] < 0); for (const h of half) for (const o of orders(top)) for (const by of ['', '×']) { const t = [h, ...o.map(two)].filter(Boolean).join(by) || '1'; out.add(`${sym(F, F.s)} = ${t}${low.length ? ' ÷ ' + two(low[0]) : ''}`); } for (const x of letters(F)) out.add(`${sym(F, x)} = ${written(F, x)}`);
  return [...new Set([...out].flatMap(t => [t, t.replace(/÷/g, '/')]).flatMap(t => [t, t.replace(/λ/g, 'lambda'), t.replace(/E_[a-z]/g, 'E'), t.replace(/E_([a-z])/g, 'E$1'), t.replace(/ΔT/g, 'T')]))]; }
