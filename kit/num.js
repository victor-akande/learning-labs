// Number helpers with no page code, so lab models and tests can use them too.
// Older iPads and Chromebooks have no .at(), so add it before any lab code runs.
for (const T of [Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', {value(i) { const n = Math.trunc(i) || 0; return this[n < 0 ? this.length + n : n]; }, writable: true, configurable: true});
export const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
export const lcm = (a, b) => a && b ? Math.abs(a * b) / gcd(a, b) : 0;
/** Rounds halves away from zero, as taught: round(-0.625) → -0.63. */
export const round = (x, dp = 2) => (x < 0 ? -1 : 1) * Number(Math.round(Number(Math.abs(x) + 'e' + dp)) + 'e-' + dp) || 0;
/** The same mixed order every time, so the right answer is not always first. */
export const mix = (list, key) => { const h = t => { let n = 2166136261; for (const c of t) n = Math.imul(n ^ c.codePointAt(0), 16777619); n ^= n >>> 15; n = Math.imul(n, 2246822507); return (n ^ n >>> 13) >>> 0; }; return list.map(o => [h(key + '|' + o), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
/** Significant figures as a number: sig(0.04567, 3) → 0.0457. */
export const sig = (x, n = 3) => x ? Number(Number(x).toPrecision(n)) : 0;
/** Text with a true minus sign and thousands commas: show(-1234.5) → −1,234.5. */
export const show = (x, dp = 4) => { const v = round(x, dp); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', {maximumFractionDigits: dp}); };
/** Same, but with brackets round a negative, for putting into a formula. */
export const inside = (x, dp = 4) => x < 0 ? `(${show(x, dp)})` : show(x, dp);
export const money = x => `${x < 0 ? '−' : ''}£${Number.isInteger(round(x)) ? Math.abs(round(x)).toLocaleString('en-GB') : Math.abs(round(x)).toLocaleString('en-GB', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
/** A fraction in its simplest form. frac(6, 4) → 3/2, frac(-4, 2) → −2. */
export const frac = (n, d) => { if (!n) return '0'; const g = gcd(n, d) || 1, a = Math.abs(n / g), b = Math.abs(d / g); return (n * d < 0 ? '−' : '') + (b === 1 ? a : `${a}/${b}`); };
/** Reads 3/8, 0.375, 37.5%, £30, −4 and numbers with a unit. Returns NaN when unreadable. */
export function parseAnswer(t) {
  const s = String(t).replace(/[−–]/g, '-').replace(/[£,\s]/g, '').replace(/(cm³|cm3|m³|m3|cm²|cm2|m²|m2|mol\/l|moll⁻¹|km\/h|cm\/s|m\/s|joules?|watts?|amps?|volts?|ohms?|hertz|hz|seconds?|minutes?|mph|mol|sweets|litres?|hours?|days?|km|kg|cm|mm|ml|m|g|l|p|°c|°|j|w|a|v|ω|Ω|s)$/i, '');
  let m = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/); if (m) return m[1] / m[2];
  m = s.match(/^(-?\d*\.?\d+)%$/); if (m) return m[1] / 100;
  return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
}
/** True when a typed number matches the expected answer. */
export const matches = (got, want, tol = 0.01) => Number.isFinite(got) && Math.abs(got - want) <= Math.max(tol * Math.abs(want), 1e-9);
const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', DOWN = '₀₁₂₃₄₅₆₇₈₉', UPS = {'-': '⁻', '−': '⁻', '+': '⁺', n: 'ⁿ', m: 'ᵐ', '/': 'ᐟ', '(': '⁽', ')': '⁾', x: 'ˣ'};
export const sup = x => [...String(x)].map(c => /\d/.test(c) ? UP[c] : UPS[c] ?? c).join('');
export const sub = x => [...String(x)].map(c => /\d/.test(c) ? DOWN[c] : c).join('');
