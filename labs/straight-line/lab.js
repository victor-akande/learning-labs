import {lab, canvas, plane, draggable, handle, tag, text, C, round, show as neg, inside as br} from '../../kit/kit.js';
import {line, exact, equation} from './model.js';
const SAY = {positive: 'uphill', negative: 'downhill', zero: 'flat', undefined: 'vertical', point: 'not a line'};
import {checks, practice} from './practice.js';
let cv, P;
const of = S => line(S.x1, S.y1, S.x2, S.y2), eq = S => equation(S.x1, S.y1, S.x2, S.y2);

function draw(ctx, w, h, S) {
  P = plane(ctx, {l: 14, t: 14, r: w - 14, b: h - 14}, {x0: -10 * Math.max(1, w / h), x1: 10 * Math.max(1, w / h), y0: -10, y1: 10, step: 2, ystep: 2});
  const {sx, sy} = P, L = of(S), a = [sx(S.x1), sy(S.y1)], b = [sx(S.x2), sy(S.y2)];
  if (L.kind === 'undefined') { ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], 14); ctx.lineTo(a[0], h - 14); ctx.stroke(); } else if (L.kind !== 'point') P.curve(x => L.m * x + L.c);
  if (S.triangle && L.run && L.rise) { // the gradient triangle: along first, then up or down
    ctx.fillStyle = 'rgba(237,161,0,.2)'; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(b[0], a[1]); ctx.lineTo(...b); ctx.fill(); ctx.lineWidth = 3;
    ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(b[0], a[1]); ctx.stroke(); ctx.strokeStyle = C.orange; ctx.beginPath(); ctx.moveTo(b[0], a[1]); ctx.lineTo(...b); ctx.stroke();
    tag(ctx, `run ${neg(L.run)}`, (a[0] + b[0]) / 2, a[1] + (L.rise > 0 ? 20 : -20)); tag(ctx, `rise ${neg(L.rise)}`, b[0] + (L.run > 0 ? 42 : -42), (a[1] + b[1]) / 2, {color: C.orange}); }
  if (S.triangle && L.c != null && Math.abs(L.c) <= 10) { ctx.fillStyle = C.ok; ctx.beginPath(); ctx.arc(sx(0), sy(L.c), 6, 0, 7); ctx.fill(); }
  handle(ctx, ...a, C.blue); handle(ctx, ...b, C.orange); if (L.kind !== 'point') text(ctx, 'A', a[0], a[1] + 1, {size: 11, bold: 1, color: '#fff', align: 'center', base: 'middle'}); text(ctx, 'B', b[0], b[1] + 1, {size: 11, bold: 1, color: '#fff', align: 'center', base: 'middle'});
}
lab({title: 'Straight lines', level: 'S3 Maths · gradient and y = mx + c', allow: 'undefined',
  lead: 'Drag A and B, or use the sliders. Watch the gradient triangle: how far up for every step along?',
  cover: {set: {x1: -4, y1: -5, x2: 2, y2: 7}},
  refs: [['graph-explorer', 'Graph explorer', 'f=line']],
  checks, practice,
  controls: [
    {id: 'x1', type: 'range', label: 'A: x-coordinate', min: -10, max: 10, value: -2}, {id: 'y1', type: 'range', label: 'A: y-coordinate', min: -10, max: 10, value: -3},
    {id: 'x2', type: 'range', label: 'B: x-coordinate', min: -10, max: 10, value: 2}, {id: 'y2', type: 'range', label: 'B: y-coordinate', min: -10, max: 10, value: 5},
    {id: 'triangle', type: 'check', label: 'Show the gradient triangle', value: true}],
  presets: [['Gentle uphill', {x1: -6, y1: 0, x2: 6, y2: 4}], ['Steep downhill', {x1: -1, y1: 7, x2: 2, y2: -5}], ['Flat', {x1: -5, y1: 3, x2: 4, y2: 3}], ['Vertical', {x1: 4, y1: -5, x2: 4, y2: 6}], ['Through the origin', {x1: 0, y1: 0, x2: 3, y2: 6}]],
  scenarios: [
    {title: 'Taxi fare', story: 'A taxi charges £3 before it moves, then £2 for every mile. Let x be the miles and y be the fare in pounds.', ask: 'Find the £3 and the £2 in the equation. Then move A up by 1. What has the company changed?', set: {x1: 0, y1: 3, x2: 3, y2: 9}},
    {title: 'Phone battery', story: 'A phone starts at 9 bars and loses 3 bars every 2 hours of gaming. Let x be the hours and y be the bars left.', ask: 'Why is the gradient negative? Follow the line to see when the battery runs out.', set: {x1: 0, y1: 9, x2: 2, y2: 6}},
    {title: 'Wheelchair ramp', story: 'A ramp climbs 1 metre over 8 metres along the ground.', ask: 'Building guidance in the UK says a long ramp should be no steeper than about 1 in 12. Change the run until the ramp is gentle enough.', set: {x1: 0, y1: 0, x2: 8, y2: 1}}],
  start(api) { const {S} = api; cv = canvas(api.view, w => Math.min(560, Math.max(330, w * .78)), (c, w, h) => draw(c, w, h, S), 'Grid with a straight line through points A and B');
    draggable(cv.c, {grab: (x, y) => { const d = (a, b) => Math.hypot(P.sx(a) - x, P.sy(b) - y), p = d(S.x1, S.y1), q = d(S.x2, S.y2); return Math.min(p, q) > 26 ? null : p < q ? '1' : '2'; }, move: (k, x, y) => api.set({['x' + k]: Math.round(P.ux(x)), ['y' + k]: Math.round(P.uy(y))})}); },
  update(api) { const {S} = api, L = of(S); cv.redraw();
    api.readouts({Equation: eq(S), Gradient: L.kind === 'undefined' ? 'undefined' : L.kind === 'point' ? '–' : exact(L.rise, L.run), 'y-intercept': L.c == null ? 'none' : exact(S.y1 * L.run - L.rise * S.x1, L.run), Direction: SAY[L.kind]});
    api.status(L.kind === 'point' ? 'A and B are in the same place. Move one of them to make a line.' : L.kind === 'undefined' ? 'The run is 0, and you cannot divide by 0. A vertical line has no gradient.' : L.kind === 'zero' ? 'The rise is 0, so the gradient is 0. The line never goes up or down.' : `For every 1 you move right, the line goes ${L.m > 0 ? 'up' : 'down'} ${exact(Math.abs(L.rise), Math.abs(L.run))}.`);
    cv.describe(`Line through A (${S.x1}, ${S.y1}) and B (${S.x2}, ${S.y2}). ${eq(S)}.`); },
  working(S) { const L = of(S), {x1, y1, x2, y2} = S; if (L.kind === 'point') return null;
    const s = [{do: 'Write down the two points.', maths: `A (${neg(x1)}, ${neg(y1)})   B (${neg(x2)}, ${neg(y2)})`}, {do: 'Find the rise and the run. Subtract in the same order both times.', maths: `rise = y₂ − y₁ = ${neg(y2)} − ${br(y1)} = ${neg(L.rise)}\nrun = x₂ − x₁ = ${neg(x2)} − ${br(x1)} = ${neg(L.run)}`}];
    if (!L.run) return [...s, {do: 'The run is 0, so the gradient is undefined.', maths: `x = ${neg(x1)}`, why: 'Every point on this line has the same x-coordinate, so that is its equation.'}];
    const m = exact(L.rise, L.run), cn = y1 * L.run - L.rise * x1, c = exact(cn, L.run);
    return [...s, {do: 'Divide the rise by the run to get the gradient.', maths: `m = ${neg(L.rise)} ÷ ${br(L.run)} = ${m}`, why: L.rise * L.run < 0 ? 'One is negative and one is positive, so the line goes downhill.' : L.rise ? 'Rise and run have the same sign, so the line goes uphill.' : 'No rise means a flat line.'},
      {do: 'Put the gradient and point A into y = mx + c to find c.', maths: `${neg(y1)} = ${m.includes('/') ? `(${m})` : m} × ${br(x1)} + c\nc = ${c}`, why: x1 === 0 ? 'A is on the y-axis, so its y-coordinate is c.' : 'c is where the line crosses the y-axis.'},
      {do: 'Write the equation, then check it with point B.', maths: eq(S), why: `When x = ${neg(x2)}, the equation gives y = ${neg(round(L.m * x2 + L.c, 4))}, which matches B.`}]; },
  tasks: [
    {q: 'Find the gradient of the line through (1, 4) and (3, 10).', answer: 3, traps: [[1 / 3, 'That is run ÷ rise. Put the change in y on top.'], [-3, 'Subtract in the same order for x and y.'], [6, 'That is only the rise. Divide it by the run.']], hint: 'How much does y go up? How much does x go along? Divide.', why: '(10 − 4) ÷ (3 − 1) = 6 ÷ 2 = 3.', setup: {x1: 1, y1: 4, x2: 3, y2: 10}},
    {q: 'A line passes through (−2, 7) and (2, −1). What is its gradient?', answer: -2, traps: [[2, 'Check the sign. Does y go up or down as you move right?'], [-.5, 'That is run ÷ rise. Put the change in y on top.'], [1.5, 'Take care with −1 − 7. It is −8, not 6.']], hint: 'y goes from 7 down to −1. x goes from −2 to 2.', why: '(−1 − 7) ÷ (2 − (−2)) = −8 ÷ 4 = −2. The line goes downhill.', setup: {x1: -2, y1: 7, x2: 2, y2: -1}},
    {q: 'What is the equation of the line through (0, −4) and (2, 6)?', options: ['y = 5x − 4', 'y = −4x + 5', 'y = 5x + 6', 'y = x − 4'], answer: 'y = 5x − 4', traps: [['y = −4x + 5', 'The gradient goes with x and the y-intercept stands alone. You have swapped them.'], ['y = 5x + 6', 'The gradient is right. Where does the line cross the y-axis?'], ['y = x − 4', 'The y-intercept is right. Work out rise ÷ run again.']], hint: 'One of the points is on the y-axis. That gives you c.', why: 'm = (6 − (−4)) ÷ (2 − 0) = 5, and the line crosses the y-axis at −4.', setup: {x1: 0, y1: -4, x2: 2, y2: 6}},
    {q: 'A gym costs £8 to join and £3 a visit. A second gym is free to join and costs £3 a visit. What is true about their graphs?', options: ['They cross once', 'They are parallel', 'They are the same line'], answer: 'They are parallel', traps: [['They cross once', 'Lines cross when one is steeper. What are the two gradients?'], ['They are the same line', 'They start at different heights: £8 and £0.']], hint: 'Compare the gradients first, then the y-intercepts.', why: 'Both gradients are 3, so they climb at the same rate. One always costs £8 more.', steps: [{do: 'Write each cost as an equation.', maths: 'y = 3x + 8\ny = 3x'}, {do: 'Compare the gradients.', maths: 'm = 3 and m = 3', why: 'Equal gradients mean the lines are parallel.'}, {do: 'Compare the y-intercepts.', maths: 'c = 8 and c = 0', why: 'They are different, so the lines never meet.'}]}],
  runs: {columns: ['A', 'B', 'Rise', 'Run', 'Gradient', 'Equation'], take: ({S}) => { const L = of(S); return [`(${S.x1}, ${S.y1})`, `(${S.x2}, ${S.y2})`, L.rise, L.run, L.run ? exact(L.rise, L.run) : 'undefined', eq(S)]; }}});
