// Angle facts with no page code. Every angle is in degrees.
const {sin, cos, atan2, PI, abs, min, max, hypot} = Math, RAD = PI / 180;

/** The name for an angle from 0° to 360°. */
export const kindOf = a => a <= 0 ? 'no turn' : a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : a === 180 ? 'straight' : a < 360 ? 'reflex' : 'full turn';
/** The mystery angles for “estimate first”, always the same for the same number. */
const HIDDEN = [62, 128, 35, 154, 215, 81, 310, 107, 24, 246, 143, 53, 332, 98, 167, 71, 283, 116, 42, 198];
export const hiddenAngle = n => HIDDEN[(n - 1) % HIDDEN.length];
export const HIDDEN_COUNT = HIDDEN.length;
/** The angle on show in the measuring mode. */
export const angleOf = S => S.how === 'guess' ? hiddenAngle(S.n) : S.a;
/** A bearing always has three figures: 45 → 045. */
export const bearing = a => String(a % 360).padStart(3, '0') + '°';

export const FACTS = {line: ['Angles on a straight line', 180], point: ['Angles round a point', 360], tri: ['Angles in a triangle', 180], quad: ['Angles in a quadrilateral', 360], opp: ['Vertically opposite angles', null]};
/** How many angles the student is given. */
export const knownCount = S => S.kind === 'line' || S.kind === 'point' ? S.known : S.kind === 'quad' ? 3 : S.kind === 'opp' || S.tt !== 'any' ? 1 : 2;
/** Slider limits that always leave a missing angle of a sensible size and a shape that can be drawn. */
export function limits(S, id) {
  const k = knownCount(S), {kind, p, q} = S;
  if (k <= 'pqr'.indexOf(id)) return [15, 345]; // not in use: leave its value alone
  if (kind === 'opp') return [20, 160];
  if (kind === 'quad') return id === 'p' ? [20, 160] : id === 'q' ? [20, min(160, 320 - p)] : [max(20, 200 - p - q), min(160, 340 - p - q)];
  if (kind === 'tri') return id === 'p' ? [10, S.tt === 'base' ? 85 : 160] : [10, 170 - p];
  const all = FACTS[kind][1], i = 'pqr'.indexOf(id), used = [0, p, p + q][i], later = max(0, k - 1 - i);
  return [15, max(15, all - 15 - used - 15 * later)];
}
/** Works out the missing angle: {total, given, sum, missing, all}. `all` lists every angle in the picture in order. */
export function find(S) {
  const [fact, total] = FACTS[S.kind], given = [S.p, S.q, S.r].slice(0, knownCount(S)), sum = given.reduce((a, b) => a + b, 0);
  if (S.kind === 'opp') return {fact, total: 180, given, sum, missing: S.p, next: 180 - S.p, all: [S.p, 180 - S.p, S.p, 180 - S.p]};
  if (S.kind === 'tri' && S.tt === 'top') { const m = (180 - S.p) / 2; return {fact, total, given, sum, missing: m, all: [m, m, S.p]}; }
  if (S.kind === 'tri' && S.tt === 'base') return {fact, total, given, sum, missing: 180 - 2 * S.p, all: [S.p, S.p, 180 - 2 * S.p]};
  return {fact, total, given, sum, missing: total - sum, all: [...given, total - sum]};
}
/** Names a triangle from its angles. */
export function triangleKind([a, b, c]) {
  if (a === b && b === c) return 'equilateral'; const iso = a === b || b === c || a === c, right = [a, b, c].includes(90);
  return right ? (iso ? 'right-angled isosceles' : 'right-angled') : iso ? 'isosceles' : 'scalene';
}
/** Corners of a triangle with angles A and B on a base of length 1. */
export function triangle(A, B) { const C = 180 - A - B, b = sin(B * RAD) / sin(C * RAD); return [[0, 0], [1, 0], [b * cos(A * RAD), b * sin(A * RAD)]]; }
/** Corners of a quadrilateral with the four given angles, going round anticlockwise. Of the many that fit, the one with the most even sides is used. */
export function quadrilateral([A, B, C]) {
  const dir = d => [cos(d * RAD), sin(d * RAD)], h2 = 180 - B, u = dir(h2), v = dir(h2 + 180 - C), t = dir(180 + A), det = v[0] * t[1] - v[1] * t[0]; let best = null;
  for (let i = 1; i <= 240; i++) { const m = i / 40, x = -(1 + m * u[0]), y = -m * u[1], l3 = (x * t[1] - y * t[0]) / det, l4 = (v[0] * y - v[1] * x) / det, L = [1, m, l3, l4], score = min(...L) / max(...L); if (score > 0 && (!best || score > best.score)) best = {score, m, l4}; }
  if (!best) return null; return [[0, 0], [1, 0], [1 + best.m * u[0], best.m * u[1]], [-best.l4 * t[0], -best.l4 * t[1]]];
}
/** The inside angle at corner i of any polygon listed anticlockwise. */
export function cornerAngle(P, i) { const n = P.length, a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = (atan2(a[1] - b[1], a[0] - b[0]) - atan2(c[1] - b[1], c[0] - b[0])) / RAD; return (d + 360) % 360; }

/** Angle pairs made by a line that crosses two parallel lines. Corners are tr, tl, bl, br (top right and so on) at the top and the bottom crossing. */
export const PAIRS = {
  corr: {name: 'corresponding', rule: 'Corresponding angles are equal', equal: true, top: 'br', low: 'br', shape: 'F'},
  alt: {name: 'alternate', rule: 'Alternate angles are equal', equal: true, top: 'bl', low: 'tr', shape: 'Z'},
  co: {name: 'co-interior', rule: 'Co-interior angles add up to 180°', equal: false, top: 'br', low: 'tr', shape: 'C'}};
/** The crossing line's slope in degrees, the marked corners and the missing angle, for a given angle g. */
export function parallel(S) {
  const pair = PAIRS[S.pair], g = S.g, mirror = c => c[0] + (c[1] === 'r' ? 'l' : 'r'), top = S.flip ? mirror(pair.top) : pair.top, low = S.flip ? mirror(pair.low) : pair.low, acrossUp = c => c === 'tr' || c === 'bl';
  return {...pair, g, top, low, slope: acrossUp(top) ? g : 180 - g, missing: pair.equal ? g : 180 - g};
}
/** Start and size of the angle in one corner of a crossing, for a line with this slope. */
export const cornerSpan = (c, slope) => c === 'tr' ? [0, slope] : c === 'tl' ? [slope, 180 - slope] : c === 'bl' ? [180, slope] : [180 + slope, 180 - slope];

/** Angles of a regular polygon with n sides. */
export const polygon = n => ({n, exterior: 360 / n, interior: 180 - 360 / n, sum: (n - 2) * 180, triangles: n - 2});
export const POLY = {3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 7: 'regular heptagon', 8: 'regular octagon', 9: 'regular nonagon', 10: 'regular decagon', 11: 'regular 11-sided shape', 12: 'regular dodecagon'};
export const near = (a, b, e) => abs(a - b) <= e;
export const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
