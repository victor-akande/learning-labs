import {round, show} from '../../kit/num.js';
// A written method is a list of cells on squared paper plus a list of steps. Column 0 is the units column of the
// layout and columns count leftwards, so a cell is {r: row, c: column, t: text, s: step it appears in, k: kind, u: step it is replaced in}.
const pow = n => 10 ** n, dig = n => [...String(n)].reverse().map(Number), plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
/** Column names from the units leftwards, and to the right of the point. */
export const place = i => i >= 0 ? ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'][i] : ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'][-i - 1];
const one = i => place(i).replace(/s$/, '');
/** n × 10^-dp written exactly: dec(48, 4) → 0.0048. Trailing zeros are kept only when keep is true. */
export function dec(n, dp, keep = false) { let s = String(Math.abs(n)).padStart(dp + 1, '0'), w = dp ? s.slice(0, -dp) : s, f = dp ? s.slice(-dp) : ''; if (!keep) f = f.replace(/0+$/, ''); return (n < 0 ? '−' : '') + show(Number(w)) + (f ? '.' + f : ''); }
/** Rounds to one non-zero digit, for estimating. */
export const est = x => { if (!x) return 0; const p = Math.floor(Math.log10(x) + 1e-12), u = pow(p); return round(Math.round(x / u + 1e-9) * u, 6); };
const board = () => { const cells = [], lines = [], steps = []; return {cells, lines, steps, step(say, on = []) { steps.push({say, on}); return steps.length - 1; }, put(r, c, t, k = 'd', s = steps.length - 1) { const x = {r, c, t: String(t), s, k}; cells.push(x); return x; }, line(r, c0, c1, s = steps.length - 1) { lines.push({r, c0, c1, s}); }}; };
const number = (b, r, n, gap = 0, width = 0) => { const D = dig(n); for (let i = 0; i < Math.max(D.length, width); i++) b.put(r, i, D[i] ?? 0, i < gap ? 'zero' : i >= D.length && i > width - 1 ? 'pad' : 'd'); };
const level = (a, b, da, db) => { const dp = Math.max(da, db); return [a * pow(dp - da), b * pow(dp - db), dp]; };

/** Column addition. a and b are the digits as whole numbers; da and db say how many of those digits come after the point. */
export function add(a0, b0, da = 0, db = 0) {
  const [a, b, dp] = level(a0, b0, da, db), B = board(), A = dig(a), D = dig(b), n = Math.max(A.length, D.length, dp + 1); B.step(dp ? 'Line up the decimal points, then fill any gaps with zeros.' : 'Line up the digits, units under units.');
  const fill = dp ? dp + 1 : 0; number(B, 0, a, dp - da, fill); number(B, 1, b, dp - db, fill); B.put(1, n, '+', 'op'); B.line(2, 0, n);
  let carry = 0; const sums = []; for (let i = 0; i < n; i++) { const x = A[i] || 0, y = D[i] || 0, t = x + y + carry; sums.push(`${place(i - dp)}: ${x} + ${y}${carry ? ' + 1' : ''} = ${t}`); const w = t % 10, on = [[0, i], [1, i], [2, i]];
    const last = i === n - 1; B.step(`${cap(place(i - dp))}: ${x} + ${y}${carry ? ` + ${carry} carried` : ''} = ${t}. ${t > 9 ? last ? `Write ${t}.` : `Write ${w} and carry 1 into the ${place(i + 1 - dp)}.` : `Write ${w}.`}`, on); B.put(2, i, w, 'a'); carry = t > 9 ? 1 : 0; if (carry) last ? B.put(2, i + 1, 1, 'a') : B.put(3, i + 1, 1, 'carry'); }
  return {...B, cols: n + 1, rows: 4, dp, points: dp ? [0, 1, 2] : [], answer: a + b, adp: dp, sums};
}
const cap = s => s[0].toUpperCase() + s.slice(1);
/** Column subtraction with exchanging. If the second number is bigger, the two are swapped and `flip` is true: the answer is negative. */
export function take(a0, b0, da = 0, db = 0) {
  let [a, b, dp] = level(a0, b0, da, db); const flip = a < b; if (flip) { [a, b] = [b, a]; [da, db] = [db, da]; } const B = board(), n = Math.max(String(a).length, dp + 1), D = dig(b), top = dig(a).concat(Array(n).fill(0)).slice(0, n); B.step((flip ? `${dec(b, dp)} is smaller than ${dec(a, dp)}, so the answer is negative. Work out ${dec(a, dp)} − ${dec(b, dp)}, then put a minus sign in front. ` : '') + (dp ? 'Line up the decimal points, then fill any gaps with zeros.' : 'Line up the digits, units under units.'));
  const fill = dp ? dp + 1 : 0; number(B, 1, a, dp - da, fill); number(B, 2, b, dp - db, fill); B.put(2, n, '−', 'op'); B.line(3, 0, n); const over = {}, base = i => B.cells.find(q => q.r === 1 && q.c === i);
  const change = (i, v) => { const s = B.steps.length - 1; if (over[i]) over[i].u = s; else base(i).x = s; top[i] = v; over[i] = B.put(0, i, v, 'swap'); };
  let swaps = 0; const sums = [], swapped = []; for (let i = 0; i < n; i++) { const y = D[i] || 0;
    if (top[i] < y) { let j = i + 1; while (!top[j]) j++; swaps++;
      for (let k = j; k > i; k--) { const from = top[k]; B.step(`${k === j && k === i + 1 ? `${top[i]} is smaller than ${y}, so exchange` : k === j ? `${top[i]} is smaller than ${y}, and the next ${j - i - 1 > 1 ? 'columns are' : 'column is'} 0. Go along to the ${place(k - dp)} and exchange` : 'Then exchange'} 1 ${one(k - dp)} for 10 ${place(k - 1 - dp)}: ${from} becomes ${from - 1}, and ${top[k - 1]} becomes ${top[k - 1] + 10}.`, [[1, k], [0, k], [1, k - 1], [0, k - 1]]); swapped.push(`1 ${one(k - dp)} = 10 ${place(k - 1 - dp)}`); change(k, from - 1); change(k - 1, top[k - 1] + 10); } }
    B.step(`${cap(place(i - dp))}: ${top[i]} − ${y} = ${top[i] - y}.`, [[over[i] ? 0 : 1, i], [2, i], [3, i]]); sums.push(`${place(i - dp)}: ${top[i]} − ${y} = ${top[i] - y}`); B.put(3, i, top[i] - y, 'a'); }
  // zeros at the front of an answer are not written
  for (let i = n - 1; i > dp; i--) { const q = B.cells.find(x => x.r === 3 && x.c === i); if (q.t !== '0') break; q.k = 'pad'; }
  return {...B, cols: n + 1, rows: 4, dp, points: dp ? [1, 2, 3] : [], answer: a - b, adp: dp, swaps, swapped, sums, flip, a, b};
}
/** Column multiplication of whole numbers, one row for each non-zero digit of b. The point goes in at the end. */
export function times(a, b, da = 0, db = 0) {
  const B = board(), A = dig(a), D = dig(b), dp = da + db, used = D.map((d, i) => ({d, i})).filter(q => q.d), many = used.length > 1, ans = a * b, wide = Math.max(String(ans).length, dp + 1), cols = Math.max(wide, A.length + 1, D.length + 1);
  B.step(dp ? `Leave out the decimal points for now and work out ${show(a)} × ${show(b)}.` : 'Line up the digits, units under units.'); number(B, 0, a); number(B, 1, b); B.put(1, Math.max(A.length, D.length), '×', 'op'); B.line(2, 0, cols - 1);
  used.forEach(({d, i}, row) => { const r = 2 + row, k = many ? 'd' : 'a';
    if (i) { B.step(`Now multiply by the ${d} in the ${place(i)} column. That is × ${show(d * pow(i))}, so write ${i === 1 ? 'a 0' : `${i} zeros`} first.`, [[1, i], ...Array.from({length: i}, (_, z) => [r, z])]); for (let z = 0; z < i; z++) B.put(r, z, 0, 'zero'); }
    let carry = 0; const made = []; A.forEach((x, j) => { const t = d * x + carry, last = j === A.length - 1; B.step(`${d} × ${x} = ${d * x}${carry ? `, plus the ${carry} carried is ${t}` : ''}. ${last || t < 10 ? `Write ${t}.` : `Write ${t % 10} and carry ${Math.floor(t / 10)}.`}`, [[1, i], [0, j], [r, i + j]]); B.put(r, i + j, t % 10, k); carry = Math.floor(t / 10); if (carry) last ? B.put(r, i + j + 1, carry, k) : made.push(B.put(r, i + j + 1, carry, 'carry')); });
    if (many) { const end = B.steps.length; made.forEach(q => { q.fade = end; }); } });
  let bottom = 2 + (many ? used.length : 0); if (!used.length) { B.step('Anything times 0 is 0.'); B.put(2, 0, 0, 'a'); }
  if (many) { const rows = used.map(({d, i}) => dig(a * d * pow(i))); let carry = 0; const L = String(ans).length; for (let c = 0; c < L; c++) { const col = rows.map(q => q[c]).filter(q => q != null), t = col.reduce((x, y) => x + y, 0) + carry; B.step(`Add the ${place(c)}: ${col.length ? col.join(' + ') : 0}${carry ? ` + ${carry} carried` : ''} = ${t}. ${t > 9 ? `Write ${t % 10} and carry ${Math.floor(t / 10)}.` : `Write ${t}.`}`, [...rows.map((_, r) => [2 + r, c]), [bottom, c]]); if (c === 0) B.line(bottom, 0, cols - 1); B.put(bottom, c, t % 10, 'a'); carry = Math.floor(t / 10); if (carry) B.put(bottom, c + 1, carry, 'carry'); } }
  if (dp && ans) { const L = String(ans).length; B.step(`Count the decimal places in the question: ${da} + ${db} = ${dp}. Give the answer ${plural(dp, 'decimal place')}: ${dec(ans, dp, true)}${dec(ans, dp, true) !== dec(ans, dp) ? `, which is ${dec(ans, dp)}` : ''}.`, Array.from({length: dp}, (_, i) => [bottom, i])); for (let i = L; i <= dp; i++) B.put(bottom, i, 0, 'zero'); }
  return {...B, cols, rows: bottom + 1, dp, points: dp && ans ? [bottom] : [], pointStep: B.steps.length - 1, answer: ans, adp: dp, rowsUsed: used.map(({d, i}) => ({d, i, value: a * d * pow(i)}))};
}
/** Sorts out a division: makes the divisor whole, then works out how far to go past the point. left: 'r', 'f' or 'd'. */
export function plan(a, b, da = 0, db = 0, left = 'r') { const up = db, n = a * pow(Math.max(0, db - da)), dp = Math.max(0, da - db), want = left === 'd' || da || db ? 3 : 0; let extra = 0, rem = n % b; while (rem && dp + extra < Math.max(want, dp)) { rem = rem * 10 % b; extra++; }
  return {n, b, dp, extra, up, whole: !dp && !extra, rem, q: Math.floor(n * pow(extra) / b), places: dp + extra, more: rem > 0}; }
/** Reads a finished division as a student would write it. */
export function quotient(p, left) { if (p.places) { const full = p.q / pow(p.places); return p.more ? `${show(round(p.n * pow(p.extra) / p.b / pow(p.places), 2), 2)} (2 d.p.)` : show(full, p.places); } if (!p.rem) return show(p.q); if (left === 'f') { const g = (x, y) => y ? g(y, x % y) : x, h = g(p.rem, p.b); return `${p.q ? show(p.q) + ' ' : ''}${p.rem / h}/${p.b / h}`; } return `${show(p.q)} remainder ${p.rem}`; }
const said = (p, left) => !p.rem ? (p.places ? `The point in the answer sits above the point in the question. Answer: ${quotient(p, left)}.` : `Nothing is left over. Answer: ${quotient(p, left)}.`) : p.places ? `The digits carry on, so round. Answer: ${quotient(p, left)}.` : left === 'f' ? `${p.rem} is left over. Share it as a fraction over ${p.b}. Answer: ${quotient(p, left)}.` : `${p.rem} is left over and it is smaller than ${p.b}, so it is the remainder. Answer: ${quotient(p, left)}.`;
/** Short division: the remainder of each digit is carried in front of the next one. */
export function short(a, b, da, db, left) {
  const p = plan(a, b, da, db, left), B = board(), N = dig(p.n), len = Math.max(N.length, p.dp + 1), cols = len + p.extra, x = i => i + p.extra, bw = String(b).length; B.step(p.up ? `Multiply both numbers by ${show(pow(p.up))} to make the divisor whole. The answer stays the same.` : `Write ${show(b)} outside and the number inside.`);
  for (let i = 0; i < len; i++) B.put(1, x(i), N[i] ?? 0); dig(b).forEach((d, i) => B.put(1, cols + i, d, 'div')); let rem = 0, started = false; const parts = [];
  for (let c = cols - 1; c >= 0; c--) { const i = c - p.extra, d = i >= 0 ? N[i] ?? 0 : 0, t = rem * 10 + d, q = Math.floor(t / b), r = t % b, units = c - p.places, last = c === 0;
    B.step(`${i < 0 ? 'Write another 0 after the point. ' : ''}${t} ÷ ${b} = ${q}${r ? ` remainder ${r}` : ''}. ${q || started || units <= 0 ? `Write ${q} on top.` : `${b} does not fit, so nothing goes on top yet.`}${r && !last ? ` Carry the ${r} to the next digit.` : ''}`, [[1, c], [0, c]]);
    if (i < 0) B.put(1, c, 0, 'zero'); if (q || started || units <= 0) { B.put(0, c, q, 'a'); started = true; } else B.put(0, c, 0, 'pad'); if (r && !last) B.put(1, c - 1, r, 'rem'); parts.push({t, q, r}); rem = r; }
  B.step(said(p, left)); return {...B, cols: cols + bw, rows: 2, dp: p.places, bar: {r: 1, c0: 0, c1: cols - 1}, points: p.places ? [0, 1] : [], answer: p.q, adp: p.places, plan: p, parts};
}
/** Long division: list the multiples, then divide, multiply, subtract, bring down. */
export function long(a, b, da, db, left) {
  const p = plan(a, b, da, db, left), B = board(), N = dig(p.n), len = Math.max(N.length, p.dp + 1), cols = len + p.extra, bw = String(b).length, all = []; B.step(`${p.up ? `Multiply both numbers by ${show(pow(p.up))} to make the divisor whole. ` : ''}List the multiples of ${b} first. They make every other step easy.`);
  for (let i = 0; i < len; i++) B.put(1, i + p.extra, N[i] ?? 0); dig(b).forEach((d, i) => B.put(1, cols + i, d, 'div')); let rem = 0, started = false, r0 = 2; const parts = [];
  for (let c = cols - 1; c >= 0; c--) { const i = c - p.extra, d = i >= 0 ? N[i] ?? 0 : 0, t = rem * 10 + d, q = Math.floor(t / b), units = c - p.places, m = q * b, r = t - m;
    if (started) { B.step(`${i < 0 ? 'Bring down a 0 from after the point' : `Bring down the ${d}`}. That makes ${t}.`, [[1, c], [r0 - 1, c]]); if (i < 0) B.put(1, c, 0, 'zero'); B.put(r0 - 1, c, d); }
    if (!q && !started && units > 0) { B.step(`${b} does not fit into ${t}, so look at one more digit.`, [[1, c]]); B.put(0, c, 0, 'pad'); rem = t; continue; }
    if (!started && i < 0) B.put(1, c, 0, 'zero'); const first = !started; started = true;
    B.step(`Divide: ${b} fits into ${t} ${q === 1 ? 'once' : `${q} times`}. Write ${q} on top.`, [[0, c], ...(first ? dig(t).map((_, j) => [1, c + j]) : dig(t).map((_, j) => [r0 - 1, c + j]))]); B.steps[B.steps.length - 1].use = q; B.put(0, c, q, 'a');
    if (q) { B.step(`Multiply: ${q} × ${b} = ${m}. Write it underneath.`, dig(m).map((_, j) => [r0, c + j])); B.steps[B.steps.length - 1].use = q; dig(m).forEach((z, j) => B.put(r0, c + j, z)); B.put(r0, c + String(m).length, '−', 'op');
      B.step(`Subtract: ${t} − ${m} = ${r}. ${r < b ? `${r} is less than ${b}, so ${q} was the right digit.` : ''}`, dig(r).map((_, j) => [r0 + 1, c + j])); B.line(r0 + 1, c, c + String(t).length - 1); dig(r).forEach((z, j) => { if (r || j === 0) B.put(r0 + 1, c + j, z, !r && c ? 'pad' : 'd'); }); r0 += 2; }
    parts.push({t, q, m, r}); rem = r; }
  B.step(said(p, left)); return {...B, cols: cols + bw, rows: r0, dp: p.places, bar: {r: 1, c0: 0, c1: cols - 1}, points: p.places ? [0, 1] : [], answer: p.q, adp: p.places, plan: p, parts, multiples: Array.from({length: 9}, (_, i) => (i + 1) * b)};
}
/** Chunking: take away easy lots of b until less than b is left. 'big' takes the largest chunk each time, 'easy' only uses 1, 2, 5 and 10 times. */
export function chunks(n, b, size = 'big') { const out = []; let rest = n; while (rest >= b) { let lots = 0; for (let p = 6; p >= 0 && !lots; p--) for (const k of size === 'big' ? [9, 8, 7, 6, 5, 4, 3, 2, 1] : [5, 2, 1]) if (k * pow(p) * b <= rest) { lots = k * pow(p); break; } rest -= lots * b; out.push({lots, take: lots * b, left: rest}); } return {list: out, q: Math.floor(n / b), rem: n % b}; }
/** The boxes of a grid: one row for each non-zero digit of b, one column for each non-zero digit of a. */
export function grid(a, b, da = 0, db = 0) { const split = (n, dp) => dig(n).map((d, i) => ({n: d * pow(i), text: dec(d * pow(i), dp)})).filter(q => q.n).reverse(), across = split(a, da), down = split(b, db), boxes = down.flatMap((y, r) => across.map((x, c) => ({r, c, x, y, n: x.n * y.n, text: dec(x.n * y.n, da + db)})));
  return {across, down, boxes, rows: down.map((_, r) => boxes.filter(q => q.r === r).reduce((t, q) => t + q.n, 0)), answer: a * b, adp: da + db}; }
/** The layout for a set of controls. Chunking and the grid have their own pictures, so they return null here. */
export const way = S => S.op === 'x' ? S.mx : S.op === 'd' ? S.dv : S.op === 'a' ? 'add' : 'take';
export function layout(S) { const w = way(S), {a, b, da, db} = S; return w === 'add' ? add(a, b, da, db) : w === 'take' ? take(a, b, da, db) : w === 'column' ? times(a, b, da, db) : w === 'short' ? short(a, b, da, db, S.left) : w === 'long' ? long(a, b, da, db, S.left) : null; }
/** The settings the chosen method can use. Chunking here works with whole numbers only. */
export const eff = S => S.op === 'd' && S.dv === 'chunk' ? {...S, da: 0, db: 0} : S;
export const num = (n, dp) => n / 10 ** dp;
/** The estimate: each number rounded to one non-zero digit. `same` is true when rounding changes nothing. */
export function estimate(S0) { const S = eff(S0), x = est(num(S.a, S.da)), y = est(num(S.b, S.db)), same = Math.abs(x - num(S.a, S.da)) < 1e-9 && Math.abs(y - num(S.b, S.db)) < 1e-9; return {x, y, same, v: S.op === 'a' ? x + y : S.op === 's' ? x - y : S.op === 'x' ? x * y : x / y}; }
/** The exact answer as a whole number and its decimal places. Division has its own `plan`. */
export function result(S) { const [a, b, dp] = level(S.a, S.b, S.da, S.db); return S.op === 'a' ? [a + b, dp] : S.op === 's' ? [a - b, dp] : [S.a * S.b, S.da + S.db]; }
/** Common slips, so that the lab can name them. Column adding with every carry forgotten: 47 + 25 → 62. */
export const noCarry = (a, b) => { const A = dig(a), B = dig(b); let t = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) t += ((A[i] || 0) + (B[i] || 0)) % 10 * pow(i); return t; };
/** Taking the smaller digit from the bigger one in every column: 503 − 187 → 484. */
export const wrongWay = (a, b) => { const A = dig(a), B = dig(b); let t = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) t += Math.abs((A[i] || 0) - (B[i] || 0)) * pow(i); return t; };
/** Multiplying by each digit of b without its place-holder zeros: 326 × 48 → 326 × (4 + 8). */
export const noZeros = (a, b) => a * dig(b).reduce((x, y) => x + y, 0);
