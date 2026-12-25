import {lab, canvas, text, axes, ticks, animate, C, frac, round} from '../../kit/kit.js';
import {chance, expected, trial} from './model.js';
const KIND = {coin: {n: 2, names: ['Heads', 'Tails'], verb: 'Flip'}, dice: {n: 6, names: ['6', '5', '4', '3', '2', '1'], verb: 'Roll'}, spinner: {verb: 'Spin'}, bag: {verb: 'Pick'}};
const size = S => KIND[S.kind].n || S.n, name = (S, i) => KIND[S.kind].names?.[i] ?? String(i + 1);
let cv, trials, wins, pts, last, queue = 0, running = false, old = [], hidden = 1, hover = null, every;
const bias = S => S.fair === 'fair' ? 1 : S.fair === 'loaded' ? S.bias : hidden;
const clear = keep => { if (keep && pts?.length > 5) old = [...old, pts].slice(-3); trials = wins = queue = 0; pts = []; last = null; every = 1; };
function one(S) { last = trial(size(S), S.win, bias(S)); trials++; if (last < S.win) wins++; if (trials % every === 0) pts.push([trials, wins / trials]); if (pts.length > 700) { pts = pts.filter((_, i) => i % 2); every *= 2; } }
function go(api, k) { queue += k; if (running) return; running = true; let wait = 0;
  animate(dt => { wait += dt; const slow = queue <= 10 && k <= 10; if (!slow || wait > .11) { wait = 0; for (let i = Math.min(queue, slow ? 1 : Math.max(1, Math.ceil(k / 70))); i > 0; i--, queue--) one(api.S); show(api); } return running = queue > 0; }); }
function show(api) { const {S} = api, n = size(S), p = chance(n, S.win); cv.redraw();
  api.readouts({Trials: trials.toLocaleString('en-GB'), Wins: wins.toLocaleString('en-GB'), 'Expected wins if fair': round(expected(p, trials), 1).toLocaleString('en-GB'), 'What did happen': trials ? `${round(wins / trials, 3)}` : '–', 'What should happen': `${frac(S.win, n)} = ${round(p, 3)}`});
  if (!queue) api.status(!trials ? 'Predict the share of wins, then start with one trial at a time.' : trials < 50 ? `Only ${trials} ${trials === 1 ? 'trial' : 'trials'} so far. Small experiments jump about a lot.` : `After ${trials.toLocaleString('en-GB')} trials the share of wins is ${round(wins / trials, 3)}. How far is it from ${round(p, 3)}?`); }
function device(ctx, S, x, y, r) { const n = size(S), win = last != null && last < S.win;
  if (S.kind === 'coin') { ctx.fillStyle = last == null ? '#fff' : win ? C.blue : C.amberSoft; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.lineWidth = 1; ctx.arc(x, y, r - 7, 0, 7); ctx.stroke(); text(ctx, last == null ? '?' : last ? 'T' : 'H', x, y + 2, {size: r, bold: 1, color: win ? '#fff' : C.ink, align: 'center', base: 'middle'}); }
  if (S.kind === 'dice') { const v = last == null ? 0 : 6 - last; ctx.fillStyle = win ? C.blue : '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - r * .85, y - r * .85, r * 1.7, r * 1.7, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = win ? '#fff' : C.ink;
    const q = r * .45, P = {tl: [-q, -q], tr: [q, -q], ml: [-q, 0], mr: [q, 0], bl: [-q, q], br: [q, q], c: [0, 0]}; for (const k of [[], ['c'], ['tl', 'br'], ['tl', 'c', 'br'], ['tl', 'tr', 'bl', 'br'], ['tl', 'tr', 'c', 'bl', 'br'], ['tl', 'tr', 'ml', 'mr', 'bl', 'br']][v]) { ctx.beginPath(); ctx.arc(x + P[k][0], y + P[k][1], r * .14, 0, 7); ctx.fill(); } }
  if (S.kind === 'spinner') { for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, i / n * 2 * Math.PI, (i + 1) / n * 2 * Math.PI); ctx.closePath(); ctx.fillStyle = i < S.win ? C.blue : C.amberSoft; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    const a = ((last ?? 0) + .5) / n * 2 * Math.PI; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); ctx.stroke(); ctx.lineCap = 'butt'; }
  if (S.kind === 'bag') { ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - r * .5, y - r * .9); ctx.bezierCurveTo(x - r * 1.5, y + r * .2, x - r, y + r, x, y + r); ctx.bezierCurveTo(x + r, y + r, x + r * 1.5, y + r * .2, x + r * .5, y - r * .9); ctx.closePath(); ctx.fill(); ctx.stroke();
    const cr = r * .15; for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), cx = x + (i % 5 - 2) * cr * 2.5, cy = y + r * .72 - row * cr * 2.5; ctx.fillStyle = i < S.win ? C.blue : C.amber; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.fill(); if (i === last) { ctx.lineWidth = 3; ctx.stroke(); } } }
}
function draw(ctx, w, h, S) { const n = size(S), r = 48; device(ctx, S, 74, 70, r);
  text(ctx, `Winning: ${S.win} of ${n}`, 146, 34, {bold: 1}); const gap = Math.min(38, (w - 160) / Math.min(n, 10));
  for (let i = 0; i < n; i++) { const x = 146 + (i % 10) * gap, y = 48 + Math.floor(i / 10) * 40, win = i < S.win, lab = S.kind === 'coin' ? 'HT'[i] : name(S, i); ctx.fillStyle = win ? C.blue : C.amberSoft; ctx.beginPath(); ctx.roundRect(x, y, gap - 4, 32, 6); ctx.fill(); if (i === last) { ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); }
    text(ctx, lab, x + gap / 2 - 2, y + 17, {size: gap < 24 ? 11 : 15, bold: 1, color: win ? '#fff' : C.ink, align: 'center', base: 'middle'}); }
  const box = {l: 48, r: w - 18, t: 168, b: h - 48}, far = Math.max(20, trials), p = chance(n, S.win);
  ctx.fillStyle = '#fff'; ctx.fillRect(box.l, box.t, box.r - box.l, box.b - box.t);
  const {sx, sy} = axes(ctx, box, {x1: far, y1: 1, xt: ticks(far, w < 500 ? 4 : 6).filter(Number.isInteger), yt: [0, .25, .5, .75, 1], xl: 'Number of trials', yl: 'Share of wins so far'});
  const line = (P, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); P.filter(q => q[0] <= far).forEach(([a, b], i) => i ? ctx.lineTo(sx(a), sy(b)) : ctx.moveTo(sx(a), sy(b))); ctx.stroke(); };
  old.forEach(o => line(o, '#a9b5c6', 1.5)); ctx.setLineDash([7, 5]); line([[0, p], [far, p]], C.orange, 2); ctx.setLineDash([]); line(pts, C.blue, 2.5);
  const high = p > .85; text(ctx, `should happen: ${round(p, 3)}`, box.r - 6, sy(p) + (high ? 18 : -8), {size: 14, bold: 1, align: 'right'});
  if (hover != null && pts.length && hover > box.l && hover < box.r) { const v = (hover - box.l) / (box.r - box.l) * far, q = pts.reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a), x = sx(q[0]); ctx.strokeStyle = C.mute; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, box.t); ctx.lineTo(x, box.b); ctx.stroke(); ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(x, sy(q[1]), 5, 0, 7); ctx.fill(); text(ctx, `after ${q[0]}: ${round(q[1], 3)}`, x + (x > w / 2 ? -8 : 8), box.t + 16, {size: 14, bold: 1, align: x > w / 2 ? 'right' : 'left'}); }
}
lab({cover: {click: ['1,000'], wait: 2600}, title: 'Chance machine', level: 'P7 Maths · probability and experiments', paper: 'jotter',
  lead: 'Probability says what should happen. An experiment shows what did happen. Run a few trials, then thousands, and watch how the two compare.',
  controls: [
    {id: 'kind', type: 'choice', label: 'What are you using?', value: 'coin', options: [['coin', 'Coin'], ['dice', 'Dice'], ['spinner', 'Spinner'], ['bag', 'Bag of counters']]},
    {id: 'n', type: 'range', label: 'Number of outcomes', min: 2, max: 20, value: 10, showIf: S => ['spinner', 'bag'].includes(S.kind)},
    {id: 'win', type: 'range', label: 'How many of them win?', min: 0, max: S => size(S), value: 1, help: 'Winning outcomes are blue.'},
    {id: 'fair', type: 'choice', label: 'Is it fair?', value: 'fair', options: [['fair', 'Fair'], ['loaded', 'Loaded'], ['mystery', 'Mystery']], help: 'Mystery may or may not be loaded. Use evidence to decide.'},
    {id: 'bias', type: 'range', label: 'A win is this many times as likely', min: .25, max: 4, step: .25, value: 2, showIf: S => S.fair === 'loaded'}],
  presets: [['Heads on a coin', {}], ['A 6 on a dice', {kind: 'dice', win: 1}], ['3 blue, 9 yellow counters', {kind: 'bag', n: 12, win: 3}], ['Mystery dice', {kind: 'dice', win: 1, fair: 'mystery'}]],
  start(api) { clear(); cv = canvas(api.view, w => w < 500 ? 370 : 430, (c, w, h) => draw(c, w, h, api.S), 'Chance device and a graph of the share of wins against the number of trials');
    cv.c.addEventListener('pointermove', e => { hover = e.offsetX; cv.redraw(); }); cv.c.addEventListener('pointerleave', () => { hover = null; cv.redraw(); });
    api.button('1 trial', () => go(api, 1), 'main'); api.button('10', () => go(api, 10)); api.button('100', () => go(api, 100)); api.button('1,000', () => go(api, 1000));
    api.button('Start again, keep the old line', () => { clear(true); show(api); }, 'quiet');
    api.reveal = api.button('Reveal the mystery', () => { const b = hidden; api.status(b === 1 ? 'It was fair.' : `It was loaded: each winning outcome was ${b} times as likely as a losing one.`); }, 'quiet'); },
  update(api, changed) { if (changed.includes('fair') && api.S.fair === 'mystery' || hidden == null) hidden = [1, 1, 2, 3][Math.floor(Math.random() * 4)]; clear(); old = []; api.reveal.hidden = api.S.fair !== 'mystery'; show(api); },
  working(S) { const n = size(S); return [`Count all the outcomes: ${n}`, `Count the winning outcomes: ${S.win}`, `Probability of a win if fair: ${S.win}/${n} = ${frac(S.win, n)} = ${round(S.win / n, 3)}`, `Probability of not winning: 1 − ${frac(S.win, n)} = ${frac(n - S.win, n)}`, `Expected wins in 60 trials: ${frac(S.win, n)} × 60 = ${round(S.win / n * 60, 1)}`]; },
  tasks: [
    {q: 'A bag has 3 blue and 9 yellow counters. What is the probability of picking blue?', answer: .25, traps: [[1 / 3, 'That is blue over yellow. Use blue over all the counters.'], [.75, 'That is the probability of not picking blue.']], hint: 'Wanted ÷ total. The total is every counter in the bag.', why: '3 out of 12 is 3/12 = 1/4 = 0.25.', setup: {kind: 'bag', n: 12, win: 3}},
    {q: 'You win on 5 or 6 with a fair dice. How many wins do you expect in 150 rolls?', answer: 50, traps: [[25, 'That is for one winning number. Here two numbers win.'], [75, 'That is half of the rolls. 5 and 6 are only 2 of the 6 numbers.'], [30, 'Divide by 6 outcomes, not 5.']], hint: 'Find the probability for one roll, then multiply by 150.', why: '2/6 = 1/3, and 1/3 of 150 = 50.', setup: {kind: 'dice', win: 2}},
    {q: 'A fair coin has landed on heads five times in a row. What is the probability of heads next time?', options: ['Less than 1/2', '1/2', 'More than 1/2'], answer: '1/2', traps: [['Less than 1/2', 'The coin has no memory. Tails is not “due”.'], ['More than 1/2', 'A run of heads can happen by chance. This coin is fair.']], hint: 'Does the coin know what happened before?', why: 'Each flip is separate, so it is still 1/2.', setup: {}},
    {q: 'Which experiment is more likely to give a share of heads outside 0.4 to 0.6?', options: ['10 flips', '1,000 flips'], answer: '10 flips', hint: 'Try each one a few times. Use “Start again, keep the old line” to compare.', why: 'Small experiments vary far more. More trials bring the share closer to 0.5.', setup: {}}],
  runs: {columns: ['Device', 'Winning', 'Trials', 'Wins', 'Did happen', 'Should happen'], take: ({S}) => [S.kind, `${S.win} of ${size(S)}`, trials, wins, trials ? round(wins / trials, 3) : '–', round(chance(size(S), S.win), 3)]}});
