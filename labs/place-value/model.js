import {show} from '../../kit/num.js';
/** Column names by power of ten: [short name, full name]. */
export const COLS = {10: ['TB', 'ten billions'], 9: ['B', 'billions'], 8: ['HM', 'hundred millions'], 7: ['TM', 'ten millions'], 6: ['M', 'millions'], 5: ['HTh', 'hundred thousands'], 4: ['TTh', 'ten thousands'], 3: ['Th', 'thousands'], 2: ['H', 'hundreds'], 1: ['T', 'tens'], 0: ['U', 'units'], '-1': ['t', 'tenths'], '-2': ['h', 'hundredths'], '-3': ['th', 'thousandths']};
/** Digits of a whole number from the left. p is the power of ten of the column. */
export const digits = n => [...String(n)].map((c, i, a) => ({d: +c, p: a.length - 1 - i}));
/** A digit times a power of ten, written exactly: at(5, 4) → 50,000 and at(5, -2) → 0.05. */
export const at = (d, p) => p >= 0 ? show(d * 10 ** p) : d ? (d * 10 ** p).toFixed(-p) : '0';
/** n × 10^shift written exactly, with commas. It moves digits as text, so no rounding error can creep in. */
export function shifted(n, shift) {
  let s = String(n); if (shift >= 0) return show(Number(s + '0'.repeat(n ? shift : 0)));
  s = s.padStart(1 - shift, '0'); const whole = s.slice(0, shift), part = s.slice(shift).replace(/0+$/, ''); return show(Number(whole)) + (part ? '.' + part : '');
}
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const under1000 = n => { const h = Math.floor(n / 100), r = n % 100, two = r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + ONES[r % 10] : ''); return h ? `${ONES[h]} hundred${r ? ' and ' + two : ''}` : two; };
/** The groups of three that you read aloud: [{value, name}] for millions, thousands and the rest. */
export const groups = n => [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand'], [1, '']].map(([size, name]) => ({value: Math.floor(n / size) % 1000, name})).filter(g => g.value);
/** A whole number in words, the British way: 6,052,918 → six million, fifty-two thousand, nine hundred and eighteen. */
export function words(n) { if (!n) return 'zero'; const g = groups(n), last = g[g.length - 1], joinAnd = g.length > 1 && !last.name && last.value < 100;
  const said = g.map(x => under1000(x.value) + (x.name ? ' ' + x.name : '')); return joinAnd ? said.slice(0, -1).join(', ') + ' and ' + said[said.length - 1] : said.join(', '); }
/** Everything about rounding n to the nearest `step` (a power of ten). */
export function rounding(n, step) {
  const p = Math.round(Math.log10(step)), low = Math.floor(n / step) * step, high = low + step, half = low + step / 2, next = Math.floor(n / (step / 10)) % 10, digit = Math.floor(n / step) % 10, up = next >= 5;
  return {p, low, high, half, next, digit, up, exact: n === low, result: up ? high : low, down: n - low, rise: high - n, carry: up && digit === 9, from: Math.max(0, (up ? high : low) - step / 2), to: (up ? high : low) + step / 2 - 1};
}
/** A move along the number line, split where it passes zero. Each leg is {from, to}. */
export function moves(a, b) { return a * b < 0 ? [{from: a, to: 0}, {from: 0, to: b}] : a === b ? [] : [{from: a, to: b}]; }
export const sign = (a, b) => a < b ? '<' : a > b ? '>' : '=';
/** n × 10^shift as an exact number: moved(45, -3) → 0.045. */
export const moved = (n, shift) => Number(shifted(n, shift).replace(/,/g, ''));
/** The power of ten from the controls: × 100 → 2 and ÷ 1,000 → −3. */
export const shiftOf = S => S.by === '1' ? 0 : (S.op === 'x' ? 1 : -1) * Math.log10(S.by);
/** The digit the student chose, counted from the left. */
export const chosen = S => digits(S.n)[S.pick - 1] || digits(S.n)[0];
