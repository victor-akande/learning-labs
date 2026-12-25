import {round, show} from '../../kit/num.js';
/** Corner lists, drawn from a corner at (0, 0). `at` is a point inside the shape for its label. */
export const SHAPES = {
  triangle: {name: 'Triangle', word: 'triangle', pts: (w, h) => [[0, 0], [w, 0], [0, h]], at: (w, h) => [w * .3, h * .3]},
  rectangle: {name: 'Rectangle', word: 'rectangle', pts: (w, h) => [[0, 0], [w, 0], [w, h], [0, h]], at: (w, h) => [w / 2, h / 2]},
  ell: {name: 'L-shape', word: 'L-shape', pts: () => [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]], at: () => [.5, .8]},
  flag: {name: 'Flag', word: 'flag', pts: () => [[0, 0], [0, 4], [2, 3], [0, 2]], at: () => [.6, 3]}};
export const NAMES = ['P', 'Q', 'R', 'S', 'T', 'U'];
export const corners = (id, x, y, w = 3, h = 2) => SHAPES[id].pts(w, h).map(p => [p[0] + x, p[1] + y]);
/** Quarter turns clockwise: 270° anticlockwise is the same as 90° clockwise. */
export const quarters = T => { const q = T.turn / 90; return (T.dir === 'cw' ? q : 4 - q) % 4; };
const tidy = p => p.map(v => round(v, 6));
/** The image of point p. T.kind is reflect, translate, rotate or enlarge. */
export function image(T, [x, y]) {
  if (T.kind === 'translate') return tidy([x + T.dx, y + T.dy]);
  if (T.kind === 'reflect') return tidy(T.mirror === 'x' ? [2 * T.mx - x, y] : T.mirror === 'y' ? [x, 2 * T.my - y] : T.mirror === 'up' ? [y, x] : [-y, -x]);
  const a = x - T.cx, b = y - T.cy; if (T.kind === 'enlarge') return tidy([T.cx + T.k * a, T.cy + T.k * b]);
  const [c, d] = [[a, b], [b, -a], [-a, -b], [-b, a]][quarters(T)]; return tidy([T.cx + c, T.cy + d]);
}
/** Where p is part of the way through the move. t runs from 0 (start) to 1 (finished). */
export function during(T, p, t) {
  const [x, y] = p, q = image(T, p); if (T.kind === 'translate') return [x + T.dx * Math.min(1, t * 2), y + T.dy * Math.max(0, t * 2 - 1)]; // across first, then up or down
  if (T.kind === 'reflect') { const u = (1 - Math.cos(Math.PI * t)) / 2; return [x + (q[0] - x) * u, y + (q[1] - y) * u]; } // a flip seen from above
  if (T.kind === 'enlarge') { const k = 1 + (T.k - 1) * t; return [T.cx + k * (x - T.cx), T.cy + k * (y - T.cy)]; }
  const a = (T.dir === 'cw' ? -1 : 1) * T.turn * t * Math.PI / 180, X = x - T.cx, Y = y - T.cy; return [T.cx + X * Math.cos(a) - Y * Math.sin(a), T.cy + X * Math.sin(a) + Y * Math.cos(a)];
}
export const point = p => `(${show(p[0], 2)}, ${show(p[1], 2)})`;
/** Name of the mirror line. The axes get their own names. */
export const mirrorName = T => T.mirror === 'x' ? T.mx ? `the line x = ${show(T.mx)}` : 'the y-axis (x = 0)' : T.mirror === 'y' ? T.my ? `the line y = ${show(T.my)}` : 'the x-axis (y = 0)' : T.mirror === 'up' ? 'the line y = x' : 'the line y = −x';
export const factor = k => ({.5: '½', 1.5: '1½', 2.5: '2½', 3.5: '3½'})[k] || String(k);
const plural = (n, a, b) => n ? `${show(Math.abs(n), 2)} ${n > 0 ? a : b}` : '';
/** A move in words: (3, −2) → 3 right, 2 down. */
export const walk = (dx, dy) => [plural(dx, 'right', 'left'), plural(dy, 'up', 'down')].filter(Boolean).join(', ') || 'no distance';
/** A full description, worded the way an exam answer needs it. */
export function describe(T) {
  if (T.kind === 'reflect') return `Reflection in ${mirrorName(T)}`; if (T.kind === 'translate') return `Translation: ${T.dx || T.dy ? walk(T.dx, T.dy) : 'no move'}`;
  if (T.kind === 'enlarge') return `Enlargement, scale factor ${factor(T.k)}, centre ${point([T.cx, T.cy])}`; return `Rotation ${T.turn}°${T.turn === 180 ? '' : T.dir === 'cw' ? ' clockwise' : ' anticlockwise'} about ${point([T.cx, T.cy])}`;
}
/** Area by the shoelace rule, always positive. */
export const area = P => Math.abs(P.reduce((a, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return a + x * v - u * y; }, 0)) / 2;
/** True when two lists hold the same corners, in any order. */
export const same = (P, Q) => { const k = L => L.map(p => p.map(v => (round(v, 4) || 0).toFixed(4)).join()).sort().join('|'); return k(P) === k(Q); };

/** Marks a student's description: is the kind right, and which details are right? Any correct description is accepted. */
export function judge(T, goal, P) {
  if (same(P.map(p => image(T, p)), P.map(p => image(goal, p))) && T.kind === goal.kind) return {right: true, kind: true, details: []};
  if (T.kind !== goal.kind) return {right: false, kind: false, details: []}; const d = [];
  if (T.kind === 'reflect') d.push(['mirror line', false]); if (T.kind === 'translate') d.push(['top number (left or right)', T.dx === goal.dx], ['bottom number (up or down)', T.dy === goal.dy]);
  if (T.kind === 'rotate') d.push(['angle and direction', quarters(T) === quarters(goal)], ['centre', T.cx === goal.cx && T.cy === goal.cy]); if (T.kind === 'enlarge') d.push(['scale factor', T.k === goal.k], ['centre', T.cx === goal.cx && T.cy === goal.cy]);
  return {right: false, kind: true, details: d};
}
/** Puzzle n for the “describe it” mode. The same number always gives the same puzzle, and later ones are harder. */
export function puzzle(n) {
  let s = n * 7919 + 17; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return (s >> 8) % 100000 / 100000; }, pick = L => L[Math.floor(rnd() * L.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), kind = ['reflect', 'translate', 'rotate', 'enlarge'][(n - 1) % 4], hard = n > 24 ? 2 : n > 12 ? 1 : 0;
  for (let tries = 0; tries < 4000; tries++) {
    const shape = pick(['triangle', 'ell', 'flag']), T = {kind, mirror: pick(hard ? hard > 1 ? ['up', 'down', 'x', 'y'] : ['x', 'y', 'up'] : ['x', 'y']), mx: hard ? int(-4, 4) : 0, my: hard ? int(-4, 4) : 0, dx: int(-9, 9), dy: int(-9, 9), turn: pick([90, 180, 270]), dir: pick(['cw', 'acw']), cx: hard ? int(-3, 3) : 0, cy: hard ? int(-3, 3) : 0, k: pick(hard ? [.5, 2, 3] : [2, 3])}, x = int(-8, 7), y = int(-8, 6);
    const P = corners(shape, x, y), Q = P.map(p => image(T, p)), all = [...P, ...Q], box = L => [0, 1].map(i => [Math.min(...L.map(p => p[i])), Math.max(...L.map(p => p[i]))]), [a, b] = [box(P), box(Q)];
    if (all.some(p => p.some(v => Math.abs(v) > 9 || !Number.isInteger(v))) || a.every((r, i) => r[0] < b[i][1] && b[i][0] < r[1])) continue; // on the grid, whole numbers, and not overlapping
    if (kind === 'translate' && (!T.dx || !T.dy)) continue; return {shape, x, y, w: 3, h: 2, T}; }
  return {shape: 'triangle', x: 1, y: 1, w: 3, h: 2, T: {kind: 'reflect', mirror: 'x', mx: 0, my: 0, dx: 0, dy: 0, turn: 90, dir: 'cw', cx: 0, cy: 0, k: 2}};
}
