import {show, inside} from '../../kit/num.js';
const S = (name, unit, min, max, value, step = 1) => ({name, unit, min, max, value, step});
/** Each formula: what the subject means, the letters it uses, and for every letter that can become the subject the operations done to it, in order.
 *  `forms` lists the side with the letter in it, from the whole formula down to the letter alone. `other` replaces the subject when the letter sits on the subject's side. */
export const FORMULAS = [
  {id: 'line', sub: 'y', full: 'mx + c', use: 'a straight line', out: 'height of the line', vars: {m: S('gradient', '', -5, 5, 2), x: S('distance across', '', -10, 10, 3), c: S('where it crosses the y-axis', '', -10, 10, 4)},
    to: {x: {ops: [['×', 'm'], ['+', 'c']], forms: ['mx + c', 'mx', 'x']}, c: {ops: [['+', 'mx']], forms: ['mx + c', 'c']}, m: {ops: [['×', 'x'], ['+', 'c']], forms: ['mx + c', 'mx', 'm']}}},
  {id: 'perimeter', sub: 'P', full: '2l + 2w', use: 'the perimeter of a rectangle', out: 'perimeter', unit: 'm', vars: {l: S('length', 'm', 1, 30, 8), w: S('width', 'm', 1, 30, 5)},
    to: {w: {ops: [['×', '2'], ['+', '2l']], forms: ['2l + 2w', '2w', 'w']}, l: {ops: [['×', '2'], ['+', '2w']], forms: ['2l + 2w', '2l', 'l']}}},
  {id: 'rectangle', sub: 'A', full: 'bh', use: 'the area of a rectangle', out: 'area', unit: 'cm²', vars: {b: S('base', 'cm', 1, 30, 6), h: S('height', 'cm', 1, 30, 4)},
    to: {h: {ops: [['×', 'b']], forms: ['bh', 'h']}, b: {ops: [['×', 'h']], forms: ['bh', 'b']}}},
  {id: 'triangle', sub: 'A', full: '½bh', use: 'the area of a triangle', out: 'area', unit: 'cm²', vars: {b: S('base', 'cm', 1, 30, 10), h: S('height', 'cm', 1, 30, 7)},
    to: {h: {ops: [['×', 'b'], ['÷', '2']], forms: ['½bh', 'bh', 'h']}, b: {ops: [['×', 'h'], ['÷', '2']], forms: ['½bh', 'bh', 'b']}}},
  {id: 'circumference', sub: 'C', full: 'πd', use: 'the distance round a circle', out: 'circumference', unit: 'cm', vars: {d: S('diameter', 'cm', 1, 100, 12)}, to: {d: {ops: [['×', 'π']], forms: ['πd', 'd']}}},
  {id: 'circle', sub: 'A', full: 'πr²', use: 'the area of a circle', out: 'area', unit: 'cm²', vars: {r: S('radius', 'cm', 1, 50, 5)}, to: {r: {ops: [['²'], ['×', 'π']], forms: ['πr²', 'r²', 'r']}}},
  {id: 'temperature', sub: 'F', full: '1.8C + 32', use: 'changing °C to °F', out: 'temperature', unit: '°F', vars: {C: S('temperature', '°C', -40, 250, 20)}, to: {C: {ops: [['×', '1.8'], ['+', '32']], forms: ['1.8C + 32', '1.8C', 'C']}}},
  {id: 'box', sub: 'V', full: 'lwh', use: 'the volume of a cuboid', out: 'volume', unit: 'cm³', vars: {l: S('length', 'cm', 1, 30, 9), w: S('width', 'cm', 1, 30, 4), h: S('height', 'cm', 1, 30, 5)},
    to: {h: {ops: [['×', 'lw']], forms: ['lwh', 'h']}, w: {ops: [['×', 'lh']], forms: ['lwh', 'w']}, l: {ops: [['×', 'wh']], forms: ['lwh', 'l']}}},
  {id: 'interest', sub: 'I', full: 'PRT', use: 'simple interest on savings', out: 'interest', unit: '£', vars: {P: S('amount saved', '£', 50, 5000, 400, 50), R: S('rate for one year, as a decimal', '', .01, .2, .05, .01), T: S('time', 'years', 1, 10, 3)},
    to: {T: {ops: [['×', 'PR']], forms: ['PRT', 'T']}, R: {ops: [['×', 'PT']], forms: ['PRT', 'R']}, P: {ops: [['×', 'RT']], forms: ['PRT', 'P']}}},
  {id: 'force', sub: 'F', full: 'ma', use: 'the force needed to speed something up', out: 'force', unit: 'N', vars: {m: S('mass', 'kg', 1, 100, 40), a: S('acceleration', 'm/s²', 0, 20, 3, .5)}, to: {a: {ops: [['×', 'm']], forms: ['ma', 'a']}, m: {ops: [['×', 'a']], forms: ['ma', 'm']}}},
  {id: 'speed', sub: 'v', full: 'u + at', use: 'the speed of something that is speeding up', out: 'final speed', unit: 'm/s', vars: {u: S('starting speed', 'm/s', 0, 30, 4), a: S('acceleration', 'm/s²', -5, 10, 2, .5), t: S('time', 's', 0, 20, 6)},
    to: {t: {ops: [['×', 'a'], ['+', 'u']], forms: ['u + at', 'at', 't']}, a: {ops: [['×', 't'], ['+', 'u']], forms: ['u + at', 'at', 'a']}, u: {ops: [['+', 'at']], forms: ['u + at', 'u']}}},
  {id: 'energy', sub: 'E', full: '½mv²', use: 'the energy of something that is moving', out: 'kinetic energy', unit: 'J', vars: {m: S('mass', 'kg', 1, 100, 50), v: S('speed', 'm/s', 0, 30, 4)},
    to: {v: {ops: [['²'], ['×', 'm'], ['÷', '2']], forms: ['½mv²', 'mv²', 'v²', 'v']}, m: {ops: [['×', 'v²'], ['÷', '2']], forms: ['½mv²', 'mv²', 'm']}}},
  {id: 'squares', sub: 'v²', full: 'u² + 2as', use: 'the speed after a distance', out: 'final speed squared', unit: 'm²/s²', vars: {u: S('starting speed', 'm/s', 0, 30, 3), a: S('acceleration', 'm/s²', 0, 10, 2, .5), s: S('distance', 'm', 0, 100, 10)},
    to: {a: {ops: [['×', '2s'], ['+', 'u²']], forms: ['u² + 2as', '2as', 'a']}, s: {ops: [['×', '2a'], ['+', 'u²']], forms: ['u² + 2as', '2as', 's']}, u: {ops: [['²'], ['+', '2as']], forms: ['u² + 2as', 'u²', 'u']}, v: {ops: [['²']], forms: ['v²', 'v'], other: 'u² + 2as'}}},
  {id: 'distance', sub: 's', full: 'ut + ½at²', use: 'the distance covered while speeding up', out: 'distance', unit: 'm', twice: 't', vars: {u: S('starting speed', 'm/s', 0, 30, 5), t: S('time', 's', 0, 20, 4), a: S('acceleration', 'm/s²', -5, 10, 3, .5)},
    to: {a: {ops: [['×', 't²'], ['÷', '2'], ['+', 'ut']], forms: ['ut + ½at²', '½at²', 'at²', 'a']}, u: {ops: [['×', 't'], ['+', '½at²']], forms: ['ut + ½at²', 'ut', 'u']}}}];
export const byId = Object.fromEntries(FORMULAS.map(f => [f.id, f]));
export const INVERSE = {'+': '−', '−': '+', '×': '÷', '÷': '×', '²': '√'};

const tokens = s => s.match(/\d+(\.\d+)?|[½π²()+−/√]|[A-Za-z]/g);
/** The value of an expression such as 2(s − ut), given a number for each letter. */
export function value(expr, vals) { const T = tokens(expr); let i = 0;
  const atom = () => { const t = T[i++]; let v = t === '(' ? sum() : t === '½' ? .5 : t === 'π' ? Math.PI : /\d/.test(t) ? Number(t) : vals[t]; if (t === '(') i++; if (T[i] === '²') { i++; v *= v; } return v; };
  const product = () => { let v = atom(); while (i < T.length && !'+−)'.includes(T[i])) v *= atom(); return v; };
  const sum = () => { let v = product(); while (T[i] === '+' || T[i] === '−') v = T[i++] === '+' ? v + product() : v - product(); return v; };
  return sum(); }
/** The same expression with numbers put in place of the letters: 2(s − ut) → 2 × (54 − 5 × 4). */
export function filled(expr, vals, dp = 2) { let out = '', joined = false; const T = tokens(expr);
  T.forEach((t, i) => { const op = t === '+' || t === '−'; if (op) { out += ` ${t} `; joined = false; return; } if (t === ')' || t === '²') { out += t; joined = true; return; }
    const v = vals[t], k = t in vals ? (T[i + 1] === '²' || joined || /^[+−]$/.test(T[i - 1] || '') ? inside(v, dp) : show(v, dp)) : t; out += (joined ? ' × ' : '') + k; joined = t !== '('; }); return out; }

/** True when a + or − stands outside every bracket, so the whole thing needs brackets before × or ÷. */
export const isSum = s => /[+−]/.test(s.replace(/\([^()]*\)/g, ''));
/** The other side after undoing one operation. Kept as top, bottom and square root so it can be drawn as a fraction. */
export function undoOne({n, d, root}, [op, by]) { if (op === '+') return {n: `${n} − ${by}`}; if (op === '−') return {n: `${n} + ${by}`}; if (op === '×') return {n, d: (d || '') + by}; if (op === '÷') return {n: isSum(n) ? `${by}(${n})` : by + n, d}; return {n, d, root: true}; }
/** Every line of the rearrangement: the changing side, the side with the letter, and what was done to get here. */
export function lines(f, to) { const {ops, forms, other} = f.to[to]; let left = {n: other || f.sub}; const out = [{left, right: forms[0]}]; for (let i = ops.length - 1; i >= 0; i--) { left = undoOne(left, ops[i]); out.push({left, right: forms[ops.length - i], op: ops[i]}); } return out; }
/** One line of text: (y − c)/m, I/(PR), √(A/π). */
export function flat({n, d, root}) { const s = d ? `${isSum(n) ? `(${n})` : n}/${tokens(d).filter(t => t !== '²').length > 1 ? `(${d})` : d}` : n; return root ? `√(${s})` : s; }
/** Works out the subject, then runs every line with numbers. stuck names a letter group worth 0 that would have to be divided by. */
export function check(f, to, given) { const v = {...given}, sub = f.sub[0], total = value(f.full, v); v[sub] = f.sub.endsWith('²') ? Math.sqrt(total) : total; const L = lines(f, to), zero = f.to[to].ops.find(([op, by]) => op === '×' && value(by, v) === 0);
  const side = ({n, d, root}) => { const x = value(n, v) / (d ? value(d, v) : 1); return root ? Math.sqrt(Math.max(0, x)) : x; }; return {vals: v, total, stuck: zero && zero[1], left: L.map(l => side(l.left)), right: L.map(l => value(l.right, v))}; }
export const did = ([op, by]) => op === '²' ? 'squared' : `${op} ${by}`;
export const undoing = ([op, by]) => op === '²' ? '√' : `${INVERSE[op]} ${by}`;
/** An operation as an instruction for both sides. */
export const tell = ([op, by]) => ({'+': `Add ${by} to both sides`, '−': `Subtract ${by} from both sides`, '×': `Multiply both sides by ${by}`, '÷': `Divide both sides by ${by}`, '²': 'Square both sides', '√': 'Take the square root of both sides'})[op];
/** The right next step, and the wrong ones students pick, each with what really happens. */
export function choices(f, to, k) { const {ops, forms} = f.to[to], i = ops.length - 1 - k; if (i < 0) return []; const o = ops[i], [op, by] = o, inner = ops[i - 1], now = forms[k], left = lines(f, to)[k].left, good = [INVERSE[op], by], out = [{ok: true, say: tell(good)}];
  const add = (step, why) => out.push({ok: false, say: tell(step), why});
  if (op === '+') { add(['+', by], `That gives ${now} + ${by}, so there is even more ${by} next to ${to}. ${by} was added, so do the opposite: subtract it.`);
    if (inner) { if (inner[0] === '²') add(['√'], `The square root of a sum does not split up. √(${now}) is not ${to} + √(${by}). Undo + ${by} first, because it was added last.`); else add([INVERSE[inner[0]], inner[1]], `You can, but every part must be ${inner[0] === '×' ? 'divided' : 'multiplied'}, so ${by} changes too and gets harder to remove. Undo + ${by} first, because it was added last.`); }
    else add(['÷', by], `${by} is added, not multiplied. Dividing does not remove it. The opposite of adding is subtracting.`); }
  else if (op === '×') { add(['×', by], `That multiplies by ${by} again, so ${to} is even further from being alone. The opposite of multiplying is dividing.`); add(['−', by], `${now} means ${by} times ${forms[k + 1]}, not ${by} plus ${forms[k + 1]}. Subtracting does not undo a multiplication. Divide instead.`); if (inner?.[0] === '²') add(['√'], `Then ${by} would be under the square root as well. Remove × ${by} first, because it was done last.`); }
  else if (op === '÷') { add(['÷', by], `That halves it again. ${now} is already half of ${forms[k + 1]}. The opposite of halving is doubling.`); add(['−', by], `${now} is half of ${forms[k + 1]}. Subtracting ${by} does not undo a half. Multiply by ${by}.`); }
  else { add(['²'], `Squaring again takes you further away. The opposite of squaring is taking the square root.`); add(['÷', '2'], `${now} means ${to} × ${to}, not 2 × ${to}. Halving does not undo a square. Take the square root.`); }
  const turn = (f.id.length + to.charCodeAt(0) + k * 2) % out.length; return [...out.slice(turn), ...out.slice(0, turn)]; }
