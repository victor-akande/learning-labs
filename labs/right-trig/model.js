import {round, show, sig, gcd} from '../../kit/num.js';
const {abs, sqrt, PI, floor, max, min, asin, acos, atan, hypot} = Math, RAD = PI / 180;
/** Sine, cosine and tangent of an angle in degrees, exact at 30°, 45° and 60° where the value is a simple decimal. */
export const FN = {sin: d => d === 30 ? .5 : Math.sin(d * RAD), cos: d => d === 60 ? .5 : Math.cos(d * RAD), tan: d => d === 45 ? 1 : Math.tan(d * RAD)};
/** Which side goes on top of each ratio, and which goes underneath. */
export const RATIO = {sin: ['opp', 'hyp'], cos: ['adj', 'hyp'], tan: ['opp', 'adj']}, NAME = {opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse'}, WORD = {sin: 'SOH', cos: 'CAH', tan: 'TOA'};
/** The ratio that links two different sides. */
export const ratioOf = (p, q) => Object.keys(RATIO).find(f => RATIO[f].includes(p) && RATIO[f].includes(q));
/** All three sides from the angle and any one side. */
export function sides(angle, known, v) { const h = known === 'hyp' ? v : known === 'opp' ? v / FN.sin(angle) : v / FN.cos(angle); return {opp: known === 'opp' ? v : known === 'adj' ? v * FN.tan(angle) : h * FN.sin(angle), adj: known === 'adj' ? v : known === 'opp' ? v / FN.tan(angle) : h * FN.cos(angle), hyp: h}; }
/** The angle in degrees from a ratio's top and bottom sides. Null when no triangle has them. */
export function angleOf(f, top, bot) { if (f !== 'tan' && top >= bot) return null; const r = top / bot, a = (f === 'sin' ? asin(r) : f === 'cos' ? acos(r) : atan(r)) / RAD; return abs(a - round(a, 6)) < 1e-9 ? round(a, 6) : a; }
/** Real scenes. Each is one right-angled triangle: the angle, the side you know and the side you want. */
export const SCENES = {
  ladder: S => ({angle: S.ladA, known: 'hyp', v: S.ladL, want: 'opp', name: 'Height up the wall', is: {opp: 'the wall', adj: 'the ground', hyp: 'the ladder'}}),
  ramp: S => ({angle: S.rampA, known: 'opp', v: S.rampH, want: 'hyp', name: 'Length of the ramp', is: {opp: 'the height', adj: 'the ground', hyp: 'the ramp'}}),
  tree: S => ({angle: S.treeA, known: 'adj', v: S.treeD, want: 'opp', add: S.eye, name: 'Height of the tree', is: {opp: 'the tree above your eye', adj: 'the distance to the tree', hyp: 'your line of sight'}}),
  boat: S => ({angle: S.boatA, known: 'opp', v: S.cliff, want: 'adj', name: 'Distance to the boat', is: {opp: 'the cliff', adj: 'the sea', hyp: 'your line of sight'}}),
  ship: S => ({angle: S.bear, known: 'hyp', v: S.sail, want: 'opp', name: 'Distance east', is: {opp: 'the distance east', adj: 'the distance north', hyp: 'the ship’s path'}})};
/** The question the lab is asking, as {f, angle, known, v, want, x}. */
export function question(S) {
  if (S.mode === 'angle') { const [t, b] = RATIO[S.pair], v = {opp: S.o, adj: S.ad, hyp: S.hy}, a = angleOf(S.pair, v[t], v[b]); return {f: S.pair, top: v[t], bot: v[b], angle: a, want: 'angle', unit: S.unit}; }
  const q = S.mode === 'scene' ? {...SCENES[S.scene](S), unit: S.scene === 'ship' ? 'km' : 'm'} : S.mode === 'exact' ? {angle: Number(S.deg), known: RATIO[S.fn][1], v: S.size, want: RATIO[S.fn][0], unit: S.unit} : {angle: S.theta, known: S.given, v: S.len, want: S.want, unit: S.unit}, f = ratioOf(q.known, q.want), all = sides(q.angle, q.known, q.v); return {...q, f, all, x: all[q.want], onTop: RATIO[f][0] === q.want}; }

/** The exact ratio as p√r / q. */
export const EXACT = {sin: {30: [1, 1, 2], 45: [1, 2, 2], 60: [1, 3, 2]}, cos: {30: [1, 3, 2], 45: [1, 2, 2], 60: [1, 1, 2]}, tan: {30: [1, 3, 3], 45: [1, 1, 1], 60: [1, 3, 1]}};
/** k times an exact ratio, in its simplest form: exact('sin', 60, 8) → 4√3. */
export function exact(f, d, k = 1) { const [p, r, q] = EXACT[f][d], g = gcd(k * p, q), a = k * p / g, b = q / g; return `${r === 1 ? a : `${a === 1 ? '' : a}√${r}`}${b === 1 ? '' : `/${b}`}`; }
/** The two special triangles: half of an equilateral triangle of side 2, and half of a square of side 1. */
export const special = d => ({30: {opp: '1', adj: '√3', hyp: '2'}, 45: {opp: '1', adj: '1', hyp: '√2'}, 60: {opp: '√3', adj: '1', hyp: '2'}})[d];

/** Three significant figures, keeping the last zero: 4.7 → 4.70. */
export function sf3(x) { const v = sig(x, 3); if (!v) return '0'; const dp = max(0, 2 - floor(Math.log10(abs(v)) + 1e-12)); return abs(v).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}); }
export const neat = x => abs(x - round(x, 2)) < 1e-9;
/** A length for the page: exact when it has 2 decimal places or fewer, otherwise 3 significant figures. */
export const len = x => neat(x) ? show(x, 2) : sf3(x);
/** One decimal place, keeping a last zero when the angle was rounded: 42.03 → 42.0. */
export const deg = x => abs(x - Math.round(x)) < 1e-6 ? show(x, 0) : show(x, 1) + (Number.isInteger(round(x, 1)) ? '.0' : '');
/** A calculator value cut off after 4 decimal figures, with … to show that it goes on. */
export function mid(x) { if (neat(x)) return show(x, 2); const dp = max(0, 3 - floor(Math.log10(abs(x)) + 1e-12)), f = 10 ** dp; return (Math.trunc(x * f) / f).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp}) + '…'; }
/** Turns a point about the origin by t degrees. */
export const spin = ([x, y], t) => t ? [x * Math.cos(t * RAD) - y * Math.sin(t * RAD), x * Math.sin(t * RAD) + y * Math.cos(t * RAD)] : [x, y];

const n = x => show(x, 4), done = (x, u) => `${len(x)} ${u}${neat(x) ? '' : ' (3 s.f.)'}`;
/** The full worked solution for any settings of the lab. */
export function working(S) {
  const q = question(S), {f, unit: u} = q, [t, b] = RATIO[f];
  if (S.mode === 'exact') { const e = exact(f, q.angle), s = special(q.angle), x = exact(f, q.angle, q.v), raw = `${s[t]}/${s[b]}`; return [
    {do: q.angle === 45 ? 'Draw a square with sides of 1 and cut it in half along its diagonal.' : 'Draw an equilateral triangle with sides of 2 and cut it in half.', maths: q.angle === 45 ? 'diagonal = √(1² + 1²) = √2' : 'height = √(2² − 1²) = √3', why: q.angle === 45 ? 'Each half has angles of 45°, 45° and 90°.' : 'Each half has angles of 30°, 60° and 90°.'},
    {do: `Label the sides from the ${q.angle}° angle.`, maths: `opposite = ${s.opp}\nadjacent = ${s.adj}\nhypotenuse = ${s.hyp}`}, {do: `Use ${WORD[f]}: ${f} is ${NAME[t]} over ${NAME[b]}.`, maths: `${f} ${q.angle}° = ${NAME[t]} ÷ ${NAME[b]} = ${raw}${raw === e ? '' : ` = ${e}`}`, why: raw.endsWith('√2') ? 'Multiply top and bottom by √2 to clear the root from underneath.' : raw === '1/√3' ? 'Multiply top and bottom by √3 to clear the root from underneath.' : ''},
    {do: `Now use it. The ${b === 'hyp' ? 'hypotenuse' : `${NAME[b]} side`} is ${n(q.v)} ${u} and x is the ${NAME[t]} side.`, maths: `x = ${n(q.v)} × ${e}\nx = ${x} ${u}`, why: x.includes('√') ? `Leave the root in the answer. That is what “exact” means. As a decimal it is about ${sf3(q.x)} ${u}.` : ''}]; }
  if (S.mode === 'angle') return [{do: 'Label the two sides you know, looking from the angle θ.', maths: `${NAME[t]} = ${n(q.top)} ${u}\n${NAME[b]} = ${n(q.bot)} ${u}`, why: 'The hypotenuse is opposite the right angle. The opposite side does not touch θ.'}, {do: `Choose the ratio that uses those two sides: ${WORD[f]}.`, maths: `${f} θ = ${NAME[t]} ÷ ${NAME[b]}`}, {do: 'Put the numbers in.', maths: `${f} θ = ${n(q.top)} ÷ ${n(q.bot)}${neat(q.top / q.bot) ? ` = ${show(q.top / q.bot, 2)}` : ''}`}, {do: `Use ${f}⁻¹ to go back from the ratio to the angle.`, maths: `θ = ${f}⁻¹(${n(q.top)} ÷ ${n(q.bot)})`, why: `On most calculators, press SHIFT or 2nd and then ${f}. Check that it is set to degrees.`}, {do: 'Work it out and round at the end.', maths: `θ = ${deg(q.angle)}°${abs(q.angle - Math.round(q.angle)) < 1e-6 ? '' : ' (1 d.p.)'}`}];
  const at = q.is ? k => `${NAME[k]} = ${q.is[k]}` : k => NAME[k], first = {do: `Label the sides, looking from the ${n(q.angle)}° angle.`, maths: `you know: ${at(q.known)}, ${n(q.v)} ${u}\nyou want: ${at(q.want)}, x`, why: S.mode === 'scene' && S.scene === 'boat' ? 'The angle of depression is measured down from the horizontal. The angle at the boat is the same size, because they are alternate angles.' : S.mode === 'scene' && S.scene === 'ship' ? 'A bearing is measured clockwise from north, so the side that touches the angle is the distance north.' : 'The hypotenuse is opposite the right angle. The opposite side does not touch the angle.'};
  const out = [first, {do: `Choose the ratio that uses those two sides: ${WORD[f]}.`, maths: `${f} ${n(q.angle)}° = ${NAME[t]} ÷ ${NAME[b]}`}]; if (q.onTop) out.push({do: 'Put the numbers in. x is on top.', maths: `${f} ${n(q.angle)}° = x ÷ ${n(q.v)}`}, {do: `Multiply both sides by ${n(q.v)}.`, maths: `x = ${n(q.v)} × ${f} ${n(q.angle)}°`, why: 'When x is on top, multiply.'}); else out.push({do: 'Put the numbers in. x is underneath.', maths: `${f} ${n(q.angle)}° = ${n(q.v)} ÷ x`}, {do: `Multiply both sides by x, then divide both sides by ${f} ${n(q.angle)}°.`, maths: `x × ${f} ${n(q.angle)}° = ${n(q.v)}\nx = ${n(q.v)} ÷ ${f} ${n(q.angle)}°`, why: 'When x is underneath, x and the ratio swap places.'});
  out.push({do: q.add ? 'Work it out. Keep all the figures for the next step.' : 'Work it out and round at the end.', maths: neat(q.x) ? `x = ${n(q.x)} ${u}` : `x = ${mid(q.x)}${q.add ? '' : `\nx = ${done(q.x, u)}`}`, why: q.want === 'hyp' ? 'Check: the hypotenuse must be the longest side.' : ''}); if (q.add) out.push({do: 'Add the height of your eye, because you measured the angle from there.', maths: `height = ${mid(q.x)} + ${n(q.add)}\nheight = ${done(q.x + q.add, u)}`}); return out; }
