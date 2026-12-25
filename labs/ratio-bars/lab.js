import {lab, canvas, text, animate, C, round, frac, ticks, calm} from '../../kit/kit.js';
import {share, scale} from './model.js';
const NAMES = ['Ana', 'Ben', 'Cal'], FILL = [C.blue, C.orange, C.amber], INK = ['#fff', '#fff', C.ink];
const parts = S => [S.a, S.b, ...(S.c ? [S.c] : [])], money = (S, v) => S.unit === '£' ? '£' + (Number.isInteger(round(v)) ? round(v) : round(v).toFixed(2)) : `${round(v)} ${S.unit}`;
const KNOWN = {total: 'the total', first: 'Ana’s share', second: 'Ben’s share', diff: 'the difference between Ana and Ben'};
let cv, t = 0, stop, goBtn;
const play = api => { stop?.(); t = calm ? 1 : 0; cv.redraw(); if (!calm) stop = animate(dt => { t = Math.min(1, t + dt / 2.2); cv.redraw(); if (t === 1) say(api); return t < 1; }); else say(api); };
const say = ({S, status}) => { if (S.mode === 'scale') { const r = scale(S.n, S.cost, S.m); return status(`One item goes with ${money(S, r.one)}, so ${S.m} items go with ${money(S, r.result)}.`); }
  const r = share(parts(S), S.known, S.amount); if (r) status(`Every part is worth ${money(S, r.one)}. ${r.shares.map((v, i) => `${NAMES[i]}: ${money(S, v)}`).join(', ')}.`); };
function draw(ctx, w, h, S) { S.mode === 'scale' ? drawScale(ctx, w, h, S) : drawShare(ctx, w, h, S); }
function drawShare(ctx, w, h, S) {
  const p = parts(S), r = share(p, S.known, S.amount), left = 62, right = w - 16, max = Math.max(...p), bw = Math.min(90, (right - left) / max), rowH = p.length === 3 ? 62 : 78, bh = rowH - 22; let y = 26;
  p.forEach((n, i) => { text(ctx, NAMES[i], 12, y + bh / 2, {bold: 1, base: 'middle'});
    for (let k = 0; k < n; k++) { const x = left + k * bw; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, bw - 2, bh);
      const extra = S.known === 'diff' && i < 2 && k >= Math.min(S.a, S.b);
      ctx.globalAlpha = .16; ctx.fillStyle = FILL[i]; ctx.fillRect(x, y, bw - 2, bh); ctx.globalAlpha = 1; if (r) ctx.fillRect(x, y, (bw - 2) * t, bh);
      ctx.strokeStyle = extra ? C.ink : FILL[i]; ctx.lineWidth = extra ? 3 : 1.5; ctx.strokeRect(x + .75, y + .75, bw - 3.5, bh - 1.5);
      if (r && t === 1 && bw > 34) text(ctx, S.unit === '£' ? money(S, r.one) : String(round(r.one)), x + bw / 2 - 1, y + bh / 2, {size: bw > 54 ? 15 : 12, bold: 1, color: INK[i], align: 'center', base: 'middle'}); }
    y += rowH; });
  y += 8; text(ctx, 'All the parts together', 12, y + 8, {color: C.mute}); y += 18;
  const sum = p.reduce((a, b) => a + b, 0), uw = (right - 12) / sum; let x = 12;
  p.forEach((n, i) => { ctx.fillStyle = FILL[i]; for (let k = 0; k < n; k++) ctx.fillRect(x + k * uw, y, uw - 2, 34);
    if (n * uw > 40) { const c = x + n * uw / 2 - 1; ctx.fillStyle = FILL[i]; ctx.fillRect(c - 19, y + 5, 38, 24); text(ctx, `${n}/${sum}`, x + n * uw / 2, y + 17, {bold: 1, color: INK[i], align: 'center', base: 'middle'}); } x += n * uw; });
}
function drawScale(ctx, w, h, S) {
  const r = scale(S.n, S.cost, S.m), big = Math.max(S.n, S.m), l = 24, R = w - 36, sx = v => l + v / big * (R - l), y1 = 92, y2 = 196;
  text(ctx, 'Items', 12, 30, {bold: 1}); text(ctx, `Amount (${S.unit})`, 12, y2 + 56, {bold: 1});
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2; for (const y of [y1, y2]) { ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(R, y); ctx.stroke(); }
  for (const v of ticks(big, Math.min(big, w < 500 ? 5 : 10)).filter(Number.isInteger)) { ctx.fillStyle = C.ink; ctx.fillRect(sx(v), y1 - 6, 1.5, 12); ctx.fillRect(sx(v), y2 - 6, 1.5, 12); }
  const mark = (v, amt, col, show, up) => { const x = sx(v); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y1 + (y2 - y1) * (show ? 1 : Math.min(1, t * 1.2))); ctx.stroke();
    ctx.fillStyle = col; for (const y of [y1, ...(show || t === 1 ? [y2] : [])]) { ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
    const a = x < 40 ? 'left' : x > w - 60 ? 'right' : 'center'; text(ctx, String(v), x, y1 - 16 - up, {bold: 1, align: 'center'}); text(ctx, show || t === 1 ? money(S, amt) : '?', x, y2 + 26 , {bold: 1, align: a}); };
  if (S.n !== 1 && S.m !== 1) { const near = sx(1) - l < 60 && (sx(Math.min(S.n, S.m)) - sx(1) < 70); if (!near || t < 1) mark(1, r.one, C.amber, false, 0); else { mark(1, r.one, C.amber, false, 0); } }
  mark(S.n, S.cost, C.blue, true, 0); if (S.m !== S.n) mark(S.m, r.result, C.orange, false, 0);
}
lab({title: 'Ratio bars', level: 'Maths · ratio and proportion', paper: 'jotter',
  lead: 'Every part of a ratio is worth the same amount. Build the bars, predict the value of one part, then fill them to check.',
  controls: [
    {id: 'mode', type: 'choice', label: 'What are you doing?', value: 'share', options: [['share', 'Sharing in a ratio'], ['scale', 'Scaling up or down']]},
    {id: 'a', type: 'range', label: 'Ana’s parts', min: 1, max: 12, value: 3, showIf: S => S.mode === 'share'},
    {id: 'b', type: 'range', label: 'Ben’s parts', min: 1, max: 12, value: 5, showIf: S => S.mode === 'share'},
    {id: 'c', type: 'range', label: 'Cal’s parts', min: 0, max: 12, value: 0, help: 'Use 0 to leave Cal out.', showIf: S => S.mode === 'share'},
    {id: 'known', type: 'choice', label: 'The amount I know is…', value: 'total', options: [['total', 'the total'], ['first', 'Ana’s share'], ['second', 'Ben’s share'], ['diff', 'the difference']], showIf: S => S.mode === 'share'},
    {id: 'amount', type: 'range', label: 'Amount', min: 1, max: 500, value: 56, showIf: S => S.mode === 'share'},
    {id: 'n', type: 'range', label: 'Items I know about', min: 1, max: 20, value: 4, showIf: S => S.mode === 'scale'},
    {id: 'cost', type: 'range', label: 'Amount for those items', min: 1, max: 500, value: 10, showIf: S => S.mode === 'scale'},
    {id: 'm', type: 'range', label: 'Items I want', min: 1, max: 20, value: 7, showIf: S => S.mode === 'scale'},
    {id: 'unit', type: 'choice', label: 'Units', value: '£', options: [['£', '£'], ['g', 'grams'], ['cm', 'cm']]}],
  presets: [['Share £56 in 3 : 5', {}], ['Three people', {a: 2, b: 3, c: 4, amount: 72}], ['Only one share known', {a: 2, b: 5, known: 'second', amount: 45}], ['Only the difference known', {a: 5, b: 8, known: 'diff', amount: 24}], ['Recipe for 10', {mode: 'scale', n: 6, cost: 450, m: 10, unit: 'g'}]],
  start(api) { cv = canvas(api.view, w => 300, (c, w, h) => draw(c, w, h, api.S), 'Bar model of a ratio'); goBtn = api.button('Fill the parts', () => play(api), 'main'); },
  update(api) { const {S} = api; stop?.(); t = 0; cv.redraw(); goBtn.textContent = S.mode === 'scale' ? 'Find the amounts' : 'Fill the parts';
    if (S.mode === 'scale') { api.readouts({'Items known': `${S.n} → ${money(S, S.cost)}`, 'Items wanted': S.m}); goBtn.disabled = false; return api.status('How much goes with one item? Predict it, then press Find the amounts.'); }
    const ok = share(parts(S), S.known, S.amount), p = parts(S); goBtn.disabled = !ok; api.readouts({Ratio: p.join(' : '), 'Total parts': p.reduce((x, y) => x + y), 'You know': `${KNOWN[S.known]} is ${money(S, S.amount)}`});
    api.status(ok ? 'What is one part worth? Predict it, then press Fill the parts.' : 'Ana and Ben have the same number of parts, so there is no difference to work from. Change one of them.'); },
  working(S) { if (S.mode === 'scale') { const r = scale(S.n, S.cost, S.m); return [`One item: ${S.cost} ÷ ${S.n} = ${money(S, r.one)}${Number.isInteger(r.one * 100) ? '' : ' (rounded)'}`, `${S.m} items: ${S.cost} ÷ ${S.n} × ${S.m} = ${money(S, r.result)}`]; }
    const p = parts(S), r = share(p, S.known, S.amount); if (!r) return null; const per = {total: `Total parts: ${p.join(' + ')} = ${r.per}`, first: `Ana has ${r.per} parts`, second: `Ben has ${r.per} parts`, diff: `Difference in parts: ${r.per}`}[S.known];
    return [per, `One part: ${S.amount} ÷ ${r.per} = ${money(S, r.one)}`, ...p.map((n, i) => `${NAMES[i]}: ${n} × one part = ${money(S, r.shares[i])}, which is ${frac(n, r.sum)} of the total`), `Check: the shares add up to ${money(S, r.total)}`]; },
  tasks: [
    {q: 'Ana and Ben share £56 in the ratio 3 : 5. How many pounds does Ana get?', answer: 21, traps: [[33.6, 'You found 3/5 of the total. The ratio 3 : 5 has 8 parts altogether, so Ana gets 3/8.'], [35, 'That is Ben’s share. Ana is named first, so she gets the 3.'], [7, 'That is one part. Ana has three of them.'], [18.67, 'You divided by 3. Divide by the total number of parts, 3 + 5.']], hint: 'Count all the parts first, then find what one part is worth.', why: '56 ÷ 8 = 7 for one part, and 3 × 7 = 21.', setup: {}},
    {q: 'The ratio is 5 : 8 and Ben gets £24 more than Ana. How many pounds are shared altogether?', answer: 104, traps: [[24, 'That is only the extra. How many parts make up the extra?'], [312, '£24 is worth 3 parts, not 1 part.'], [40, 'That is Ana’s share.'], [64, 'That is Ben’s share.']], hint: 'The extra is 8 − 5 = 3 parts, so 3 parts are worth £24.', why: 'One part is 24 ÷ 3 = 8, and 13 parts × 8 = 104.', setup: {a: 5, b: 8, known: 'diff', amount: 24}},
    {q: 'Ana has 2 parts and Ben has 6 parts. What fraction of the total does Ana get?', options: ['1/3', '1/4', '2/6', '6/8'], answer: '1/4', traps: [['1/3', 'That compares Ana with Ben. Compare Ana with everyone: 2 out of 2 + 6.'], ['2/6', 'That compares Ana with Ben. Compare Ana with everyone: 2 out of 2 + 6.'], ['6/8', 'That is Ben’s fraction.']], hint: 'Look at the joined bar under the two rows.', why: 'There are 8 parts and Ana has 2 of them: 2/8 = 1/4.', setup: {a: 2, b: 6, amount: 40}},
    {q: '6 portions need 450 g of flour. How many grams do 10 portions need?', answer: 750, traps: [[454, 'Adding 4 does not keep the recipe in proportion. Find one portion first.'], [75, 'That is one portion. You need ten.'], [4500, 'You multiplied by 10 without finding one portion first.']], hint: 'Find the amount for one portion, then multiply.', why: '450 ÷ 6 = 75 g for one, and 10 × 75 = 750 g.', setup: {mode: 'scale', n: 6, cost: 450, m: 10, unit: 'g'}}],
  runs: {columns: ['Ratio or items', 'Known', 'One part', 'Result'], take: ({S}) => { if (S.mode === 'scale') { const r = scale(S.n, S.cost, S.m); return [`${S.n} to ${S.m}`, money(S, S.cost), money(S, r.one), money(S, r.result)]; }
    const r = share(parts(S), S.known, S.amount); return [parts(S).join(':'), `${KNOWN[S.known]} ${money(S, S.amount)}`, r ? money(S, r.one) : '–', r ? r.shares.map(v => money(S, v)).join(' / ') : '–']; }}});
