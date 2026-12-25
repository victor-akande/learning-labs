import {show as plain, round, sup} from '../../kit/num.js';

const rad = Math.PI / 180, tidy = x => Math.abs(x - round(x, 9)) < 1e-10 ? round(x, 9) : x, s2 = x => show(x, 2);
/** Writes a number to dp places: halves round away from 0, and very big numbers use standard form. */
export function show(x, dp = 4) { const v = Math.abs(x); if (v >= 1e6) { let n = Math.floor(Math.log10(v)), m = round(v / 10 ** n, 2); if (m >= 10) { m /= 10; n++; } return `${x < 0 ? '−' : ''}${m} × 10${sup(n)}`; } const t = v < 1e-6 ? '0' : plain(v, dp); return (x < 0 && t !== '0' ? '−' : '') + t; }
const wrap = x => x < 0 ? `(${s2(x)})` : s2(x);
/** "= 0.5" when two decimal places are exact, "≈ 0.87" when they are not. */
export const eq = x => `${Math.abs(x - round(x, 2)) < 1e-9 ? '=' : '≈'} ${s2(x)}`;
/** Every family: its name, the parent graph, the rule, its slope, and how the rule is written with something inside it. */
export const FAMILY = {
  line: {name: 'Straight line', f: u => u, d: () => 1, say: u => u},
  quadratic: {name: 'Quadratic', parent: 'y = x²', f: u => u * u, d: u => 2 * u, say: u => `${pack(u)}²`, about: 'A U shape with its lowest point at (0, 0).'},
  cubic: {name: 'Cubic', parent: 'y = x³', f: u => u ** 3, d: u => 3 * u * u, say: u => `${pack(u)}³`, about: 'It climbs, flattens for a moment at (0, 0), then climbs again.'},
  reciprocal: {name: 'Reciprocal', parent: 'y = 1/x', f: u => u ? 1 / u : NaN, d: u => u ? -1 / (u * u) : NaN, about: 'Two separate curves. They get close to both axes but never touch them.'},
  exponential: {name: 'Exponential', about: 'It passes through (0, 1) and never reaches the x-axis.'},
  root: {name: 'Square root', parent: 'y = √x', f: u => u >= 0 ? Math.sqrt(u) : NaN, d: u => u > 0 ? .5 / Math.sqrt(u) : NaN, say: u => u === 'x' || /^\d+$/.test(u) ? `√${u}` : `√(${u})`, about: 'It starts at (0, 0). There is nothing to the left, because negative numbers have no real square root.'},
  sine: {name: 'Sine', parent: 'y = sin x', f: u => tidy(Math.sin(u * rad)), d: u => Math.cos(u * rad) * rad, say: u => `sin ${angle(u)}`, about: 'A wave through (0, 0) that repeats every 360° and stays between −1 and 1.'},
  cosine: {name: 'Cosine', parent: 'y = cos x', f: u => tidy(Math.cos(u * rad)), d: u => -Math.sin(u * rad) * rad, say: u => `cos ${angle(u)}`, about: 'A wave that starts at its highest point (0, 1) and repeats every 360°.'},
  tangent: {name: 'Tangent', parent: 'y = tan x', f: u => Math.abs(((u % 180) + 180) % 180 - 90) < 1e-9 ? NaN : tidy(Math.tan(u * rad)), d: u => rad / Math.cos(u * rad) ** 2, say: u => `tan ${angle(u)}`, about: 'It repeats every 180°. It has gaps at 90°, 270° and so on.'},
  circle: {name: 'Circle', parent: 'x² + y² = r²', about: 'Every point is the same distance from the centre.'}};
const pack = u => u === 'x' || /^\d+(\.\d+)?$/.test(u) ? u : u.includes('(') ? `[${u}]` : `(${u})`, angle = u => /^[\d.]*(x|°)?(\d+°)?$/.test(u) || /^\d+(\.\d+)?\(/.test(u) ? u : `(${u})`;
export const isTrig = f => f === 'sine' || f === 'cosine' || f === 'tangent';
/** The numbers in y = a f(b(x − h)) + k. Lines use m and c instead, so b and h are neutral there. */
export function params(S) { return S.f === 'line' ? {f: 'line', a: S.m, b: 1, h: 0, k: S.c} : {f: S.f, a: S.a, b: S.b, h: isTrig(S.f) ? S.hd : S.h, k: S.k, base: S.base, r: S.r}; }
const rule = (p, u) => p.f === 'exponential' ? p.base ** u : FAMILY[p.f].f(u);
const at = (p, x) => tidy(p.a * rule(p, tidy(p.b * (x - p.h))) + p.k);
/** y at x. A circle has two, so low = true picks the lower one. NaN where the graph has no point. */
export function value(S, x, low = false) { const p = params(S); if (p.f === 'circle') { const q = p.r * p.r - (x - p.h) ** 2; return q < -1e-9 ? NaN : tidy(p.k + (low ? -1 : 1) * Math.sqrt(Math.max(0, q))); } return at(p, x); }
export function parentValue(S, x) { return S.f === 'exponential' ? S.base ** x : FAMILY[S.f].f(x); }
/** Gradient of the graph at x (for trig graphs, the change in y for each degree). */
export function slope(S, x, low = false) { const p = params(S); if (p.f === 'circle') { const y = value(S, x, low) - p.k; return Math.abs(y) < 1e-9 ? NaN : -(x - p.h) / y; } if (p.f === 'line') return p.a; if (!Number.isFinite(at(p, x))) return NaN; const u = p.b * (x - p.h); return p.a * p.b * (p.f === 'exponential' ? Math.log(p.base) * p.base ** u : FAMILY[p.f].d(u)); }

/* ---------- writing it down ---------- */
const deg = p => isTrig(p.f) ? '°' : '', minus = (letter, h, d = '') => h ? `${letter} ${h < 0 ? '+' : '−'} ${s2(Math.abs(h))}${d}` : letter, plus = k => k ? ` ${k < 0 ? '−' : '+'} ${s2(Math.abs(k))}` : '';
const inner = p => { const m = minus('x', p.h, deg(p)); return p.b === 1 ? m : `${p.b === -1 ? '−' : s2(p.b)}${p.h ? `(${m})` : 'x'}`; };
/** The rule with any text inside it: call(p, 'x − 3') → (x − 3)². */
function call(p, u) { if (p.f === 'exponential') { const b = s2(p.base); return /^[−\dx ()+]+$/.test(u) ? b + sup(u.replace(/ /g, '')) : `${b}^(${u})`; } return p.f === 'reciprocal' ? `1/${u === 'x' || /^[\d.]+$/.test(u) ? u : `(${u})`}` : FAMILY[p.f].say(u); }
const scaled = p => { const s = Math.abs(p.a), sign = p.a < 0 ? '−' : '', c = call(p, inner(p)); if (p.f === 'reciprocal') return sign + c.replace(/^1/, s2(s)); if (p.f === 'exponential') return `${sign}${s === 1 ? '' : `${s2(s)} × `}${c}`; return `${sign}${s === 1 ? '' : s2(s)}${isTrig(p.f) && s !== 1 ? ' ' : ''}${c}`; };
const straight = (m, c) => `${m ? (m === 1 ? 'x' : m === -1 ? '−x' : `${s2(m)}x`) + plus(c) : s2(c)}`;
export function equation(S) { const p = params(S); if (p.f === 'line') return `y = ${straight(p.a, p.k)}`; if (p.f === 'circle') { const sq = (l, v) => v ? `(${minus(l, v)})²` : `${l}²`; return `${sq('x', p.h)} + ${sq('y', p.k)} = ${s2(p.r * p.r)}`; } return `y = ${scaled(p)}${plus(p.k)}`; }
export const parentText = S => S.f === 'exponential' ? `y = ${call({f: 'exponential', base: S.base}, 'x')}` : FAMILY[S.f].parent;

/* ---------- the second graph ---------- */
/** Which second graph is on. Trig graphs have their own list, because their x is an angle. */
export const other = S => isTrig(S.f) ? S.gt : S.g;
const partner = S => ({f: other(S), a: S.p, b: 1, h: 0, k: S.q, base: 2});
export const second = (S, x) => at(partner(S), x);
export function equation2(S) { const p = partner(S); return `y = ${p.f === 'line' ? straight(p.a, p.k) : p.a ? scaled(p) + plus(p.k) : s2(p.k)}`; }
/** Places in lo ≤ x ≤ hi where a function is zero, including places where it only touches. */
export function zeros(fn, lo, hi, n = 2400) {
  const out = [], push = x => { x = tidy(round(x, 7)); if (!out.some(o => Math.abs(o - x) < (hi - lo) * 1e-5)) out.push(x); }, step = (hi - lo) / n; let a = lo, fa = fn(a), before = NaN;
  for (let i = 1; i <= n; i++) { const b = lo + i * step, fb = fn(b); if (Math.abs(fa) < 1e-9) push(a); else if (fa * fb < 0) { let l = a, r = b, fl = fa; for (let j = 0; j < 60; j++) { const m = (l + r) / 2, fm = fn(m); if (!Number.isFinite(fm)) break; if (fl * fm <= 0) r = m; else { l = m; fl = fm; } } if (Math.abs(fn((l + r) / 2)) < 1e-4) push((l + r) / 2); }
    else if (Math.abs(fa) < Math.abs(before) && Math.abs(fa) <= Math.abs(fb)) { let l = a - step, r = b; for (let j = 0; j < 80; j++) { const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; Math.abs(fn(m1)) < Math.abs(fn(m2)) ? r = m2 : l = m1; } if (Math.abs(fn((l + r) / 2)) < 1e-7) push((l + r) / 2); }
    before = fa; a = b; fa = fb; } if (Math.abs(fa) < 1e-9) push(a); return out.sort((x, y) => x - y); }
export const reach = S => isTrig(S.f) ? 360 : 20;
/** Every crossing of the two graphs inside the search range, or 'same' when they are one graph. */
export function crossings(S) {
  if (other(S) === 'none') return []; const R = reach(S), sides = S.f === 'circle' ? [false, true] : [false], out = []; if (S.f !== 'circle' && [-7.3, -1.1, .4, 2.7, 9.1, 13].every(x => { const a = value(S, x), b = second(S, x); return Object.is(a, NaN) ? Number.isNaN(b) : Math.abs(a - b) < 1e-9; })) return 'same';
  if (S.f === 'circle') { const {h, k, r} = params(S), F = t => k + r * Math.sin(t) - second(S, h + r * Math.cos(t)); for (const t of zeros(F, -Math.PI, Math.PI)) { const x = tidy(round(h + r * Math.cos(t), 6)), y = tidy(round(k + r * Math.sin(t), 6)); if (!out.some(q => Math.hypot(q[0] - x, q[1] - y) < 1e-3)) out.push([x, y]); } return out.sort((a, b) => a[0] - b[0]); }
  for (const low of sides) for (const x of zeros(x => value(S, x, low) - second(S, x), -R, R)) out.push([x, second(S, x)]); return out; }

/* ---------- key features ---------- */
/** Solutions of the rule = v, before undoing b and h. Trig graphs give every angle that lands in the search range. */
function undo(p, v, R) { const all = base => { const out = []; for (const [a, turn] of base) for (let n = -14; n <= 14; n++) out.push(a + n * turn); return out; }; switch (p.f) {
  case 'quadratic': return v < 0 ? [] : v ? [-Math.sqrt(v), Math.sqrt(v)] : [0]; case 'cubic': return [Math.cbrt(v)]; case 'reciprocal': return v ? [1 / v] : []; case 'exponential': return v > 0 && p.base !== 1 ? [Math.log(v) / Math.log(p.base)] : []; case 'root': return v < 0 ? [] : [v * v];
  case 'sine': return Math.abs(v) > 1 ? [] : all([[Math.asin(v) / rad, 360], [180 - Math.asin(v) / rad, 360]]); case 'cosine': return Math.abs(v) > 1 ? [] : all([[Math.acos(v) / rad, 360], [-Math.acos(v) / rad, 360]]); case 'tangent': return all([[Math.atan(v) / rad, 180]]); default: return [v]; } }
/** Where the graph meets the x-axis. */
export function xcuts(S) { const p = params(S); if (p.f === 'circle') { const q = p.r * p.r - p.k * p.k; return q < 0 ? [] : q ? [p.h - Math.sqrt(q), p.h + Math.sqrt(q)] : [p.h]; } if (!p.a) return []; const R = isTrig(p.f) ? 360 : 1e9, out = []; for (const u of undo(p, tidy(-p.k / p.a))) { const x = tidy(round(u / p.b + p.h, 8)); if (Math.abs(x) <= R + 1e-6 && !out.some(o => Math.abs(o - x) < 1e-6)) out.push(x || 0); } return out.sort((a, b) => a - b); }
/** Where the graph meets the y-axis: usually one point, two for some circles, none if there is a gap at x = 0. */
export function ycuts(S) { if (S.f !== 'circle') { const y = value(S, 0); return Number.isFinite(y) ? [y] : []; } const p = params(S), q = p.r * p.r - p.h * p.h; return q < 0 ? [] : q ? [p.k - Math.sqrt(q), p.k + Math.sqrt(q)] : [p.k]; }
export const pt = (x, y, d = '') => `(${s2(x)}${d}, ${s2(y)})`;
/** The one fact worth knowing about each graph: its name, its text, and the point you can drag. */
export function feature(S) { const p = params(S), {a, b, h, k} = p, d = deg(p); switch (p.f) {
  case 'line': return {name: 'Gradient', text: s2(a), x: 0, y: k}; case 'quadratic': return {name: 'Turning point', text: `${pt(h, k)} ${a > 0 ? 'minimum' : 'maximum'}`, x: h, y: k}; case 'cubic': return {name: 'Centre of the curve', text: pt(h, k), x: h, y: k};
  case 'reciprocal': return {name: 'Asymptotes', text: `x = ${s2(h)} and y = ${s2(k)}`, x: h, y: k}; case 'exponential': return {name: 'Asymptote', text: p.base === 1 ? 'none' : `y = ${s2(k)}`, x: h, y: a + k}; case 'root': return {name: 'Starts at', text: pt(h, k), x: h, y: k};
  case 'sine': case 'cosine': return {name: 'Height and repeat', text: `${s2(k - Math.abs(a))} to ${s2(k + Math.abs(a))}, every ${s2(360 / Math.abs(b))}°`, x: h, y: p.f === 'sine' ? k : a + k, period: 360 / Math.abs(b)}; case 'tangent': return {name: 'Repeats every', text: `${s2(180 / Math.abs(b))}${d}`, x: h, y: k, period: 180 / Math.abs(b)};
  default: return {name: 'Centre and radius', text: `${pt(h, k)}, r = ${s2(p.r)}`, x: h, y: k}; } }
/** What each number does to the parent graph, in words. */
export function moves(S) { const p = params(S), {a, b, h, k} = p, d = deg(p), out = [], size = Math.abs(a), sq = Math.abs(b);
  if (sq !== 1) out.push(`b = ${s2(b)}: ${sq > 1 ? `squash it across, ${s2(sq)} times narrower` : `stretch it across, ${s2(1 / sq)} times wider`}`); if (b < 0) out.push(`${sq === 1 ? 'b = −1' : 'b is negative'}: flip it left to right`);
  if (size !== 1) out.push(`a = ${s2(a)}: make every height ${s2(size)} times as big`); if (a < 0) out.push(`${size === 1 ? 'a = −1' : 'a is negative'}: flip it upside down`); if (h) out.push(`h = ${s2(h)}${d}: move it ${s2(Math.abs(h))}${d} to the ${h > 0 ? 'right' : 'left'}`); if (k) out.push(`k = ${s2(k)}: move it ${k > 0 ? 'up' : 'down'} ${s2(Math.abs(k))}`); return out; }

/* ---------- worked solutions ---------- */
/** Lines of arithmetic for y at one x. */
function put(p, x) {
  const d = deg(p), u = tidy(p.b * (x - p.h)), lines = [], show1 = p.b !== 1 || p.h; if (p.f === 'line') return p.a ? [`y = ${s2(p.a)} × ${wrap(x)}${plus(p.k)} = ${s2(at(p, x))}`] : [`y = ${s2(p.k)}`];
  if (p.b === -1 && !p.h && x >= 0) lines.push(`−x = ${s2(u)}${d}`); else if (show1) lines.push(`${inner(p)} = ${p.b === 1 ? '' : p.b === -1 ? '−' : `${s2(p.b)} × `}${p.b === 1 ? `${s2(x)}${d}` : p.h ? `(${s2(x)}${d}` : `${wrap(x)}${d}`}${p.h ? ` ${p.h < 0 ? '+' : '−'} ${s2(Math.abs(p.h))}${d}${p.b === 1 ? '' : ')'}` : ''} = ${s2(u)}${d}`);
  const v = rule(p, u); if (!Number.isFinite(v)) return [...lines, null]; const c = p.f === 'reciprocal' ? `1 ÷ ${wrap(u)}` : call(p, `${s2(u)}${d}`); const bare = p.a === 1 && !p.k, long = show(v, 4); lines.push(`${bare ? 'y = ' : ''}${c} ${bare ? eq(v) : `${Math.abs(v - round(v, 4)) < 1e-9 ? '=' : '≈'} ${long}`}`); if (!bare) lines.push(`y = ${p.a === 1 ? '' : p.a === -1 ? long === '0' ? '' : '−' : `${s2(p.a)} × `}${v < 0 && p.a !== 1 ? `(${long})` : long}${plus(p.k)} ${eq(at(p, x))}`); return lines; }
const in4 = x => x < 0 ? `(${show(x, 4)})` : show(x, 4);
const GAP = {reciprocal: 'You cannot divide by 0, so the graph has a gap here.', root: 'A negative number has no real square root, so there is no point here.', tangent: 'tan has no value at this angle, so the graph has a gap here.'};
const point = (p, x, what, why) => { const l = put(p, x), bad = l[l.length - 1] === null; if (bad) l.pop(); return {do: what, maths: l.join('\n') || `x = ${s2(x)}${deg(p)}`, why: bad ? GAP[p.f] : why}; };
const list = (xs, d) => xs.length > 6 ? `${xs.slice(0, 6).map(x => `${s2(x)}${d}`).join(', ')} and ${xs.length - 6} more` : xs.map(x => `x ${eq(x)}${d}`).join('\n');
function across(S) { const p = params(S), v = tidy(-p.k / p.a), xs = xcuts(S), d = deg(p), start = `${scaled(p)}${plus(p.k)} = 0`, mid = `${call(p, inner(p))} ${eq(v)}`, no = {quadratic: 'A square is never negative, so the graph does not reach the x-axis.', reciprocal: '1 divided by something is never 0, so the graph never touches the x-axis.', exponential: p.base === 1 ? '1 to any power is 1, so this is a flat line.' : 'A power of a positive number is always more than 0, so the graph never reaches the x-axis.', root: 'A square root is never negative, so the graph does not reach the x-axis.', sine: 'sin is never above 1 or below −1, so the graph does not reach the x-axis.', cosine: 'cos is never above 1 or below −1, so the graph does not reach the x-axis.'}[p.f];
  const then = p.b === 1 && !p.h ? '.' : ', then undo the numbers next to x.', yes = {quadratic: `Undo the square with ±${then}`, cubic: `Undo the cube with a cube root${then}`, reciprocal: `Turn the fraction over${then}`, exponential: `Find the power that gives this number${then}`, root: `Square both sides${then}`, sine: 'The wave repeats, so there is more than one answer. These are the ones from −360° to 360°.', cosine: 'The wave repeats, so there is more than one answer. These are the ones from −360° to 360°.', tangent: 'The graph repeats, so there is more than one answer. These are the ones from −360° to 360°.'}[p.f];
  return {do: 'Put y = 0 to find where it crosses the x-axis.', maths: [start, mid === start ? '' : mid, xs.length ? list(xs, d) : ''].filter((t, i, z) => t && t !== z[i - 1]).join('\n'), why: xs.length ? yes : no}; }
function touch(S, x, low) { const y = value(S, x, low), m = slope(S, x, low), d = deg(params(S)); if (!Number.isFinite(y)) return null; if (S.f === 'circle') { const p = params(S); return Number.isFinite(m) ? {do: 'Find the gradient of the tangent at the point.', maths: x === p.h ? 'gradient = 0' : `radius: ${in4(y - p.k)} ÷ ${wrap(x - p.h)} ≈ ${show((y - p.k) / (x - p.h), 4)}\ntangent: −1 ÷ ${in4((y - p.k) / (x - p.h))} ≈ ${s2(m)}`, why: 'A tangent meets the radius at a right angle, so its gradient is −1 divided by the gradient of the radius.'} : {do: 'Find the gradient of the tangent at the point.', maths: `x = ${s2(x)}`, why: 'The tangent is vertical here, so it has no gradient.'}; }
  if (!Number.isFinite(m)) return {do: 'Find the gradient at the point.', maths: `x = ${s2(x)}`, why: 'The curve is vertical just here, so it has no gradient.'}; const e = isTrig(S.f) ? .1 : .001, y2 = value(S, x + e, low), f = v => show(v, 5); return {do: 'Find the gradient at the point. Take a second point very close by and work out rise ÷ run.', maths: `rise ≈ ${f(y2)} − ${y < 0 ? `(${f(y)})` : f(y)}\nrun = ${f(e)}${d}\ngradient ≈ ${show(m, isTrig(S.f) ? 4 : 2)}`, why: `The closer the second point, the nearer this gets to the slope of the tangent.${d ? ' This is the change in y for each degree.' : ''}`}; }
function meet(S) { const c = crossings(S), d = deg(params(S)), both = {do: 'Where the graphs cross, both equations give the same y.', maths: `${equation(S)}\n${equation2(S)}`}; if (c === 'same') return {...both, why: 'These are the same graph, so they meet everywhere.'}; const R = reach(S); return {...both, maths: `${both.maths}\n${c.length ? c.slice(0, 6).map(([x, y]) => pt(x, y, d)).join('\n') : 'no crossing'}`, why: c.length ? `Put each x into both equations to check. The lab searched from x = −${R}${d} to ${R}${d} and rounded to 2 decimal places.` : `The graphs do not meet between x = −${R}${d} and ${R}${d}.`}; }
export function working(S) {
  const p = params(S), {a, b, h, k} = p, d = deg(p), x = isTrig(p.f) ? S.td : S.t, low = S.side === 'low', steps = [], end = () => [...(S.tan && p.f !== 'line' ? [touch(S, x, low)].filter(Boolean) : []), ...(other(S) !== 'none' ? [meet(S)] : [])];
  if (p.f === 'line') return [{do: 'Read the gradient and the y-intercept from y = mx + c.', maths: `${equation(S)}\nm = ${s2(a)}, c = ${s2(k)}`, why: a ? `For every 1 across, the line goes ${a > 0 ? 'up' : 'down'} ${s2(Math.abs(a))}. It crosses the y-axis at ${s2(k)}.` : 'The gradient is 0, so the line is flat.'}, a ? {do: 'Put y = 0 to find where it crosses the x-axis.', maths: `${straight(a, k)} = 0${k ? `\n${straight(a, 0)} = ${s2(-k)}` : ''}\nx ${eq(tidy(-k / a) || 0)}`} : {do: 'Look for the x-axis.', maths: `y = ${s2(k)}`, why: k ? 'A flat line never crosses the x-axis.' : 'This line lies along the x-axis.'}, point(p, x, `Put x = ${s2(x)} into the equation.`), ...end()];
  if (p.f === 'circle') { const cut = (q, name, c, set) => ({do: `Put ${set} = 0 to find where it crosses the ${name}-axis.`, maths: `${c ? `(${minus(name, c)})²` : `${name}²`} = ${s2(p.r ** 2)} − ${s2((set === 'x' ? h : k) ** 2)} = ${s2(q)}${q < 0 ? '' : q ? `\n${name} ${eq(c - Math.sqrt(q))}\n${name} ${eq(c + Math.sqrt(q))}` : `\n${name} = ${s2(c)}`}`, why: q < 0 ? 'A square cannot be negative, so the circle does not reach this axis.' : q ? '' : 'There is one answer, so the circle just touches the axis.'}), y = value(S, x, low), q = p.r ** 2 - (x - h) ** 2;
    return [{do: 'Read the centre and the radius.', maths: `${equation(S)}\ncentre ${pt(h, k)}\nradius = √${s2(p.r ** 2)} = ${s2(p.r)}`, why: 'The number on the right is the radius squared. The signs inside the brackets flip.'}, cut(p.r ** 2 - h * h, 'y', k, 'x'), cut(p.r ** 2 - k * k, 'x', h, 'y'), {do: `Find y when x = ${s2(x)}.`, maths: `${k ? `(${minus('y', k)})²` : 'y²'} = ${s2(p.r ** 2)} − ${wrap(x - h)}² = ${s2(q)}${q < 0 ? '' : `\ny = ${k ? `${s2(k)} ${low ? '−' : '+'} ` : low ? '−' : ''}√${s2(q)} ${eq(y)}`}`, why: q < 0 ? 'This x is outside the circle, so there is no point here.' : 'This is Pythagoras: across² + up² = radius².'}, ...end()]; }
  const what = moves(S), one = {quadratic: [1, 1], cubic: [1, 1], reciprocal: [1, 1], exponential: [0, 1], root: [1, 1], sine: [90, 1], cosine: [0, 1], tangent: [45, 1]}[p.f], X = tidy(one[0] / b + h), Y = a * one[1] + k;
  steps.push({do: 'Start from the parent graph and say what each number does to it.', maths: what.length ? `${parentText(S)} → ${equation(S)}` : equation(S), why: what.length ? `${what.join('. ')}.` : `Nothing has changed yet. ${FAMILY[p.f].about}`});
  if (what.length) steps.push({do: `Follow one point. ${pt(...one, d)} is on the parent graph.`, maths: `x: ${s2(one[0])}${d}${b === 1 && !h ? ' (no change)' : `${b === 1 ? '' : ` ÷ ${wrap(b)}`}${plus(h)}${h ? d : ''} ${eq(X)}${d}`}\ny: ${a === 1 && !k ? '1 (no change)' : `${a === 1 ? '1' : `1 × ${wrap(a)}`}${plus(k)} = ${s2(Y)}`}\n${pt(...one, d)} → ${pt(X, Y, d)}`, why: 'Numbers inside the bracket change x and do the opposite of what you expect. Numbers outside change y.'});
  steps.push(point(p, 0, 'Put x = 0 to find where it crosses the y-axis.', `It crosses at ${pt(0, value(S, 0))}.`), across(S)); if (x) steps.push(point(p, x, `Put x = ${s2(x)}${d} to find the traced point.`)); return [...steps, ...end()];
}
