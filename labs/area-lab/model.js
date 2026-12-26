import {round, show} from '../../kit/num.js';
const tidy = x => round(x, 9), hyp = Math.hypot;
/** The corners of a shape, anticlockwise from the bottom left. y goes up. */
export function corners({shape, b, h, a, lean, W, H, p, q}) {
  if (shape === 'triangle') return [[0, 0], [b, 0], [lean, h]];
  if (shape === 'parallelogram') return [[0, 0], [b, 0], [b + lean, h], [lean, h]];
  if (shape === 'trapezium') return [[0, 0], [b, 0], [lean + a, h], [lean, h]];
  if (shape === 'L') return [[0, 0], [W, 0], [W, q], [p, q], [p, H], [0, H]];
  return [[0, 0], [b, 0], [b, h], [0, h]];
}
export const lengths = pts => pts.map((c, i) => { const d = pts[(i + 1) % pts.length]; return tidy(hyp(d[0] - c[0], d[1] - c[1])); });
/** Area from the formula students use for each shape. For a circle it is the number in front of π. */
export function area(S) { const {shape, b, h, a, W, H, p, q, r} = S; return tidy({rectangle: b * h, triangle: b * h / 2, parallelogram: b * h, trapezium: (a + b) * h / 2, L: W * q + p * (H - q), circle: r * r}[shape]); }
export const perimeter = S => S.shape === 'circle' ? 2 * S.r : tidy(lengths(corners(S)).reduce((x, y) => x + y, 0));
/** Area worked out from the corners alone, to check the formulas. */
export const shoelace = pts => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0)) / 2;
/** Three ways to do an L-shape. Each gives two rectangles as [width, height], added or subtracted. */
export function pieces({W, H, p, q}, way) { return way === 'across' ? {sign: 1, one: [W, q], two: [p, H - q]} : way === 'down' ? {sign: 1, one: [p, H], two: [W - p, q]} : {sign: -1, one: [W, H], two: [W - p, H - q]}; }
/** Turns points half a turn (or part of one) about a centre. */
export const spin = (pts, [cx, cy], turn) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(turn) - (y - cy) * Math.sin(turn), cy + (x - cx) * Math.sin(turn) + (y - cy) * Math.cos(turn)]);
/** A multiple of π written the way the student has chosen: 25π, or its value with 3.14 or the calculator's π. */
export const withPi = (k, pi, dp = 2) => pi === 'exact' ? `${k === 1 ? '' : show(k)}π` : pi === '3.14' ? show(k * 3.14, 4) : show(k * Math.PI, dp);
/** Where slice i of n goes when a circle is laid out as a strip. at is the tip, turn is the way it points, x is measured in radii. */
export function strip(i, n) { const half = Math.sin(Math.PI / n); return {x: (i + 1) * half, up: i % 2 === 1, width: n * half}; }
export const len = (v, u) => `${Math.abs(round(v, 1) - v) > 1e-6 ? '≈ ' : ''}${show(v, 1)} ${u}`;
/** The area a student gets by using a sloping side in place of the height. */
export function wrong(S) { if (!['triangle', 'parallelogram', 'trapezium'].includes(S.shape)) return area(S); const p = corners(S), [c, d] = S.shape === 'triangle' && S.lean > S.b / 2 ? [p[0], p[2]] : [p[1], p[2]]; return area(S) / S.h * hyp(d[0] - c[0], d[1] - c[1]); }
/** Cost in pounds: price for each m² of area, or for each m of edge. Null when no price is set. */
export const cost = S => S.unit === 'm' && S.price > 0 && S.shape !== 'circle' ? tidy((S.mode === 'area' ? area(S) : perimeter(S)) * S.price) : null;
