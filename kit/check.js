// “Check my answer” (a student's own question) and “Practise” (fresh questions made by the lab).
import {el, button} from './base.js'; import {show, mix, sup} from './num.js'; import {judge, numbersIn, readAnswer, agrees, dice} from './answer.js';

const reply = (out, ok, msg) => { out.className = ok ? 'good' : 'poor'; out.replaceChildren(el('b', {}, ok ? '✓ Correct. ' : '✗ Not yet. '), msg || ''); };
const ask = (label, onsubmit, unit) => { const i = el('input', {type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false}); i.setAttribute('aria-label', label); return {i, form: el('form', {className: 'ask', onsubmit: e => { e.preventDefault(); onsubmit(i.value); }}, i, unit ? el('span', {}, unit) : null, el('button', {className: 'main'}, 'Check'))}; };
export const stepList = steps => el('ol', {className: 'steps'}, steps.map(x => stepItem(x)));
export function stepItem(x, fresh) { const o = typeof x === 'string' ? {do: x} : x; return el('li', {className: fresh ? 'fresh' : ''}, el('span', {}, o.do), o.maths ? el('b', {className: 'maths'}, o.maths) : null, o.why ? el('small', {}, o.why) : null); }

/** The results a student can check: what the lab lists in `checks(S)`, or else every result on show that is a number. */
export function checksOf(cfg, S, shown) {
  if (cfg.checks) return cfg.checks(S).filter(c => c.value != null && !(typeof c.value === 'number' && !Number.isFinite(c.value))).map(c => ({id: c.label, ...c}));
  return Object.entries(shown).flatMap(([label, v]) => { const n = numbersIn(v); if (!n) return []; const first = String(v).split(/,\s+|\s+or\s+/)[0].split('≈')[0], r = readAnswer(first), dp = (first.replace(/,(?=\d{3})/g, '').match(/\.(\d+)/) || ['', ''])[1].length, tol = n.length === 1 && n[0] ? Math.min(.01, .5 * 10 ** -dp / Math.abs(n[0])) : undefined;
    return [{id: label, label, value: n.length > 1 ? n : n[0], unit: r.percent ? '%' : r.unit, tol: Number.isInteger(n[0]) && Math.abs(n[0]) < 20 ? undefined : tol, said: String(v)}]; });
}
/** A number as a student would write it. Very big and very small ones use standard form. */
const write = x => { const a = Math.abs(x); if (!a || a >= 1e-3 && a < 1e8) return show(Number.isInteger(x) ? x : Number(x.toPrecision(a >= 1 ? 6 : 4)), 6); const e = Math.floor(Math.log10(a)); return `${show(x / 10 ** e, 3)} × 10${sup(e)}`; };
const valueText = c => c.said ?? (Array.isArray(c.value) ? c.value.map(x => typeof x === 'number' ? write(x) : x).join(c.join || ' or ') : typeof c.value === 'number' ? write(c.value) : c.value) + (c.unit && !c.said ? (/^[%°]/.test(c.unit) ? '' : ' ') + c.unit : '');
/** Looks for one control that would make the student's answer right: usually a number copied down wrongly. */
export function explains(cfg, S, id, typed) {
  if (!cfg.checks) return null; let best = null; const lim = v => typeof v === 'function' ? v(S) : v;
  const test = T => { try { cfg.fix?.(T, S); const c = cfg.checks(T).find(x => (x.id ?? x.label) === id); return c && c.value != null && judge(typed, {answer: c.value, unit: c.unit, tol: c.tol}).ok; } catch { return false; } };
  const nums = cfg.controls.filter(c => c.type === 'range' && (!c.showIf || c.showIf(S)));
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) { const a = nums[i], b = nums[j], va = S[a.id], vb = S[b.id]; if (va !== vb && va >= lim(b.min) && va <= lim(b.max) && vb >= lim(a.min) && vb <= lim(a.max) && test({...S, [a.id]: vb, [b.id]: va})) return {set: {[a.id]: vb, [b.id]: va}, text: `Your answer fits if ${a.label} and ${b.label} are swapped round. Check which is which.`}; }
  for (const c of nums) { const lo = lim(c.min), hi = lim(c.max), st = c.step || 1, n = Math.round((hi - lo) / st); if (!(n > 0) || n > 400) continue;
    for (let k = 0; k <= n; k++) { const v = Number((lo + k * st).toFixed(6)); if (v === S[c.id]) continue; const far = Math.abs(v - S[c.id]) / (hi - lo); if ((!best || far < best.far) && test({...S, [c.id]: v})) best = {far, set: {[c.id]: v}, text: `Your answer would be right if ${c.label} was ${show(v, 6)}${c.unit ? ' ' + c.unit : ''}, not ${show(S[c.id], 6)}. Did you use a different number?`}; } }
  return best;
}

export function checkPanel({cfg, api, S, results, hush, openSteps}) {
  const box = el('div', {}), out = el('output'), bar = el('div', {className: 'bar'}), pick = el('select', {onchange: () => clear()}); pick.setAttribute('aria-label', 'What did you work out?'); let list = [], misses = 0, unit = el('span');
  const {i, form} = ask('Your answer', typed => {
    const c = list.find(x => x.id === pick.value); if (!c) return; const r = judge(typed, {answer: c.value, unit: c.unit, tol: c.tol, traps: c.traps, accept: c.accept}); bar.replaceChildren(); if (r.unread) { out.className = 'poor'; out.textContent = r.msg; return; }
    if (r.ok) { hush(false); reply(out, true, `${r.msg || ''}${c.label}: ${valueText(c)}.`); bar.append(button('See the working', () => openSteps(99))); return; }
    misses++; const why = r.msg ? null : explains(cfg, {...S}, c.id, typed); reply(out, false, r.msg || why?.text || 'Check that the controls match your question, then try the first step.');
    if (c.show) bar.append(button('See my answer on the model', () => tryOut(c.show(readAnswer(typed).v)))); else if (why) bar.append(button('Show that on the model', () => tryOut(why.set)));
    bar.append(button(misses < 2 ? 'Show the first step' : 'Show the next step', () => openSteps(misses))); if (misses > 1) bar.append(button('Show the answer', () => { hush(false); out.className = ''; out.textContent = `${c.label}: ${valueText(c)}.`; }));
  });
  const tryOut = set => { const mine = {...S}; hush(false); api.set(set); bar.replaceChildren(button('Back to my question', () => { api.set(mine); hush(true); bar.replaceChildren(); out.textContent = ''; i.focus(); }, 'main')); };
  const clear = () => { misses = 0; out.textContent = ''; bar.replaceChildren(); const c = list.find(x => x.id === pick.value); unit.textContent = c?.unit || ''; hush(true); };
  i.after(unit); const none = el('p', {className: 'note'}, 'There is no number to check with these settings. Change the controls first.');
  box.append(el('h2', {}, 'Check my answer'), el('ol', {className: 'how'}, el('li', {}, 'Set the controls to the numbers in your question.'), el('li', {}, 'Choose what you worked out: ', pick), el('li', {}, 'Type your answer. A fraction, a unit or standard form is fine.', form)), none, out, bar);
  let on = false; return {box, open() { on = true; this.update(); clear(); }, leave() { on = false; hush(false); }, update() { if (!on) return; const was = pick.value; list = checksOf(cfg, S, results()); const names = list.map(c => c.id); if (names.join('|') !== [...pick.options].map(o => o.value).join('|')) { pick.replaceChildren(...list.map(c => el('option', {value: c.id}, c.label))); if (names.includes(was)) pick.value = was; } none.hidden = list.length > 0; form.hidden = pick.hidden = !list.length; if (!bar.querySelector('.main')) clear(); }};
}

export const LEVELS = [[1, 'Easier'], [2, 'Standard'], [3, 'Harder']];
/** Makes question number n of a set. The same code always gives the same questions. */
export function makeItem(makers, code, n, level, kind) { const r = dice(`${code}|${n}|${level}`), can = makers.filter(m => (kind == null || m.name === kind) && (!m.levels || m.levels.includes(level))), m = can.length ? can[kind == null ? (Math.floor(dice(`${code}|${level}`).next() * can.length) + n) % can.length : 0] : null; return m && {name: m.name, ...m.make(r, level)}; }

export function practisePanel({cfg, api, defaults, makers, hush, top, code, slot}) {
  let level = 2, kind = null, n = 0, item, tries = 0, done = false; const marks = []; const box = el('div', {}), card = el('div', {className: 'card'}), score = el('p', {className: 'note', role: 'status'}); let ready = false; setTimeout(() => { ready = true; }, 1500);
  let set = code || String(1000 + Math.floor(Math.random() * 9000));
  const lv = el('div', {className: 'seg'}, LEVELS.filter(([v]) => makers.some(m => !m.levels || m.levels.includes(v))).map(([v, l]) => { const b = button(l, () => { level = v; start(); }); b.dataset.level = v; return b; }));
  const names = makers.map(m => m.name), topics = names.length > 1 ? el('select', {onchange: e => { kind = e.target.value || null; start(); }}, el('option', {value: ''}, 'Mixed questions'), names.map(x => el('option', {value: x}, x))) : null; topics?.setAttribute('aria-label', 'Kind of question');
  const steps = () => item.steps || (item.set && cfg.working?.({...defaults, ...item.set})) || null;
  const finish = ok => { if (!done) { done = true; marks.push(ok && tries === 0); } hush(false); api.asking = null; say(); }, say = () => { const right = marks.filter(Boolean).length; score.textContent = marks.length ? `${right} of ${marks.length} right first time.` : ''; };
  // A question answered on the model sits right under the picture, so the question, the picture and the controls are together.
  const away = el('p', {className: 'note'}, 'This question is answered on the model. It is waiting under the picture.'), home = () => { if (item?.goal) { card.after(away); slot.append(card); } else { away.after(card); away.remove(); } };
  function next() {
    item = makeItem(makers, set, n, level, kind); tries = 0; done = false; card.replaceChildren(); if (!item) { home(); card.append(el('p', {className: 'note'}, 'No questions of this kind at this level. Choose another level.')); return; }
    const out = el('output'), bar = el('div', {className: 'bar'}), extra = el('div', {}), more = button('Next question', () => { n++; next(); }, 'main'), solve = () => { const st = steps(); extra.replaceChildren(st ? stepList(st) : ''); };
    const after = (ok, msg, v) => { bar.replaceChildren(); if (ok) { finish(true); reply(out, true, `${msg ? msg + ' ' : ''}${item.why || ''}`); if (item.set && !item.goal) bar.append(button('Show it on the model', () => { api.set({...defaults, ...item.set}); top(); })); if (steps()) bar.append(button('Show the working', solve)); bar.append(more); more.focus({preventScroll: true}); return; }
      reply(out, false, msg || item.hint || 'Try again, or look at the working.'); if (!done) { done = true; marks.push(false); say(); } tries++;
      if (item.show && Number.isFinite(v)) bar.append(button('See my answer on the model', () => { hush(false); api.set({...defaults, ...item.set, ...item.show(v)}); top(); }));
      if (tries > 1 && item.hint && msg !== item.hint) bar.append(el('p', {className: 'note'}, item.hint)); if (item.goal ? tries > 1 : item.set) bar.append(button(item.goal ? 'Show me' : 'Show it on the model', () => { hush(false); api.set({...defaults, ...item.set}); top(); })); if (tries > 1 && steps()) bar.append(button('Show the working', solve)); bar.append(more); };
    card.append(el('p', {className: 'q'}, item.q));
    home(); if (item.goal) { api.asking = item; api.set({...defaults, ...item.start}); hush(item.hide !== false); if (ready) top(); card.append(el('p', {className: 'note'}, 'Use the controls or drag the model. Then check it.'), el('div', {className: 'bar'}, button('Check the model', () => { const r = item.goal(api.S); after(r === true, r === true ? '' : typeof r === 'string' ? r : ''); }, 'main'))); }
    else if (item.options) { hush(true); card.append(el('div', {className: 'seg'}, mix(item.options, item.q).map(o => button(o, () => after(o === item.answer, o === item.answer ? '' : (item.traps || []).find(t => t[0] === o)?.[1]))))); }
    else { hush(true); const a = ask('Your answer', t => { const r = judge(t, item); if (r.unread) { out.className = 'poor'; out.textContent = r.msg; } else after(r.ok, r.msg, readAnswer(t).v); }, item.unit); card.append(a.form); }
    card.append(out, bar, extra);
  }
  const start = () => { n = 0; marks.length = 0; say(); for (const b of lv.children) b.classList.toggle('on', +b.dataset.level === level); codeBox.value = set; next(); };
  const codeBox = el('input', {type: 'text', maxLength: 12, className: 'code', onchange: () => { set = codeBox.value.replace(/[^a-z0-9]/gi, '').slice(0, 12) || set; start(); }}); codeBox.setAttribute('aria-label', 'Question set number');
  const print = () => { const items = []; for (let k = 0, i = 0; items.length < 10 && i < 40; i++) { const x = makeItem(makers, set, i, level, kind); if (x && !x.goal) { items.push(x); k++; } }
    const sheet = el('section', {className: 'sheet'}, el('h1', {}, cfg.title), el('p', {}, `Set ${set}, ${LEVELS.find(l => l[0] === level)[1].toLowerCase()}. Name:`), el('ol', {}, items.map(x => el('li', {}, el('p', {}, x.q), x.options ? el('p', {}, mix(x.options, x.q).map((o, i) => `${'ABCDE'[i]}  ${o}`).join('     ')) : el('p', {className: 'gap'}, 'Working:'), el('p', {}, x.options ? '' : `Answer: ____________ ${x.unit || ''}`)))), el('h1', {className: 'break'}, 'Answers'), el('ol', {}, items.map(x => el('li', {}, `${valueText({value: x.answer, unit: x.unit})}. ${x.why || ''}`))));
    document.body.append(sheet); document.body.classList.add('printing'); const off = () => { sheet.remove(); document.body.classList.remove('printing'); }; addEventListener('afterprint', off, {once: true}); window.print(); };
  box.append(el('h2', {}, 'Practise'), el('div', {className: 'pick'}, lv, topics), card, score, el('details', {className: 'small'}, el('summary', {}, 'Same questions for the whole class'), el('p', {className: 'note'}, 'Everyone who types this number gets the same questions.'), el('div', {className: 'bar'}, codeBox, button('New set', () => { set = String(1000 + Math.floor(Math.random() * 9000)); start(); }), makers.some(m => !m.model) ? button('Print 10 questions', print) : null)));
  return {box, open() { slot.hidden = false; if (!item) start(); else if (item.goal && !done) { api.asking = item; hush(item.hide !== false); } else if (!done) hush(true); }, leave() { slot.hidden = true; api.asking = null; hush(false); }, code: () => set};
}

/**
 * Makes hundreds of practice questions and checks each one against the lab itself. The browser test runs this. Returns a list of faults.
 * A question with `from: 'Moles'` must give the same answer as the lab's own check called Moles when the lab is set to `set`.
 */
export function selfTest({cfg, defaults, clean, makers}) {
  const out = new Set(), full = v => { const T = {...defaults, ...v}; cfg.fix?.(T, {...defaults}); for (const c of cfg.controls) T[c.id] = clean(c, T[c.id], T); return T; }, odd = t => /NaN|undefined|Infinity|\[object|\+ [-−]|− −/.test(t);
  const fits = (what, v) => { if (!v) return; const T = full(v); for (const k in v) { const c = cfg.controls.find(x => x.id === k); if (!c) out.add(`${what}: there is no control called ${k}`); else if (typeof v[k] === 'number' ? Math.abs(T[k] - v[k]) > 1e-6 * Math.max(1, Math.abs(v[k])) : T[k] !== v[k]) out.add(`${what}: control ${k} cannot be ${v[k]}, it becomes ${T[k]}`); } };
  if (cfg.checks) { const r = dice('checks'); for (let i = 0; i < 300; i++) { const T = {...defaults}; if (i) for (const c of cfg.controls) { const lo = typeof c.min === 'function' ? c.min(T) : c.min, hi = typeof c.max === 'function' ? c.max(T) : c.max; T[c.id] = c.type === 'range' ? r.step(lo, hi, c.step || 1) : c.type === 'choice' ? r.pick(c.options)[0] : c.type === 'check' ? r.next() < .5 : T[c.id]; } const F = full(T);
    let list; try { list = cfg.checks(F); } catch (e) { out.add(`checks() fails: ${e.message}`); break; } const ids = list.map(c => c.id ?? c.label); if (new Set(ids).size !== ids.length) out.add('checks: two have the same name'); if (!i && !list.length) out.add('checks: nothing to check at the start');
    for (const c of list) { if (c.value == null) continue; const v = [c.value].flat(); if (v.some(x => typeof x === 'number' ? !Number.isFinite(x) : odd(String(x)))) out.add(`check ${c.label} is ${c.value} at ${JSON.stringify(F)}`.slice(0, 260)); else if (!judge([c.value].flat().join(', '), {answer: c.value, unit: c.unit, tol: c.tol}).ok) out.add(`check ${c.label} refuses its own value ${c.value}`); } } }
  for (const m of makers) for (const lv of m.levels || [1, 2, 3]) { const seen = new Set(); for (let n = 0; n < 120; n++) { let x; const what = `practice “${m.name}” level ${lv}`; try { x = m.make(dice(`test|${n}|${lv}`), lv); } catch (e) { out.add(`${what} fails: ${e.message}`); break; } seen.add(x.q + JSON.stringify(x.start || ''));
    if (!x.q || odd([x.q, x.why, x.hint, x.unit || '', ...(x.traps || []).map(t => t[1])].join(' '))) out.add(`${what}: odd text in “${x.q}” / “${x.why}”`); if (!x.hint || !x.why) out.add(`${what}: needs a hint and a why`); fits(what, x.set); fits(what, x.start);
    if (x.goal) { if (!m.model) out.add(`${what}: add model: true`); if (!x.set) { out.add(`${what}: needs set, a set-up that solves it`); continue; } if (x.goal(full(x.set)) !== true) out.add(`${what}: “${x.q}” refuses its own solution: ${x.goal(full(x.set))}`); const f = x.goal(full(x.start)); if (f === true) out.add(`${what}: “${x.q}” is solved before it starts`); else if (typeof f !== 'string') out.add(`${what}: goal must return true or a sentence of advice`); continue; }
    const nums = [x.answer].flat(); if (x.answer == null || nums.some(v => typeof v === 'number' && !Number.isFinite(v))) out.add(`${what}: answer ${x.answer} in “${x.q}”`);
    if (x.options) { if (new Set(x.options).size !== x.options.length || !x.options.includes(x.answer)) out.add(`${what}: options are wrong in “${x.q}”`); for (const o of x.options) if (o !== x.answer && !(x.traps || []).some(t => t[0] === o)) out.add(`${what}: “${o}” has no advice`); }
    for (const [v] of x.traps || []) if (x.options && !x.options.includes(v)) out.add(`${what}: trap ${v} is not one of the options in “${x.q}”`);
    if (x.from) { const c = cfg.checks?.(full(x.set)).find(k => (k.id ?? k.label) === x.from); if (!c) out.add(`${what}: the lab has no check called ${x.from}`); else { const a = [c.value].flat(), b = nums; if (a.length !== b.length || !b.every(v => a.some(w => typeof v === 'number' ? Math.abs(v - w) <= Math.max(1e-9, Math.abs(w) * 6e-3) : String(v) === String(w)))) out.add(`${what}: “${x.q}” says ${x.answer}, but the lab says ${c.value}`); } }
    const st = x.steps || (x.set && cfg.working?.(full(x.set))); if (st && odd(st.map(k => typeof k === 'string' ? k : `${k.do} ${k.maths || ''} ${k.why || ''}`).join(' ').replace(/undefined\./g, ''))) out.add(`${what}: odd text in the working for “${x.q}”`); }
    if (seen.size < (m.model || lv === 1 ? 6 : 10)) out.add(`practice “${m.name}” level ${lv}: only ${seen.size} different questions`); }
  return [...out].slice(0, 25);
}
