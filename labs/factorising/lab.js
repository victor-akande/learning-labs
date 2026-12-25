import {lab, canvas, draggable, handle, tag, text, animate, calm, C, round, show, gcd} from '../../kit/kit.js';
import {sum, poly, bracket, product, answer, factorise, pairs, ordered, check, guide, commonSteps, trinomialSteps, expand} from './model.js';

const X = 5.4, XC = 3.3; // drawn length of x, in units. It is not a whole number, because x could be anything.
const TILE = {big: ['#a9cbed', '#f3b295'], strip: [C.blueSoft, C.orangeSoft], one: ['#eef5fc', '#fff3ec']};
let cv, api, G = {}, stop = null, tried = new Set(), triedFor = '', step = 0, askedFor = '', flow = null, last = [], btn = {};
const lead = S => S.mode === 'lead' ? Number(S.a) : 1, quad = S => S.kind === 'quad', tri = S => S.mode === 'tri' || S.mode === 'lead';
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`, ease = t => t * t * (3 - 2 * t), list = S => S.mode === 'lead' ? ordered(S.c, S.b) : pairs(S.c, S.b);
const coef = S => S.mode === 'squares' ? [S.n * S.k * S.k, 0, -S.n * S.m * S.m] : S.mode === 'mixed' ? [S.first, S.b, S.c] : [lead(S), S.b, S.c];
const front = S => sum([[quad(S) && S.takeX ? 'x' : '', S.g]]), expr = S => S.mode === 'common' ? sum(quad(S) ? [['x²', S.A], ['x', S.B]] : [['x', S.A], ['', S.B]]) : poly(...coef(S));

function tile(ctx, x, y, w, h, kind, neg, ghost, named) {
  ctx.fillStyle = ghost ? '#fff' : TILE[kind][neg ? 1 : 0]; ctx.fillRect(x, y, w, h); ctx.strokeStyle = ghost ? C.mute : neg ? C.orange : C.blue; ctx.lineWidth = w < 6 || h < 6 ? .75 : 1.25; if (ghost) ctx.setLineDash([3, 3]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
  if (neg && !ghost && !named && w > 7 && h > 7) { ctx.lineWidth = 1.75; ctx.beginPath(); ctx.moveTo(x + w / 2 - 3, y + h / 2); ctx.lineTo(x + w / 2 + 3, y + h / 2); ctx.stroke(); }
}
const tone = v => v < 0 ? C.orange : C.blue, signed = v => `${v < 0 ? '−' : '+'} ${Math.abs(v)}`;

/** The rectangle (ax + p)(x + q) made of tiles, with tiles you do not have drawn as empty outlines. */
function drawTri(ctx, w, h, S) {
  const a = lead(S), {p, q, b, c} = S, k = check(a, b, c, p, q), wide = w >= 600, P = Math.abs(p), Q = Math.abs(q), opts = list(S), cols = wide ? (opts.length > 8 ? 2 : 1) : 3, rows = Math.ceil(opts.length / cols), below = wide ? 22 : 62 + rows * 25;
  const l0 = 44, t = 34, r = wide ? w - 300 : w - 16, u = G.hold || Math.min((r - l0) / (a * X + Math.max(P, 5)), (h - below - t) / (X + Math.max(Q, 5))), l = G.hold ? G.l : Math.max(l0, (l0 + r - (a * X + P) * u) / 2), wx = a * X * u, hx = X * u, W = wx + P * u, H = hx + Q * u;
  G = {hold: G.hold, sign: G.sign, l, t, u, wx, hx, W, H, rows: []};
  // how many strips and ones the rectangle uses beyond the ones you have
  const same = p * q >= 0, over = same ? (k.x * b < 0 ? Math.abs(k.x) : Math.max(0, Math.abs(k.x) - Math.abs(b))) : 0, overOnes = k.one * c < 0 || !c ? Math.abs(k.one) : Math.max(0, Math.abs(k.one) - Math.abs(c)), strips = P + a * Q, np = S.names && P * u > 34, nq = S.names && Q * u > 26;
  for (let i = 0; i < a; i++) tile(ctx, l + i * hx, t, hx, hx, 'big');
  for (let i = 0; i < P; i++) tile(ctx, l + wx + i * u, t, u, hx, 'strip', p < 0, i >= strips - over, np);
  for (let j = 0; j < Q; j++) for (let i = 0; i < a; i++) tile(ctx, l + i * hx, t + hx + j * u, hx, u, 'strip', q < 0, P + j * a + i >= strips - over, nq);
  for (let j = 0; j < Q; j++) for (let i = 0; i < P; i++) tile(ctx, l + wx + i * u, t + hx + j * u, u, u, 'one', p * q < 0, j * P + i >= P * Q - overOnes, np && nq);
  if (k.fits) { ctx.strokeStyle = C.ok; ctx.lineWidth = 4; ctx.strokeRect(l, t, W, H); }
  if (S.names) { if (hx > 24) for (let i = 0; i < a; i++) text(ctx, 'x²', l + (i + .5) * hx, t + hx / 2, {size: 16, bold: 1, align: 'center', base: 'middle'});
    if (np) tag(ctx, sum([['x', p]]), l + wx + P * u / 2, t + hx / 2, {color: tone(p)}); if (nq) tag(ctx, sum([['x', a * q]]), l + wx / 2, t + hx + Q * u / 2, {color: tone(q)});
    if (np && nq) tag(ctx, show(p * q), l + wx + P * u / 2, t + hx + Q * u / 2, {color: tone(p * q)}); }
  text(ctx, sum([['x', a]]), l + wx / 2, t - 11, {bold: 1, align: 'center'}); if (p) text(ctx, signed(p), Math.max(l + wx + P * u / 2, l + wx / 2 + 28), t - 11, {bold: 1, align: 'center', color: tone(p)});
  text(ctx, 'x', l - 14, t + hx / 2, {bold: 1, align: 'right', base: 'middle'}); if (q) text(ctx, signed(q), l - 8, Math.max(t + hx + Q * u / 2, t + hx / 2 + 18), {size: 14, bold: 1, align: 'right', base: 'middle', color: tone(q)});
  handle(ctx, l + W, t + H / 2, C.blue); handle(ctx, l + W / 2, t + H, C.orange);
  // the two tests, then the pairs to try
  const mark = ok => ok ? '✓' : '✗', px = wide ? w - 268 : 14, ones = `${show(p)} × ${q < 0 ? `(${show(q)})` : q} = ${show(k.one)}`, xs = a === 1 ? `${show(p)} ${signed(q)} = ${show(k.x)}` : `${show(p)} ${q < 0 ? '−' : '+'} ${a} × ${Q} = ${show(k.x)}`;
  let y = wide ? 40 : h - below + 24;
  const test = (name, need, got, ok) => { if (wide) { text(ctx, `${name} ${show(need)}`, px, y, {size: 14, color: C.mute}); text(ctx, `${got}  ${mark(ok)}`, px, y + 24, {size: 18, bold: 1, color: ok ? C.ok : C.bad}); y += 60; } else { text(ctx, `${name} ${show(need)}:`, px, y, {size: 13, color: C.mute}); text(ctx, `${got}  ${mark(ok)}`, w - 14, y, {size: 14, bold: 1, align: 'right', color: ok ? C.ok : C.bad}); y += 21; } };
  test('Ones: multiply to give', c, ones, k.oneOK); test('x strips: add to give', b, xs, k.xOK);
  if (!opts.length) return; const cw = wide ? 246 / cols : (w - 28) / 3, y0 = wide ? y + 14 : y - 10; if (wide) text(ctx, `Pairs that multiply to give ${show(c)}`, px, y, {size: 14, color: C.mute});
  opts.forEach(([m, n], i) => { const x = px + (i % cols) * cw, yy = y0 + Math.floor(i / cols) * (wide ? 28 : 25), on = m === p && n === q || (a === 1 && m === q && n === p), done = tried.has(m + ',' + n), ok = m + a * n === b;
    ctx.beginPath(); ctx.roundRect(x, yy, cw - 5, wide ? 24 : 22, 6); ctx.fillStyle = on ? C.ink : '#fff'; ctx.fill(); ctx.strokeStyle = done && ok ? C.ok : C.line; ctx.lineWidth = done && ok ? 2.5 : 1.25; ctx.stroke();
    text(ctx, `${show(m)}, ${show(n)}${done ? ` → ${show(m + a * n)}${ok ? ' ✓' : ''}` : ''}`, x + (cw - 5) / 2, yy + (wide ? 13 : 12), {size: 13, bold: on, color: on ? '#fff' : C.ink, align: 'center', base: 'middle'}); G.rows.push([x, yy, cw - 5, wide ? 24 : 22, m, n]); });
}

/** Shares the tiles into equal rows. When every row is full the rows close up into a rectangle. */
function shared(S, w, h) {
  const {A, g} = S, B = Math.abs(S.B), Q = quad(S), rh = Q ? XC : 1, na = Math.floor(A / g), nb = Math.floor(B / g), ra = A - na * g, rb = B - nb * g, even = !ra && !rb, solid = even && (!Q || S.takeX), gap = solid ? 0 : .3, l0 = w < 420 ? 62 : 84, t = 46;
  const wide = Math.max(na * XC + nb, ra * XC + rb, 6), tall = g * rh + (g - 1) * gap + (even ? 0 : rh + 1.4), u = Math.min((w - l0 - 18) / wide, (h - t - 48 - (even ? 0 : 14)) / tall, 34), l = Math.max(l0, (w - wide * u) / 2), trayY = t + (g * (rh + gap) + .9) * u + 10, out = [];
  for (let i = 0; i < A; i++) { const left = i >= na * g, j = left ? i - na * g : i % na, row = left ? 0 : Math.floor(i / na); out.push({x: l + j * XC * u, y: left ? trayY : t + row * (rh + gap) * u, w: XC * u, h: rh * u, kind: Q ? 'big' : 'strip'}); }
  for (let i = 0; i < B; i++) { const left = i >= nb * g, j = left ? i - nb * g : i % nb, row = left ? 0 : Math.floor(i / nb); out.push({x: l + ((left ? ra : na) * XC + j) * u, y: left ? trayY : t + row * (rh + gap) * u, w: u, h: rh * u, kind: Q ? 'strip' : 'one', neg: S.B < 0}); }
  return {out, l, t, u, na, nb, ra, rb, even, solid, trayY, rh, gap, bottom: t + (g * rh + (g - 1) * gap) * u};
}
function drawCommon(ctx, w, h, S) {
  const L = shared(S, w, h), {l, t, u, na, nb, even, solid} = L, Q = quad(S), from = flow && flow.from.length === L.out.length ? flow : null, k = from ? ease(flow.t) : 1;
  L.out.forEach((o, i) => { const f = from ? from.from[i] : o, m = (a, b) => a + (b - a) * k; tile(ctx, m(f.x, o.x), m(f.y, o.y), m(f.w, o.w), m(f.h, o.h), o.kind, o.neg); }); last = L.out; if (from) return;
  if (S.names && Q && XC * u > 26) for (const o of L.out) if (o.kind === 'big') text(ctx, 'x²', o.x + o.w / 2, o.y + o.h / 2, {size: 14, bold: 1, align: 'center', base: 'middle'});
  const full = even && S.g === gcd(S.A, S.B) && (S.g > 1 || Q) && (!Q || S.takeX) && S.B, none = S.g === 1 && !(Q && S.takeX), mid = (t + L.bottom) / 2, one = Q ? (S.takeX ? 'x' : 'x²') : 'x', two = Q && !S.takeX ? 'x' : '';
  if (even) { const aw = na * XC * u, bw = nb * u, s2 = sum([[two, S.B / S.g]]).replace('−', ''); text(ctx, sum([[one, na]]), l + aw / 2, t - 12, {size: 16, bold: 1, align: 'center'});
    if (nb) text(ctx, `${S.B < 0 ? '−' : '+'} ${s2}`, Math.max(l + aw + bw / 2, l + aw / 2 + 38), t - 12, {size: 16, bold: 1, align: 'center', color: tone(S.B)}); }
  const plain = solid && !none; text(ctx, plain ? front(S) : show(S.g), l - 12, mid + (plain ? 0 : -9), {size: 18, bold: 1, align: 'right', base: 'middle'}); if (!plain) text(ctx, S.g === 1 ? 'row' : 'rows', l - 12, mid + 11, {size: 13, color: C.mute, align: 'right', base: 'middle'});
  if (full) { ctx.strokeStyle = C.ok; ctx.lineWidth = 4; ctx.strokeRect(l, t, (na * XC + nb) * u, L.bottom - t); }
  if (!even) { ctx.strokeStyle = C.bad; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.strokeRect(l - 6, L.trayY - 6, Math.max(100, (L.ra * XC + L.rb) * u + 12), L.rh * u + 12); ctx.setLineDash([]); text(ctx, 'left', l - 14, L.trayY + L.rh * u / 2 - 7, {size: 13, color: C.bad, align: 'right', base: 'middle'}); text(ctx, 'over', l - 14, L.trayY + L.rh * u / 2 + 8, {size: 13, color: C.bad, align: 'right', base: 'middle'}); }
  const inner = `${sum([[one, S.A / S.g], [two, S.B / S.g]])}`; text(ctx, none ? 'One row. Nothing is taken out yet.' : even ? `${front(S)}(${inner})` : `Rows of ${S.g} do not use up every tile`, w / 2, h - 16, {size: even && !none ? 20 : 15, bold: 1, align: 'center', color: even ? C.ink : C.bad});
}

/** A square with a small square cut off. The lower piece turns and slides up to make one rectangle. */
function drawSquares(ctx, w, h, S) {
  const A = S.k * S.x, m = S.m, t = S.cut / 100, name = sum([['x', S.k]]), l0 = 52, u = Math.min((w - l0 - 42) / (A + m), (h - 128) / A), l = Math.max(l0, (w - (A + m) * u) / 2), top = 44, s = v => v * u, go = ease(Math.max(0, Math.min(1, (t - .3) / .7))), out = Math.min(1, t / .2);
  const cx = l + s((A - m) / 2), cy = top + s(A - m / 2), tx = l + s(A + m / 2), ty = top + s((A - m) / 2), bend = Math.sin(go * Math.PI) * s(m) * .6;
  ctx.lineWidth = 2; ctx.fillStyle = TILE.big[0]; ctx.strokeStyle = C.blue; ctx.fillRect(l, top, s(A), s(A - m)); ctx.strokeRect(l, top, s(A), s(A - m));
  ctx.setLineDash([4, 4]); ctx.strokeStyle = C.mute; ctx.strokeRect(l + s(A - m), top + s(A - m), s(m), s(m)); if (t) ctx.strokeRect(l, top + s(A - m), s(A - m), s(m)); ctx.setLineDash([]);
  if (out < 1) { ctx.globalAlpha = 1 - out; ctx.fillStyle = TILE.big[1]; ctx.fillRect(l + s(A - m), top + s(A - m), s(m), s(m)); ctx.globalAlpha = 1; }
  ctx.save(); ctx.translate(cx + (tx - cx) * go + bend * .3, cy + (ty - cy) * go + bend * .4); ctx.rotate(-go * Math.PI / 2); ctx.fillStyle = C.amberSoft; ctx.strokeStyle = C.blue; ctx.fillRect(-s(A - m) / 2, -s(m) / 2, s(A - m), s(m)); if (t > 0) ctx.strokeRect(-s(A - m) / 2, -s(m) / 2, s(A - m), s(m)); ctx.restore();
  const flat = go === 1, B = {bold: 1, size: 16}, room = s(m) > 24;
  if (!flat) { text(ctx, name, l + s(A) / 2, top - 12, {...B, align: 'center'}); text(ctx, name, l - 12, top + s(A) / 2, {...B, align: 'right', base: 'middle'}); }
  if (t === 0) { text(ctx, show(m), l + s(A) + 10, top + s(A - m / 2), {...B, base: 'middle', color: C.orange}); text(ctx, show(m), l + s(A - m / 2), top + s(A) + 19, {...B, align: 'center', color: C.orange}); if (room) text(ctx, '−', l + s(A - m / 2), top + s(A - m / 2), {...B, size: 20, align: 'center', base: 'middle', color: C.orange}); }
  if (flat) { ctx.strokeStyle = C.ok; ctx.lineWidth = 4; ctx.strokeRect(l, top, s(A + m), s(A - m)); text(ctx, name, l + s(A) / 2, top - 14, {...B, align: 'center'}); text(ctx, `+ ${m}`, Math.max(l + s(A + m / 2), l + s(A) / 2 + 36), top - 14, {...B, align: 'center'}); tag(ctx, `${name} − ${m}`, l + 34, top + s(A - m) / 2, {size: 16}); }
  const num = `When x = ${S.x}: `, big = w > 520; text(ctx, flat ? product(1, [[S.k, m], [S.k, -m]]) : `${poly(S.k * S.k, 0, -m * m)}`, w / 2, h - 38, {size: 19, bold: 1, align: 'center'});
  text(ctx, `${big || !flat ? num : ''}${flat ? `${A + m} × ${A - m} = ${show(A * A - m * m)}` : `${show(A * A)} − ${m * m} = ${show(A * A - m * m)}`}${S.n > 1 ? `, and there are ${S.n} of these` : ''}`, w / 2, h - 14, {size: big ? 15 : 13, color: C.mute, align: 'center'});
}

/** The decision guide. Each right answer sends the expression down to the next question. */
function drawGuide(ctx, w, h, S) {
  const g = guide(...coef(S)), wide = w >= 600, l = wide ? w / 2 - 270 : 12, W = wide ? 540 : w - 24, top = 62, room = (h - top - 64) / 3, bh = Math.min(74, room - 16), n = g.steps.length, k = flow ? ease(flow.t) : 1, spot = i => i < 0 ? 26 : i >= n ? h - 34 : top + i * room + bh / 2;
  const pill = (s, y, color, x = w / 2) => { ctx.font = '700 18px Lexend'; const v = ctx.measureText(s).width / 2 + 16; ctx.beginPath(); ctx.roundRect(x - v, y - 18, 2 * v, 36, 18); ctx.fillStyle = color; ctx.fill(); text(ctx, s, x, y + 1, {size: 18, bold: 1, color: '#fff', align: 'center', base: 'middle'}); };
  const done = step >= n, all = ['Does every term share a factor?', 'Is it one square minus another?', 'Are there three terms?'];
  for (let i = 0; i < 3; i++) { const y = top + i * room, past = i < step, now = i === step && !done, off = i >= n && done; ctx.globalAlpha = past || now ? 1 : .35; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w / 2, y - 16 + (i ? 0 : -2)); ctx.lineTo(w / 2, y); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(l, y, W, bh, 10); ctx.fillStyle = now ? C.amberSoft : '#fff'; ctx.fill(); ctx.strokeStyle = now ? C.amber : past ? C.ink : C.line; ctx.lineWidth = now ? 3 : 1.5; ctx.stroke(); text(ctx, `${i + 1}. ${all[i]}`, l + 14, y + bh * .33, {size: wide ? 16 : 14, bold: 1, base: 'middle'});
    if (past && !(flow && i === step - 1)) { const s = g.steps[i]; text(ctx, s.yes ? 'Yes' : 'No', l + 14, y + bh * .74, {size: 15, bold: 1, color: s.yes ? C.ok : C.mute, base: 'middle'}); text(ctx, s.now, l + 54, y + bh * .74, {size: 15, base: 'middle'}); }
    else if (now) text(ctx, 'Press Yes or No', l + 14, y + bh * .74, {size: 14, color: C.mute, base: 'middle'}); else if (off) text(ctx, 'Not needed', l + 14, y + bh * .74, {size: 14, color: C.mute, base: 'middle'}); ctx.globalAlpha = 1; }
  if (!flow) { pill(poly(...coef(S)), 26, C.ink); if (done) pill(g.ok ? g.full : g.full + ' stays', h - 34, g.ok ? C.ok : C.orange); }
  else pill(g.steps[step - 1].now, spot(step - 2) + (spot(step >= n ? n : step - 1) - spot(step - 2)) * k, C.ink);
}

const HEIGHT = {tri: [400, .56], lead: [400, .56], common: [330, .5], squares: [330, .56], mixed: [350, .5]};
let mode = 'tri'; const height = w => w < 600 ? HEIGHT[mode][0] : Math.min(500, Math.max(400, w * HEIGHT[mode][1]));
const draw = (ctx, w, h) => { const S = api.S; tri(S) ? drawTri(ctx, w, h, S) : S.mode === 'common' ? drawCommon(ctx, w, h, S) : S.mode === 'squares' ? drawSquares(ctx, w, h, S) : drawGuide(ctx, w, h, S); };
const halt = () => { stop?.(); stop = null; flow = null; };
const run = (secs, on, end) => { halt(); if (calm) return end?.(); let t = 0; stop = animate(dt => { t = Math.min(1, t + dt / secs); on(t); if (t < 1) return true; stop = null; end?.(); return false; }); };

function tryPairs() { const S = api.S, opts = list(S), a = lead(S); halt(); if (!opts.length) return api.status(S.c ? 'There are no pairs to try.' : 'The last number is 0, so there are no ones to arrange. Take out x instead.');
  const hit = opts.findIndex(([p, q]) => p + a * q === S.b), end = hit < 0 ? opts.length - 1 : hit, put = i => { const [p, q] = opts[i]; tried.add(p + ',' + q); api.set({p, q}); if (p === S.p && q === S.q) cv.redraw(); };
  if (calm) { for (let i = 0; i < end; i++) tried.add(opts[i].join()); return put(end); }
  let i = 0, t = 0; put(0); if (end) stop = animate(dt => { t += dt; if (t < 1.1) return true; t = 0; put(++i); if (i < end) return true; stop = null; return false; }); }
const any = (lo, hi, not = []) => { let v; do v = lo + Math.floor(Math.random() * (hi - lo + 1)); while (not.includes(v)); return v; };
function fresh() { const S = api.S; halt();
  if (S.mode === 'common') { const h = any(2, 6), a = any(1, Math.floor(12 / h)); let b = any(1, Math.floor(20 / h)); while (gcd(a, b) > 1) b = any(1, Math.floor(20 / h)); return api.set({A: a * h, B: b * h * (Math.random() < .35 ? -1 : 1), g: 1, takeX: false}); }
  if (S.mode === 'squares') return api.set({k: any(1, 3), m: any(2, 11), n: Math.random() < .3 ? any(2, 5) : 1, cut: 0, x: any(8, 16)});
  if (S.mode === 'mixed') { const kind = any(0, 4), p = any(1, 7), q = any(-6, 6, [0]), h = any(2, 4); const [first, b, c] = [[h, h * q, 0], [1, 0, -((p + 2) ** 2)], [1, p + q, p * q], [h, 0, -h * (Math.min(p, 3) ** 2)], [1, 2 * p, p * p + 1]][kind]; return api.set({first, b, c}); }
  const a = lead(S), p = any(-6, 7, [0]), q = any(a > 1 ? -3 : -5, a > 1 ? 3 : 5, [0]), b = p + a * q; api.set({b: b || 0, c: p * q, p: 0, q: 0}); }

/** Keeps an expression in a sentence on one line. */
const nb = t => t && t.replace(/ ([=+−×]) /g, '\u00a0$1\u00a0'), tidy = o => ({...o, story: nb(o.story), ask: nb(o.ask), q: nb(o.q)});

lab({title: 'Factorising with tiles', level: 'S3 Maths · common factors, two squares and trinomials',
  lead: 'Arrange the tiles into a full rectangle. The two sides of the rectangle are the two factors.',
  cover: {set: {b: 7, c: 10, p: 5, q: 2}},
  refs: [['solving-quadratics', 'Solving quadratics'], ['algebraic-fractions', 'Algebraic fractions'], ['algebra-shapes', 'Algebra in shapes']],
  controls: [
    {id: 'mode', type: 'choice', label: 'What to factorise', value: 'tri', options: [['common', 'Common factor'], ['squares', 'Two squares'], ['tri', 'Trinomial'], ['lead', '2x² and more'], ['mixed', 'Which method?']]},
    {id: 'kind', type: 'choice', label: 'Type of expression', value: 'quad', options: [['lin', 'like 12x + 18'], ['quad', 'like 6x² + 9x']], showIf: S => S.mode === 'common'},
    {id: 'A', type: 'range', label: 'First number', min: 1, max: 12, value: 6, showIf: S => S.mode === 'common'},
    {id: 'B', type: 'range', label: 'Second number', min: -20, max: 20, value: 9, showIf: S => S.mode === 'common'},
    {id: 'g', type: 'range', label: 'Rows to share into', min: 1, max: 12, value: 1, showIf: S => S.mode === 'common', help: 'The number of rows is the number you take out.'},
    {id: 'takeX', type: 'check', label: 'Take out x as well', value: false, showIf: S => S.mode === 'common' && S.kind === 'quad'},
    {id: 'a', type: 'choice', label: 'Number of x² tiles', value: '2', options: [['2', '2x²'], ['3', '3x²'], ['5', '5x²']], showIf: S => S.mode === 'lead'},
    {id: 'first', type: 'range', label: 'Number of x²', min: 1, max: 9, value: 5, showIf: S => S.mode === 'mixed'},
    {id: 'b', type: 'range', label: 'Number of x', min: -20, max: 20, value: 7, showIf: S => S.mode !== 'common' && S.mode !== 'squares'},
    {id: 'c', type: 'range', label: 'Number on its own', min: S => S.mode === 'lead' ? -20 : -45, max: S => S.mode === 'lead' ? 20 : 45, value: 10, showIf: S => S.mode !== 'common' && S.mode !== 'squares'},
    {id: 'p', type: 'range', label: 'Your number across the top', min: S => -Math.max(10, Math.abs(S.c)), max: S => Math.max(10, Math.abs(S.c)), value: 1, showIf: tri},
    {id: 'q', type: 'range', label: 'Your number down the side', min: S => -Math.max(10, Math.abs(S.c)), max: S => Math.max(10, Math.abs(S.c)), value: 10, showIf: tri, help: 'You can also drag the two round handles, or tap a pair in the list.'},
    {id: 'k', type: 'range', label: 'Number in front of x in the big square', min: 1, max: 5, value: 1, showIf: S => S.mode === 'squares'},
    {id: 'm', type: 'range', label: 'Side of the small square', min: 1, max: 12, value: 8, showIf: S => S.mode === 'squares'},
    {id: 'n', type: 'range', label: 'Copies of the whole picture', min: 1, max: 5, value: 1, showIf: S => S.mode === 'squares', help: 'More than 1 gives a common factor to take out first.'},
    {id: 'x', type: 'range', label: 'Length of x', min: S => Math.floor(S.m / S.k) + 1, max: 25, value: 20, showIf: S => S.mode === 'squares', help: 'Any length works. Try a few.'},
    {id: 'cut', type: 'range', label: 'Cut and slide', min: 0, max: 100, value: 0, unit: '%', showIf: S => S.mode === 'squares'},
    {id: 'names', type: 'check', label: 'Label the parts', value: true, showIf: S => S.mode !== 'mixed' && S.mode !== 'squares'}],
  presets: [['Common factor', {mode: 'common', g: 3}], ['Two squares', {mode: 'squares', cut: 0}], ['One plus, one minus', {b: 3, c: -18, p: 9, q: -2}], ['Two negatives', {b: -9, c: 14, p: -1, q: -14}], ['Never fits', {b: 6, c: 7, p: 1, q: 7}], ['2x² (extension)', {mode: 'lead', a: '2', b: 7, c: 3, p: 3, q: 1}]],
  scenarios: [
    {title: 'Kit bags for PE', story: 'A PE teacher has 12 full tubes of tennis balls and 18 loose balls. Nobody knows how many balls are in a tube, so call it x. She has 12x + 18 balls to share equally between teams.', ask: 'Change the number of rows, which is the number of teams. What is the largest number of teams with nothing left over? What does each team get?', set: {mode: 'common', kind: 'lin', A: 12, B: 18, g: 4}},
    {title: 'Re-laying turf', story: 'A square lawn has sides of x metres. A 5 m by 5 m corner is dug out for a trampoline. The gardener wants to move the turf that is left into one rectangle.', ask: 'Press Play the cut. How long and how wide is the new rectangle? Change x to see that the area always matches.', set: {mode: 'squares', k: 1, m: 5, x: 14}},
    {title: 'A fast way to do 23 × 17', story: '23 is 20 + 3 and 17 is 20 − 3. So 23 × 17 is the same as 20² − 3².', ask: 'Play the cut to see why. Then set up 34 × 26 with the sliders. Which two squares do you need?', set: {mode: 'squares', k: 1, m: 3, x: 20}},
    {title: 'Bigger bedroom', story: 'Builders make a square room longer in both directions. The old side was x metres. The plan says the new floor area is x² + 5x + 4 square metres.', ask: 'Find the two numbers that make a full rectangle. How much longer is the room each way?', set: {mode: 'tri', b: 5, c: 4, p: 2, q: 2}},
    {title: 'Quiz app', story: 'A revision app shows expressions one at a time. You score a point for choosing the right method, and a common factor always comes first.', ask: 'Answer Yes or No to each question in the guide. Then press New question and try to get five in a row.', set: {mode: 'mixed', first: 3, b: 0, c: -27}}].map(tidy),
  start(a) { api = a; mode = api.S.mode; cv = canvas(api.view, height, draw, 'Algebra tiles');
    draggable(cv.c, {grab: (x, y) => { if (!tri(api.S)) return null; const d = (a, b) => Math.hypot(a - x, b - y), p = d(G.l + G.W, G.t + G.H / 2), q = d(G.l + G.W / 2, G.t + G.H); return Math.min(p, q) > 24 ? null : p < q ? 'p' : 'q'; },
      move: (k, x, y) => { halt(); G.hold = G.u; const S = api.S, n = Math.max(0, Math.round(k === 'p' ? (x - G.l - G.wx) / G.u : (y - G.t - G.hx) / G.u)); G.sign ??= S[k] < 0 ? -1 : 1; api.set({[k]: G.sign * n + 0}); }, drop: () => { G.hold = 0; G.sign = undefined; cv.redraw(); }});
    const row = e => { if (!tri(api.S)) return null; const r = cv.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return (G.rows || []).find(o => x >= o[0] && x <= o[0] + o[2] && y >= o[1] && y <= o[1] + o[3]); };
    cv.c.addEventListener('click', e => { const o = row(e); if (o) { halt(); api.set({p: o[4], q: o[5]}); } }); cv.c.addEventListener('pointermove', e => { if (row(e)) cv.c.style.cursor = 'pointer'; });
    btn.pairs = api.button('Try each pair', tryPairs, 'main');
    btn.play = api.button('Play the cut', () => { api.set({cut: 0}); run(2.6, t => api.set({cut: Math.round(t * 100)}), () => api.set({cut: 100})); }, 'main');
    const say = yes => { const S = api.S, g = guide(...coef(S)), s = g.steps[step]; if (!s) return; if (s.yes !== yes) return api.status(`Look again. ${s.why}`); step++; run(.9, t => { flow = {t}; cv.redraw(); }, () => { flow = null; show2(); cv.redraw(); }); show2(); };
    btn.yes = api.button('Yes', () => say(true), 'main'); btn.no = api.button('No', () => say(false), 'main');
    btn.fresh = api.button('New question', fresh); },
  update(a, changed) { const {S} = api = a; if (mode !== S.mode) { mode = S.mode; halt(); last = []; cv.fit(); } else if (changed.some(k => ['b', 'c', 'a', 'first', 'k', 'm', 'n', 'x'].includes(k))) halt();
    btn.pairs.hidden = !tri(S); btn.play.hidden = S.mode !== 'squares'; btn.yes.hidden = btn.no.hidden = S.mode !== 'mixed';
    const key = [S.mode, ...coef(S)].join(); if (triedFor !== key) { triedFor = key; tried = new Set(); } if (askedFor !== key) { askedFor = key; step = 0; }
    if (S.mode === 'common') { if (!calm && last.length && changed.some(k => k === 'g' || k === 'takeX') && !changed.includes('mode')) { const from = last; run(.5, t => { flow = {t, from}; cv.redraw(); }, () => { flow = null; cv.redraw(); }); flow = {t: 0, from}; } show1(S); }
    if (S.mode === 'squares') { const A = S.k * S.x, h = factorise(...coef(S)).h; api.readouts({Expression: expr(S), 'Long side': `${sum([['x', S.k], ['', S.m]])} = ${A + S.m}`, 'Short side': `${sum([['x', S.k], ['', -S.m]])} = ${A - S.m}`, 'Area left': S.n > 1 ? `${S.n} × ${show(A * A - S.m * S.m)} = ${show(S.n * (A * A - S.m * S.m))}` : show(A * A - S.m * S.m), Factorised: answer(...coef(S))});
      const tail = h > 1 ? ` Every term divides by ${h}, so take that out before you finish.` : ''; api.status((S.cut === 0 ? `Take a square of side ${S.m} away from a square of side ${sum([['x', S.k]])}. What area is left?` : S.cut < 100 ? 'Nothing is thrown away. The lower piece turns and slides into the gap at the side.' : `The same area is now a rectangle, ${sum([['x', S.k], ['', S.m]])} long and ${sum([['x', S.k], ['', -S.m]])} wide.`) + tail); }
    if (tri(S)) { const a = lead(S), k = check(a, S.b, S.c, S.p, S.q); if (k.oneOK) { tried.add(S.p + ',' + S.q); if (a === 1) tried.add(S.q + ',' + S.p); }
      const mine = [[a, S.p], [1, S.q]], exp = expand(...mine), h = gcd(a, S.p); api.readouts({Expression: expr(S), 'Your brackets': product(1, mine), 'They multiply out to': poly(...exp), 'Is it a match?': k.fits ? 'yes' : 'not yet'}); const F = factorise(a, S.b, S.c);
      const dx = S.b - k.x, d1 = S.c - k.one, bits = [];
      if (k.fits) api.status(h > 1 ? `The tiles fit, but ${sum([['x', a], ['', S.p]])} still has a common factor of ${h}. The full answer is ${answer(a, S.b, S.c)}.` : S.c === 0 ? `Every tile is used. One side is just x, so x is a common factor.` : `It fits. Every tile is used, so ${expr(S)} = ${product(1, mine)}.${S.p * S.q < 0 ? ' The plus and minus strips cancel in pairs.' : ''}`);
      else { if (dx) bits.push(S.p * S.q >= 0 && k.x * S.b >= 0 ? `${plural(Math.abs(dx), 'x strip')} ${Math.abs(k.x) > Math.abs(S.b) ? 'too many' : 'still to place'}` : `the strips add to ${sum([['x', k.x]])} and you need ${sum([['x', S.b]])}`); if (d1) bits.push(k.one * S.c >= 0 ? `${plural(Math.abs(d1), 'one')} ${Math.abs(k.one) > Math.abs(S.c) ? 'too many' : 'left over'}` : `the ones make ${show(k.one)} and you need ${show(S.c)}`);
        const s = bits.join(', and '), none = !F.f && list(S).length && list(S).every(o => tried.has(o.join())); api.status(none ? `You have tried every pair and none adds to ${show(S.b)}. This one does not factorise with whole numbers.` : `Not a match yet: ${s}.`); } }
    if (S.mode === 'mixed') show2();
    cv.redraw(); cv.describe(S.mode === 'mixed' ? `Decision guide for ${expr(S)}` : S.mode === 'common' ? `Tiles for ${expr(S)} shared into ${plural(S.g, 'row')}` : S.mode === 'squares' ? `Square of side ${sum([['x', S.k]])} with a square of side ${S.m} removed, ${S.cut}% of the way to a rectangle` : `Tiles arranged as ${product(1, [[lead(S), S.p], [1, S.q]])}, aiming for ${expr(S)}`); },
  working: S => S.mode === 'common' ? commonSteps(quad(S), S.A, S.B) : S.mode === 'squares' ? [...trinomialSteps(...coef(S)).slice(0, 5), {do: `Test it with a number, x = ${S.x}.`, maths: `${S.n > 1 ? `${S.n} × ` : ''}${S.n > 1 ? '(' : ''}${show((S.k * S.x) ** 2)} − ${S.m ** 2}${S.n > 1 ? ')' : ''} = ${show(S.n * ((S.k * S.x) ** 2 - S.m ** 2))}\n${S.n > 1 ? `${S.n} × ` : ''}${S.k * S.x + S.m} × ${S.k * S.x - S.m} = ${show(S.n * ((S.k * S.x) ** 2 - S.m ** 2))} ✓`, why: 'Both forms give the same value for every x.'}] : trinomialSteps(...coef(S)),
  tasks: [
    {q: 'Factorise 8x + 20 fully.', options: ['4(2x + 5)', '2(4x + 10)', '8(x + 20)', '4(2x + 20)'], answer: '4(2x + 5)', traps: [['2(4x + 10)', 'That is equal, but 4 and 10 still share a factor of 2. Take out the biggest number.'], ['8(x + 20)', '8 does not divide into 20. Check by expanding: you get 160 at the end.'], ['4(2x + 20)', 'Divide both terms by 4, not only the first.']], hint: 'What is the biggest number that divides into 8 and 20?', why: '4 divides into both. 8x ÷ 4 = 2x and 20 ÷ 4 = 5.', setup: {mode: 'common', kind: 'lin', A: 8, B: 20, g: 2}},
    {q: 'x² + 9x + 20 = (x + 4)(x + ?). What is the missing number?', answer: 5, traps: [[16, '4 + 16 = 20, but the two numbers must multiply to give 20 and add to give 9.'], [9, 'The two numbers add to 9. You already have 4.'], [11, '20 − 9 does not help here. What times 4 makes 20?']], hint: 'It multiplies with 4 to give 20 and adds to 4 to give 9.', why: '4 × 5 = 20 and 4 + 5 = 9.', setup: {b: 9, c: 20, p: 4, q: 1}},
    {q: 'Factorise x² + 3x − 28.', options: ['(x + 7)(x − 4)', '(x − 7)(x + 4)', '(x + 14)(x − 2)', '(x + 7)(x + 4)'], answer: '(x + 7)(x − 4)', traps: [['(x − 7)(x + 4)', '−7 + 4 = −3. The x term would be −3x. Swap the signs.'], ['(x + 14)(x − 2)', '14 × (−2) = −28 is right, but 14 − 2 = 12, not 3.'], ['(x + 7)(x + 4)', '7 × 4 = +28. You need −28, so one number is negative.']], hint: 'Find two numbers that multiply to −28 and add to 3. One is negative.', why: '7 × (−4) = −28 and 7 + (−4) = 3.', setup: {b: 3, c: -28, p: 1, q: -1}},
    {q: 'Factorise x² − 100.', options: ['(x + 10)(x − 10)', '(x − 10)²', '(x + 50)(x − 50)', 'x(x − 100)'], answer: '(x + 10)(x − 10)', traps: [['(x − 10)²', 'That expands to x² − 20x + 100. The x terms need to cancel.'], ['(x + 50)(x − 50)', 'Take the square root of 100, do not halve it.'], ['x(x − 100)', '100 has no x in it, so x is not a common factor.']], hint: 'Both parts are square numbers. What is the square root of 100?', why: '100 = 10², so it is x² − 10² = (x + 10)(x − 10).', setup: {mode: 'squares', k: 1, m: 10, x: 20}},
    {q: 'Factorise 7x² − 28 fully.', options: ['7(x + 2)(x − 2)', '7(x² − 4)', '(7x + 14)(x − 14)', '7(x − 2)²'], answer: '7(x + 2)(x − 2)', traps: [['7(x² − 4)', 'A good first step, but look inside the bracket. x² and 4 are both squares.'], ['(7x + 14)(x − 14)', 'Expand it to check. You get −196 at the end.'], ['7(x − 2)²', 'That gives an x term. The two brackets need different signs.']], hint: 'Take out the common factor first. Then look at what is left.', why: '7x² − 28 = 7(x² − 4), and x² − 4 = (x + 2)(x − 2).', setup: {mode: 'mixed', first: 7, b: 0, c: -28}},
    {q: 'Which of these does not factorise with whole numbers?', options: ['x² + 4x + 6', 'x² + 5x − 6', 'x² − 8x', 'x² − 81'], answer: 'x² + 4x + 6', traps: [['x² + 5x − 6', '6 and −1 multiply to −6 and add to 5.'], ['x² − 8x', 'Both terms have an x, so it is x(x − 8).'], ['x² − 81', '81 is 9², so this is two squares: (x + 9)(x − 9).']], hint: 'For each trinomial, list the pairs that multiply to give the last number.', why: 'The pairs for 6 are 1 and 6, which add to 7, and 2 and 3, which add to 5. Nothing adds to 4.', setup: {b: 4, c: 6, p: 1, q: 6}},
    {q: 'Extension: factorise 3x² + 14x + 8.', options: ['(3x + 2)(x + 4)', '(3x + 4)(x + 2)', '(3x + 8)(x + 1)', '(3x + 1)(x + 8)'], answer: '(3x + 2)(x + 4)', traps: [['(3x + 4)(x + 2)', 'The strips are 4 + 3 × 2 = 10, and you need 14. Swap the two numbers.'], ['(3x + 8)(x + 1)', 'The strips are 8 + 3 × 1 = 11, and you need 14.'], ['(3x + 1)(x + 8)', 'The strips are 1 + 3 × 8 = 25, which is too many.']], hint: 'The number beside x is used three times, once under each x² tile.', why: '2 × 4 = 8, and 2x + 12x = 14x.', setup: {mode: 'lead', a: '3', b: 14, c: 8, p: 4, q: 2}}].map(tidy),
  runs: {columns: ['Expression', 'Tried', 'Multiplies out to', 'Fully factorised'], take: ({S}) => { const c = S.mode === 'common', mine = tri(S) ? product(1, [[lead(S), S.p], [1, S.q]]) : c ? `${front(S)}(${S.A % S.g || S.B % S.g ? '?' : sum(quad(S) && !S.takeX ? [['x²', S.A / S.g], ['x', S.B / S.g]] : [['x', S.A / S.g], ['', S.B / S.g]])})` : answer(...coef(S)); const full = c ? (quad(S) ? answer(S.A, S.B, 0) : `${S.B ? commonSteps(false, S.A, S.B).slice(-1)[0].maths.split('\n').pop().split(' = ')[0].replace(' ✓', '').replace(' stays as it is', '') : expr(S)}`) : answer(...coef(S)); return [expr(S), mine, tri(S) ? poly(...expand([lead(S), S.p], [1, S.q])) : expr(S), full]; }}});

function show1(S) { const h = gcd(S.A, Math.abs(S.B)), Q = quad(S), even = S.A % S.g === 0 && S.B % S.g === 0, full = even && S.g === h && (!Q || S.takeX), row = even ? sum(Q && !S.takeX ? [['x²', S.A / S.g], ['x', S.B / S.g]] : [['x', S.A / S.g], ['', S.B / S.g]]) : 'not equal';
  api.readouts({Expression: expr(S), 'Taken out': front(S), 'Each row holds': row, 'Fully factorised?': full ? 'yes' : 'not yet'});
  api.status(!S.B ? 'There is only one term here. Give the second number a value.' : !even ? `Rows of tiles must all match. ${S.g} does not divide into both ${S.A} and ${Math.abs(S.B)}.` : S.g < h ? `The rows match, but ${S.A / S.g} and ${Math.abs(S.B) / S.g} still share a factor of ${h / S.g}. Use more rows.` : Q && !S.takeX ? 'Every term still has an x in it. Tick Take out x as well.' : h === 1 && !Q ? 'Only 1 divides into both numbers, so this expression does not factorise.' : `Nothing is left to take out. ${expr(S)} = ${front(S)}(${row}).`); }
function show2() { const S = api.S, g = guide(...coef(S)), n = g.steps.length, s = g.steps[step - 1], done = step >= n; btn.yes.disabled = btn.no.disabled = done;
  api.readouts({Expression: expr(S), 'So far': s ? s.now : expr(S), Question: done ? 'finished' : `${step + 1}`, Result: !done ? 'keep going' : g.ok ? 'fully factorised' : 'does not split further'});
  api.status(`${s ? `Right. ${s.why} ` : ''}${done ? (g.ok ? `Finished: ${g.full}.` : `So ${g.full} stays as it is, because there are no whole-number brackets.`) : g.steps[step].q}`); }
