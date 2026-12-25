import {gcd, show, round, sup} from '../../kit/num.js';
/** Exact fractions, so 10 ÷ 3 × 3 is 10 and not 9.999. */
export const Q = (n, d = 1) => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return {n: s * n / g || 0, d: s * d / g}; };
const DO = {'+': (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), '−': (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d), '×': (a, b) => Q(a.n * b.n, a.d * b.d), '÷': (a, b) => b.n ? Q(a.n * b.d, a.d * b.n) : null};
export const val = q => q.n / q.d;
/** A whole number, a short decimal, or a fraction when the decimal never ends: 7.5, 10/3. */
export const fmt = q => { const v = q.n / q.d; return q.d === 1 || Math.abs(round(v, 3) - v) < 1e-12 ? show(v, 3) : `${q.n < 0 ? '−' : ''}${show(Math.abs(q.n))}/${show(q.d)}`; };
export const isMD = o => o === '×' || o === '÷';
/** A line of working. nums: [{q, e}] with e a power or 0. ops sit between them. br: [first, last] number inside the brackets, or null. */
export const line = (values, ops, power = null, br = null) => ({nums: values.map((v, i) => ({q: Q(v), e: power && power[0] === i ? power[1] : 0})), ops: [...ops], br: br && br[1] > br[0] ? [...br] : null});
/** The part to look at first: inside the brackets if there are any. */
const scope = L => L.br || [0, L.nums.length - 1];
/** Every move that keeps the right answer, the usual one first. A move is {pow: i} or {op: i}. */
export function allowed(L) {
  const [a, b] = scope(L), pows = L.nums.map((x, i) => i).filter(i => i >= a && i <= b && L.nums[i].e); if (pows.length) return pows.map(i => ({pow: i}));
  const ids = L.ops.map((_, i) => i).filter(i => i >= a && i < b), md = ids.filter(i => isMD(L.ops[i]) && !(i > a && isMD(L.ops[i - 1]))); return (md.length ? md : ids.slice(0, 1)).map(i => ({op: i})); }
export const same = (m, k) => m.op === k.op && m.pow === k.pow;
/** Why a move is not next, or null when it is fine. */
export function reason(L, m) {
  if (allowed(L).some(k => same(k, m))) return null; const [a, b] = scope(L), i = m.op ?? m.pow, out = m.pow != null ? i < a || i > b : i < a || i >= b;
  if (out) return 'Brackets come first. Look inside them.'; if (L.nums.some((x, k) => x.e && k >= a && k <= b)) return 'Powers come before × ÷ + and −.';
  if (!isMD(L.ops[i]) && L.ops.some((o, k) => k >= a && k < b && isMD(o))) return '× and ÷ come before + and −.';
  return isMD(L.ops[i]) ? '× and ÷ are equally important, so take the one on the left first.' : '+ and − are equally important, so take the one on the left first.'; }
/** Does one move. Returns the new line, the small calculation, and which part of BODMAS it used. */
export function apply(L, m) {
  const inside = !!L.br, nums = L.nums.map(x => ({...x})), ops = [...L.ops]; let br = L.br && [...L.br], calc, kind, at, q;
  if (m.pow != null) { at = m.pow; const x = nums[at], v = fmt(x.q); q = Array(x.e - 1).fill(x.q).reduce(DO['×'], x.q); calc = `${v}${sup(x.e)} = ${Array(x.e).fill(v).join(' × ')} = ${fmt(q)}`; nums[at] = {q, e: 0}; kind = 'O'; }
  else { at = m.op; const a = nums[at].q, b = nums[at + 1].q, o = ops[at]; q = DO[o](a, b); kind = isMD(o) ? 'DM' : 'AS'; calc = `${fmt(a)} ${o} ${wrap(b, true)} = ${q ? fmt(q) : 'no answer'}`; if (!q) return {error: `${fmt(a)} ÷ 0`, calc: `${fmt(a)} ÷ 0`, kind, at, inside}; nums.splice(at, 2, {q, e: 0}); ops.splice(at, 1); if (br) br[1]--; }
  if (br && br[0] >= br[1]) br = null; return {line: {nums, ops, br}, q, calc, kind, at, inside, closed: inside && !br}; }
const wrap = (q, inner) => { const s = fmt(q); return inner && (q.n < 0 || s.includes('/')) ? `(${s})` : s; };
/** The pieces of a line in order: [{t, k: 'num' | 'op' | 'br', i}]. */
export const tokens = L => L.nums.flatMap((x, i) => [...(L.br && L.br[0] === i ? [{t: '(', k: 'br', i: 0}] : []), {t: wrap(x.q, i > 0 || L.nums.length > 1 && fmt(x.q).includes('/')) + (x.e ? sup(x.e) : ''), k: 'num', i}, ...(L.br && L.br[1] === i ? [{t: ')', k: 'br', i: 1}] : []), ...(i < L.ops.length ? [{t: L.ops[i], k: 'op', i}] : [])]);
export const say = L => tokens(L).map(x => x.t).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
/** Runs the moves given, then the usual ones, to the end. */
export function solve(L, moves = []) { const steps = []; let now = L; for (let k = 0; now.nums.length > 1 || now.nums[0].e; k++) { const s = {...apply(now, moves[k] || allowed(now)[0]), from: now}; steps.push(s); if (s.error) return {steps, error: s.error}; now = s.line; } return {steps, q: now.nums[0].q}; }
/** What you get by reading straight from left to right and ignoring the rules. A power still belongs to its own number. */
export function straight(L) { const v = L.nums.map(x => Array(Math.max(0, x.e - 1)).fill(x.q).reduce(DO['×'], x.q)), out = [{q: v[0], t: fmt(v[0])}]; for (let i = 0; i < L.ops.length; i++) { const a = out[i].q, q = DO[L.ops[i]](a, v[i + 1]); if (!q) return {list: out, error: true}; out.push({q, t: fmt(q), calc: `${fmt(a)} ${L.ops[i]} ${fmt(v[i + 1])} = ${fmt(q)}`}); } return {list: out, q: out[out.length - 1].q}; }
