import {lab, canvas, draggable, handle, animate, axes, ticks, tag, text, calm, el, C, show, sig} from '../../kit/kit.js';
import {LAYOUTS, NAME, count, solve, living, working, lampR, curveI, tidy, amps} from './model.js';
const TOP = 50; let cv, clock = 0, spots = {}, held = null, plot = null;
const line = (ctx, pts, color = C.ink, width = 2, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]); };
const disc = (ctx, x, y, r, fill, stroke, width = 2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); } };
/** Dots along a path, evenly spaced and moved on by `offset` pixels. */
function flow(ctx, pts, offset, color, gap = 22) { const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = seg.reduce((a, b) => a + b, 0); for (let d = ((offset % gap) + gap) % gap; d < all; d += gap) { let k = 0, u = d; while (u > seg[k]) u -= seg[k++]; const f = u / seg[k], [a, b] = [pts[k], pts[k + 1]]; disc(ctx, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 3.5, color); } }

// Standard UK circuit symbols, each centred on (x, y) in a horizontal wire
const HALF = 20;
function resistor(ctx, x, y, broken) { ctx.fillStyle = '#fff'; ctx.fillRect(x - HALF, y - 9, 2 * HALF, 18); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x - HALF, y - 9, 2 * HALF, 18); if (broken) gap(ctx, x, y); }
function glow(ctx, {x, y, P}) { if (!(P > 0)) return; const g = P / (P + 2), r = 17 + 26 * g, s = ctx.createRadialGradient(x, y, 8, x, y, r); s.addColorStop(0, `rgba(255,196,0,${.25 + .75 * g})`); s.addColorStop(1, 'rgba(255,196,0,0)'); disc(ctx, x, y, r, s); }
function lamp(ctx, q) { const g = q.P / (q.P + 2); disc(ctx, q.x, q.y, 15, q.P > 0 ? `rgb(255,${Math.round(238 - 28 * g)},${Math.round(200 - 140 * g)})` : '#fff', C.ink); const d = 15 * Math.SQRT1_2; line(ctx, [[q.x - d, q.y - d], [q.x + d, q.y + d]]); line(ctx, [[q.x - d, q.y + d], [q.x + d, q.y - d]]); if (q.broken) gap(ctx, q.x, q.y); }
function gap(ctx, x, y) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 5, y - 17, 10, 34); line(ctx, [[x - 5, y - 6], [x - 5, y + 6]], C.bad); line(ctx, [[x + 5, y - 6], [x + 5, y + 6]], C.bad); }
function meter(ctx, x, y, letter, color, faint) { ctx.globalAlpha = faint ? .45 : 1; disc(ctx, x, y, 14, '#fff', color, 2.5); text(ctx, letter, x, y + 1, {size: 15, bold: 1, color, align: 'center', base: 'middle'}); ctx.globalAlpha = 1; }
/** One cell up to 1.5 V, two up to 3 V, and a battery (cells joined by a dashed line) above that. The positive side is on the left. */
function battery(ctx, x, y, V) { const cells = V <= 1.5 ? [0] : V <= 3 ? [-9, 9] : [-17, 17], half = V <= 1.5 ? 4 : V <= 3 ? 13 : 21; ctx.fillStyle = '#fff'; ctx.fillRect(x - half, y - 16, 2 * half, 32); if (V > 1.5) line(ctx, [[x + cells[0] + 4, y], [x + cells[1] - 4, y]], C.ink, 2, V > 3 ? [5, 4] : []);
  for (const c of cells) { line(ctx, [[x + c - 4, y - 14], [x + c - 4, y + 14]]); line(ctx, [[x + c + 4, y - 7], [x + c + 4, y + 7]], C.ink, 4.5); } text(ctx, '+', x - half - 12, y - 8, {size: 16, bold: 1, align: 'center'}); text(ctx, '−', x + half + 12, y - 8, {size: 16, bold: 1, align: 'center'}); return half; }
function lever(ctx, x, y, on) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 16, y - 18, 32, 28); line(ctx, on ? [[x - 16, y], [x + 16, y]] : [[x - 16, y], [x + 11, y - 17]], C.ink, 2.5); disc(ctx, x - 16, y, 4, '#fff', C.ink); disc(ctx, x + 16, y, 4, '#fff', C.ink); }

/** Where everything goes: rows of branches inside blocks, and the places a meter can be connected. */
function places(w, h, layout) {
  const L = w < 600 ? 18 : Math.max(46, (w - 780) / 2), R = w - L, blocks = LAYOUTS[layout], rows = Math.max(...blocks.map(k => k.length)), one = blocks.length === 1, first = w < 600 ? 168 : 172, last = h - 84, mid = (first + last) / 2, gapY = rows === 3 ? (last - first) / 2 : 134, wide = (R - L) / blocks.length, comps = [], wires = [], dots = [];
  const ys = n => n === 1 ? [mid] : n === 2 ? [mid - gapY / 2, mid + gapY / 2] : [first, mid, last], main = one ? ys(blocks[0].length)[0] : mid;
  wires.push({pts: [[R, main], [R, TOP], [L, TOP], [L, main]], back: true, who: 'main'});
  blocks.forEach((k, b) => { const x0 = L + b * wide, x1 = x0 + wide, y = ys(k.length), many = k.length > 1;
    k.forEach((branch, i) => { const a = many && !one ? x0 + 12 : x0, z = many && !one ? x1 - 12 : x1, slot = (z - a) / branch.length, mine = [[a, y[i]], [z, y[i]]];
      if (many && !one) { mine.unshift([a, mid]); mine.push([z, mid]); } wires.push({pts: mine, who: branch[0]});
      branch.forEach((c, j) => { const s = a + j * slot; comps[c] = {x: s + Math.min(slot * .63, slot / 2 + 16), y: y[i], ax: Math.max(s + 19, s + slot * .16), slot}; }); });
    if (many && one) for (let i = 0; i + 1 < k.length; i++) { const below = k.slice(i + 1).map(q => q[0]); wires.push({pts: [[L, y[i]], [L, y[i + 1]]], who: below}, {pts: [[R, y[i + 1]], [R, y[i]]], who: below}); dots.push([L, y[i]], [R, y[i]]); }
    if (many && !one) { wires.push({pts: [[x0, mid], [x0 + 12, mid]], who: 'main'}, {pts: [[x1 - 12, mid], [x1, mid]], who: 'main'}); dots.push([x0 + 12, mid], [x1 - 12, mid]); } });
  return {L, R, main, rows, comps, wires, dots, bx: w / 2, sw: w / 2 + Math.min(110, w * .27), small: w < 600};
}
function drawCircuit(ctx, w, h, S) {
  const s = solve(S), p = places(w, h, S.layout), sign = S.flow === 'electrons' ? -1 : 1, hue = S.flow === 'electrons' ? C.blue : C.orange, isLamp = i => S.kind === 'lamps' || (S.kind === 'mix' && i === 0);
  const current = who => who === 'main' ? s.I : Array.isArray(who) ? who.reduce((a, c) => a + s.parts[c].I, 0) : s.parts[who].I;
  const parts = p.comps.map((c, i) => ({...c, i, ...s.parts[i], lamp: isLamp(i), broken: S.broken === i}));
  for (const q of parts) if (q.lamp) glow(ctx, q);
  for (const a of p.wires) line(ctx, a.pts, '#7d8aa3', 3);
  // The dots on the battery wire run from right to left on screen, so every path is listed in the direction from + to −.
  if (S.flow !== 'none') for (const a of p.wires) { const I = current(a.who), pts = a.back ? [[p.L, p.main], [p.L, TOP], [p.R, TOP], [p.R, p.main]] : a.pts, dir = a.back ? -1 : 1; flow(ctx, pts, sign * dir * clock * Math.min(4, I) * 70, hue); }
  for (const d of p.dots) disc(ctx, ...d, 5.5, C.ink);
  for (const q of parts) q.lamp ? lamp(ctx, q) : resistor(ctx, q.x, q.y, q.broken);
  const half = battery(ctx, p.bx, TOP, S.V); text(ctx, `${tidy(S.V)} V`, p.bx, TOP - 24, {size: 15, bold: 1, align: 'center'}); lever(ctx, p.sw, TOP, S.on); text(ctx, S.on ? 'switch closed' : 'switch open', p.sw, TOP - 24, {size: 13, color: S.on ? C.mute : C.bad, align: 'center'});
  // Meters
  spots = {sw: [p.sw, TOP], A: {main: [p.R, TOP + Math.min(76, (p.main - TOP) / 2)]}, V: {battery: [p.bx, TOP + 40]}}; parts.forEach(q => { spots.A[q.i + 1] = [q.ax, q.y]; spots.V[q.i + 1] = [q.x, q.y + 38]; });
  const a = spots.A[S.A], v = spots.V[S.M], leg = S.M === 'battery' ? Math.max(22, half + 5) : HALF + 4, vy = S.M === 'battery' ? TOP : parts[S.M - 1].y, dragging = held && held.kind;
  line(ctx, [[v[0] - leg, vy], [v[0] - leg, v[1]], [v[0] + leg, v[1]], [v[0] + leg, vy]], '#7d8aa3', 2.5); disc(ctx, v[0] - leg, vy, 3.5, C.ink); disc(ctx, v[0] + leg, vy, 3.5, C.ink);
  if (dragging) for (const [x, y] of Object.values(spots[held.kind])) { ctx.setLineDash([4, 3]); disc(ctx, x, y, 18, null, held.kind === 'A' ? C.orange : C.blue, 2); ctx.setLineDash([]); }
  meter(ctx, ...v, 'V', C.blue, dragging === 'V'); meter(ctx, ...a, 'A', C.orange, dragging === 'A');
  const readA = S.A === 'main' ? s.I : s.parts[S.A - 1].I, readV = S.M === 'battery' ? S.V : s.parts[S.M - 1].V, side = S.M === 'battery' || p.rows > 1;
  S.A === 'main' ? text(ctx, amps(readA), a[0] - 20, a[1] + 5, {size: 14, bold: 1, color: C.orange, align: 'right'}) : tag(ctx, amps(readA), a[0], a[1] + 26, {size: 13, color: C.orange, bg: 'transparent'});
  const tight = S.M !== 'battery' && parts[S.M - 1].slot < 160;
  side ? text(ctx, `${tidy(readV)} V`, v[0] + (tight ? -1 : 1) * (leg + 7), v[1] + 5, {size: 14, bold: 1, color: C.blue, align: tight ? 'right' : 'left'}) : text(ctx, `${tidy(readV)} V`, v[0], v[1] + 31, {size: 14, bold: 1, color: C.blue, align: 'center'});
  // Names and readings above each component
  for (const q of parts) { const name = q.lamp ? `Lamp ${q.i + 1}` : NAME[q.i], ohms = q.broken ? 'broken' : `${tidy(q.R)} Ω`, i = amps(q.I), u = `${tidy(q.V)} V`, W = `${tidy(sig(q.P, 3))} W`;
    const rows = q.slot < 118 ? [name, ohms, ...(S.values ? [u, i, W] : [])] : q.slot < 230 ? [`${name}: ${ohms}`, ...(S.values ? [`${u}, ${i}`, W] : [])] : [`${name}: ${ohms}`, ...(S.values ? [`${u}, ${i}, ${W}`] : [])];
    rows.forEach((t, k) => text(ctx, t, q.x, q.y - 23 - (rows.length - 1 - k) * 16, {size: 13, bold: k === 0, color: t.includes('broken') ? C.bad : k ? C.mute : C.ink, align: 'center'})); }
  if (S.layout[0] === 's' && S.values && s.live) share(ctx, p, h - 82, S, parts);
  if (S.flow !== 'none') text(ctx, s.live ? S.flow === 'electrons' ? 'Blue dots: electrons, moving from − to +' : 'Orange dots: conventional current, + to −' : 'The dots have stopped: no current', w / 2, h - 8, {size: 13, color: hue, align: 'center'});
  if (held) meter(ctx, held.x, held.y, held.kind, held.kind === 'A' ? C.orange : C.blue);
}

/** A bar as long as the battery voltage, cut into the share that each series component takes. */
function share(ctx, p, y, S, parts) { const w = p.small ? p.R - p.L : 460, x0 = p.small ? p.L : p.bx - w / 2; let x = x0; text(ctx, `How the ${tidy(S.V)} V is shared`, x0, y - 9, {size: 13, color: C.mute});
  parts.forEach((q, i) => { const k = q.V / S.V * w; ctx.fillStyle = [C.blueSoft, C.orangeSoft, C.amberSoft][i]; ctx.fillRect(x, y, k, 30); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, k, 30); const name = q.lamp ? `Lamp ${i + 1}` : NAME[i], long = `${name}: ${tidy(q.V)} V`; ctx.font = '400 13px Lexend, Verdana, sans-serif'; const label = [long, `${tidy(q.V)} V`, String(i + 1)].find(t => ctx.measureText(t).width < k - 8); if (label) text(ctx, label, x + k / 2, y + 20, {size: 13, align: 'center'}); x += k; }); }

/** Voltage against current for a resistor and a filament lamp, beside the circuit that measures them. */
function drawGraph(ctx, w, h, S) {
  const small = w < 600, I = curveI(S.part, S.V, S.R), P = I * S.V, both = S.both, shown = both ? ['resistor', 'lamp'] : [S.part], top = Math.max(...shown.map(k => curveI(k, 12, S.R)));
  const box = small ? {l: 46, t: 178, r: w - 16, b: h - 48} : {l: w * .42, t: 44, r: w - 26, b: h - 54}, it = ticks(top, small ? 4 : 5), Imax = it.at(-1) < top - 1e-9 ? it.at(-1) + it[1] : it.at(-1), is = it.at(-1) < Imax ? [...it, sig(Imax, 4)] : it, vt = [0, 2, 4, 6, 8, 10, 12];
  const g = S.swap ? axes(ctx, box, {x1: 12, y1: Imax, xt: vt, yt: is, xl: 'voltage (V)', yl: 'current (A)'}) : axes(ctx, box, {x1: Imax, y1: 12, xt: is, yt: vt, xl: 'current (A)', yl: 'voltage (V)'}), at = (V, i) => S.swap ? [g.sx(V), g.sy(i)] : [g.sx(i), g.sy(V)];
  const curve = (k, color, width) => { const pts = []; for (let V = 0; V <= 12.001; V += .1) pts.push(at(V, V ? curveI(k, V, S.R) : 0)); line(ctx, pts, color, width); };
  for (const k of shown) curve(k, k === 'lamp' ? C.orange : C.blue, k === S.part ? 3.5 : 2); line(ctx, [at(0, 0), at(S.V, I)], C.mute, 1.5, [6, 5]);
  const steep = (k, V) => at(V, curveI(k, V, S.R)); if (both) for (const k of shown) { const [x, y] = steep(k, k === 'lamp' ? 9 : 11), near = S.V > 7.5 && k === S.part; if (!near) tag(ctx, k === 'lamp' ? 'lamp' : 'resistor', x, y, {size: 13, color: k === 'lamp' ? C.orange : C.blue}); }
  const [px, py] = at(S.V, I); handle(ctx, px, py, S.part === 'lamp' ? C.orange : C.blue); const left = px > (box.l + box.r) / 2, note = `${tidy(S.V)} V, ${amps(I)}`; tag(ctx, note, px + (left ? -74 : 74), Math.min(box.b - 14, py + (S.swap === left ? -16 : 18)), {size: 13, w: box.r + 10});
  plot = {px, py, inv: (x, y) => S.swap ? (x - box.l) / (box.r - box.l) * 12 : (box.b - y) / (box.b - box.t) * 12};
  // The measuring circuit
  const L = small ? 24 : 30, R = small ? w - 24 : w * .33, T = small ? 38 : 64, B = small ? 92 : 214, cx = (L + R) / 2, sign = S.flow === 'conventional' ? 1 : -1; line(ctx, [[L, T], [R, T], [R, B], [L, B], [L, T]], '#7d8aa3', 3);
  if (S.flow !== 'none') flow(ctx, [[cx, T], [L, T], [L, B], [R, B], [R, T], [cx, T]], sign * clock * Math.min(4, I) * 70, S.flow === 'conventional' ? C.orange : C.blue);
  battery(ctx, cx, T, S.V); text(ctx, `${tidy(S.V)} V`, cx, T - 21, {size: 14, bold: 1, align: 'center'}); const q = {x: cx, y: B, P, broken: false}; if (S.part === 'lamp') { glow(ctx, q); lamp(ctx, q); } else resistor(ctx, cx, B); meter(ctx, L + (small ? 46 : 34), B, 'A', C.orange); text(ctx, amps(I), L + (small ? 46 : 34), B - 21, {size: 13, bold: 1, color: C.orange, align: 'center'});
  line(ctx, [[cx - 26, B], [cx - 26, B + 38], [cx + 26, B + 38], [cx + 26, B]], '#7d8aa3', 2.5); meter(ctx, cx, B + 38, 'V', C.blue); text(ctx, `${tidy(S.V)} V`, cx + 34, B + 43, {size: 13, bold: 1, color: C.blue}); text(ctx, S.part === 'lamp' ? `${tidy(S.V / I)} Ω` : `${tidy(S.R)} Ω`, cx + 34, B - 21, {size: 13, bold: 1});
  if (!small) { const say = S.part === 'lamp' ? ['The filament gets hotter,', 'so its resistance goes up.', 'The graph is a curve.'] : ['The resistance is constant,', 'so the graph is a straight line', 'through the origin.']; say.forEach((t, i) => text(ctx, t, L, B + 92 + i * 20, {size: 14, color: C.mute})); }
}
const read = S => ({...S, V: S.mode === 'graph' ? S.gV : S.V, R: S.mode === 'graph' ? S.gR : [S.R1, S.R2, S.R3], broken: Number(S.broken) - 1});
const rich = s => typeof s === 'string' && /R_[TP]/.test(s) ? s.split(/R_([TP])/).map((x, i) => i % 2 ? el('span', {}, 'R', el('sub', {style: 'line-height:0'}, x)) : x) : s;
const circuit = S => S.mode === 'circuit', graph = S => S.mode === 'graph';
function describe(S, s) {
  const what = i => S.kind === 'lamps' || (S.kind === 'mix' && i === 0) ? `Lamp ${i + 1}` : NAME[i], lit = s.parts.map((q, i) => ({...q, i})).filter(q => q.P > 0 && what(q.i).startsWith('Lamp')).sort((a, b) => b.P - a.P), best = lit.length > 1 && lit[0].P > lit[1].P * 1.001 ? ` ${what(lit[0].i)} is the brightest because it has the most power.` : lit.length > 1 && lit[0].P < lit.at(-1).P * 1.001 ? ' The lamps are equally bright because they have equal power.' : '';
  if (!S.on) return 'The switch is open, so there is no complete path and no current. Tap the switch to close it.';
  if (!s.live) return `${what(S.broken)} is broken. It is the only path, so the current stops everywhere.`;
  const vs = s.parts.map(q => `${tidy(q.V)} V`), is = s.parts.map(q => amps(q.I));
  if (S.broken >= 0) return `${what(S.broken)} is broken, but there is still another complete path, so ${living(S.layout, S.broken).flat(2).map(what).join(' and ')} still ${living(S.layout, S.broken).flat(2).length > 1 ? 'work' : 'works'}.`;
  if (S.layout === 'one') return `A current of ${amps(s.I)} flows all the way round the circuit.`;
  if (S.layout[0] === 's') return `The current is ${amps(s.I)} everywhere. The ${tidy(S.V)} V is shared: ${vs.join(' + ')}.${best}`;
  if (S.layout[0] === 'p') return `Every branch gets the full ${tidy(S.V)} V. The branch currents add up: ${is.join(' + ')} = ${amps(s.I)}.${best}`;
  return S.layout === 'mixed' ? `${what(0)} carries the whole ${amps(s.I)}. The current then splits: ${is[1]} and ${is[2]}.${best}` : `The current splits: ${is[0]} through ${what(0)} and ${what(1)}, and ${is[2]} through ${what(2)}.${best}`;
}
const nearest = (list, x, y, reach) => Object.entries(list).map(([k, [a, b]]) => [k, Math.hypot(a - x, b - y)]).filter(q => q[1] < reach).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;

lab({title: 'Circuit builder', level: 'S4 Physics · electricity', lead: 'Choose a circuit, then change the battery and the resistances. Drag the ammeter (A) and the voltmeter (V) to measure anywhere.',
  refs: [['physics-formulas', 'Physics formulas'], ['mains-safety', 'Mains electricity'], ['uk-plug', 'The UK plug']],
  controls: [
    {id: 'mode', type: 'choice', label: 'What do you want to do?', value: 'circuit', options: [['circuit', 'Build a circuit'], ['graph', 'Ohm’s law graph']]},
    {id: 'layout', type: 'choice', label: 'Circuit', value: 's2', options: [['one', 'One component'], ['s2', 'Two in series'], ['s3', 'Three in series'], ['p2', 'Two in parallel'], ['p3', 'Three in parallel'], ['mixed', 'One in series with a parallel pair'], ['mixed2', 'Two in series, in parallel with one']], showIf: circuit},
    {id: 'V', type: 'range', label: 'Battery voltage', min: 1.5, max: 24, step: .5, value: 6, unit: 'V', showIf: circuit, help: 'One ordinary cell gives 1.5 V.'},
    {id: 'R1', type: 'range', label: 'Resistance of component 1', min: 1, max: 60, value: 10, unit: 'Ω', showIf: circuit},
    {id: 'R2', type: 'range', label: 'Resistance of component 2', min: 1, max: 60, value: 20, unit: 'Ω', showIf: S => circuit(S) && count(S.layout) > 1},
    {id: 'R3', type: 'range', label: 'Resistance of component 3', min: 1, max: 60, value: 15, unit: 'Ω', showIf: S => circuit(S) && count(S.layout) > 2},
    {id: 'kind', type: 'choice', label: 'Components', value: 'lamps', options: [['lamps', 'Lamps'], ['resistors', 'Resistors'], ['mix', 'Lamp 1 and resistors']], showIf: circuit, help: 'Lamps keep the same resistance here. A real lamp changes: see the Ohm’s law graph.'},
    {id: 'on', type: 'check', label: 'Switch closed', value: true, showIf: circuit},
    {id: 'broken', type: 'choice', label: 'Break a component', value: '0', options: [['0', 'None'], ['1', '1'], ['2', '2'], ['3', '3']], showIf: circuit},
    {id: 'A', type: 'choice', label: 'Ammeter measures the current', value: 'main', options: [['main', 'from the battery'], ['1', 'in 1'], ['2', 'in 2'], ['3', 'in 3']], showIf: circuit},
    {id: 'M', type: 'choice', label: 'Voltmeter measures the voltage', value: 'battery', options: [['battery', 'across the battery'], ['1', 'across 1'], ['2', 'across 2'], ['3', 'across 3']], showIf: circuit},
    {id: 'values', type: 'check', label: 'Show every reading', value: true, showIf: circuit, help: 'Turn this off, predict, then check with the meters.'},
    {id: 'part', type: 'choice', label: 'Component', value: 'resistor', options: [['resistor', 'Resistor'], ['lamp', 'Filament lamp']], showIf: graph},
    {id: 'gV', type: 'range', label: 'Voltage across it', min: .5, max: 12, step: .5, value: 6, unit: 'V', showIf: graph},
    {id: 'gR', type: 'range', label: 'Resistance of the resistor', min: 2, max: 24, value: 8, unit: 'Ω', showIf: S => graph(S) && (S.part === 'resistor' || S.both)},
    {id: 'both', type: 'check', label: 'Show both lines', value: false, showIf: graph},
    {id: 'swap', type: 'check', label: 'Swap the axes', value: false, showIf: graph, help: 'With voltage up the side, a steeper line means a bigger resistance.'},
    {id: 'flow', type: 'choice', label: 'Moving charges', value: 'electrons', options: [['electrons', 'Electrons'], ['conventional', 'Conventional current'], ['none', 'Hide']], help: 'The dots move faster when the current is bigger, up to 4 A. Real electrons drift much more slowly.'}],
  fix(S) { const n = count(S.layout); for (const [k, v] of [['A', 'main'], ['M', 'battery'], ['broken', '0']]) if (Number(S[k]) > n) S[k] = v; },
  presets: [['Two lamps in series', {}], ['Two lamps in parallel', {layout: 'p2'}], ['One of three breaks', {layout: 'p3', R1: 12, R2: 12, R3: 12, broken: '2'}], ['Mixed circuit', {layout: 'mixed', V: 12, R1: 4, R2: 12, R3: 6, kind: 'resistors', M: '2'}], ['Graph for a resistor', {mode: 'graph'}], ['Graph for a lamp', {mode: 'graph', part: 'lamp', both: true, gV: 9}]],
  scenarios: [
    {title: 'Lights on a string', story: 'An old set of party lights has its lamps in series. When one lamp breaks, the whole string goes dark.', ask: 'Break lamp 2. Use the voltmeter to find which lamp is broken. Then choose “Three in parallel” and break the same lamp again. What is different?', set: {layout: 's3', V: 12, R1: 8, R2: 8, R3: 8}},
    {title: 'Lights at home', story: 'The lights in a house are connected in parallel, so each room works by itself. This model uses 12 V instead of the mains.', ask: 'Compare the current from the battery with two rooms and with three rooms. Predict it before you change the circuit.', set: {layout: 'p2', V: 12, R1: 24, R2: 24, R3: 24}},
    {title: 'A torch with old batteries', story: 'A torch uses two 1.5 V cells. As the cells get old, their voltage falls and the lamp gets dimmer.', ask: 'Lower the voltage from 3 V to 1.5 V. The voltage halves. What happens to the current, and what happens to the power?', set: {layout: 'one', V: 3, R1: 10}},
    {title: 'Car headlights', story: 'Two headlights are connected in parallel to a 12 V car battery. Each has a resistance of 3 Ω. The circuit has a 10 A fuse.', ask: 'Is the 10 A fuse big enough for two lamps? Someone adds a third lamp in parallel. Decide what happens to the fuse.', set: {layout: 'p2', V: 12, R1: 3, R2: 3, R3: 3}},
    {title: 'A softer night light', story: 'A bedside lamp is too bright. A resistor in series can make it dimmer.', ask: 'Find a value of R₂ that cuts the power of the lamp to about 1 W. How much power does the resistor waste?', set: {layout: 's2', kind: 'mix', V: 12, R1: 20, R2: 10, M: '1'}}],
  start(api) { const {S} = api; cv = canvas(api.view, w => w < 600 ? 456 : 474, (c, w, h) => circuit(S) ? drawCircuit(c, w, h, read(S)) : drawGraph(c, w, h, read(S)), 'Circuit diagram');
    let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv.c); if (!calm) animate(dt => { if (seen && S.flow !== 'none') { clock += dt; cv.redraw(); } });
    draggable(cv.c, {grab: (x, y) => { if (graph(S)) return plot && Math.hypot(x - plot.px, y - plot.py) < 30 ? 'point' : null; if (Math.hypot(x - spots.sw[0], y - spots.sw[1]) < 26) return 'switch'; for (const k of ['V', 'A']) { const [a, b] = spots[k][k === 'A' ? S.A : S.M]; if (Math.hypot(x - a, y - b) < 24) return k; } return null; },
      move(k, x, y) { if (k === 'point') return api.set({gV: plot.inv(x, y)}); if (k === 'A' || k === 'V') { held = {kind: k, x, y}; cv.redraw(); } },
      drop() { if (!held) return; const to = nearest(spots[held.kind], held.x, held.y, 90), id = held.kind === 'A' ? 'A' : 'M'; held = null; if (to) api.set({[id]: to}); cv.redraw(); }});
    let down = null; cv.c.addEventListener('pointerdown', e => { down = [e.offsetX, e.offsetY]; }); cv.c.addEventListener('pointerup', e => { if (circuit(S) && down && Math.hypot(down[0] - spots.sw[0], down[1] - spots.sw[1]) < 26 && Math.hypot(e.offsetX - down[0], e.offsetY - down[1]) < 12) api.set({on: !S.on}); down = null; }); },
  working: S => working(read(S)).map(x => ({do: rich(x.do), maths: rich(x.maths), why: rich(x.why)})),
  update(api) { const S = read(api.S); cv.redraw();
    if (graph(S)) { const I = curveI(S.part, S.V, S.R), R = tidy(S.V / I); api.readouts({Voltage: `${tidy(S.V)} V`, Current: amps(I), Resistance: `${R} Ω`, Power: `${tidy(sig(S.V * I, 3))} W`}); api.status(S.part === 'lamp' ? `The lamp is not ohmic: its resistance is ${tidy(lampR(1))} Ω at 1 V and ${tidy(lampR(12))} Ω at 12 V. These are typical values, chosen for this model.` : `Double the voltage and the current doubles, because the resistance stays at ${R} Ω. This is Ohm’s law.`); cv.describe(`Graph of voltage and current for a ${S.part === 'lamp' ? 'filament lamp' : 'resistor'}. At ${S.V} volts the current is ${tidy(I)} amps.`); return; }
    const s = solve(S), v = S.M === 'battery' ? S.V : s.parts[S.M - 1].V, a = S.A === 'main' ? s.I : s.parts[S.A - 1].I; api.readouts({'Total resistance': s.live ? `${tidy(s.RT)} Ω` : 'no complete path', 'Current from the battery': amps(s.I), 'Total power': `${tidy(sig(s.P, 3))} W`, Ammeter: amps(a), Voltmeter: `${tidy(v)} V`}); const t = describe(S, s); api.status(t); cv.describe(`Circuit diagram. ${t}`); },
  tasks: [
    {q: 'Two resistors of 15 Ω and 30 Ω are in series with a 9 V battery. What is the current?', unit: 'A', answer: .2, traps: [[.6, 'You used only the 15 Ω. The current has to pass through both.'], [.3, 'You used only the 30 Ω. The current has to pass through both.'], [.9, 'That is for two resistors in parallel. In series, add them.'], [5, 'Current is voltage ÷ resistance.']], hint: 'Add the resistances first. Then I = V ÷ R.', why: 'The total resistance is 45 Ω, and 9 ÷ 45 = 0.2 A.', setup: {kind: 'resistors', V: 9, R1: 15, R2: 30}},
    {q: 'Resistors of 20 Ω and 5 Ω are connected in parallel. What is the total resistance?', unit: 'Ω', answer: 4, traps: [[25, 'That is the total in series. In parallel, add 1/R for each branch.'], [.25, 'That is 1/R. Turn it over to get R.'], [12.5, 'The total is not the mean. It must be less than 5 Ω.']], hint: '1/R = 1/20 + 1/5. Do not forget the last step.', why: '1/20 + 1/5 = 0.25, and 1 ÷ 0.25 = 4 Ω. This is smaller than 5 Ω because the charges have two paths.', setup: {kind: 'resistors', layout: 'p2', V: 6, R1: 20, R2: 5}},
    {q: 'A 12 V battery is in series with a 6 Ω lamp and an 18 Ω lamp. What is the voltage across the 18 Ω lamp?', unit: 'V', answer: 9, traps: [[3, 'That is the voltage across the 6 Ω lamp.'], [6, 'The voltage is shared equally only when the resistances are equal.'], [12, 'In series the battery voltage is shared.'], [4, 'The bigger resistance takes the bigger share.']], hint: 'Find the current first. Then use V = IR for this lamp.', why: 'I = 12 ÷ 24 = 0.5 A, and 0.5 × 18 = 9 V.', setup: {V: 12, R1: 6, R2: 18, M: '2'}},
    {q: 'A lamp has a voltage of 6 V across it and a current of 0.4 A through it. What is its power?', unit: 'W', answer: 2.4, traps: [[15, 'That is V ÷ I, which gives the resistance.'], [6.4, 'Multiply the current and the voltage. Do not add them.'], [.96, 'You squared the current and multiplied by V. Use P = IV.']], hint: 'P = IV.', why: '0.4 × 6 = 2.4 W.', setup: {layout: 'one', V: 6, R1: 15}},
    {q: 'Three lamps are in parallel and all are lit. One breaks. What happens to the other two?', options: ['They stay just as bright', 'They get brighter', 'They get dimmer', 'They go out'], answer: 'They stay just as bright', traps: [['They get brighter', 'Each branch still has the same voltage and the same resistance.'], ['They get dimmer', 'Each branch still has the full battery voltage.'], ['They go out', 'That would happen in series. Here there are other complete paths.']], hint: 'What is the voltage across each branch, before and after?', why: 'Each lamp still has the full voltage across it, so its current and its power do not change. Only the current from the battery falls.', setup: {layout: 'p3', V: 12, R1: 12, R2: 12, R3: 12, broken: '1'}},
    {q: 'A 5 Ω resistor is in series with a parallel pair of 12 Ω and 4 Ω. What is the total resistance?', unit: 'Ω', answer: 8, traps: [[21, 'The 12 Ω and 4 Ω are in parallel, so do not simply add them.'], [3, 'That is only the parallel pair. Now add the resistor in series.'], [5.3333, 'You added 1/R for the pair. Turn it over first.']], hint: 'Replace the parallel pair with one resistance. Then add.', why: '1/12 + 1/4 = 1/3, so the pair is 3 Ω. Then 5 + 3 = 8 Ω.', setup: {kind: 'resistors', layout: 'mixed', V: 12, R1: 5, R2: 12, R3: 4}},
    {q: 'The graph of voltage against current for a filament lamp gets steeper. Which explanation is right?', options: ['The filament gets hotter, so its resistance increases', 'The current gets used up in the lamp', 'The lamp gets brighter, so its resistance decreases'], answer: 'The filament gets hotter, so its resistance increases', traps: [['The current gets used up in the lamp', 'Current is not used up. The same current flows into the lamp and out of it.'], ['The lamp gets brighter, so its resistance decreases', 'Voltage is up the side, so a steeper line means a bigger resistance.']], hint: 'R = V ÷ I. What does a steeper line say about R? What happens to the filament?', why: 'More current makes the metal filament hotter. The electrons are slowed down more in a hot metal, so the resistance increases.', setup: {mode: 'graph', part: 'lamp', gV: 10}}],
  runs: {columns: ['Circuit', 'Voltage', 'Resistances', 'Total resistance', 'Current', 'Power'], take({S: raw}) { const S = read(raw); if (graph(S)) { const I = curveI(S.part, S.V, S.R); return [S.part === 'lamp' ? 'Filament lamp' : 'Resistor', `${tidy(S.V)} V`, '–', `${tidy(S.V / I)} Ω`, amps(I), `${tidy(sig(S.V * I, 3))} W`]; } const s = solve(S);
    return [{one: 'One component', s2: 'Two in series', s3: 'Three in series', p2: 'Two in parallel', p3: 'Three in parallel', mixed: '1 in series with 2 and 3 in parallel', mixed2: '1 and 2 in series, in parallel with 3'}[S.layout] + (S.on ? S.broken >= 0 ? `, ${S.broken + 1} broken` : '' : ', switch open'), `${tidy(S.V)} V`, S.R.slice(0, count(S.layout)).map(r => `${show(r)} Ω`).join(', '), s.live ? `${tidy(s.RT)} Ω` : 'no path', amps(s.I), `${tidy(sig(s.P, 3))} W`]; }},
  cover: {set: {layout: 's2', V: 12, R1: 5, R2: 8, values: false}, wait: 500}});
