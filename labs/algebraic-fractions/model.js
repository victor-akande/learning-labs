import {gcd, show, inside, frac} from '../../kit/num.js';

/** Joins signed terms the way a student writes them: [['x²', 1], ['x', -5], ['', 6]] → x² − 5x + 6. */
export function sum(terms) {
  const t = terms.filter(([, k]) => k); if (!t.length) return '0';
  return t.map(([s, k], i) => (i ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + (Math.abs(k) === 1 && s ? '' : show(Math.abs(k))) + s).join('');
}
/** Every bracket is x + p, stored as the number p. name(-3) → x − 3, name(0) → x. */
export const name = p => sum([['x', 1], ['', p]]);
/** n(x + p)(x + q) multiplied out. */
export const expanded = (n, l) => !l.length ? show(n) : l.length === 1 ? sum([['x', n], ['', n * l[0]]]) : sum([['x²', n], ['x', n * (l[0] + l[1])], ['', n * l[0] * l[1]]]);
/** n(x + p)(x + q) as factors, with a lone x first and equal brackets as a square. */
export function factored(n, l) {
  if (!l.length) return show(n); const xs = l.filter(p => !p).length, rest = l.filter(p => p), out = []; for (const p of rest) { const last = out[out.length - 1]; if (last && last[0] === p) last[1]++; else out.push([p, 1]); }
  const front = (n === 1 ? '' : show(n)) + (xs ? 'x' + ['', '', '²', '³'][xs] : ''); if (!front && out.length === 1 && out[0][1] === 1) return name(out[0][0]);
  return front + out.map(([p, k]) => `(${name(p)})${['', '', '²', '³'][k]}`).join('');
}
const atom = s => /^[\dx²³]+$/.test(s) || /^\([^()]*\)[²³]?$/.test(s);
/** One line of text for a fraction. The bottom goes in square brackets when it has several factors. */
export function inline(A, top, B, bot) { const t = factored(A, top), b = factored(B, bot); if (b === '1') return t; const wrap = (s, sq) => /^[\dx²³]+$/.test(s) ? s : !s.includes('(') ? `(${s})` : sq && !atom(s) ? `[${s}]` : s; return `${wrap(t)}/${wrap(b, true)}`; }
export const valueOf = (n, l, x) => l.reduce((a, p) => a * (x + p), n);

/** Cancels every bracket and number that is on both the top and the bottom. */
export function simplify(A, top, B, bot) {
  const g = gcd(A, B), t = [...top], b = [...bot], gone = [], banned = [...new Set(bot.map(p => -p + 0))].sort((x, y) => x - y);
  for (const p of top) { const i = b.indexOf(p); if (i >= 0) { b.splice(i, 1); t.splice(t.indexOf(p), 1); gone.push(p); } }
  return {A: A / g, B: B / g, g, top: t, bot: b, gone, banned, text: inline(A / g, t, B / g, b)};
}
/** The two fractions of a multiplication or division as one fraction. Dividing turns the second one upside down. */
export function join(divide, A, top, B, bot, s, u) { return {A, B, top: [...top, divide ? u : s], bot: [...bot, divide ? s : u], banned: [...new Set([...bot, u, ...(divide ? [s] : [])].map(p => -p + 0))].sort((x, y) => x - y)}; }
/** Text for a fraction worked out at x: exact, or null when the bottom is 0. */
export const at = (A, top, B, bot, x) => { const n = valueOf(A, top, x), d = valueOf(B, bot, x); return d ? frac(n, d) : null; };

/** How one part was factorised, in a sentence. */
export function how(n, l) {
  const g = n > 1 ? `Take out the common factor ${n}. ` : ''; if (l.length < 2) return n > 1 ? `Both terms divide by ${n}.`.replace('Both terms divide', l[0] ? 'Both terms divide' : 'It divides') : 'This is already a single factor.';
  const [p, q] = l; if (!p && !q) return g + 'x² is x × x.'; if (!p || !q) return g + 'Both terms have an x, so x is a common factor.'; if (p === -q) return g + 'One square minus another gives a plus bracket and a minus bracket.'; return `${g}${show(p)} and ${show(q)} multiply to ${show(p * q)} and add to ${show(p + q)}.`;
}
const ban = list => list.length === 1 ? `x ≠ ${show(list[0])}` : list.map(v => `x ≠ ${show(v)}`).join(' and ');
export const notAllowed = ban;
const both = (n, l) => { const e = expanded(n, l), f = factored(n, l); return e === f ? e : `${e} = ${f}`; };
/** A test of both forms at one value of x. */
function test(before, after, x, banned, text) {
  if (banned.includes(x)) return {do: `Test x = ${show(x)}.`, maths: 'a bottom is 0, so there is no value', why: `The simplified form gives ${after ?? 'no value either'}, but the original fraction does not exist at x = ${show(x)}. That is why the not-allowed value must be written down. Try another x.`};
  return {do: `Test it with x = ${show(x)}.`, maths: `original: ${before}\n${text}: ${after} ✓`, why: 'Both forms give the same number, for every x that is allowed.'};
}
/** Worked solution for one fraction. */
export function simplifySteps(A, top, B, bot, x) {
  const s = simplify(A, top, B, bot), n = valueOf(A, top, x), d = valueOf(B, bot, x), numbers = s.g > 1 ? `${A} and ${B} both divide by ${s.g}. ` : '';
  return [{do: 'Factorise the top.', maths: both(A, top), why: how(A, top)}, {do: 'Factorise the bottom.', maths: both(B, bot), why: how(B, bot)},
    s.gone.length || s.g > 1 ? {do: `Cancel what is on both the top and the bottom${s.gone.length ? `: ${s.gone.map(p => p ? `(${name(p)})` : 'x').join(' and ')}` : ''}.`, maths: `${inline(A, top, B, bot)}\n= ${s.text}`, why: `${numbers}${s.gone.length ? 'A factor divided by itself is 1, and multiplying by 1 changes nothing.' : ''}`.trim()} : {do: 'Look for a factor that is on both the top and the bottom.', maths: `${inline(A, top, B, bot)} is in its simplest form`, why: 'Nothing matches, so nothing cancels.'},
    {do: 'Say which values of x are not allowed. Use the bottom from before you cancelled.', maths: `${factored(B, bot)} = 0 when x = ${s.banned.map(v => show(v)).join(' or ')}\n${ban(s.banned)}`, why: 'You cannot divide by 0.'},
    test(`${show(n)} ÷ ${inside(d)} = ${d ? frac(n, d) : ''}`, at(s.A, s.top, s.B, s.bot, x), x, s.banned, s.text)];
}
/** Worked solution for two fractions multiplied or divided. */
export function pairSteps(divide, A, top, B, bot, s, u, x) {
  const j = join(divide, A, top, B, bot, s, u), k = simplify(j.A, j.top, j.B, j.bot), one = inline(A, top, B, bot), two = inline(1, [s], 1, [u]), sign = divide ? '÷' : '×', GAP = '\u00a0\u00a0', wrap = t => /[−/]/.test(t) ? `(${t})` : t, a = at(A, top, B, bot, x), b = at(1, [s], 1, [u], x);
  return [{do: 'Factorise every top and every bottom.', maths: `${both(A, top)}\n${both(B, bot)}`, why: `${how(A, top)} The other parts are single factors.`},
    divide ? {do: 'Turn the second fraction upside down and multiply.', maths: `${one}${GAP}÷${GAP}${two}\n= ${one}${GAP}×${GAP}${inline(1, [u], 1, [s])}`, why: 'Dividing by a fraction is the same as multiplying by its reciprocal.'} : {do: 'Write them as one fraction. Multiply the tops and multiply the bottoms.', maths: `${one}${GAP}×${GAP}${two}\n= ${inline(j.A, j.top, j.B, j.bot)}`},
    k.gone.length || k.g > 1 ? {do: `Cancel what is on both the top and the bottom${k.gone.length ? `: ${k.gone.map(p => p ? `(${name(p)})` : 'x').join(' and ')}` : ''}.`, maths: `${inline(j.A, j.top, j.B, j.bot)}\n= ${k.text}`, why: 'Any top factor can cancel with any bottom factor once they are in one fraction.'} : {do: 'Look for a factor that is on both the top and the bottom.', maths: `${k.text}`, why: 'Nothing matches, so this is the final answer.'},
    {do: 'Say which values of x are not allowed.', maths: ban(j.banned), why: divide ? 'No bottom can be 0, and the fraction you divide by cannot be 0 either.' : 'No bottom can be 0, even one that you cancelled.'},
    test(`${wrap(a)} ${sign} ${wrap(b)} = ${b == null || a == null ? '' : at(j.A, j.top, j.B, j.bot, x)}`, at(k.A, k.top, k.B, k.bot, x), x, j.banned, k.text)];
}

/** Four ways to cancel terms by mistake. a and b are positive whole numbers. Values are exact fractions n/d. */
export const SLIPS = {
  each: {name: '(ax + b)/x', top: (a, b) => [[a === 1 ? 'x' : `${a}x`, 1], [show(b)]], bot: () => [['x', 1]], wrong: (a, b) => `${a} + ${b}`, right: (a, b) => `${a} + ${b}/x`, val: (a, b, x) => [a * x + b, x], bad: (a, b) => [a + b, 1], split: (a, b, x) => [[show(a), a], [frac(b, x), b / x]], badSplit: (a, b) => [[show(a), a], [show(b), b]],
    say: 'The x was crossed out of one term only. The other term was never divided by x.', rule: 'Divide every term on the top by the bottom.'},
  part: {name: '(ax + b)/a', top: (a, b) => [[a === 1 ? 'x' : `${a}x`, 1], [show(b)]], bot: a => [[show(a), 1]], wrong: (a, b) => `x + ${b}`, right: (a, b) => `x + ${frac(b, a)}`, val: (a, b, x) => [a * x + b, a], bad: (a, b, x) => [x + b, 1], split: (a, b, x) => [[show(x), x], [frac(b, a), b / a]], badSplit: (a, b, x) => [[show(x), x], [show(b), b]],
    say: 'Only the first term was divided. The second term has to be shared out as well.', rule: 'Divide every term on the top by the bottom.'},
  both: {name: '(x + a)/(x + b)', top: a => [['x', 1], [show(a)]], bot: (a, b) => [['x', 1], [show(b)]], wrong: (a, b) => frac(a, b), right: (a, b) => a === b ? '1' : `(x + ${a})/(x + ${b})`, val: (a, b, x) => [x + a, x + b], bad: (a, b) => [a, b], split: null, badSplit: null,
    say: 'Here x is a term, joined on by adding. Only something that multiplies the whole top and the whole bottom can cancel.', rule: 'The top and the bottom are single brackets, and they do not match. Nothing cancels.'},
  square: {name: '(x² + a)/(x² + b)', top: a => [['x²', 1], [show(a)]], bot: (a, b) => [['x²', 1], [show(b)]], wrong: (a, b) => frac(a, b), right: (a, b) => a === b ? '1' : `(x² + ${a})/(x² + ${b})`, val: (a, b, x) => [x * x + a, x * x + b], bad: (a, b) => [a, b], split: null, badSplit: null,
    say: 'Here x² is a term, joined on by adding. Only something that multiplies the whole top and the whole bottom can cancel.', rule: 'Neither the top nor the bottom factorises, so nothing cancels.'}};
export const line = parts => parts.map(p => p[0]).join(' + ');
export const slipText = (id, a, b) => { const s = SLIPS[id], t = line(s.top(a, b)), d = line(s.bot(a, b)); return `(${t})/${d.includes(' ') ? `(${d})` : d}`; };
export function slipValues(id, a, b, x) { const s = SLIPS[id], v = s.val(a, b, x), w = s.bad(a, b, x); return {right: v[0] / v[1], wrong: w[0] / w[1], rightText: frac(...v), wrongText: frac(...w), top: v[0], bottom: v[1], same: v[0] * w[1] === w[0] * v[1]}; }
/** Why the slip is wrong, shown with one value of x, then done properly. */
export function slipSteps(id, a, b, x) {
  const s = SLIPS[id], v = slipValues(id, a, b, x), always = (id === 'part' && a === 1) || ((id === 'both' || id === 'square') && a === b), e = slipText(id, a, b), split = id === 'each' ? `${sum([['x', a]])}/x + ${b}/x` : `${sum([['x', a]])}/${a} + ${b}/${a}`;
  return [{do: `Put x = ${x} into the original.`, maths: `${e}\n= ${show(v.top)} ÷ ${show(v.bottom)} = ${v.rightText}`}, {do: `Put x = ${x} into the answer you get by crossing out.`, maths: `${s.wrong(a, b)}${/x/.test(s.wrong(a, b)) || s.wrong(a, b) !== v.wrongText ? ` = ${v.wrongText}` : ''}`},
    {do: 'Compare the two values.', maths: `${v.rightText} ${v.same ? '=' : '≠'} ${v.wrongText}`, why: always ? 'With these numbers the two always agree, because of the numbers and not because the method is right. Change one of them.' : v.same ? 'They agree at this x by luck. Try another value: one that disagrees is enough to show the rule is wrong.' : 'One value that disagrees is enough. The crossing out was not allowed.'},
    s.split ? {do: s.rule, maths: `${e} = ${split}\n= ${s.right(a, b)}`, why: s.say} : {do: a === b ? 'Here the top and the bottom are the same, so the fraction is 1.' : s.rule, maths: a === b ? `${e} = 1` : `${e} stays as it is`, why: s.say}];
}
