// Reads what a student types, checks it against the right answer, and names the likely slip. No page code, so tests can use it.
import {round, show, sig} from './num.js';

const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺', flat = s => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => '^' + [...m].map(c => '0123456789-+'[SUPS.indexOf(c)]).join(''));
/** Families of units that can be changed into each other: [family, size]. */
const UNITS = {}, add = (family, o) => { for (const [size, names] of o) for (const n of names.split('|')) UNITS[n] = [family, size]; };
add('length', [[1e-9, 'nm'], [1e-6, 'μm|um|µm'], [1e-3, 'mm|millimetres|millimetre'], [1e-2, 'cm|centimetres|centimetre'], [1, 'm|metres|metre'], [1e3, 'km|kilometres|kilometre']]);
add('area', [[1e-6, 'mm^2|mm2'], [1e-4, 'cm^2|cm2|sqcm'], [1, 'm^2|m2|sqm'], [1e4, 'ha|hectares'], [1e6, 'km^2|km2']]);
add('volume', [[1e-9, 'mm^3|mm3'], [1e-6, 'cm^3|cm3|ml|millilitres|cc'], [1e-3, 'l|litres|litre|dm^3|dm3'], [1, 'm^3|m3']]);
add('mass', [[1e-6, 'mg'], [1e-3, 'g|grams|gram'], [1, 'kg|kilograms'], [1e3, 't|tonnes|tonne']]);
add('time', [[1e-3, 'ms|milliseconds'], [1, 's|sec|secs|second|seconds'], [60, 'min|mins|minute|minutes'], [3600, 'h|hr|hrs|hour|hours'], [86400, 'day|days'], [31557600, 'year|years']]);
add('energy', [[1, 'j|joule|joules'], [1e3, 'kj|kilojoules'], [1e6, 'mj|megajoules']]); add('power', [[1, 'w|watt|watts'], [1e3, 'kw|kilowatts'], [1e6, 'mw|megawatts']]);
add('voltage', [[1e-3, 'mv'], [1, 'v|volt|volts'], [1e3, 'kv']]); add('current', [[1e-6, 'μa|ua'], [1e-3, 'ma|milliamps'], [1, 'a|amp|amps|amperes']]); add('resistance', [[1, 'ω|ohm|ohms'], [1e3, 'kω|kohm'], [1e6, 'mω|mohm']]);
add('frequency', [[1, 'hz|hertz'], [1e3, 'khz'], [1e6, 'mhz'], [1e9, 'ghz']]); add('pressure', [[1, 'pa|pascals|n/m^2|nm^-2'], [1e3, 'kpa'], [1e6, 'mpa']]); add('force', [[1, 'n|newton|newtons'], [1e3, 'kn']]);
add('speed', [[1e-2, 'cm/s|cms^-1'], [1, 'm/s|ms^-1|ms-1'], [1 / 3.6, 'km/h|kmh^-1|kph|kmph'], [.44704, 'mph'], [1e3, 'km/s|kms^-1']]); add('acceleration', [[1, 'm/s^2|ms^-2|m/s/s|ms-2|m/s2']]); add('field', [[1, 'n/kg|nkg^-1']]);
add('amount', [[1e-3, 'mmol'], [1, 'mol|mols|mole|moles']]); add('concentration', [[1, 'mol/l|moll^-1|mol/dm^3|moldm^-3|mol/litre']]); add('gfm', [[1, 'g/mol|gmol^-1']]); add('density', [[1, 'g/cm^3|gcm^-3'], [1e-3, 'kg/m^3|kgm^-3']]);
add('angle', [[1, '°|deg|degrees|degree']]); add('temperature', [[1, '°c|degc']]); add('kelvin', [[1, 'k|kelvin|kelvins']]); add('money', [[1, '£|pounds|pound'], [.01, 'p|pence']]); add('activity', [[1, 'bq'], [1e3, 'kbq'], [1e6, 'mbq']]); add('dose', [[1, 'sv'], [1e-3, 'msv'], [1e-6, 'μsv|usv']]); add('charge', [[1, 'c|coulombs']]);
// Capital letters matter for a few: MJ and mJ, MW and mW, MΩ and mΩ, MPa. A capital M means a million.
const MILLI = {mj: 'energy', mw: 'power', mω: 'resistance', mpa: 'pressure', mhz: 'frequency', mbq: 'activity'};
/** Looks a unit up: 'cm³', 'kJ', 'mol l⁻¹'. Returns [family, size] or null when it is not one we know. */
export function unitOf(u) {
  if (!u) return null; const raw = flat(String(u)).replace(/[−–]/g, '-').replace(/[\s·.]/g, '').replace(/[ΩΩ]/g, 'ω'), k = raw.toLowerCase();
  if (k in MILLI && raw[0] === 'm') return [MILLI[k], 1e-3]; return UNITS[k] || null;
}
const DEC = String.raw`(?:\d+\.?\d*|\.\d+)`;
/** Reads one number the way students write it: −4, 1,250, 3/8, 1 3/4, 2.5 × 10³, 3e5, 3√2, √3/2, 4π, 37.5%. Returns {v, unit, text, percent} with v NaN when it cannot be read. */
export function readAnswer(t) {
  const bad = {v: NaN, unit: '', text: String(t ?? '').trim()}; let s = flat(bad.text).replace(/[−–]/g, '-').replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').trim(), pounds = false;
  s = s.replace(/^[a-zθ]{1,3}\s*(=|≈)\s*/i, '').replace(/^(about|≈|approx\.?)\s*/i, ''); if (/£/.test(s)) { pounds = true; s = s.replace('£', ''); }
  s = s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d) (?=\d{3}(?!\d)(?!\s*\/))/g, '$1').trim();
  const neg = /^-/.test(s), body = s.replace(/^[-+]\s*/, ''); if (/^[-+]/.test(body)) return bad;
  const out = (v, rest, digits) => { let r = rest.trim(), percent = false; if (/^%/.test(r)) { percent = true; r = r.slice(1).trim(); } if (/[\d]/.test(r[0] || '') || /^[/:.]/.test(r) || (r && !unitOf(r) && !/^[a-zμµωΩ°£^\-\d/ ·]+$/i.test(r))) return bad; return {v: neg ? -v : v, unit: pounds ? '£' : r, text: bad.text, percent, digits}; };
  let m;
  if ((m = body.match(new RegExp(`^(${DEC})\\s*(?:[x×*·]\\s*10\\s*\\^?\\s*\\(?([-+]?\\d+)\\)?|e([-+]?\\d+))(?![\\d.])`, 'i')))) return out(Number(`${m[1]}e${m[2] ?? m[3]}`), body.slice(m[0].length), m[1]);
  if ((m = body.match(/^10\s*\^\s*\(?([-+]?\d+)\)?/))) return out(10 ** m[1], body.slice(m[0].length), '1');
  if ((m = body.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)/)) && +m[3]) return out(+m[1] + m[2] / m[3], body.slice(m[0].length));
  if ((m = body.match(new RegExp(`^(${DEC})?\\s*(√\\s*\\(?(${DEC})\\)?|sqrt\\s*\\(?(${DEC})\\)?|π|pi(?![a-z]))(?:\\s*\\/\\s*(${DEC}))?`, 'i')))) return out((m[1] === undefined ? 1 : +m[1]) * (/^(π|pi)/i.test(m[2]) ? Math.PI : Math.sqrt(m[3] ?? m[4])) / (m[5] ?? 1), body.slice(m[0].length));
  if ((m = body.match(new RegExp(`^(${DEC})\\s*\\/\\s*(${DEC})(\\s*(?:π|pi(?![a-z])))?`, 'i')))) return +m[2] ? out(m[1] / m[2] * (m[3] ? Math.PI : 1), body.slice(m[0].length)) : bad;
  if ((m = body.match(new RegExp(`^${DEC}`)))) return out(Number(m[0]), body.slice(m[0].length), m[0]);
  return bad;
}
const places = d => (String(d).split('.')[1] || '').length, figures = d => { const t = String(d).replace('.', '').replace(/^0+/, ''); return String(d).includes('.') ? t.length : t.replace(/0+$/, '').length || 1; };
/** True when a typed number agrees with the exact answer: equal, or the exact answer correctly rounded to at least 2 figures (or to a whole number of 10 or more). */
export function agrees(got, want, digits, tol) {
  if (!Number.isFinite(got) || !Number.isFinite(want)) return false; const gap = Math.abs(got - want), size = Math.abs(want);
  if (gap <= Math.max(size * 1e-6, 1e-12)) return true; if (tol != null) return gap <= tol * size + 1e-12;
  if (Number.isInteger(want) && size < 1e5) return false;
  if (gap <= size * 5e-4) return true; if (digits == null || !size) return false;
  const n = figures(digits); return n >= 2 && Math.abs(sig(want, n) - got) <= size * 1e-9 + 1e-12;
}
/** Names a likely slip, or returns null: sign, power of ten, upside down, double, half, squared, square-rooted, rounding. */
export function slip(got, want) {
  if (!Number.isFinite(got) || !want) return null; const near = (a, b) => Math.abs(a - b) <= Math.abs(b) * 6e-3, r = got / want;
  if (near(got, -want)) return 'The size is right, but check the sign.';
  if (r > 0) { const p = Math.round(Math.log10(r)); if (p && Math.abs(p) <= 9 && near(r, 10 ** p)) return `Your answer is ${show(10 ** Math.abs(p))} times too ${p > 0 ? 'big' : 'small'}. Check the units, or where the decimal point goes.`; }
  if (near(r, 60) || near(r, 1 / 60) || near(r, 3600) || near(r, 1 / 3600)) return 'You are out by a factor of 60. Check hours, minutes and seconds.';
  if (near(got, 2 * want)) return 'Your answer is exactly double. Did you miss a “half”, or count something twice?'; if (near(got, want / 2)) return 'Your answer is exactly half. Did you halve when you did not need to?';
  if (Math.abs(want) !== 1 && near(got, 1 / want)) return 'You have the answer upside down. Swap the two numbers you divided.';
  if (Math.abs(want) > 1.02 || Math.abs(want) < .98) { if (near(got, want * want)) return 'That is the square of the answer. Take the square root to finish.'; if (want > 0 && near(got, Math.sqrt(want))) return 'That is the square root of the answer. You went one step too far.'; }
  if (Math.abs(r - 1) < .03) return 'Very close. Keep more figures until the last step, then round.'; return null;
}
/** Pulls the numbers out of a result such as "5/18 ≈ 0.278", "£40, £56", "x = −3 or 2" or "1.5 × 10²⁴ J". Returns null when it is words. */
export function numbersIn(value) {
  if (typeof value === 'number') return [value]; const t = String(value); if (/:/.test(t)) return null;
  const parts = t.split(/,\s+|\s+or\s+|\s+and\s+/).map(p => readAnswer(p.split('≈')[0])); return parts.length && parts.every(p => Number.isFinite(p.v)) ? parts.map(p => p.percent ? p.v : p.v) : null;
}
const tidy = t => flat(String(t)).toLowerCase().replace(/[−–]/g, '-').replace(/[₀-₉]/g, c => c.charCodeAt(0) - 8320).replace(/\s+|[.,;]+$/g, '').replace(/\*/g, '×').replace(/^[a-z]=/, '');
/**
 * Checks a typed answer. `item` is {answer, unit, tol, traps}. The answer can be a number, a list of numbers (any order) or words.
 * Returns {ok, msg, unread}. msg names the slip when there is one.
 */
export function judge(typed, item) {
  const {answer, unit, tol, traps = []} = item, trapFor = f => traps.find(([x]) => f(x))?.[1];
  if (Array.isArray(answer)) { const got = String(typed).split(/,\s*(?!\d{3}(?!\d))|\s+or\s+|\s+and\s+|;/).filter(x => x.trim()).map(readAnswer); if (!got.length || got.some(g => Number.isNaN(g.v))) return {ok: false, unread: true, msg: `Type ${answer.length > 1 ? 'every answer, with a comma between them' : 'a number'}.`};
    const left = [...answer], hits = got.filter(g => { const i = left.findIndex(w => agrees(g.v, w, g.digits, tol)); if (i < 0) return false; left.splice(i, 1); return true; }).length; if (!left.length && got.length === answer.length) return {ok: true, msg: ''};
    return {ok: false, msg: hits ? (got.length > hits ? `${hits} of your answers ${hits > 1 ? 'are' : 'is'} right. Check the other.` : `That is right so far. There ${left.length > 1 ? `are ${left.length} more` : 'is one more'} to find.`) : trapFor(x => got.some(g => g.v === x)) || slip(got[0].v, answer[0])}; }
  if (typeof answer === 'string') { if (!String(typed).trim()) return {ok: false, unread: true, msg: 'Type your answer first.'}; const ok = tidy(typed) === tidy(answer) || (item.accept || []).some(a => tidy(a) === tidy(typed)); return {ok, msg: ok ? '' : trapFor(x => tidy(x) === tidy(typed)) || null}; }
  const g = readAnswer(typed); if (Number.isNaN(g.v)) return {ok: false, unread: true, msg: 'Type a number, such as 12.5, 3/8, −4 or 2.5 × 10³.'};
  let v = g.v, note = ''; const want = unitOf(unit), has = unitOf(g.unit);
  if (g.percent && unit !== '%') v = v / 100;
  if (want && has) { if (want[0] !== has[0]) return {ok: false, msg: `Check the unit. This is measured in ${unit}, not ${g.unit}.`}; if (Math.abs(want[1] / has[1] - 1) > 1e-9) { v = v * has[1] / want[1]; note = `In ${unit} that is ${show(sig(v, 4), 8)}. `; } }
  const digits = note ? undefined : g.digits; if (agrees(v, answer, digits, tol) || (note && Math.abs(v / answer - 1) < 2e-3)) return {ok: true, msg: note};
  if (tol == null && g.digits && !note && figures(g.digits) === 1 && Math.abs(answer) >= .01 && sig(answer, 1) === v) return {ok: false, msg: 'You are on the right lines, but that is rounded too much. Give at least 2 significant figures.'};
  return {ok: false, msg: trapFor(x => typeof x === 'number' && Math.abs(x - v) <= Math.abs(x) * 6e-3 + 1e-9) || slip(v, answer)};
}
/** Repeatable random numbers for practice questions, so a whole class can have the same set. */
export function dice(seed) {
  let s = 2166136261; for (const c of String(seed)) s = Math.imul(s ^ c.codePointAt(0), 16777619) >>> 0;
  const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = {next, /** A whole number from a to b. */ int: (a, b) => a + Math.floor(next() * (b - a + 1)), /** A number from a to b in steps, such as r.step(0.5, 5, 0.5). */ step: (a, b, st) => round(a + st * Math.floor(next() * (Math.round((b - a) / st) + 1)), 8),
    pick: list => list[Math.floor(next() * list.length)], sign: () => next() < .5 ? -1 : 1, shuffle: list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    /** Draws again until the test passes, so awkward numbers can be avoided. */ until: (make, ok) => { let x; for (let i = 0; i < 400; i++) { x = make(); if (ok(x)) return x; } return x; }}; return r;
}
