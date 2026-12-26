import {round, show, sig} from '../../kit/num.js';
const {abs, sqrt, cos, sin, acos, PI, floor, max, min} = Math, RAD = PI / 180;
/** Squares a length without leaving tiny binary errors: sq(1.1) → 1.21. */
export const sq = x => round(x * x, 6);
/** The longest side (hypotenuse) from the two shorter sides. */
export const longest = (a, b) => sqrt(sq(a) + sq(b));
/** A shorter side from the longest side c and the other short side a. */
export const shorter = (c, a) => sqrt(max(0, round(sq(c) - sq(a), 6)));
/** Sides a and b hinged at angle C (degrees). Returns the third side, both totals, and how they compare. */
export function hinge(a, b, C) { const c2 = C === 90 ? sq(a) + sq(b) : sq(a) + sq(b) - 2 * a * b * cos(C * RAD), sum = round(sq(a) + sq(b), 6); return {a2: sq(a), b2: sq(b), sum, c2, c: sqrt(c2), gap: C === 90 ? 0 : c2 - sum, kind: C === 90 ? 'right' : C < 90 ? 'acute' : 'obtuse'}; }
/** Corners with the third side along the base: A (0, 0), B (c, 0) and C on top. AC has length a and BC has length b. */
export function corners(a, b, c) { const x = (sq(a) + c * c - sq(b)) / (2 * c); return {A: [0, 0], B: [c, 0], C: [x, sqrt(max(0, a * a - x * x))]}; }
/** Tests three sides with the converse. `big` is the longest, `small` the other two in the order given. */
export function converse(p, q, r) {
  const all = [p, q, r], big = max(...all), at = all.lastIndexOf(big), small = all.filter((_, i) => i !== at), sum = round(sq(small[0]) + sq(small[1]), 6), square = sq(big), gap = round(square - sum, 6), reach = round(small[0] + small[1] - big, 6);
  const kind = reach < 0 ? 'none' : reach === 0 ? 'flat' : gap === 0 ? 'right' : gap < 0 ? 'acute' : 'obtuse';
  return {big, small, sum, square, gap, kind, right: kind === 'right', angle: reach < 0 ? null : gap === 0 ? 90 : acos(max(-1, min(1, (sum - square) / (2 * small[0] * small[1])))) / RAD}; }
/** The two right-angled triangles inside a box: across the floor, then up to the far corner. */
export function box(l, w, h) { const d2 = round(sq(l) + sq(w), 6), x2 = round(d2 + sq(h), 6); return {d2, d: sqrt(d2), x2, x: sqrt(x2)}; }
/** The right-angled triangle under the line joining two points. */
export function between(x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, d2 = dx * dx + dy * dy; return {dx, dy, d2, d: sqrt(d2)}; }
/** A square root in its simplest form: surd(68) → 2√17, surd(25) → 5. Whole numbers only, otherwise null. */
export function surd(n) { if (!Number.isInteger(n) || n < 1 || n > 1e6) return null; let k = floor(sqrt(n)); while (n % (k * k)) k--; const r = n / (k * k); return r === 1 ? String(k) : `${k === 1 ? '' : k}√${r}`; }
/** Whole-number right-angled triangles, smallest first. */
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [21, 28, 35], [12, 35, 37], [15, 36, 39], [24, 32, 40], [9, 40, 41], [27, 36, 45], [30, 40, 50]];

/** Three significant figures, keeping the last zero: 4.7 → 4.70. */
export function sf3(x) { const v = sig(x, 3); if (!v) return '0'; const dp = max(0, 2 - floor(Math.log10(abs(v)) + 1e-12)); return abs(v).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}); }
export const neat = x => abs(x - round(x, 2)) < 1e-9;
/** A length for the page: exact when it has 2 decimal places or fewer, otherwise 3 significant figures. */
export const len = x => neat(x) ? show(x, 2) : sf3(x);
/** A calculator value cut off after 5 figures, with … to show that it goes on. */
export function mid(x) { if (neat(x)) return show(x, 2); const dp = max(0, 4 - floor(Math.log10(x) + 1e-12)), f = 10 ** dp; return (Math.trunc(x * f) / f).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}) + '…'; }
/** Turns a point about the origin by t degrees. */
export const spin = ([x, y], t) => t ? [x * cos(t * RAD) - y * sin(t * RAD), x * sin(t * RAD) + y * cos(t * RAD)] : [x, y];
/** The part of a polygon (y measured downwards) that a level surface leaves full when `area` of water is in it. */
export function water(poly, area) {
  const size = P => abs(P.reduce((s, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return s + x * v - u * y; }, 0)) / 2, cut = top => { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = p[1] >= top, b = q[1] >= top; if (a) out.push(p); if (a !== b) { const t = (top - p[1]) / (q[1] - p[1]); out.push([p[0] + t * (q[0] - p[0]), top]); } }); return out; };
  if (area <= size(poly) * 1e-6) return []; if (area >= size(poly) * (1 - 1e-6)) return poly; let lo = min(...poly.map(p => p[1])), hi = max(...poly.map(p => p[1])); for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (size(cut(m)) > area) lo = m; else hi = m; } return cut(hi); }

/** The last two steps of every Pythagoras answer: x² = n, then the root. */
const root = (n, name, u) => { const x = sqrt(n), s = surd(n); return {do: `Take the square root to get ${name}.`, maths: `${name} = √${show(n, 4)}${neat(x) ? '' : ` = ${mid(x)}`}\n${name} = ${len(x)} ${u}${neat(x) ? '' : ' (3 s.f.)'}`, why: neat(x) ? 'Squaring found an area. The square root turns that area back into a length.' : `The answer is not a whole number, so round it at the very end.${s ? ` The exact answer is ${s} ${u}.` : ''}`}; };
const sayKind = {acute: 'less', obtuse: 'more'}, neg = x => x < 0 ? `(${show(x)})` : show(x);
/** The full worked solution for any settings of the lab. */
export function working(S) {
  const u = S.unit, n = x => show(x, 4);
  if (S.mode === 'squares') { const t = hinge(S.a, S.b, S.angle), out = [{do: 'Find the area of the square on each short side.', maths: `a² = ${n(S.a)}² = ${n(t.a2)} ${u}²\nb² = ${n(S.b)}² = ${n(t.b2)} ${u}²`, why: 'The area of a square is its side times itself.'}, {do: 'Add the two areas. This is all the water.', maths: `a² + b² = ${n(t.a2)} + ${n(t.b2)} = ${n(t.sum)} ${u}²`}];
    if (t.kind === 'right') return [...out, {do: 'The corner is 90°, so the water fills the big square exactly.', maths: `c² = a² + b²\nc² = ${n(t.sum)}`, why: 'This is the theorem of Pythagoras. It is only true for a right-angled triangle.'}, root(t.sum, 'c', u)];
    const more = t.kind === 'obtuse'; return [...out, {do: 'Measure the third side on the picture and square it.', maths: `c = ${len(t.c)} ${u}\nc² = ${show(t.c2, 1)} ${u}²`}, {do: 'Compare the two areas.', maths: `a² + b² = ${n(t.sum)}   c² = ${show(t.c2, 1)}\n${more ? 'c² is bigger than a² + b²' : 'c² is smaller than a² + b²'}`, why: `The corner is ${sayKind[t.kind]} than 90°, so ${more ? 'the big square is too big for the water' : 'the water does not all fit'}. Pythagoras does not work here.`}]; }
  if (S.mode === 'side' && S.find === 'points') { const {x1, y1, x2, y2} = S, t = between(x1, y1, x2, y2), k = x => Math.abs(x); if (!t.d2) return [{do: 'A and B are in the same place, so the distance is 0.', maths: 'AB = 0'}];
    if (!t.dx || !t.dy) return [{do: `A and B are ${t.dy ? 'one above the other' : 'level with each other'}, so just count the squares.`, maths: `AB = ${k(t.dx + t.dy)}`, why: 'You only need Pythagoras for a sloping line.'}];
    return [{do: 'Find how far across and how far up or down it is from A to B.', maths: `across: ${show(x2)} − ${neg(x1)} = ${show(t.dx)}\nup or down: ${show(y2)} − ${neg(y1)} = ${show(t.dy)}`, why: 'These are the two short sides of a right-angled triangle. AB is the hypotenuse.'}, {do: 'Write down Pythagoras with those two lengths.', maths: `AB² = ${k(t.dx)}² + ${k(t.dy)}²`, why: t.dx < 0 || t.dy < 0 ? 'A length is never negative, so the minus sign can be dropped. Squaring would remove it anyway.' : ''}, {do: 'Square each number and add.', maths: `AB² = ${t.dx ** 2} + ${t.dy ** 2}\nAB² = ${t.d2}`}, root(t.d2, 'AB', 'units')]; }
  if (S.mode === 'side') { const hyp = S.find === 'hyp', other = hyp ? S.b : S.c, big = hyp ? sq(S.a) + sq(S.b) : sq(S.c), x2 = hyp ? round(big, 6) : round(big - sq(S.a), 6), sign = hyp ? '+' : '−', one = hyp ? S.a : S.c, two = hyp ? S.b : S.a, x = sqrt(x2);
    return [{do: 'Find the right angle. The side opposite it is the hypotenuse, the longest side.', maths: hyp ? 'x is the hypotenuse' : `${n(S.c)} ${u} is the hypotenuse, so x is a shorter side`}, {do: hyp ? 'Write down Pythagoras. Add the squares to find the hypotenuse.' : 'Write down Pythagoras. Subtract the squares to find a shorter side.', maths: `x² = ${n(one)}² ${sign} ${n(two)}²`, why: hyp ? 'The two small squares fill the big one.' : 'Take one small square away from the big square, and the other small square is left.'},
      {do: 'Square each number.', maths: `x² = ${n(sq(one))} ${sign} ${n(sq(two))}`, why: `${n(one)}² means ${n(one)} × ${n(one)}, not ${n(one)} × 2.`}, {do: hyp ? 'Add.' : 'Subtract.', maths: `x² = ${n(x2)}`}, root(x2, 'x', u), {do: 'Check that the answer makes sense.', maths: hyp ? `${len(x)} is longer than ${n(max(S.a, other))}` : `${len(x)} is shorter than ${n(S.c)}`, why: 'The hypotenuse must always be the longest side.'}]; }
  if (S.mode === 'converse') { const t = converse(S.a, S.b, S.c), [p, q] = t.small; if (t.kind === 'none' || t.kind === 'flat') return [{do: 'Add the two shorter sides and compare with the longest side.', maths: `${n(p)} + ${n(q)} = ${n(round(p + q, 6))}\nlongest side = ${n(t.big)}`}, {do: 'These sides cannot make a triangle.', maths: `${n(round(p + q, 6))} is ${t.kind === 'flat' ? 'equal to' : 'less than'} ${n(t.big)}`, why: t.kind === 'flat' ? 'The two shorter sides lie flat along the longest one.' : 'The two shorter sides are not long enough to meet.'}];
    return [{do: 'Pick out the longest side. If there is a right angle, it is opposite this side.', maths: `longest side = ${n(t.big)} ${u}`}, {do: 'Square the longest side on its own.', maths: `${n(t.big)}² = ${n(t.square)}`}, {do: 'Square the other two sides and add them.', maths: `${n(p)}² + ${n(q)}² = ${n(sq(p))} + ${n(sq(q))}\n= ${n(t.sum)}`, why: 'Keep the two sums separate until you compare them.'},
      t.right ? {do: 'The two answers are equal, so the triangle is right-angled.', maths: `${n(t.big)}² = ${n(p)}² + ${n(q)}²`, why: `By the converse of Pythagoras, the angle opposite the ${n(t.big)} ${u} side is 90°.`} : {do: 'The two answers are different, so the triangle is not right-angled.', maths: `${n(t.big)}² ≠ ${n(p)}² + ${n(q)}²`, why: `${n(t.square)} is ${t.gap > 0 ? 'more' : 'less'} than ${n(t.sum)}, so the biggest angle is ${t.gap > 0 ? 'more' : 'less'} than 90°.`}]; }
  const t = box(S.l, S.w, S.h), out = [{do: 'Start with the triangle on the floor. Its longest side d goes from corner to corner.', maths: `d² = ${n(S.l)}² + ${n(S.w)}²\nd² = ${n(sq(S.l))} + ${n(sq(S.w))}\nd² = ${n(t.d2)}`, why: `Keep d² = ${n(t.d2)}. There is no need to find the root yet.`}, {do: 'Now use the triangle that stands up. Its short sides are d and the height.', maths: `x² = d² + ${n(S.h)}²\nx² = ${n(t.d2)} + ${n(sq(S.h))}\nx² = ${n(t.x2)}`, why: 'The height stands straight up from the floor, so there is a right angle where it meets d.'}, root(t.x2, 'x', u)];
  if (S.pole) { const fits = S.plen <= t.x + 1e-9; out.push({do: 'Compare the pole with the longest line in the box.', maths: `pole = ${n(S.plen)} ${u}   x = ${len(t.x)} ${u}`, why: fits ? 'The pole is no longer than x, so it fits.' : 'The pole is longer than x, so it does not fit.'}); } return out; }
