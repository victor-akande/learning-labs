// Shared lab kit. A lab is a config object; this file builds the page around it.
export const C = {ink:'#16233d',mute:'#4f5d76',line:'#c5d0de',blue:'#1f6fc4',orange:'#d9480f',amber:'#eda100',ok:'#1b7a3d',bad:'#b3261e',
  blueSoft:'#d5e5f6',orangeSoft:'#fadccf',amberSoft:'#fdeec6'};
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list' && k !== 'form') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat().filter(x => x != null));
  return n;
}
import {parseAnswer, matches, round, mix} from './num.js';
export * from './num.js';

// Older school devices have no rounded rectangles on a canvas: draw square corners there.
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };

/** Canvas that follows its container and the screen's pixel density. */
export function canvas(parent, height, draw, label) {
  const c = el('canvas', {role: 'img'}); c.setAttribute('aria-label', label); parent.append(c);
  const ctx = c.getContext('2d'); let w = 0, h = 0, queued = false;
  const paint = () => { queued = false; if (!w) return; const r = devicePixelRatio || 1;
    ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h); draw(ctx, w, h); };
  const fit = () => { w = parent.clientWidth; h = typeof height === 'function' ? height(w) : height; const r = devicePixelRatio || 1;
    c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.height = h + 'px'; paint(); };
  new ResizeObserver(fit).observe(parent);
  return {c, fit, redraw() { if (!queued) { queued = true; requestAnimationFrame(paint); } }, describe(t) { c.setAttribute('aria-label', t); }};
}
export function text(ctx, s, x, y, {size = 15, bold, color = C.ink, align = 'left', base = 'alphabetic'} = {}) {
  ctx.font = `${bold ? 700 : 400} ${size}px Lexend, Verdana, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y);
}
/** A short label on a white patch, kept inside the picture. Use it for any label that may sit on top of a line, a shape or an axis number. */
export function tag(ctx, s, x, y, {size = 14, bold = 1, color = C.ink, bg = '#fff', w = ctx.canvas.clientWidth, h = ctx.canvas.clientHeight} = {}) {
  ctx.font = `${bold ? 700 : 400} ${size}px Lexend, Verdana, sans-serif`; const k = ctx.measureText(s).width / 2 + 6, v = size / 2 + 5; x = Math.max(k + 2, Math.min(w - k - 2, x)); y = Math.max(v + 2, Math.min(h - v - 2, y));
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - k, y - v, 2 * k, 2 * v, 5); ctx.fill(); ctx.tagging = true; text(ctx, s, x, y + 1, {size, bold, color, align: 'center', base: 'middle'}); ctx.tagging = false;
}
export function stacked(ctx, n, d, x, y, size = 15, color = C.ink) {
  text(ctx, n, x, y - 4, {size, bold: 1, color, align: 'center'}); text(ctx, d, x, y + size, {size, bold: 1, color, align: 'center'});
  const w = Math.max(ctx.measureText(n).width, ctx.measureText(d).width) + 4; ctx.fillRect(x - w / 2, y, w, 1.5);
}
export function ticks(max, count = 5) {
  if (!(max > 0)) max = 1;
  const raw = max / count, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].find(m => m * p >= raw - 1e-12) * p, out = [];
  for (let i = 0; i * step <= max + step * 1e-6; i++) out.push(round(i * step, 6));
  return out;
}
/** Axes for one plot. Returns the two scales. */
export function axes(ctx, box, {x0 = 0, x1, y1, xt, yt, xl, yl, grid = true}) {
  const {l, t, r, b} = box, sx = v => l + (v - x0) / (x1 - x0) * (r - l), sy = v => b - v / y1 * (b - t);
  ctx.lineWidth = 1;
  for (const v of yt) { ctx.strokeStyle = C.line; if (grid) { ctx.beginPath(); ctx.moveTo(l, sy(v)); ctx.lineTo(r, sy(v)); ctx.stroke(); }
    text(ctx, String(v), l - 8, sy(v), {size: 13, color: C.mute, align: 'right', base: 'middle'}); }
  for (const v of xt) text(ctx, v.toLocaleString('en-GB'), sx(v), b + 18, {size: 13, color: C.mute, align: 'center'});
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(l, t); ctx.lineTo(l, b); ctx.lineTo(r, b); ctx.stroke();
  text(ctx, xl, (l + r) / 2, b + 38, {size: 14, align: 'center'}); text(ctx, yl, l, t - 10, {size: 14});
  return {sx, sy};
}
/** A four-quadrant grid. Returns scales, their inverses, and a clipped curve plotter. */
export function plane(ctx, box, {x0 = -10, x1 = 10, y0 = -10, y1 = 10, step, ystep, xl = 'x', yl = 'y'} = {}) {
  const {l, t, r, b} = box, sx = v => l + (v - x0) / (x1 - x0) * (r - l), sy = v => b - (v - y0) / (y1 - y0) * (b - t);
  const gap = (n, px) => { const raw = n / px * 34, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].find(m => m * p >= raw - 1e-9) * p; }, dx = step || gap(x1 - x0, r - l), dy = ystep || gap(y1 - y0, b - t), ax = Math.min(b, Math.max(t, sy(0))), ay = Math.min(r, Math.max(l, sx(0)));
  ctx.lineWidth = 1; ctx.strokeStyle = C.line;
  for (let i = Math.ceil(x0 / dx - 1e-9); i * dx <= x1 + 1e-9; i++) { const v = round(i * dx, 6); ctx.beginPath(); ctx.moveTo(sx(v), t); ctx.lineTo(sx(v), b); ctx.stroke(); if (v) text(ctx, String(v).replace('-', '−'), sx(v), ax + 16, {size: 12, color: C.mute, align: 'center'}); }
  for (let i = Math.ceil(y0 / dy - 1e-9); i * dy <= y1 + 1e-9; i++) { const v = round(i * dy, 6); ctx.beginPath(); ctx.moveTo(l, sy(v)); ctx.lineTo(r, sy(v)); ctx.stroke(); if (v) text(ctx, String(v).replace('-', '−'), ay - 6, sy(v), {size: 12, color: C.mute, align: 'right', base: 'middle'}); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.75; ctx.beginPath(); ctx.moveTo(l, ax); ctx.lineTo(r, ax); ctx.moveTo(ay, t); ctx.lineTo(ay, b); ctx.stroke(); text(ctx, xl, r - 4, ax - 8, {size: 14, bold: 1, align: 'right'}); text(ctx, yl, ay + 8, t + 14, {size: 14, bold: 1});
  return {sx, sy, ux: p => x0 + (p - l) / (r - l) * (x1 - x0), uy: p => y0 + (b - p) / (b - t) * (y1 - y0),
    curve(f, {color = C.blue, width = 3, dash = []} = {}) { ctx.save(); ctx.beginPath(); ctx.rect(l, t, r - l, b - t); ctx.clip(); ctx.beginPath(); let pen = false, last = 0; for (let p = l; p <= r; p += 1) { const v = f(x0 + (p - l) / (r - l) * (x1 - x0)); if (!Number.isFinite(v)) { pen = false; continue; } const y = Math.max(t - 4000, Math.min(b + 4000, sy(v))); if (pen && Math.abs(y - last) > (b - t) * 3) pen = false; pen ? ctx.lineTo(p, y) : ctx.moveTo(p, y); pen = true; last = y; } ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }};
}
/** Lets a student drag points on a canvas with a mouse, finger or pen. grab(x, y) returns a handle name or null; move(handle, x, y) uses it. */
export function draggable(c, {grab, move, drop}) {
  let held = null; const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => { held = grab(...at(e)); if (held != null) { c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; e.preventDefault(); } });
  c.addEventListener('pointermove', e => { if (held != null) move(held, ...at(e)); else if (e.pointerType === 'mouse') c.style.cursor = grab(...at(e)) != null ? 'grab' : ''; });
  c.addEventListener('touchstart', e => { const r = c.getBoundingClientRect(), q = e.touches[0]; if (grab(q.clientX - r.left, q.clientY - r.top) != null) e.preventDefault(); }, {passive: false});
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { if (held != null) { held = null; c.style.cursor = ''; drop?.(); } });
}
/** Filled dot with a white ring: the standard look for something you can drag. */
export function handle(ctx, x, y, color = C.ink, r = 9) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 7); ctx.stroke(); }
/** Calls step(dt seconds) each frame until it returns false. */
export function animate(step) {
  let last = performance.now(), live = true;
  const f = now => { if (!live) return; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; if (step(dt) !== false) requestAnimationFrame(f); };
  requestAnimationFrame(f); return () => { live = false; };
}

/** The class a student came from, such as maths/p7. Class pages add it to every link, so one lab can serve several classes. */
export const CLASS = (new URLSearchParams(location.search).get('class') || '').replace(/[^a-z0-9/-]/g, '');
const forClass = list => (list || []).filter(x => !x.for || !CLASS || x.for.includes(CLASS));
const keep = CLASS ? `?class=${CLASS}` : '';

export async function lab(cfg) {
  if (cfg.allow) document.body.dataset.allow = cfg.allow;
  const tasks = forClass(cfg.tasks), scenes = forClass(cfg.scenarios); window.labCover = cfg.cover;
  const byId = Object.fromEntries(cfg.controls.map(c => [c.id, c]));
  const defaults = Object.fromEntries(cfg.controls.map(c => [c.id, c.value])), S = {...defaults}, widgets = {};
  const start0 = cfg.classStart?.[CLASS]; if (start0) { Object.assign(defaults, start0); Object.assign(S, start0); }
  const lim = (v, k) => typeof v === 'function' ? v(k) : v;
  const clean = (c, v) => {
    if (c.type === 'range') { v = Number(v); if (!Number.isFinite(v)) return S[c.id]; const lo = lim(c.min, S), st = c.step || 1;
      return round(Math.min(lim(c.max, S), Math.max(lo, lo + Math.round((v - lo) / st) * st)), 6); }
    if (c.type === 'check') return v === true || v === '1' || v === 'true';
    if (c.type === 'text') return String(v ?? '').slice(0, c.max || 60);
    return c.options.some(o => o[0] === v) ? v : c.value;
  };
  const readHash = () => { const q = new URLSearchParams(location.hash.slice(1)), out = {}; for (const [k, v] of q) if (Object.hasOwn(byId, k)) out[k] = v; return out; };

  document.title = `${cfg.title} – Learning labs`;
  const stage = el('div', {className: 'stage ' + (cfg.paper || '')}), view = el('div', {className: 'view'}), actions = el('div', {className: 'actions'}),
    status = el('p', {className: 'status', role: 'status'}), out = el('dl', {className: 'readouts'}), delta = el('p', {className: 'delta', hidden: true}), guide = stepList(), story = el('div', {className: 'story', hidden: true});
  stage.append(view, actions, status, out, delta, guide.box);
  const panel = el('section', {className: 'panel controls'}, el('h2', {}, 'Change the variables'));
  document.body.append(el('div', {className: 'wrap'},
    el('nav', {className: 'top'}, el('a', {href: CLASS ? `../../${CLASS}/` : '../../'}, CLASS ? '← Back to your class' : '← All labs'), el('span', {className: 'level'}, cfg.level)),
    el('main', {}, el('h1', {}, cfg.title), el('p', {className: 'lead'}, cfg.lead),
      cfg.refs ? el('p', {className: 'refs'}, 'Look it up: ', cfg.refs.map(([slug, name, hash]) => el('a', {href: `../${slug}/${keep}${hash ? '#' + hash : ''}`}, name))) : null, story,
      el('div', {className: 'bench'}, el('div', {}, stage), el('div', {}, panel)), el('div', {className: 'below'}))));
  let shown = {}, base = null;
  const name = (c, v) => c.type === 'check' ? (v ? 'on' : 'off') : c.type === 'range' ? `${String(v).replace('-', '−')}${c.unit ? ' ' + c.unit : ''}` : c.type === 'text' ? v || 'empty' : c.options.find(o => o[0] === v)?.[1] ?? v;
  /** One line that links the variable just moved to every result it moved. A drag counts as one change. */
  const explain = (before, was, changed) => { const now = performance.now(), key = changed.join();
    if (!base || base.key !== key || now - base.at > 1500) base = {key, S: before, out: was}; base.at = now;
    const moved = cfg.controls.filter(c => S[c.id] !== base.S[c.id] && (!c.showIf || c.showIf(S))), fx = Object.entries(shown).filter(([k, v]) => k in base.out && String(base.out[k]) !== String(v));
    delta.hidden = cfg.noDelta || !moved.length || moved.length > 2 || !Object.keys(base.out).length; if (delta.hidden) return;
    delta.replaceChildren(el('strong', {}, 'What changed: '), moved.map(c => `${c.label.replace(/…$/, '')} ${name(c, base.S[c.id])} → ${name(c, S[c.id])}`).join(', '),
      fx.length ? el('span', {}, '. So ', fx.flatMap(([k, v], i) => [i ? '; ' : '', `${k}: `, el('s', {}, String(base.out[k])), ' → ', el('b', {}, String(v))]), '.') : '. The results above stayed the same.'); };
  const below = document.querySelector('.below'), [left, right] = document.querySelector('.bench').children;

  const api = {S, view, C,
    status(t) { if (status.textContent !== t) status.textContent = t; },
    readouts(o) { shown = o; const k = Object.entries(o); if (out.children.length !== k.length) out.replaceChildren(...k.map(() => el('div', {}, el('dt'), el('dd'))));
      k.forEach(([a, b], i) => { const [dt, dd] = out.children[i].children; if (dt.textContent !== a) dt.textContent = a; if (dd.textContent !== String(b)) dd.textContent = b; }); },
    set(vals, quiet) { const before = {...S};
      for (const c of cfg.controls) if (c.id in vals) S[c.id] = clean(c, vals[c.id]);
      cfg.fix?.(S, before); for (const c of cfg.controls) S[c.id] = clean(c, S[c.id]);
      sync(); const changed = Object.keys(S).filter(k => S[k] !== before[k]), was = {...shown}; if (!quiet) { refresh(changed); if (changed.length) explain(before, was, changed); } },
    button(label, fn, cls) { const b = el('button', {type: 'button', className: cls || '', onclick: fn}, label); actions.append(b); return b; }};

  for (const c of cfg.controls) {
    const on = v => api.set({[c.id]: v}); let box, put;
    if (c.type === 'range') {
      const num = el('input', {type: 'number', id: 'n-' + c.id, step: c.step || 1, onchange: e => { on(e.target.value); put(S[c.id]); }}),
        sl = el('input', {type: 'range', step: c.step || 1, oninput: e => on(e.target.value)}); sl.setAttribute('aria-label', c.label);
      box = el('div', {className: 'ctl'}, el('div', {className: 'row'}, el('label', {htmlFor: 'n-' + c.id}, c.label), el('span', {}, num, c.unit ? ' ' + c.unit : '')), sl);
      put = v => { for (const i of [num, sl]) { i.min = lim(c.min, S); i.max = lim(c.max, S); i.value = v; } };
    } else if (c.type === 'check') {
      const i = el('input', {type: 'checkbox', onchange: e => on(e.target.checked)});
      box = el('div', {className: 'ctl'}, el('label', {className: 'tick'}, i, c.label)); put = v => { i.checked = v; };
    } else if (c.type === 'text') {
      const i = el('input', {type: 'text', id: 't-' + c.id, autocomplete: 'off', spellcheck: false, maxLength: c.max || 60, oninput: e => on(e.target.value)});
      box = el('div', {className: 'ctl'}, el('label', {htmlFor: 't-' + c.id}, c.label), i); put = v => { if (i.value !== v) i.value = v; };
    } else if (c.options.length > 5) {
      const s = el('select', {id: 's-' + c.id, onchange: e => on(e.target.value)}, c.options.map(([v, l]) => el('option', {value: v}, l)));
      box = el('div', {className: 'ctl'}, el('label', {htmlFor: 's-' + c.id}, c.label), s); put = v => { s.value = v; };
    } else {
      const r = c.options.map(([v, l]) => [v, el('input', {type: 'radio', name: c.id, value: v, onchange: () => on(v)}), l]);
      box = el('fieldset', {className: 'ctl'}, el('legend', {}, c.label), el('div', {className: 'seg'}, r.map(([, i, l]) => el('label', {}, i, l))));
      put = v => r.forEach(([k, i]) => { i.checked = k === v; i.parentElement?.classList.toggle('on', k === v); });
    }
    if (c.help) box.append(el('small', {}, c.help));
    panel.append(box); widgets[c.id] = {box, put};
  }
  const sync = () => { for (const c of cfg.controls) { widgets[c.id].put(S[c.id]); widgets[c.id].box.hidden = c.showIf ? !c.showIf(S) : false; } };
  let timer; const refresh = changed => { cfg.update(api, changed);
    guide.show(cfg.working?.(S), changed);
    clearTimeout(timer); timer = setTimeout(() => { const q = new URLSearchParams();
      for (const k in S) if (S[k] !== defaults[k]) q.set(k, S[k] === true ? 1 : S[k] === false ? 0 : S[k]);
      history.replaceState(null, '', q.size ? '#' + q : location.pathname + location.search); }, 250); };

  const said = el('span', {className: 'note', role: 'status'});
  panel.append(el('div', {className: 'bar'},
    el('button', {type: 'button', className: 'quiet', onclick: () => api.set(defaults)}, 'Reset'),
    el('button', {type: 'button', className: 'quiet', onclick: async () => { await new Promise(r => setTimeout(r, 300));
      try { await navigator.clipboard.writeText(location.href); said.textContent = 'Link copied. It opens with these settings.'; }
      catch { said.textContent = 'Copy the address bar: it holds these settings.'; } }}, 'Copy link to this setup')), said);
  if (cfg.presets) panel.after(el('section', {className: 'panel'}, el('h2', {}, 'Start from an example'),
    el('div', {className: 'seg'}, cfg.presets.map(([n, v]) => el('button', {type: 'button', className: 'quiet', onclick: () => { story.hidden = true; api.set({...defaults, ...v}); delta.hidden = true; }}, n)))));
  const top = () => document.querySelector('h1').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'});
  const tell = s => { story.replaceChildren(el('strong', {}, s.title), el('p', {}, s.story), s.ask ? el('p', {}, el('b', {}, 'Your job: '), s.ask) : '', el('button', {type: 'button', className: 'quiet', onclick: () => { story.hidden = true; }}, 'Close')); story.hidden = false; api.set({...defaults, ...s.set}); delta.hidden = true; top(); };
  const real = scenes.length ? el('section', {className: 'panel'}, el('h2', {}, 'Real-life situations'), el('div', {className: 'scenes'}, scenes.map(s => el('button', {type: 'button', className: 'scene', onclick: () => tell(s)}, el('strong', {}, s.title), el('span', {}, s.story))))) : null;

  const asks = taskPanel(tasks, v => { story.hidden = true; api.set({...defaults, ...v}); delta.hidden = true; top(); }, v => cfg.working?.({...defaults, ...v})), results = cfg.runs ? runPanel(cfg, api) : null;
  // Wide screens use the space beside the controls. Narrow ones put these after everything else.
  const narrow = matchMedia('(max-width:900px)'), place = () => { if (real) (narrow.matches ? below : left).append(real); (narrow.matches ? below : left).append(asks); if (results) (narrow.matches ? below : right).append(results); }; narrow.addEventListener('change', place); place();
  // Look-up links show only when that lab is on the site.
  if (cfg.refs) fetch('../../labs.json').then(r => r.json()).then(d => { const on = new Set(d.labs.map(l => l.slug)), row = document.querySelector('.refs'); [...row.children].forEach((n, i) => { if (!on.has(cfg.refs[i][0])) n.remove(); }); row.hidden = !row.children.length; }).catch(() => {});
  if (document.fonts) await Promise.all([document.fonts.load('16px Lexend'), document.fonts.load('700 16px Lexend')]).catch(() => {});
  cfg.start(api); api.set(readHash(), true); refresh(Object.keys(S));
  addEventListener('hashchange', () => api.set({...defaults, ...readHash()}));
  document.body.dataset.ready = '1'; return api;
}

/** Worked steps. A step is a string, or {do, maths, why}. Steps appear one at a time and mark themselves when a variable changes them. */
function stepList() {
  const list = el('ol', {className: 'steps'}), next = el('button', {type: 'button'}, 'Show the first step'), all = el('button', {type: 'button', className: 'quiet'}, 'Show every step'), hide = el('button', {type: 'button', className: 'quiet'}, 'Hide the steps'),
    box = el('section', {className: 'solve'}, el('h2', {}, 'Step-by-step solution'), el('p', {className: 'note'}, 'Predict first. Then reveal one step at a time and move a slider to see which steps change.'), list, el('div', {className: 'bar'}, next, all, hide));
  let steps = [], seen = 0, old = [];
  const paint = () => { [...list.children].forEach((li, i) => { li.hidden = i >= seen; }); next.hidden = seen >= steps.length; all.hidden = seen >= steps.length; hide.hidden = !seen; next.textContent = seen ? 'Show the next step' : 'Show the first step'; };
  next.onclick = () => { seen++; paint(); }; all.onclick = () => { seen = 99; paint(); }; hide.onclick = () => { seen = 0; paint(); };
  return {box, show(w, changed) { box.hidden = !w?.length; if (box.hidden) return; const plain = w.map(x => JSON.stringify(x)), same = old.length === plain.length; steps = w;
    list.replaceChildren(...w.map((x, i) => stepItem(x, changed.length && same && old[i] !== plain[i]))); old = plain; paint(); }};
}
function stepItem(x, fresh) { const o = typeof x === 'string' ? {do: x} : x; return el('li', {className: fresh ? 'fresh' : ''}, el('span', {}, o.do), o.maths ? el('b', {className: 'maths'}, o.maths) : null, o.why ? el('small', {}, o.why) : null); }

function taskPanel(tasks, setup, solve) {
  const box = el('section', {className: 'panel'}, el('h2', {}, 'Predict, test, explain'));
  tasks.forEach((t, i) => {
    // Authoring mistakes show up as console errors, which the browser test treats as failures.
    const clash = (t.traps || []).find(([x]) => x === t.answer || (typeof x === 'number' && matches(x, t.answer, t.tol)));
    if (clash) console.error(`Question ${i + 1}: a trap matches the correct answer`);
    if (t.options && [t.answer, ...(t.traps || []).map(x => x[0])].some(x => !t.options.includes(x))) console.error(`Question ${i + 1}: an answer or trap is not one of the options`);
    const say = el('output'), reply = (ok, msg) => { say.className = ok ? 'good' : 'poor'; say.textContent = (ok ? '✓ Correct. ' : '✗ Not yet. ') + msg; };
    const judge = v => { if (v === t.answer || (typeof t.answer === 'number' && matches(v, t.answer, t.tol))) return reply(true, t.why);
      const trap = (t.traps || []).find(([x]) => x === v || (typeof x === 'number' && matches(v, x, t.tol))); reply(false, trap ? trap[1] : t.hint); };
    const form = t.options
      ? el('div', {className: 'seg'}, mix(t.options, t.q).map(o => el('button', {type: 'button', className: 'quiet', onclick: () => judge(o)}, o)))
      : (() => { const inp = el('input', {type: 'text', autocomplete: 'off', inputMode: 'text'}); inp.setAttribute('aria-label', `Your answer to question ${i + 1}`);
          return el('form', {onsubmit: e => { e.preventDefault(); let v = parseAnswer(inp.value);
            // "30%" counts as 30 when the question asks for a percentage.
            if (/%\s*$/.test(inp.value) && t.answer > 1 && /percent|per cent|%/i.test(t.q)) v = round(v * 100, 10);
            Number.isNaN(v) ? (say.className = 'poor', say.textContent = 'Type a number, a fraction like 3/8, or a percentage.') : judge(v); }}, inp, t.unit || '', el('button', {}, 'Check')); })();
    box.append(el('div', {className: 'task'}, el('p', {}, el('strong', {}, `${i + 1}. `), t.q), form, say,
      (() => { const sol = t.steps || (t.setup && t.steps !== false ? solve(t.setup) : null), list = sol ? el('ol', {className: 'steps', hidden: true}, sol.map(x => stepItem(x))) : null;
        return [list, el('div', {className: 'bar'}, t.setup ? el('button', {type: 'button', className: 'quiet', onclick: () => setup(t.setup)}, 'Set this up in the lab') : null,
          list ? el('button', {type: 'button', className: 'quiet', onclick: e => { list.hidden = !list.hidden; e.target.textContent = list.hidden ? 'Show the full solution' : 'Hide the solution'; }}, 'Show the full solution') : null)]; })()));
  });
  return box;
}
function runPanel(cfg, api) {
  const rows = [], body = el('tbody'), empty = el('p', {className: 'note'}, 'Change one variable at a time, save each run, then compare. Runs stay on this page only until you close it.');
  const draw = () => { body.replaceChildren(...rows.map((r, i) => el('tr', {}, el('td', {}, String(i + 1)), r.map(c => el('td', {}, String(c)))))); table.hidden = csv.disabled = wipe.disabled = !rows.length; };
  const csv = el('button', {type: 'button', className: 'quiet', onclick: () => {
      const cell = v => /[",\n]/.test(v) ? `"${String(v).replaceAll('"', '""')}"` : v;
      const url = URL.createObjectURL(new Blob(['\ufeff' + [['Run', ...cfg.runs.columns], ...rows.map((r, i) => [i + 1, ...r])].map(r => r.map(cell).join(',')).join('\r\n')], {type: 'text/csv'}));
      el('a', {href: url, download: 'lab-results.csv'}).click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }}, 'Download results'),
    wipe = el('button', {type: 'button', className: 'quiet', onclick: () => { rows.length = 0; draw(); }}, 'Clear'),
    table = el('div', {className: 'scroll'}, el('table', {}, el('thead', {}, el('tr', {}, ['Run', ...cfg.runs.columns].map(c => el('th', {scope: 'col'}, c)))), body));
  const box = el('section', {className: 'panel'}, el('h2', {}, 'Your results'), empty, table,
    el('div', {className: 'bar'}, el('button', {type: 'button', onclick: () => { rows.push(cfg.runs.take(api)); draw(); }}, 'Save this run'), csv, wipe));
  draw(); return box;
}
