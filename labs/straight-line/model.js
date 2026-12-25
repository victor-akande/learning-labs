import {frac as exact, show} from '../../kit/num.js';
export {exact};
/** Everything about the line through two points. Vertical lines have no gradient and no y-intercept. */
export function line(x1, y1, x2, y2) {
  const rise = y2 - y1, run = x2 - x1;
  if (!run && !rise) return {kind: 'point', rise, run};
  if (!run) return {kind: 'undefined', rise, run, x: x1};
  const m = rise / run; return {kind: m > 0 ? 'positive' : m < 0 ? 'negative' : 'zero', rise, run, m, c: y1 - m * x1};
}
/** The equation the way a student writes it: y = 2x + 1, y = x, y = −1/2x − 3, y = 4, x = 2. */
export function equation(x1, y1, x2, y2) {
  const L = line(x1, y1, x2, y2); if (L.kind === 'point') return 'no line yet'; if (L.kind === 'undefined') return `x = ${show(x1)}`;
  const c = y1 * L.run - L.rise * x1, C = exact(Math.abs(c), Math.abs(L.run)), M = exact(L.rise, L.run), end = c ? ` ${c / L.run > 0 ? '+' : '−'} ${C}` : '';
  if (!L.rise) return `y = ${exact(c, L.run)}`; const front = M === '1' ? 'x' : M === '−1' ? '−x' : M.includes('/') ? `(${M})x` : `${M}x`; return `y = ${front}${end}`;
}
