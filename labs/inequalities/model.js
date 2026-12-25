import {gcd, show, inside} from '../../kit/num.js';
/** An inequality keeps its meaning when both sides swap order only if the sign turns round too. */
export const FLIP = {'<': '>', '>': '<', '≤': '≥', '≥': '≤'};
export const WORDS = {'<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to'};
export const holds = (l, s, r) => s === '<' ? l < r - 1e-9 : s === '>' ? l > r + 1e-9 : s === '≤' ? l <= r + 1e-9 : l >= r - 1e-9;
/** The sign that is true for two numbers. */
export const compare = (l, r) => Math.abs(l - r) < 1e-9 ? '=' : l < r ? '<' : '>';
export const included = s => s === '≤' || s === '≥', right = s => s === '>' || s === '≥';
/** n ÷ d in its simplest form: a short decimal where one exists, otherwise a fraction. */
export function num(n, d = 1) { const k = n * 100 / d; if (Math.abs(k - Math.round(k)) < 1e-9) return show(n / d, 2); const g = gcd(n, d); return `${n * d < 0 ? '−' : ''}${Math.abs(n / g)}/${Math.abs(d / g)}`; }
/** px + q the way it is written by hand: 2x + 3, 7 − 2x, −x, x − 4. */
export function lin(p, q, L = 'x') { const t = k => (Math.abs(k) === 1 ? '' : Math.abs(k)) + L; if (p < 0 && q > 0) return `${show(q)} − ${t(p)}`; return `${p < 0 ? '−' : ''}${t(p)}${q ? ` ${q > 0 ? '+' : '−'} ${show(Math.abs(q))}` : ''}`; }
/** Solves px + q (sign) r. The answer is x (rel) n/d, and it flips when p is negative. */
export const solve = (p, q, rel, r) => ({n: r - q, d: p, rel: p < 0 ? FLIP[rel] : rel, value: (r - q) / p, flipped: p < 0});
/** Each line of the solution, as the two sides and the sign. The last one is x on its own. */
export function stages(p, q, rel, r) { const s = [{p, q, rel, n: r, d: 1}]; if (q) s.push({p, q: 0, rel, n: r - q, d: 1, did: 'move', by: q}); if (p !== 1) s.push({p: 1, q: 0, rel: p < 0 ? FLIP[rel] : rel, n: r - q, d: p, did: 'share', by: p}); return s; }
/** Whole numbers that fit between two ends. */
export function wholes(lo, a, hi, b) { const out = []; for (let i = Math.ceil(lo); i <= hi; i++) if (holds(lo, a, i) && holds(i, b, hi)) out.push(i); return out; }
/** What one operation does to a number, as top and bottom of a fraction. */
export const act = (op, m, v) => op === '×' ? [v * m, 1] : op === '÷' ? [m < 0 ? -v : v, Math.abs(m)] : [v + m, 1];
export const doing = (op, m) => op === '+' ? (m < 0 ? `− ${show(-m)}` : `+ ${show(m)}`) : `${op} ${inside(m)}`;
