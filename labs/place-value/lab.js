import {lab, canvas, draggable, handle, tag, text, animate, C, calm, show as neg, inside as br} from '../../kit/kit.js';
import {COLS, digits, at, shifted, words, groups, rounding, moves, sign, shiftOf, chosen} from './model.js';
import {checks, practice} from './practice.js';
const GROUP = p => p < 0 ? ['parts of 1', '#e6ebf2'] : p < 3 ? ['ones', C.blueSoft] : p < 6 ? ['thousands', C.amberSoft] : p < 9 ? ['millions', C.orangeSoft] : ['billions', '#e6ebf2'];
/** Results are hidden while a student works. `blank` also hides the drawing of the answer, which stays when the model itself is being set. */
let picture = ''; const say = t => { picture = t; cv.describe(api.hushed ? 'The picture is part hidden while you work.' : t); };
const hidden = () => api.hushed, blank = () => api.hushed && !api.asking;
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
const colName = p => COLS[p][1], span = S => Math.abs(shiftOf(S));
let cv, api, stop = null, slid = 0, go = 1, view = null, held = null, G = {};
const mid = {align: 'center', base: 'middle'};
const fitted = (ctx, s, max, size, bold = 1) => { ctx.font = `${bold ? 700 : 400} ${size}px Lexend, Verdana, sans-serif`; const w = ctx.measureText(s).width; return w > max ? Math.max(12, Math.floor(size * max / w)) : size; };
const rect = (ctx, x, y, w, h, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
const arrow = (ctx, x, y, ang, color, s = 9) => { ctx.fillStyle = color; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s, -s * .55); ctx.lineTo(-s, s * .55); ctx.fill(); ctx.restore(); };
const stroke = (ctx, color, lw, f) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); f(); ctx.stroke(); };

/* Columns: the number on top, then either the value of one digit or the number after the move. */
const layout = (w, S) => { const k = shiftOf(S), len = String(S.n).length, hi = Math.max(6, len - 1, len - 1 + k), lo = Math.min(0, k), n = hi - lo + 1, cell = Math.min(104, (w - 16) / n), x0 = (w - cell * n) / 2; return {hi, lo, n, cell, len, x: p => x0 + (hi - p + .5) * cell}; };
function drawColumns(ctx, w, h, S) {
  const L = layout(w, S), k = shiftOf(S), {hi, lo, cell, x} = L, top = 8, rh = w < 500 ? 44 : 52, r1 = top + (S.tens ? 78 : 56), r2 = r1 + rh + 62, size = Math.min(30, cell * .72), D = digits(S.n), c = chosen(S), half = cell / 2;
  G = {...L, r1, r2, rh, k};
  for (let p = hi; p >= lo; p--) { ctx.fillStyle = GROUP(p)[1]; ctx.fillRect(x(p) - half - .5, top, cell + 1, r2 + rh - top); }
  for (let p = hi, a = hi; p >= lo; p--) { ctx.font = '400 12px Lexend, Verdana, sans-serif'; if (p === lo || GROUP(p - 1)[0] !== GROUP(p)[0]) { const s = GROUP(p)[0]; text(ctx, s, Math.max(8 + ctx.measureText(s).width / 2, (x(a) + x(p)) / 2), top + 14, {size: 12, ...mid, color: C.mute}); a = p - 1; } }
  for (let p = hi; p >= lo; p--) { text(ctx, COLS[p][0], x(p), top + 38, {size: cell < 34 ? 12 : 15, bold: 1, ...mid}); if (S.tens && p < hi) { const m = x(p) - half, y = top + 60; stroke(ctx, C.mute, 1.5, () => ctx.arc(m, y + 9, Math.min(17, cell * .4), Math.PI * 1.15, Math.PI * 1.85)); arrow(ctx, m - Math.min(17, cell * .4) * .9, y + 2, 2.2, C.mute, 6); text(ctx, '×10', m, y + 9, {size: 12, ...mid, color: C.mute}); } }
  ctx.fillStyle = '#fff'; for (const y of [r1, r2]) ctx.fillRect(x(hi) - half, y, cell * L.n, rh);
  for (let p = hi; p >= lo; p--) for (const y of [r1, r2]) { ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(x(p) - half, y, cell, rh); }
  if (lo < 0) for (const y of [r1, r2]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x(0) + half, y + rh - 9, 3.5, 0, 7); ctx.fill(); }
  const mark = (px, y) => rect(ctx, px - half + 2, y + 2, cell - 4, rh - 4, C.amberSoft, C.amber, 2.5);
  mark(x(c.p), r1); for (const q of D) text(ctx, q.d, x(q.p), r1 + rh / 2 + 1, {size, bold: 1, ...mid});
  const from = x(c.p), y0 = r1 + rh, yt = r2;
  if (!k) { // the value of one digit: the digit, then a zero in every column to its right
    stroke(ctx, C.orange, 3, () => { ctx.moveTo(from, y0 + 4); ctx.lineTo(from, yt - 9); }); arrow(ctx, from, yt - 3, Math.PI / 2, C.orange); mark(from, r2);
    text(ctx, hidden() ? '?' : c.d, from, r2 + rh / 2 + 1, {size, bold: 1, ...mid}); if (c.d && !hidden()) for (let p = c.p - 1; p >= 0; p--) text(ctx, '0', x(p), r2 + rh / 2 + 1, {size, ...mid, color: C.orange});
    tag(ctx, c.d ? `value of the ${c.d}: ${hidden() ? '?' : at(c.d, c.p)}` : 'this 0 holds the place', from, (y0 + yt) / 2, {size: 14, color: C.orange});
  } else if (blank()) text(ctx, '?', w / 2, r2 + rh / 2 + 1, {size, bold: 1, ...mid, color: C.orange});
  else {
    const to = Math.min(x(lo) , Math.max(x(hi), x(c.p + slid))), my = (y0 + yt) / 2;
    stroke(ctx, C.orange, 3, () => { ctx.moveTo(from, y0 + 4); ctx.bezierCurveTo(from, my + 8, to, my - 8, to, yt - 9); }); arrow(ctx, to, yt - 3, Math.PI / 2, C.orange); mark(to, r2);
    const done = Math.abs(slid - k) < .01, tail = D.length - [...D].reverse().findIndex(q => q.d) - 1; // digits after `tail` are zeros at the end
    D.forEach((q, i) => { const spare = done && q.p + k < 0 && i > tail; if (!spare) text(ctx, q.d, x(q.p + slid), r2 + rh / 2 + 1, {size, bold: 1, ...mid}); });
    if (done && !hidden()) { if (k > 0) for (let p = 0; p < k; p++) text(ctx, '0', x(p), r2 + rh / 2 + 1, {size, bold: 1, ...mid, color: C.orange}); else for (let p = D[0].p + k + 1; p <= 0; p++) text(ctx, '0', x(p), r2 + rh / 2 + 1, {size, bold: 1, ...mid, color: C.orange}); }
    if (!hidden()) tag(ctx, `${k > 0 ? '×' : '÷'} ${neg(10 ** Math.abs(k))}: ${plural(Math.abs(k), 'column')} ${k > 0 ? 'left' : 'right'}`, (from + to) / 2, my, {size: 14, color: C.orange});
  }
  let y = r2 + rh + 26;
  if (k) { const s = `${neg(S.n)} ${k > 0 ? '×' : '÷'} ${neg(+S.by)} = ${hidden() ? '?' : shifted(S.n, k)}`; text(ctx, s, w / 2, y + 2, {size: fitted(ctx, s, w - 24, 22), bold: 1, ...mid}); const was = c.d ? `The ${c.d} was worth ${at(c.d, c.p)}. Now it is worth ${at(c.d, c.p + k)}.` : 'This 0 still holds a place.', tip = 'Drag the digits sideways to try another move.';
    if (!hidden()) text(ctx, was, w / 2, y + 30, {size: fitted(ctx, was, w - 24, 15, 0), ...mid}); text(ctx, tip, w / 2, y + 60, {size: fitted(ctx, tip, w - 24, 14, 0), ...mid, color: C.mute}); return; }
  if (hidden()) return text(ctx, 'The words are hidden while you work.', 12, y, {size: 14, color: C.mute});
  const g = groups(S.n), wide = 24; text(ctx, 'Say it one group at a time:', 12, y, {size: 14, color: C.mute}); y += 24;
  g.forEach((q, i) => { const last = g[g.length - 1], and = g.length > 1 && !last.name && last.value < 100, s = (and && q === last ? 'and ' : '') + words(q.value * ({million: 1e6, thousand: 1e3}[q.name] || 1)) + (i < g.length - (and ? 2 : 1) ? ',' : ''); ctx.fillStyle = GROUP({million: 6, thousand: 3}[q.name] || 0)[1]; ctx.fillRect(12, y - 13, 14, 16); ctx.strokeStyle = C.mute; ctx.lineWidth = 1; ctx.strokeRect(12.5, y - 12.5, 13, 15); text(ctx, s, 12 + wide, y, {size: fitted(ctx, s, w - wide - 24, 16), bold: 1}); y += 24; });
}

/* Rounding: a line that zooms in on the two multiples either side. */
const STEPS = [10, 100, 1e3, 1e4, 1e5, 1e6], aim = S => { const r = rounding(S.n, +S.to), s = +S.to; return {a: r.low - .13 * s, b: r.high + .13 * s}; };
function drawRound(ctx, w, h, S) {
  const step = +S.to, r = rounding(S.n, step), l = 16, R = w - 16, v = view || aim(S), sx = n => l + (n - v.a) / (v.b - v.a) * (R - l), strip = n => l + 8 + n / 1.1e7 * (R - l - 16), y0 = 36, y1 = 156, clip = x => Math.max(l, Math.min(R, x));
  G = {sx, y1, ux: x => v.a + (x - l) / (R - l) * (v.b - v.a)};
  ctx.fillStyle = '#eef2f8'; ctx.beginPath(); ctx.moveTo(strip(S.n), y0); ctx.lineTo(R, y1 - 34); ctx.lineTo(l, y1 - 34); ctx.fill();
  stroke(ctx, C.ink, 2, () => { ctx.moveTo(l, y0); ctx.lineTo(R, y0); }); for (let i = 0; i <= 11; i++) stroke(ctx, C.ink, 1.5, () => { ctx.moveTo(strip(i * 1e6), y0 - 5); ctx.lineTo(strip(i * 1e6), y0 + 5); });
  text(ctx, '0', strip(0), y0 - 12, {size: 12, color: C.mute, align: 'center'}); text(ctx, '10,000,000', strip(1e7), y0 - 12, {size: 12, color: C.mute, align: 'center'}); if (w > 420) text(ctx, '5,000,000', strip(5e6), y0 - 12, {size: 12, color: C.mute, align: 'center'}); ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(strip(S.n), y0, 6, 0, 7); ctx.fill();
  const [xl, xm, xh] = [sx(r.low), sx(r.half), sx(r.high)], ready = xm - xl > 90;
  ctx.fillStyle = '#fff'; ctx.fillRect(l, y1 - 34, R - l, 34); ctx.fillStyle = C.blueSoft; ctx.fillRect(clip(xl), y1 - 34, clip(xm) - clip(xl), 34); ctx.fillStyle = C.orangeSoft; ctx.fillRect(clip(xm), y1 - 34, clip(xh) - clip(xm), 34);
  if (ready) { text(ctx, 'goes down', (xl + xm) / 2, y1 - 23, {size: 13, ...mid}); text(ctx, 'goes up', (xm + xh) / 2, y1 - 23, {size: 13, ...mid}); }
  stroke(ctx, C.ink, 2.5, () => { ctx.moveTo(l, y1); ctx.lineTo(R, y1); });
  for (let i = Math.ceil(v.a / (step / 10)); i <= v.b / (step / 10); i++) if ((step / 10) / (v.b - v.a) * (R - l) > 4) stroke(ctx, C.ink, 1.25, () => { const x = sx(i * step / 10), big = i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6; ctx.moveTo(x, y1); ctx.lineTo(x, y1 + big); });
  if (ready) for (const [n, x, win] of [[r.low, xl, !r.up], [r.high, xh, r.up]]) tag(ctx, blank() ? '?' : neg(n), x, y1 + 30, {size: 14, color: hidden() ? C.ink : win ? '#fff' : C.ink, bg: win && !hidden() ? C.ok : '#fff'});
  if (ready) { text(ctx, blank() ? '?' : neg(r.half), xm, y1 + 30, {size: 13, ...mid, color: C.mute}); text(ctx, 'halfway', xm, y1 + 47, {size: 13, ...mid, color: C.mute}); }
  const xn = sx(S.n), yb = y1 + 66;
  if (ready && !hidden()) { ctx.fillStyle = C.blue; ctx.fillRect(xl, yb, Math.max(0, xn - xl), 8); ctx.fillStyle = C.orange; ctx.fillRect(xn, yb, xh - xn, 8);
    text(ctx, `${neg(r.down)} away`, xl - 6, yb + 26, {size: 14, bold: !r.up, color: C.blue}); text(ctx, `${neg(r.rise)} away`, xh + 6, yb + 26, {size: 14, bold: r.up, color: C.orange, align: 'right'}); }
  handle(ctx, xn, y1, C.blue, 9); tag(ctx, neg(S.n), xn, y1 - 50, {size: 16});
  // the digit rule
  const A = String(S.n), B = String(r.result), len = Math.max(A.length, B.length, r.p + 1), cell = Math.min(40, (w - 24) / len), x0 = (w - cell * len) / 2, ya = yb + 48, yz = ya + 74, ch = 36, X = p => x0 + (len - p - .5) * cell;
  for (let p = len - 1; p >= 0; p--) { const a = A[A.length - 1 - p], b = B[B.length - 1 - p], x = X(p);
    if (p === r.p) rect(ctx, x - cell / 2 + 5, ya, cell - 10, ch, C.blueSoft, C.blue, 2.5); if (p === r.p - 1) rect(ctx, x - cell / 2 + 5, ya, cell - 10, ch, C.orangeSoft, C.orange, 2.5); if (p >= r.p && a !== b && b && !hidden()) rect(ctx, x - cell / 2 + 5, yz, cell - 10, ch, C.blueSoft, C.blue, 2.5);
    if (a || p <= r.p) text(ctx, a || '0', x, ya + ch / 2 + 1, {size: 23, bold: !!a, ...mid, color: a ? C.ink : C.mute}); if (hidden() ? a : b || (p <= r.p && r.result === 0)) text(ctx, hidden() ? '?' : b || '0', x, yz + ch / 2 + 1, {size: 23, bold: 1, ...mid, color: p < r.p ? C.mute : C.ink});
    if (p && p % 3 === 0) { if (a) text(ctx, ',', x + cell / 2, ya + ch / 2 + 9, {size: 18, align: 'center'}); if (b && !hidden()) text(ctx, ',', x + cell / 2, yz + ch / 2 + 9, {size: 18, align: 'center'}); } }
  if (w > 620) { text(ctx, 'your number', x0 - 16, ya + ch / 2 + 1, {size: 14, color: C.mute, align: 'right', base: 'middle'}); text(ctx, 'rounded', x0 - 16, yz + ch / 2 + 1, {size: 14, color: C.mute, align: 'right', base: 'middle'}); }
  const s = hidden() ? 'Is the orange digit 5 or more?' : `next digit is ${r.next}, so ${r.up ? 'round up' : 'leave it'}`; text(ctx, s, w / 2, ya + ch + 20, {size: fitted(ctx, s, w - 24, 15), bold: 1, ...mid, color: C.orange});
}

/* Below zero: a line or a thermometer, with the move split at zero. */
const ends = S => S.job === 'change' ? [S.a, S.a + S.d] : [S.a, S.b], unit = S => S.look === 'therm' ? ' °C' : '';
const headline = S => { const [a, b] = ends(S); return S.job === 'compare' ? `${neg(a)} ${hidden() ? '?' : sign(a, b)} ${neg(b)}` : `${neg(a)} ${S.d < 0 ? '−' : '+'} ${Math.abs(S.d)} = ${hidden() ? '?' : neg(b)}`; };
function drawNegative(ctx, w, h, S) {
  const [a, b] = ends(S), T = S.look === 'therm', total = Math.abs(b - a), step = blank() ? 0 : go, gone = step * total, legs = moves(a, b), now = a + Math.sign(b - a) * gone, change = S.job === 'change';
  text(ctx, step < 1 ? headline(S).replace(/= .*/, '= ?') : headline(S), w / 2, 30, {size: 26, bold: 1, ...mid});
  const place = T ? (() => { const x = Math.max(108, w * .34), sy = v => 72 + (20 - v) / 40 * (h - 142); return {at: v => [x, sy(v)], inv: (x, y) => 20 - (y - 72) / (h - 142) * 40, px: (h - 142) / 40}; })() : (() => { const y = h * .56, sx = v => 24 + (v + 20) / 40 * (w - 48); return {at: v => [sx(v), y], inv: x => (x - 24) / (w - 48) * 40 - 20, px: (w - 48) / 40}; })();
  G = {place, a, b}; const P = place.at, [ox, oy] = P(0);
  if (T) { const y20 = P(20)[1], yl = P(-20)[1]; rect(ctx, ox - 11, y20 - 14, 22, yl - y20 + 30, '#fff', C.ink, 2); ctx.beginPath(); ctx.arc(ox, yl + 26, 20, 0, 7); ctx.fillStyle = now < 0 ? C.blue : C.orange; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = now < 0 ? C.blue : C.orange; ctx.fillRect(ox - 7, P(now)[1], 14, yl + 14 - P(now)[1]);
    for (let v = -20; v <= 20; v++) { const y = P(v)[1], big = v % 5 === 0; stroke(ctx, C.ink, v ? 1 : 2.5, () => { ctx.moveTo(ox - 11, y); ctx.lineTo(ox - (big ? 22 : 16), y); }); if (big) text(ctx, neg(v), ox - 27, y, {size: 13, bold: !v, align: 'right', base: 'middle'}); }
    for (const [v, s] of [[0, 'water freezes at 0 °C'], ...(w > 560 ? [[-18, 'home freezer, about −18 °C'], [4, 'fridge, about 4 °C'], [19, 'warm room, about 19 °C']] : [])]) { const y = P(v)[1]; ctx.setLineDash([4, 4]); stroke(ctx, C.mute, 1, () => { ctx.moveTo(ox + 11, y); ctx.lineTo(w - 12, y); }); ctx.setLineDash([]); text(ctx, s, w - 12, v || b < 0 ? y - 7 : y + 17, {size: 13, color: C.mute, align: 'right'}); } }
  else { ctx.fillStyle = C.blueSoft; ctx.fillRect(P(-20)[0], oy - 8, ox - P(-20)[0], 16); ctx.fillStyle = C.orangeSoft; ctx.fillRect(ox, oy - 8, P(20)[0] - ox, 16); stroke(ctx, C.ink, 2.5, () => { ctx.moveTo(10, oy); ctx.lineTo(w - 10, oy); }); arrow(ctx, 6, oy, Math.PI, C.ink); arrow(ctx, w - 6, oy, 0, C.ink);
    const gap = w < 620 ? 5 : 2; for (let v = -20; v <= 20; v++) { const x = P(v)[0], big = v % gap === 0; stroke(ctx, C.ink, v ? 1 : 3, () => { ctx.moveTo(x, oy - (v ? 5 : 12)); ctx.lineTo(x, oy + (big ? 10 : 5)); }); if (big) text(ctx, neg(v), x, oy + 22, {size: 13, bold: !v, ...mid}); }
    text(ctx, '← smaller', 12, h - 14, {size: 13, color: C.blue, bold: 1}); text(ctx, 'greater →', w - 12, h - 14, {size: 13, color: C.orange, bold: 1, align: 'right'}); }
  let used = 0; const tags = [];
  for (const m of legs) { const len = Math.abs(m.to - m.from), f = Math.min(1, Math.max(0, (gone - used) / len)); used += len; if (!f) continue; const [x0, y0] = P(m.from), [x1, y1] = P(m.from + (m.to - m.from) * f), color = (m.from + m.to) < 0 ? C.blue : C.orange, bow = Math.min(T ? 72 : 110, 26 + len * place.px * .35);
    const c = T ? [x0 + 12 + bow * 1.35, (y0 + y1) / 2] : [(x0 + x1) / 2, y0 - 12 - bow * 1.35], s = T ? [x0 + 14, y0] : [x0, y0 - 14], e = T ? [x1 + 14, y1] : [x1, y1 - 14];
    stroke(ctx, color, 3, () => { ctx.moveTo(...s); ctx.quadraticCurveTo(...c, ...e); }); arrow(ctx, ...e, Math.atan2(e[1] - c[1], e[0] - c[0]), color, 10); if (f === 1) tags.push([String(len), .5 * c[0] + .25 * (s[0] + e[0]) + (T ? 16 : 0), .5 * c[1] + .25 * (s[1] + e[1]) - (T ? 0 : 15), color]); }
  if (tags.length === 2) { const i = T ? 2 : 1, d = tags[1][i] - tags[0][i], need = T ? 30 : 36; if (Math.abs(d) < need) { const push = (need - Math.abs(d)) / 2 * Math.sign(d); tags[0][i] -= push; tags[1][i] += push; } }
  for (const [s, x, y, color] of tags) tag(ctx, s, x, y, {size: 17, color});
  const [ax, ay] = P(a), [bx, by] = P(b), name = [change ? 'start' : 'A', change ? 'end' : 'B'];
  if (T) { tag(ctx, `${name[0]} ${neg(a)}`, Math.max(34, ox - 92), ay, {size: 13, color: C.blue}); if (step === 1 || !change) tag(ctx, `${name[1]} ${neg(b)} °C`, Math.min(w - 54, ox + 190), b < 0 ? Math.max(by, oy + 16) : Math.min(by, oy - 16), {size: 15, color: C.orange}); } else { tag(ctx, `${name[0]} ${neg(a)}`, ax, oy + 44, {size: 14, color: C.blue}); if (step === 1 || !change) tag(ctx, `${name[1]} ${neg(b)}`, bx, oy + 72, {size: 14, color: C.orange}); }
  handle(ctx, ax, ay, C.blue, 9); if (step === 1 || !change) handle(ctx, bx, by, C.orange, 9); else if (!hidden()) handle(ctx, ...P(now), C.orange, 9);
}

const draw = (ctx, w, h) => ({columns: drawColumns, round: drawRound, negative: drawNegative})[api.S.mode](ctx, w, h, api.S);
const tall = w => { const S = api.S; return S.mode === 'columns' ? (w < 500 ? 358 : 372) + (S.tens ? 0 : -22) : S.mode === 'round' ? 394 : S.look === 'therm' ? 470 : 300; };
function run(sec, f) { stop?.(); let t = 0; if (calm) { f(1); cv.redraw(); return; } f(0); stop = animate(dt => { t = Math.min(1, t + dt / sec); f(t); cv.redraw(); return t < 1; }); }
const ease = t => t * t * (3 - 2 * t);
function play() { const S = api.S, k = shiftOf(S);
  if (S.mode === 'columns') return run(.5 + .3 * Math.abs(k), t => { slid = k * ease(t); });
  if (S.mode === 'negative') return run(Math.min(3, .5 + Math.abs(ends(S)[1] - ends(S)[0]) * .16), t => { go = t; });
  const to = aim(S), from = {a: -2e5, b: 1.12e7}, f0 = (S.n - from.a) / (from.b - from.a), f1 = (S.n - to.a) / (to.b - to.a); run(1.5, t => { const e = ease(t), w = (from.b - from.a) * ((to.b - to.a) / (from.b - from.a)) ** e, f = f0 + (f1 - f0) * e; view = t === 1 ? null : {a: S.n - f * w, b: S.n + (1 - f) * w}; }); }

const list = a => a.join(' + ');
function workColumns(S) {
  const D = digits(S.n), c = chosen(S), k = shiftOf(S), g = groups(S.n), n = neg(S.n), sz = Math.abs(k), res = shifted(S.n, k), parts = D.filter(q => q.d).map(q => at(q.d, q.p));
  if (!k) return [{do: 'Find the column of the digit you chose.', maths: `${n}\nThe ${c.d} is in the ${colName(c.p)} column.`, why: 'Count the columns from the right: units, tens, hundreds, thousands and so on. Each one is 10 times the one on its right.'},
    c.d ? {do: 'Multiply the digit by the value of its column.', maths: `${c.d} × ${neg(10 ** c.p)} = ${at(c.d, c.p)}`} : {do: 'This digit is 0, so its value is 0. It still matters.', maths: `0 × ${neg(10 ** c.p)} = 0`, why: 'The 0 is a place holder. Without it, every digit on its left would slide into the wrong column.'},
    {do: 'To read the number, split it into groups of three digits from the right.', maths: g.map(q => `${q.value}${q.name ? ' ' + q.name : ''}`).join(' | ')}, {do: 'Say each group, then its name.', maths: words(S.n)},
    {do: 'Check: the values of all the digits add up to the number.', maths: `${list(parts)} = ${n}`}];
  const gone = k < 0 && S.n % 10 ** sz === 0;
  return [{do: 'Write the number in its columns.', maths: `${n}\nThe first digit, ${D[0].d}, is in the ${colName(D[0].p)} column.`}, {do: `Count the zeros in ${neg(+S.by)}. That is how many columns the digits move.`, maths: `${neg(+S.by)} has ${plural(sz, 'zero')}, so move ${plural(sz, 'column')} to the ${k > 0 ? 'left' : 'right'}.`, why: k > 0 ? 'Multiplying makes the number bigger, so every digit moves left. One column is × 10.' : 'Dividing makes the number smaller, so every digit moves right. One column is ÷ 10.'},
    {do: 'Move every digit the same number of columns.', maths: `${D[0].d}: ${colName(D[0].p)} → ${colName(D[0].p + k)}${D.length > 1 ? `\n${D[D.length - 1].d}: units → ${colName(k)}` : ''}`}, k > 0 ? {do: 'Fill the empty columns on the right with zeros.', maths: `${n} × ${neg(+S.by)} = ${res}`, why: 'The zeros are place holders. They keep the other digits in their new columns.'} : {do: gone ? 'The zeros that go past the decimal point are not needed.' : 'Digits that go past the units are parts of 1, so put in the decimal point.', maths: `${n} ÷ ${neg(+S.by)} = ${res}`, why: gone ? null : S.n < 10 ** sz ? 'A 0 in the units column shows that there are no whole ones.' : S.n % 10 === 0 ? 'A zero at the very end of the decimal part is not needed.' : null},
    {do: `Check by going back: ${k > 0 ? 'divide' : 'multiply'} by ${neg(+S.by)}.`, maths: `${res} ${k > 0 ? '÷' : '×'} ${neg(+S.by)} = ${n}`}];
}
function workRound(S) {
  const step = +S.to, r = rounding(S.n, step), n = neg(S.n), col = colName(r.p), missing = String(S.n).length <= r.p, nines = r.carry && Math.floor(S.n / step / 10) % 10 === 9;
  return [{do: `Find the ${col} digit. This is the rounding digit.`, maths: missing ? `${n} has no ${col}, so write a 0 there.` : `${n} has ${r.digit} in the ${col} column.`}, {do: 'Look at the next digit to the right. It decides.', maths: `next digit = ${r.next}`, why: r.next === 5 && S.n === r.half ? 'The number is exactly halfway. Everyone has agreed that halfway goes up.' : r.up ? 'It is 5 or more, so round up.' : 'It is 4 or less, so the rounding digit stays the same.'},
    r.carry ? {do: `Add 1 to the ${r.digit}. That makes 10, so write 0 and carry 1 to the left.`, maths: `9 + 1 = 10`, why: nines ? 'The digit on the left is also a 9, so it becomes 0 and the 1 carries on again.' : 'This is just like carrying when you add in columns.'} : {do: r.up ? 'Add 1 to the rounding digit.' : 'Leave the rounding digit alone.', maths: r.up ? `${r.digit} + 1 = ${r.digit + 1}` : `${r.digit} stays ${r.digit}`},
    {do: 'Turn every digit to the right into a zero.', maths: r.exact ? `${n} to the nearest ${neg(step)} is ${neg(r.result)}` : `${n} ≈ ${neg(r.result)} to the nearest ${neg(step)}`, why: r.exact ? 'They are zeros already.' : '≈ means “is roughly equal to”.'},
    {do: 'Check with the number line.', maths: r.exact ? `${n} is already a multiple of ${neg(step)}, so it does not move.` : `${neg(r.low)} is ${neg(r.down)} away\n${neg(r.high)} is ${neg(r.rise)} away`, why: r.exact ? null : r.down === r.rise ? 'The distances are equal, so the halfway rule decides.' : 'The answer is the multiple that is closer.'}];
}
function workNegative(S) {
  const [a, b] = ends(S), u = unit(S), A = neg(a), B = neg(b), m = moves(a, b), dif = Math.abs(a - b);
  if (S.job === 'compare') { if (a === b) return [{do: 'Mark both numbers on the line.', maths: `A = ${A}${u}   B = ${B}${u}`}, {do: 'They are in the same place, so they are equal.', maths: `${A} = ${B}\ndifference = 0`}];
    return [{do: 'Mark both numbers on the line.', maths: `A = ${A}${u}   B = ${B}${u}`}, {do: S.look === 'therm' ? 'The lower number is smaller.' : 'The number further left is smaller.', maths: `${A} ${sign(a, b)} ${B}`, why: a < 0 && b < 0 ? 'Below zero, the bigger digit means further from zero, so the number is smaller.' : Math.sign(a) !== Math.sign(b) && a && b ? 'A negative number is always smaller than a positive one.' : `The open end of the ${sign(a, b)} sign faces the greater number.`},
      m.length === 2 ? {do: 'Find the difference by counting through zero.', maths: `${neg(m[0].from)} to 0 is ${Math.abs(m[0].from)}\n0 to ${neg(m[1].to)} is ${Math.abs(m[1].to)}`} : {do: 'Both are on the same side of zero, so take the smaller distance from the bigger one.', maths: `${neg(a)} is ${Math.abs(a)} from zero\n${neg(b)} is ${Math.abs(b)} from zero`}, {do: m.length === 2 ? 'Add the two parts.' : 'Subtract the two distances.', maths: m.length === 2 ? `${Math.abs(a)} + ${Math.abs(b)} = ${dif}${u}` : `${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${dif}${u}`, why: 'A difference is a distance, so it is never negative.'}]; }
  const up = S.d > 0, size = Math.abs(S.d); if (!S.d) return [{do: 'A change of 0 leaves you where you started.', maths: `${A} + 0 = ${A}`}];
  const first = {do: `Start at ${A}${u} and decide which way to move.`, maths: `${A} ${up ? '+' : '−'} ${size}`, why: up ? 'Adding means moving right on a line, or up on a thermometer.' : 'Subtracting means moving left on a line, or down on a thermometer.'}, last = {do: 'Write the calculation, then check it by going back.', maths: `${A} ${up ? '+' : '−'} ${size} = ${B}\n${B} ${up ? '−' : '+'} ${size} = ${A}`};
  if (m.length === 2) return [first, {do: 'Move to zero first.', maths: `${A} to 0 uses ${Math.abs(a)}`}, {do: 'Find how much of the move is left.', maths: `${size} − ${Math.abs(a)} = ${Math.abs(b)}`}, {do: 'Move that much past zero.', maths: `end = ${B}${u}`, why: up ? 'You are now above zero.' : 'You are now below zero, so the answer has a minus sign.'}, last];
  return [first, {do: b === 0 ? 'The move takes you exactly to zero.' : a === 0 ? 'You start at zero, so the size of the move tells you where you land.' : 'The move does not cross zero, so you stay on the same side.', maths: a < 0 || b < 0 ? `distance from zero: ${Math.abs(a)} ${Math.abs(b) < Math.abs(a) ? '−' : '+'} ${size} = ${Math.abs(b)}\nend = ${B}${u}` : `${a} ${up ? '+' : '−'} ${size} = ${b}${u}`, why: a < 0 && b < 0 ? (up ? 'You get closer to zero.' : 'You get further from zero.') : null}, last];
}

lab({title: 'Place value, rounding and negatives', level: 'P7 Maths · number',
  lead: 'Slide digits between columns, zoom in to round a number, or walk across zero. Drag the picture or use the controls.',
  cover: {set: {n: 4270600, by: '10', pick: 2}},
  refs: [['written-methods', 'Written methods'], ['number-explorer', 'Number explorer']],
  controls: [
    {id: 'mode', type: 'choice', label: 'Topic', value: 'columns', options: [['columns', 'Columns'], ['round', 'Rounding'], ['negative', 'Below zero']]},
    {id: 'n', type: 'range', label: 'Number', min: 1, max: 10000000, value: 3746052, showIf: S => S.mode !== 'negative'},
    {id: 'pick', type: 'range', label: 'Digit to look at', min: 1, max: S => String(S.n).length, value: 2, help: 'Counting from the left. You can also tap a digit in the picture.', showIf: S => S.mode === 'columns'},
    {id: 'op', type: 'choice', label: 'Multiply or divide', value: 'x', options: [['x', '× multiply'], ['d', '÷ divide']], showIf: S => S.mode === 'columns'},
    {id: 'by', type: 'choice', label: 'by', value: '1', options: [['1', '1'], ['10', '10'], ['100', '100'], ['1000', '1,000']], showIf: S => S.mode === 'columns'},
    {id: 'tens', type: 'check', label: 'Show the × 10 between columns', value: true, more: true, showIf: S => S.mode === 'columns'},
    {id: 'to', type: 'choice', label: 'Round to the nearest', value: '10000', options: STEPS.map(s => [String(s), neg(s)]), showIf: S => S.mode === 'round'},
    {id: 'job', type: 'choice', label: 'What do you want to do?', value: 'change', options: [['change', 'Start and change'], ['compare', 'Compare two']], showIf: S => S.mode === 'negative'},
    {id: 'look', type: 'choice', label: 'Picture', value: 'line', options: [['line', 'Number line'], ['therm', 'Thermometer']], showIf: S => S.mode === 'negative'},
    {id: 'a', type: 'range', label: 'First number (start)', min: -20, max: 20, value: -6, showIf: S => S.mode === 'negative'},
    {id: 'd', type: 'range', label: 'Change', min: S => -20 - S.a, max: S => 20 - S.a, value: 10, help: 'Negative means go down.', showIf: S => S.mode === 'negative' && S.job === 'change'},
    {id: 'b', type: 'range', label: 'Second number', min: -20, max: 20, value: -2, showIf: S => S.mode === 'negative' && S.job === 'compare'}],
  checks, practice,
  presets: [['Multiply by 100', {n: 5830, by: '100', pick: 1}], ['Divide by 1,000', {n: 46250, op: 'd', by: '1000', pick: 1}], ['Zeros that hold a place', {n: 7030400, pick: 2}], ['Round with a carry', {mode: 'round', n: 4997300, to: '10000'}], ['Cross zero', {mode: 'negative', a: 5, d: -12}], ['Compare two negatives', {mode: 'negative', job: 'compare', a: -11, b: -4}]],
  scenarios: [
    {title: 'Song streams', story: 'A song has been streamed 3,748,205 times. The chart page shows streams to the nearest 100,000.', ask: 'Predict what the chart page shows. Then drag the number until the page would change to 3,800,000. What is the smallest number of streams that does it?', set: {mode: 'round', n: 3748205, to: '100000'}},
    {title: 'Two headlines', story: 'A match had 48,973 fans. One website says “about 49,000 fans” and another says “about 50,000 fans”.', ask: 'Both rounded correctly. Change “Round to the nearest” to find out what each website did.', set: {mode: 'round', n: 48973, to: '1000'}},
    {title: 'Winter night in the hills', story: 'At midnight a car park in the Highlands is at −8 °C. By noon it has warmed up by 11 degrees.', ask: 'Predict the temperature at noon, then press Play. If the night had been −12 °C, how big a rise would give the same noon temperature?', set: {mode: 'negative', look: 'therm', a: -8, d: 11}},
    {title: 'Overdrawn', story: 'A bank balance is −£15, so £15 is owed to the bank. Then £20 of birthday money goes in.', ask: 'Find the new balance. How much must go in to reach exactly £0?', set: {mode: 'negative', a: -15, d: 20}},
    {title: 'Metres to kilometres', story: 'A fitness watch says you walked 8,450 metres. There are 1,000 metres in 1 kilometre.', ask: 'Divide by 1,000 to change metres into kilometres. Which column does the 8 land in?', set: {n: 8450, op: 'd', by: '1000', pick: 1}}],
  start(x) { api = x; const {S} = x; cv = canvas(x.view, tall, draw, 'Place value picture'); const btn = x.button('Play the move', play, 'main'); addEventListener('hush', () => { stop?.(); go = 1; view = null; slid = shiftOf(S); btn.disabled = x.hushed; say(picture); }); document.getElementById('n-n').style.width = '7.6rem'; // room for eight digits
    const digitAt = (px, y) => { if (S.mode !== 'columns' || !G.x) return null; const row = y > G.r1 && y < G.r1 + G.rh ? 0 : y > G.r2 && y < G.r2 + G.rh && G.k ? G.k : null; if (row == null) return null; const p = Math.round(G.hi + .5 - (px - (G.x(G.hi) - G.cell / 2)) / G.cell) - row; return p >= 0 && p < G.len ? {p} : null; };
    draggable(cv.c, {grab: (px, y) => { if (S.mode === 'columns') { const d = digitAt(px, y); return d ? {kind: 'digit', x: px, k: G.k, cell: G.cell} : null; } if (S.mode === 'round') return !view && Math.hypot(G.sx(S.n) - px, G.y1 - y) < 30 ? {kind: 'n', ux: G.ux, r: rounding(S.n, +S.to), v: aim(S)} : null;
        const D = v => { const [qx, qy] = G.place.at(v); return Math.hypot(qx - px, qy - y); }, p = D(G.a), q = D(G.b); return Math.min(p, q) > 28 ? null : {kind: p < q ? 'a' : 'b'}; },
      move: (o, px, y) => { if (o.kind === 'digit') { const k = Math.max(-3, Math.min(3, o.k + Math.round((o.x - px) / o.cell))); if (Math.abs(px - o.x) > 6) o.moved = held = true; if (k !== shiftOf(S)) x.set({op: k < 0 ? 'd' : k > 0 ? 'x' : S.op, by: String(10 ** Math.abs(k))}); return; }
        if (o.kind === 'n') { held = true; view = o.v; const grain = Math.max(1, +S.to / 100); return x.set({n: Math.max(1, o.r.low, Math.min(o.r.high - grain, Math.round(o.ux(px) / grain) * grain))}); }
        const v = Math.max(-20, Math.min(20, Math.round(G.place.inv(px, y)))); if (o.kind === 'a') x.set(S.job === 'change' ? {a: v, d: S.a + S.d - v} : {a: v}); else x.set(S.job === 'change' ? {d: v - S.a} : {b: v}); }, drop: () => { view = null; setTimeout(() => { held = null; }); cv.redraw(); }});
    cv.c.addEventListener('click', e => { if (held) return; const r = cv.c.getBoundingClientRect(), d = digitAt(e.clientX - r.left, e.clientY - r.top); if (d) x.set({pick: G.len - d.p}); }); },
  update(x, changed) { const {S} = x, has = (...k) => k.some(q => changed.includes(q)); stop?.(); go = 1; if (!held) view = null; slid = shiftOf(S); if (has('mode', 'look', 'tens')) cv.fit();
    if (S.mode === 'columns' && has('op', 'by') && slid) { if (held) slid = shiftOf(S); else play(); } if (S.mode === 'round' && has('to') && !has('n')) play(); cv.redraw();
    if (S.mode === 'columns') { const c = chosen(S), k = shiftOf(S), res = shifted(S.n, k); x.readouts({Number: neg(S.n), 'Chosen digit is worth': at(c.d, c.p), 'After the move': res, 'Now the digit is worth': at(c.d, c.p + k)});
      x.status(!k ? (c.d ? `The ${c.d} is in the ${colName(c.p)} column, so it is worth ${at(c.d, c.p)}.` : `This 0 shows that there are no ${colName(c.p)}. It holds the place for the digits on its left.`) : `Every digit moved ${plural(Math.abs(k), 'column')} to the ${k > 0 ? 'left' : 'right'}, so the number is ${neg(10 ** Math.abs(k))} times ${k > 0 ? 'bigger' : 'smaller'}.`); say(`Place value columns. ${neg(S.n)}${k ? ` ${k > 0 ? 'times' : 'divided by'} ${neg(+S.by)} is ${res}` : `, ${words(S.n)}`}.`); }
    else if (S.mode === 'round') { const r = rounding(S.n, +S.to); x.readouts({Number: neg(S.n), Rounded: neg(r.result), 'Next digit': r.next, 'Whole numbers that round here': `${neg(r.from)} to ${neg(r.to)}`});
      x.status(r.exact ? `${neg(S.n)} is already a multiple of ${neg(+S.to)}, so rounding leaves it alone.` : r.carry ? 'The rounding digit is 9 and it goes up, so a 1 carries into the next column.' : S.n === r.half ? 'This is exactly halfway, and halfway goes up.' : `${neg(S.n)} is closer to ${neg(r.result)}, so that is the answer.`); say(`Number line from ${neg(r.low)} to ${neg(r.high)}. ${neg(S.n)} rounds to ${neg(r.result)}.`); }
    else { const [a, b] = ends(S), u = unit(S); x.readouts(S.job === 'change' ? {Start: neg(a) + u, Change: `${S.d < 0 ? '−' : '+'}${Math.abs(S.d)}`, End: neg(b) + u} : {Comparison: headline(S), Difference: Math.abs(a - b) + u});
      x.status(S.job === 'compare' ? (a === b ? 'The two numbers are equal.' : `${neg(Math.min(a, b))} is smaller because it is further ${S.look === 'therm' ? 'down' : 'left'}.`) : a * b < 0 ? `It takes ${Math.abs(a)} to reach zero, then ${Math.abs(b)} more. ${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(S.d)}.` : S.d ? `The move stays on one side of zero and ends at ${neg(b)}.` : 'No change, so you stay where you are.'); say(`Number line from −20 to 20. ${headline(S)}.`); } },
  working: S => S.mode === 'columns' ? workColumns(S) : S.mode === 'round' ? workRound(S) : workNegative(S),
  tasks: [
    {q: 'What is the value of the 6 in 3,162,480?', answer: 60000, traps: [[6, 'That is the digit. Its value depends on its column.'], [600000, 'That is one column too far left. Count again from the units.'], [6000, 'That is one column too far right. Count again from the units.']], hint: 'Count the columns from the right: U, T, H, Th, TTh.', why: 'The 6 is in the ten thousands column, and 6 × 10,000 = 60,000.', setup: {n: 3162480, pick: 3}},
    {q: 'Write in digits: nine million, forty thousand and seven.', answer: 9040007, tol: 1e-9, traps: [[9400007, 'That says four hundred thousand. Forty thousand has its 4 in the TTh column.'], [940007, 'That has only six digits. Millions need seven digits, so put in the place-holder zeros.'], [9004007, 'That says four thousand. Forty thousand has its 4 one column further left.'], [9040070, 'That ends in seventy. The 7 is in the units.']], hint: 'Fill the groups of three: millions 9, thousands 040, ones 007.', why: '9 | 040 | 007 gives 9,040,007. The zeros hold the empty columns.', setup: {n: 9040007, pick: 3}},
    {q: 'A number is multiplied by 1,000 and the answer is 7,250,000. What was the number?', answer: 7250, traps: [[7250000000, 'You multiplied again. To go back, divide by 1,000.'], [72500, 'That is only ÷ 100. Count the zeros in 1,000.'], [725, 'That is ÷ 10,000. Count the zeros in 1,000.']], hint: 'Undo × 1,000 with ÷ 1,000. The digits move three columns to the right.', why: '7,250,000 ÷ 1,000 = 7,250.', setup: {n: 7250000, op: 'd', by: '1000', pick: 1}},
    {q: 'Round 3,697,400 to the nearest 10,000.', answer: 3700000, tol: 0.0001, traps: [[3690000, 'The next digit is 7, so the 9 has to go up.'], [3697000, 'That is to the nearest 1,000. Find the ten thousands digit.'], [3600000, 'The 9 goes up to 10. Write 0 and carry the 1 to the 6.'], [4000000, 'That is to the nearest million.']], hint: 'The ten thousands digit is 9 and the next digit is 7. What happens when a 9 goes up?', why: 'The 9 becomes 10, so write 0 and carry 1. The 6 becomes 7.', setup: {mode: 'round', n: 3697400, to: '10000'}},
    {q: 'At 6 am it is −9 °C. By 2 pm the temperature has risen by 13 degrees. What is it now, in °C?', answer: 4, traps: [[-22, 'The temperature rises, so move up, not down.'], [22, 'You added 9 and 13. The start is below zero, so the first 9 degrees only take you to 0.'], [-4, 'Right size, wrong side. After reaching 0 you are still going up.']], hint: 'First climb to 0. How much of the 13 is left?', why: '9 degrees to reach 0, then 13 − 9 = 4 more.', setup: {mode: 'negative', look: 'therm', a: -9, d: 13}},
    {q: 'Which statement is true?', options: ['−11 < −4', '−2 < −9', '5,060,000 > 5,600,000', '802,000 > 1,090,000'], answer: '−11 < −4', traps: [['−2 < −9', '−9 is further left on the line, so −9 is smaller.'], ['5,060,000 > 5,600,000', 'Compare the hundred thousands: 0 and 6.'], ['802,000 > 1,090,000', 'Count the digits. Six digits is always less than seven.']], hint: 'For negatives, further left is smaller. For big numbers, count the digits first, then compare from the left.', why: '−11 is further left than −4, so it is smaller.', steps: [{do: 'Compare the negatives by their place on the line.', maths: '−11 is left of −4, so −11 < −4\n−9 is left of −2, so −9 < −2'}, {do: 'For big numbers, count the digits first.', maths: '802,000 has 6 digits\n1,090,000 has 7 digits, so it is greater'}, {do: 'If they have the same number of digits, compare from the left.', maths: '5,060,000 and 5,600,000\nmillions: 5 and 5\nhundred thousands: 0 and 6, so 5,600,000 is greater'}]}],
  runs: {columns: ['Topic', 'Number', 'What I did', 'Result'], take: ({S}) => S.mode === 'columns' ? ['Columns', neg(S.n), `${S.op === 'x' ? '×' : '÷'} ${neg(+S.by)}`, shifted(S.n, shiftOf(S))] : S.mode === 'round' ? ['Rounding', neg(S.n), `nearest ${neg(+S.to)}`, neg(rounding(S.n, +S.to).result)] : ['Below zero', neg(S.a), S.job === 'change' ? `${S.d < 0 ? '−' : '+'}${Math.abs(S.d)}` : `compare with ${neg(S.b)}`, S.job === 'change' ? neg(S.a + S.d) : headline(S)]}});
