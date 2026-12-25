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
export const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
export const frac = (n, d) => { const g = gcd(n, d) || 1; return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
export const round = (x, dp = 2) => Number(Math.round(Number(x + 'e' + dp)) + 'e-' + dp) || 0;
/** Reads 3/8, 0.375, 37.5%, £30, 1:4 style is left to choice questions. Returns NaN when unreadable. */
export function parseAnswer(t) {
  const s = String(t).replace(/[£,\s]/g, '').replace(/(cm³|cm3|sweets|g|p|°)$/i, '');
  let m = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/); if (m) return m[1] / m[2];
  m = s.match(/^(-?\d*\.?\d+)%$/); if (m) return m[1] / 100;
  return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
}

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
/** Calls step(dt seconds) each frame until it returns false. */
export function animate(step) {
  let last = performance.now(), live = true;
  const f = now => { if (!live) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (step(dt) !== false) requestAnimationFrame(f); };
  requestAnimationFrame(f); return () => { live = false; };
}

export async function lab(cfg) {
  const byId = Object.fromEntries(cfg.controls.map(c => [c.id, c]));
  const defaults = Object.fromEntries(cfg.controls.map(c => [c.id, c.value])), S = {...defaults}, widgets = {};
  const lim = (v, k) => typeof v === 'function' ? v(k) : v;
  const clean = (c, v) => {
    if (c.type === 'range') { v = Number(v); if (!Number.isFinite(v)) return S[c.id]; const lo = lim(c.min, S), st = c.step || 1;
      return round(Math.min(lim(c.max, S), Math.max(lo, lo + Math.round((v - lo) / st) * st)), 6); }
    if (c.type === 'check') return v === true || v === '1' || v === 'true';
    return c.options.some(o => o[0] === v) ? v : c.value;
  };
  const readHash = () => { const q = new URLSearchParams(location.hash.slice(1)), out = {}; for (const [k, v] of q) if (Object.hasOwn(byId, k)) out[k] = v; return out; };

  document.title = `${cfg.title} – Learning labs`;
  const stage = el('div', {className: 'stage ' + (cfg.paper || '')}), view = el('div', {className: 'view'}), actions = el('div', {className: 'actions'}),
    status = el('p', {className: 'status', role: 'status'}), out = el('dl', {className: 'readouts'}), steps = el('ol'),
    working = el('details', {}, el('summary', {}, 'Predicted your answer? Show the working'), steps);
  stage.append(view, actions, status, out, working);
  const panel = el('section', {className: 'panel'}, el('h2', {}, 'Change the variables'));
  document.body.append(el('div', {className: 'wrap'},
    el('nav', {className: 'top'}, el('a', {href: '../../'}, '← All labs'), el('span', {className: 'level'}, cfg.level)),
    el('main', {}, el('h1', {}, cfg.title), el('p', {className: 'lead'}, cfg.lead),
      el('div', {className: 'bench'}, el('div', {}, stage), el('div', {}, panel)), el('div', {className: 'below'}))));
  const below = document.querySelector('.below'), [left, right] = document.querySelector('.bench').children;

  const api = {S, view, C,
    status(t) { if (status.textContent !== t) status.textContent = t; },
    readouts(o) { const k = Object.entries(o); if (out.children.length !== k.length) out.replaceChildren(...k.map(() => el('div', {}, el('dt'), el('dd'))));
      k.forEach(([a, b], i) => { const [dt, dd] = out.children[i].children; if (dt.textContent !== a) dt.textContent = a; if (dd.textContent !== String(b)) dd.textContent = b; }); },
    set(vals, quiet) { const before = {...S};
      for (const c of cfg.controls) if (c.id in vals) S[c.id] = clean(c, vals[c.id]);
      cfg.fix?.(S, before); for (const c of cfg.controls) S[c.id] = clean(c, S[c.id]);
      sync(); const changed = Object.keys(S).filter(k => S[k] !== before[k]); if (!quiet) refresh(changed); },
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
    } else if (c.options.length > 5) {
      const s = el('select', {id: 's-' + c.id, onchange: e => on(e.target.value)}, c.options.map(([v, l]) => el('option', {value: v}, l)));
      box = el('div', {className: 'ctl'}, el('label', {htmlFor: 's-' + c.id}, c.label), s); put = v => { s.value = v; };
    } else {
      const r = c.options.map(([v, l]) => [v, el('input', {type: 'radio', name: c.id, value: v, onchange: () => on(v)}), l]);
      box = el('fieldset', {className: 'ctl'}, el('legend', {}, c.label), el('div', {className: 'seg'}, r.map(([, i, l]) => el('label', {}, i, l))));
      put = v => r.forEach(([k, i]) => { i.checked = k === v; });
    }
    if (c.help) box.append(el('small', {}, c.help));
    panel.append(box); widgets[c.id] = {box, put};
  }
  const sync = () => { for (const c of cfg.controls) { widgets[c.id].put(S[c.id]); widgets[c.id].box.hidden = c.showIf ? !c.showIf(S) : false; } };
  let timer; const refresh = changed => { cfg.update(api, changed);
    const w = cfg.working?.(S); working.hidden = !w; if (w) steps.replaceChildren(...w.map(t => el('li', {}, t)));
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
    el('div', {className: 'seg'}, cfg.presets.map(([n, v]) => el('button', {type: 'button', className: 'quiet', onclick: () => api.set({...defaults, ...v})}, n)))));

  const asks = taskPanel(cfg.tasks, v => { api.set({...defaults, ...v}); document.querySelector('h1').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'}); }), results = cfg.runs ? runPanel(cfg, api) : null;
  // Wide screens use the space beside the controls. Narrow ones put these after everything else.
  const narrow = matchMedia('(max-width:900px)'), place = () => { (narrow.matches ? below : left).append(asks); if (results) (narrow.matches ? below : right).append(results); }; narrow.addEventListener('change', place); place();
  if (document.fonts) await Promise.all([document.fonts.load('16px Lexend'), document.fonts.load('700 16px Lexend')]).catch(() => {});
  cfg.start(api); api.set(readHash(), true); refresh(Object.keys(S));
  addEventListener('hashchange', () => api.set({...defaults, ...readHash()}));
  document.body.dataset.ready = '1'; return api;
}

/** True when a typed number matches the expected answer. */
export const matches = (got, want, tol = 0.01) => Number.isFinite(got) && Math.abs(got - want) <= Math.max(tol * Math.abs(want), 1e-9);

function taskPanel(tasks, setup) {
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
      ? el('div', {className: 'seg'}, t.options.map(o => el('button', {type: 'button', className: 'quiet', onclick: () => judge(o)}, o)))
      : (() => { const inp = el('input', {type: 'text', autocomplete: 'off', inputMode: 'text'}); inp.setAttribute('aria-label', `Your answer to question ${i + 1}`);
          return el('form', {onsubmit: e => { e.preventDefault(); const v = parseAnswer(inp.value);
            Number.isNaN(v) ? (say.className = 'poor', say.textContent = 'Type a number, a fraction like 3/8, or a percentage.') : judge(v); }}, inp, t.unit || '', el('button', {}, 'Check')); })();
    box.append(el('div', {className: 'task'}, el('p', {}, el('strong', {}, `${i + 1}. `), t.q), form, say,
      t.setup ? el('div', {className: 'bar'}, el('button', {type: 'button', className: 'quiet', onclick: () => setup(t.setup)}, 'Set this up in the lab')) : null));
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
