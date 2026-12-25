/** Two draws from a bag of `a` orange and `b` blue counters. Each path keeps whole-number tops over one shared bottom. */
export function tree(a, b, replace) {
  const n = a + b, m = replace ? n : n - 1, k = replace ? 0 : 1, path = (id, x, y) => ({id, n: Math.max(0, x) * Math.max(0, y)});
  return {n, m, den: n * m, first: [a, b], afterO: [a - k, b], afterB: [a, b - k].map(v => Math.max(0, v)),
    paths: [path('OO', a, a - k), path('OB', a, b), path('BO', b, a), path('BB', b, b - k)]};
}
export const EVENTS = {bothO: ['both are orange', p => p === 'OO'], bothB: ['both are blue', p => p === 'BB'], same: ['they are the same colour', p => p[0] === p[1]], diff: ['they are different colours', p => p[0] !== p[1]],
  anyO: ['at least one is orange', p => p.includes('O')], firstO: ['the first is orange', p => p[0] === 'O'], secondO: ['the second is orange', p => p[1] === 'O']};
/** P(event | given) as [top, bottom]. With no condition the bottom is every path. */
export function prob(t, event, given) { const ok = given && given !== 'none' ? EVENTS[given][1] : () => true, sum = f => t.paths.filter(p => f(p.id)).reduce((s, p) => s + p.n, 0); return [sum(id => ok(id) && EVENTS[event][1](id)), given && given !== 'none' ? sum(ok) : t.den]; }
export function draw2(t, rand = Math.random) { let r = rand() * t.den; for (const p of t.paths) { r -= p.n; if (r < 0) return p.id; } return t.paths.filter(p => p.n).pop().id; }
/** Two events in a row, as percentages: the first happens p% of the time, then the second q% if it did and r% if it did not. Same shape as tree(). */
export function chain(p, q, r) { return {n: 100, m: 100, den: 10000, first: [p, 100 - p], afterO: [q, 100 - q], afterB: [r, 100 - r], paths: [{id: 'OO', n: p * q}, {id: 'OB', n: p * (100 - q)}, {id: 'BO', n: (100 - p) * r}, {id: 'BB', n: (100 - p) * (100 - r)}]}; }
