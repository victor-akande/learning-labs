import {gcd, show} from '../../kit/num.js';
/** An exact number n/d in its simplest form, so running a machine backwards never leaves a rounding error. */
export const R = (n, d = 1) => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return {n: s * n / g || 0, d: s * d / g}; };
export const val = q => q.n / q.d;
/** Whole numbers and short decimals as decimals, anything else as a fraction: 7/2 → 3.5, 10/3 → 10/3. */
export const say = q => { const k = q.n * 1000 / q.d; return Number.isInteger(k) ? show(k / 1000, 3) : `${show(q.n)}/${show(q.d)}`; };
/** A value about to be used in a calculation: a fraction or a negative number goes in brackets when it is not first. */
export const first = q => say(q).includes('/') ? `(${say(q)})` : say(q);
export const INVERSE = {'+': '−', '−': '+', '×': '÷', '÷': '×'};
export const add = op => op === '+' || op === '−';
/** One box of a machine. */
export function apply([op, k], q) { return op === '+' ? R(q.n + k * q.d, q.d) : op === '−' ? R(q.n - k * q.d, q.d) : op === '×' ? R(q.n * k, q.d) : R(q.n, q.d * k); }
/** Every value on the belt: the input, the value after each box, the output. */
export const run = (ops, q) => ops.reduce((a, o) => [...a, apply(o, a[a.length - 1])], [q]);
/** The machine that undoes this one: opposite operations in the opposite order. */
export const undo = ops => [...ops].reverse().map(([op, k]) => [INVERSE[op], k]);
export const name = ([op, k]) => `${op} ${show(k)}`;
/** What one box does, written out: 5 × 2 = 10. */
export const sum = (o, q) => `${first(q)} ${name(o)} = ${say(apply(o, q))}`;
/** The rule as a sentence for the output. letters: y = 2x + 3. Otherwise: output = input × 2 + 3, with brackets when adding comes before multiplying. */
export function rule(ops, letters) {
  if (!letters) { let s = 'input'; ops.forEach((o, i) => { s = i && !add(o[0]) && add(ops[0][0]) ? `(${s}) ${name(o)}` : `${s} ${name(o)}`; }); return `output = ${s}`; }
  let s = 'x', loose = false; // loose: ends in + or −, so it needs brackets before × or ÷
  for (const [op, k] of ops) { if (add(op)) { s = `${s} ${op} ${show(k)}`; loose = true; }
    else if (op === '×') { s = loose ? `${show(k)}(${s})` : s === 'x' ? `${show(k)}x` : `${show(k)} × ${s}`; loose = false; }
    else { s = loose ? `(${s})/${show(k)}` : `${s}/${show(k)}`; loose = false; } }
  return `y = ${s}`;
}
/** How far the output moves when the input goes up by 1. */
export const steepness = ops => ops.reduce((q, o) => add(o[0]) ? q : apply(o, q), R(1));
/** True when both machines give the same output for every input. Two different inputs settle it, because every rule here is a straight line. */
export const sameRule = (a, b) => [0, 1].every(x => { const p = run(a, R(x)).pop(), q = run(b, R(x)).pop(); return p.n === q.n && p.d === q.d; });
const ONE = [['+', 7], ['×', 4], ['−', 5], ['÷', 2], ['×', 6], ['+', 12], ['÷', 4], ['−', 9], ['×', 9], ['+', 25]];
const TWO = [[2, '+', 5], [3, '−', 1], [4, '+', 1], [5, '−', 3], [2, '−', 7], [3, '+', 8], [6, '−', 5], [10, '+', 4], [4, '−', 9], [7, '+', 2]];
/** The hidden rule of a mystery machine. Two-box ones always multiply first, then add or subtract. */
export const secret = (puzzle, two) => two ? [['×', TWO[puzzle - 1][0]], [TWO[puzzle - 1][1], TWO[puzzle - 1][2]]] : [ONE[puzzle - 1]];
