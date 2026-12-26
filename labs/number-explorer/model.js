import {gcd, lcm, sup} from '../../kit/num.js';
export {gcd, lcm};
const upTo = (n, f = i => i) => Array.from({length: n}, (_, i) => f(i + 1));
export const multiples = (k, max) => k > 0 ? upTo(Math.floor(max / k), i => i * k) : [];
/** Factor pairs with the smaller number first: 12 → [1, 12], [2, 6], [3, 4]. */
export const pairs = n => upTo(Math.floor(Math.sqrt(n) + 1e-9)).filter(d => n % d === 0).map(d => [d, n / d]);
export const factors = n => [...new Set(pairs(n).flat())].sort((a, b) => a - b);
export const isPrime = n => n > 1 && pairs(n).length === 1;
export const isSquare = n => Number.isInteger(Math.sqrt(n));
export const squares = max => upTo(Math.floor(Math.sqrt(max)), i => i * i);
/** 1, 3, 6, 10 … : the numbers of dots that make a triangle. */
export const triangulars = max => { const out = []; for (let i = 1; i * (i + 1) / 2 <= max; i++) out.push(i * (i + 1) / 2); return out; };
/** Prime factors in order, with repeats: 60 → [2, 2, 3, 5]. */
export function primeFactors(n) { const out = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; } if (n > 1) out.push(n); return out; }
/** Index form: 60 → 2² × 3 × 5. */
export const indexForm = n => { const f = primeFactors(n); return [...new Set(f)].map(p => { const k = f.filter(q => q === p).length; return p + (k > 1 ? sup(k) : ''); }).join(' × ') || '1'; };
/** The sieve of Eratosthenes as a list of rounds: {p, out: numbers crossed out for the first time}. */
export function sieve(max) { const gone = new Set([1]), rounds = [{p: 1, out: [1]}]; for (let p = 2; p * p <= max; p++) { if (gone.has(p)) continue; const out = multiples(p, max).filter(m => m > p && !gone.has(m)); out.forEach(m => gone.add(m)); rounds.push({p, out}); } return {rounds, primes: upTo(max).filter(n => !gone.has(n))}; }
/** A factor tree. style 'middle' splits into the closest pair, 'small' takes out the smallest prime. */
export function tree(n, style = 'middle') { if (isPrime(n) || n < 4) return {n, kids: []}; const p = pairs(n), pair = style === 'small' ? p[1] : p[p.length - 1]; return {n, kids: pair.map(k => tree(k, style))}; }
export const leaves = t => t.kids.length ? t.kids.flatMap(leaves) : [t.n];
export const depth = t => t.kids.length ? 1 + Math.max(...t.kids.map(depth)) : 0;
/** Prime factors sorted into a Venn diagram: shared ones are used once in the overlap. */
export function venn(a, b) { const left = [], both = [], right = primeFactors(b); for (const p of primeFactors(a)) { const i = right.indexOf(p); if (i < 0) left.push(p); else { both.push(p); right.splice(i, 1); } } return {left, both, right}; }
export const product = list => list.reduce((x, y) => x * y, 1);
/** 1, 8, 27, 64 …: a number multiplied by itself, then by itself again. */
export const cubes = max => upTo(Math.floor(Math.cbrt(max) + 1e-9), i => i ** 3);
/** Every order of a short list, without repeats: [2, 2, 3] → 3 orders. */
export function orders(list) { if (list.length < 2) return [list]; const out = []; [...new Set(list)].forEach(p => { const rest = [...list]; rest.splice(rest.indexOf(p), 1); orders(rest).forEach(o => out.push([p, ...o])); }); return out; }
/** The ways a student may type a product of primes: any order, with powers or without, and ×, x or a dot between. `powers` keeps only index form. */
export function primeForms(n, powers) { const f = primeFactors(n), P = [...new Set(f)].map(p => { const k = f.filter(q => q === p).length; return p + (k > 1 ? sup(k) : ''); }), long = f.length <= 5 ? orders(f) : [f, [...f].reverse()]; return [...orders(P), ...(powers ? [] : long)].flatMap(o => [o.join('×'), o.join('x'), o.join('.')]); }
/** The splits made by a factor tree, from the top down: 12 → ['12 = 3 × 4', '4 = 2 × 2']. */
export const splits = t => t.kids.length ? [`${t.n} = ${t.kids.map(k => k.n).join(' × ')}`, ...t.kids.flatMap(splits)] : [];
