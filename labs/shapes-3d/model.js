import {round, show} from '../../kit/num.js';
const {PI, sqrt, atan2, asin, sin, cos, ceil, abs} = Math;
export const SHAPES = {cube: 'Cube', cuboid: 'Cuboid', prism: 'Triangular prism', hexagon: 'Hexagonal prism', cylinder: 'Cylinder', cone: 'Cone', pyramid: 'Square-based pyramid', sphere: 'Sphere'};
export const ROUND = ['cylinder', 'cone', 'sphere'];
/** Sides of the prism's triangle: base b, height t, and the two other sides (left and right). */
export function triangle(S) { const at = S.tri === 'right' ? 0 : S.b / 2; return {at, left: sqrt(at * at + S.t * S.t), right: sqrt((S.b - at) ** 2 + S.t * S.t)}; }
/** Number of faces, edges and vertices of the closed solid. A curved face counts as one face. */
export const COUNTS = {cube: [6, 12, 8], cuboid: [6, 12, 8], prism: [5, 9, 6], hexagon: [8, 18, 12], cylinder: [3, 2, 0], cone: [2, 1, 1], pyramid: [5, 8, 5], sphere: [1, 0, 0]};
/** Length, width and height, with a cube treated as a cuboid. */
export const box = S => S.shape === 'cube' ? {l: S.s, w: S.s, h: S.s} : {l: S.l, w: S.w, h: S.h};
/** How far the shape goes up (or along, for the triangular prism): the direction it is filled in. */
export const depth = S => ({cube: S.s, prism: S.l, sphere: 2 * S.r})[S.shape] ?? S.h;

/** Volume, surface area and matching groups of faces. For round shapes the numbers are multiples of π (`round: true`). */
export function measure(S) {
  const g = [], add = (key, name, n, each, calc) => { if (n) g.push({key, name, n, each, calc}); }, {l, w, h} = box(S), {s, b, t, r} = S; let V, base, slant;
  if (S.shape === 'cube') { base = s * s; V = s ** 3; add('a', 'Square faces', 6, s * s, [s, s]); }
  if (S.shape === 'cuboid') { base = l * w; V = l * w * h; add('a', S.lid ? 'Bottom' : 'Top and bottom', S.lid ? 1 : 2, l * w, [l, w]); add('b', 'Front and back', 2, l * h, [l, h]); add('c', 'Two ends', 2, w * h, [w, h]); }
  if (S.shape === 'prism') { const T = triangle(S); base = b * t / 2; V = base * S.l; add('b', 'Triangles', 2, base, ['½', b, t]); add('a', 'Base rectangle', 1, b * S.l, [b, S.l]);
    if (S.tri === 'right') { add('c', 'Upright rectangle', 1, T.left * S.l, [T.left, S.l]); add('d', 'Sloping rectangle', 1, T.right * S.l, [T.right, S.l]); slant = T.right; } else { slant = T.left; add('c', 'Sloping rectangles', 2, slant * S.l, [slant, S.l]); } }
  if (S.shape === 'hexagon') { base = 1.5 * sqrt(3) * s * s; V = base * h; add('b', 'Hexagons', 2, base); add('a', 'Rectangles', 6, s * h, [s, h]); }
  if (S.shape === 'cylinder') { base = r * r; V = base * h; add('b', S.ends === 'closed' ? 'Circles' : 'Circle', {closed: 2, lid: 1, pipe: 0}[S.ends], base, ['π', r, r]); add('a', 'Curved face', 1, 2 * r * h, ['2', 'π', r, h]); }
  if (S.shape === 'cone') { base = r * r; slant = sqrt(r * r + h * h); V = base * h / 3; add('b', 'Circle', 1, base, ['π', r, r]); add('a', 'Curved face', 1, r * slant, ['π', r, slant]); }
  if (S.shape === 'pyramid') { base = s * s; slant = sqrt(s * s / 4 + h * h); V = base * h / 3; add('b', 'Square base', 1, base, [s, s]); add('a', 'Triangles', 4, s * slant / 2, ['½', s, slant]); }
  if (S.shape === 'sphere') { base = r * r; V = 4 * r ** 3 / 3; add('a', 'Curved face', 1, 4 * r * r, ['4', 'π', r, r]); }
  return {V, SA: g.reduce((a, x) => a + x.n * x.each, 0), base, slant, groups: g, round: ROUND.includes(S.shape)};
}
const near = (x, dp) => abs(x - round(x, dp)) < 1e-9 * Math.max(1, abs(x));
/** A multiple of π as text: 45 → 45π, 175/3 → 175π ÷ 3. */
export function terms(c) { if (near(c, 3)) return c === 1 ? 'π' : `${show(c, 3)}π`; return near(c * 3, 3) ? `${show(c * 3, 3)}π ÷ 3` : `${cut(c)}π`; }
/** The number behind a measurement, using the student's choice of π. */
export const value = (c, S, isRound) => isRound ? c * (S.pi === '3.14' ? 3.14 : PI) : c;
/** A value in the middle of a calculation. A trailing … means more digits are kept in the calculator. */
export const mid = x => near(x, 4) ? show(x, 4) : cut(x);
/** The first three decimal places, not rounded: 6.9282 → 6.928… */
function cut(x) { const [a, b] = x.toFixed(9).split('.'); return `${Number(a).toLocaleString('en-GB')}.${b.slice(0, 3)}…`; }
/** A final answer with units, saying so when it is rounded. */
export const answer = (x, unit) => near(x, 2) ? `${show(x, 2)} ${unit}` : `${show(x, 2)} ${unit} (2 d.p.)`;
/** Litres in a volume measured in cm³ or m³. */
export const litres = (V, unit) => unit === 'm' ? V * 1000 : V / 1000;

/** Width of the blocks used to fill a cuboid: 1 where possible, larger when there would be too many to draw. */
export function blocks(S) { const {l, w, h} = box(S); const size = [1, 2, 3, 5].find(k => ceil(l / k) * ceil(w / k) * ceil(h / k) <= 3500) || 5, n = [l, w, h].map(x => ceil(x / size - 1e-9)); return {size, n, layer: n[0] * n[1], total: n[0] * n[1] * n[2], whole: size === 1 && [l, w, h].every(Number.isInteger)}; }
/** How many layers or slices fill the shape. Cuboids use blocks; every other shape uses slices 1 unit thick. */
export const layers = S => S.shape === 'cube' || S.shape === 'cuboid' ? blocks(S).n[2] : ceil(depth(S) - 1e-9);

// ---- the net: every face lies flat on the table and folds up along the edge it shares with its parent ----
const ring = (n, r, cx, cz, turn = 0) => Array.from({length: n}, (_, i) => [cx + r * sin(i / n * 2 * PI + turn), cz + r * cos(i / n * 2 * PI + turn)]), rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const SEG = 72;
/** Faces of the net. `hinge` is the edge a face turns about and `fold` is how far it turns to close the shape. */
export function net(S) {
  const {l, w, h} = box(S), out = [], put = (group, pts, parent, hinge, fold, more) => out.push({group, pts, parent, hinge, fold, ...more}) - 1, q = PI / 2;
  if (S.shape === 'cube' || S.shape === 'cuboid') { const c = S.shape === 'cube', x = l / 2, z = w / 2, G = c ? ['a', 'a', 'a'] : ['a', 'b', 'c'];
    put(G[0], rect(-x, -z, x, z), -1); put(G[1], rect(-x, z, x, z + h), 0, [[-x, z], [x, z]], q); const back = put(G[1], rect(-x, -z - h, x, -z), 0, [[-x, -z], [x, -z]], q);
    put(G[2], rect(-x - h, -z, -x, z), 0, [[-x, -z], [-x, z]], q); put(G[2], rect(x, -z, x + h, z), 0, [[x, -z], [x, z]], q); if (c || !S.lid) put(G[0], rect(-x, -z - h - w, x, -z - h), back, [[-x, -z - h], [x, -z - h]], q); }
  if (S.shape === 'prism') { const T = triangle(S), x = S.b / 2, z = S.l / 2, a = T.at - x, side = S.tri === 'right' ? 'd' : 'c';
    put('a', rect(-x, -z, x, z), -1); put('c', rect(-x - T.left, -z, -x, z), 0, [[-x, -z], [-x, z]], PI - atan2(S.t, T.at)); put(side, rect(x, -z, x + T.right, z), 0, [[x, -z], [x, z]], PI - atan2(S.t, S.b - T.at));
    put('b', [[-x, z], [x, z], [a, z + S.t]], 0, [[-x, z], [x, z]], q); put('b', [[-x, -z], [x, -z], [a, -z - S.t]], 0, [[-x, -z], [x, -z]], q); }
  if (S.shape === 'pyramid') { const x = S.s / 2, m = sqrt(x * x + h * h), f = PI - atan2(h, x); put('b', rect(-x, -x, x, x), -1); put('a', [[-x, x], [x, x], [0, x + m]], 0, [[-x, x], [x, x]], f); put('a', [[-x, -x], [x, -x], [0, -x - m]], 0, [[-x, -x], [x, -x]], f); put('a', [[-x, -x], [-x, x], [-x - m, 0]], 0, [[-x, -x], [-x, x]], f); put('a', [[x, -x], [x, x], [x + m, 0]], 0, [[x, -x], [x, x]], f); }
  if (S.shape === 'hexagon') { const s = S.s, ap = s * sqrt(3) / 2, id = {}; put('b', ring(6, s, 0, 0, PI / 6), -1); id[0] = put('a', rect(-s / 2, -ap - h, s / 2, -ap), 0, [[-s / 2, -ap], [s / 2, -ap]], q);
    for (const i of [1, 2, 3, -1, -2]) { const x = i > 0 ? (i - .5) * s : (i + .5) * s; id[i] = put('a', rect(i * s - s / 2, -ap - h, i * s + s / 2, -ap), id[i > 0 ? i - 1 : i + 1], [[x, -ap], [x, -ap - h]], PI / 3); }
    put('b', ring(6, s, 0, -ap - h - ap, PI / 6), id[0], [[-s / 2, -ap - h], [s / 2, -ap - h]], q); }
  if (S.shape === 'cylinder') { const r = S.r; put('b', ring(SEG, r, 0, 0), -1, null, 0, {hide: S.ends === 'pipe', smooth: true}); put('a', null, 0, [[-1, -r], [1, -r]], q, {curve: 'strip'}); if (S.ends === 'closed') put('b', ring(SEG, r, 0, -h - 2 * r), 1, [[-1, -r - h], [1, -r - h]], q, {smooth: true}); }
  if (S.shape === 'cone') { put('b', ring(SEG, S.r, 0, 0), -1, null, 0, {smooth: true}); put('a', null, 0, null, 0, {curve: 'sector'}); }
  return out;
}
/** Turns point p about the line through a and b (both on the table), lifting the side that `up` is on. */
function turn(p, a, b, up, ang) {
  let ux = b[0] - a[0], uz = b[1] - a[1]; const n = Math.hypot(ux, uz); ux /= n; uz /= n; if (uz * (up[0] - a[0]) - ux * (up[1] - a[1]) < 0) { ux = -ux; uz = -uz; }
  const x = p[0] - a[0], y = p[1], z = p[2] - a[1], c = cos(ang), s = sin(ang), k = (ux * x + uz * z) * (1 - c); // rotation about a horizontal axis
  return [a[0] + x * c - uz * y * s + ux * k, y * c + (uz * x - ux * z) * s, a[1] + z * c + ux * y * s + uz * k];
}
const middle = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
/** Where a point of the flat net goes when the net is `open` (1 is flat, 0 is closed). Points are [x, z] or [x, y, z]. */
export function place(faces, i, p, open) { let q = p.length === 2 ? [p[0], 0, p[1]] : p; for (let f = faces[i]; f && f.parent >= 0; f = faces[f.parent]) { if (!f.hinge) continue; const c = f.curve ? [0, f.hinge[0][1] - 1] : middle(f.pts); q = turn(q, ...f.hinge, c, f.fold * (1 - open)); } return q; }
/** A point on a curved face. u runs from −1 to 1 around it. v runs from 0 at the base to 1 at the top. */
export function onCurve(S, faces, i, u, v, open) {
  if (faces[i].curve === 'strip') { const r = S.r, s = u * PI * r, k = (1 - open) / r, near0 = k * r < 1e-6; return place(faces, i, [near0 ? s : sin(k * s) / k, near0 ? 0 : (1 - cos(k * s)) / k, -r - v * S.h], open); }
  const {r, h} = S, L = sqrt(r * r + h * h), b0 = asin(r / L), b = b0 + (PI / 2 - b0) * open, psi = u * PI * r / L / sin(b), g = (PI - atan2(h, r)) * (1 - open), d = (1 - v) * L; // the cone opens until its half angle is 90°
  const G = [cos(g), sin(g)], N = [-sin(g), cos(g)], a = [-cos(b) * G[0] + sin(b) * N[0], -cos(b) * G[1] + sin(b) * N[1]], e = [-sin(b) * G[0] - cos(b) * N[0], -sin(b) * G[1] - cos(b) * N[1]], mix = j => L * G[j] + d * (cos(b) * a[j] + sin(b) * cos(psi) * e[j]);
  return [d * sin(b) * sin(psi), mix(1), -(r + mix(0))];
}
/** Every face in 3D, ready to draw: `rows` is one outline for a flat face, or the two rims of a curved face. */
export function build(S, open) { const F = net(S); return {faces: F, list: F.map((f, i) => ({...f, i, rows: f.curve ? [0, 1].map(v => Array.from({length: SEG + 1}, (_, k) => onCurve(S, F, i, k / SEG * 2 - 1, v, open))) : [f.pts.map(p => place(F, i, p, open))]})).filter(f => !f.hide)}; }
