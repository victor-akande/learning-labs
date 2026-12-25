/** A region is a number: 1 if it is inside A, plus 2 if inside B, plus 4 if inside C. So 0 is outside every circle and 3 is A and B. */
const A = m => (m & 1) > 0, B = m => (m & 2) > 0, C = m => (m & 4) > 0;
export const regions = three => three ? [7, 3, 5, 6, 1, 2, 4, 0] : [3, 1, 2, 0]; // the order to fill them in: overlaps first
/** Each entry: the notation, what it means in words, and a test for a region. */
export const SETS2 = {
  a: ['A', 'in A', A], b: ['B', 'in B', B], na: ['A′', 'not in A', m => !A(m)], nb: ['B′', 'not in B', m => !B(m)], and: ['A ∩ B', 'in both A and B', m => A(m) && B(m)], or: ['A ∪ B', 'in A or B, or both', m => A(m) || B(m)],
  aonly: ['A ∩ B′', 'in A but not in B', m => A(m) && !B(m)], bonly: ['A′ ∩ B', 'in B but not in A', m => !A(m) && B(m)], none: ['(A ∪ B)′', 'outside both circles', m => !A(m) && !B(m)], nand: ['(A ∩ B)′', 'anywhere except the overlap', m => !(A(m) && B(m))], ornb: ['A ∪ B′', 'in A, or outside B, or both', m => A(m) || !B(m)]};
export const SETS3 = {
  a: ['A', 'in A', A], b: ['B', 'in B', B], c: ['C', 'in C', C], nc: ['C′', 'not in C', m => !C(m)], all: ['A ∩ B ∩ C', 'in all three', m => m === 7], any: ['A ∪ B ∪ C', 'in at least one', m => m > 0], and: ['A ∩ B', 'in A and B, with or without C', m => A(m) && B(m)], ab: ['A ∩ B ∩ C′', 'in A and B but not C', m => m === 3],
  aonly: ['A ∩ B′ ∩ C′', 'in A only', m => m === 1], orc: ['(A ∪ B) ∩ C', 'in C, and also in A or B', m => C(m) && (A(m) || B(m))], aor: ['A ∩ (B ∪ C)', 'in A, and also in B or C', m => A(m) && (B(m) || C(m))], none: ['(A ∪ B ∪ C)′', 'outside every circle', m => m === 0]};
export const count = (r, test, three) => regions(three).filter(test).reduce((s, m) => s + r[m], 0);
/** What a question tells you: the whole group and every full circle and overlap. */
export function totals(r, three) { const n = q => count(r, m => (m & q) === q, three), t = {all: n(0), a: n(1), b: n(2), ab: n(3)}; return three ? {...t, c: n(4), ac: n(5), bc: n(6), abc: n(7)} : t; }
/** Works back from the totals to each region. Any negative number means the totals cannot be true. */
export function solve(t, three) {
  if (!three) return {3: t.ab, 1: t.a - t.ab, 2: t.b - t.ab, 0: t.all - t.a - t.b + t.ab};
  const r = {7: t.abc, 3: t.ab - t.abc, 5: t.ac - t.abc, 6: t.bc - t.abc}; r[1] = t.a - r[3] - r[5] - r[7]; r[2] = t.b - r[3] - r[6] - r[7]; r[4] = t.c - r[5] - r[6] - r[7]; r[0] = t.all - r[1] - r[2] - r[3] - r[4] - r[5] - r[6] - r[7]; return r;
}
/** P(event | given) as [top, bottom]. Leave given out for the whole group. */
export const chance = (r, event, given, three) => [count(r, m => event(m) && (!given || given(m)), three), count(r, given || (() => true), three)];
