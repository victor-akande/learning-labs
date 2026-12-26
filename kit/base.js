// The first thing every page loads: how it looks, and the small helper that builds page elements.
/** Look settings. They are forgotten when the tab closes unless the student ticks “Remember on this device”. */
export const LOOK = {theme: 'light', size: '100', gap: 'normal', motion: 'normal', keep: false};
for (const box of ['localStorage', 'sessionStorage']) try { const got = JSON.parse(window[box].getItem('look') || 'null'); if (got) { for (const k in LOOK) if (typeof got[k] === typeof LOOK[k]) LOOK[k] = got[k]; break; } } catch { /* blocked storage: use the standard look */ }
export const paint = () => { const d = document.documentElement; d.dataset.theme = LOOK.theme; d.dataset.gap = LOOK.gap; d.style.fontSize = LOOK.size === '100' ? '' : LOOK.size + '%'; }; paint();
export const saveLook = () => { try { sessionStorage.setItem('look', JSON.stringify(LOOK)); if (LOOK.keep) localStorage.setItem('look', JSON.stringify(LOOK)); else localStorage.removeItem('look'); } catch { /* still applies on this page */ } };

export const C = {ink:'#16233d',mute:'#4f5d76',line:'#c5d0de',blue:'#1f6fc4',orange:'#d9480f',amber:'#eda100',ok:'#1b7a3d',bad:'#b3261e',
  blueSoft:'#d5e5f6',orangeSoft:'#fadccf',amberSoft:'#fdeec6'};
export const calm = LOOK.motion === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list' && k !== 'form') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat().filter(x => x != null && x !== false));
  return n;
}
export const button = (label, onclick, className = 'quiet') => el('button', {type: 'button', className, onclick}, label);
/** A pop-up panel. Returns {box, close}. Escape, the Close button and a tap outside all close it. */
export function popup(title, ...kids) {
  const back = document.activeElement, box = el('dialog', {className: 'popup'}), close = () => { box.open && box.close ? box.close() : done(); }, done = () => { box.remove(); back?.focus?.(); };
  box.setAttribute('aria-label', title); box.append(el('div', {className: 'pophead'}, el('h2', {}, title), button('Close', close)), ...kids.filter(Boolean));
  box.addEventListener('close', done); box.addEventListener('click', e => { if (e.target === box) close(); }); document.body.append(box); if (box.showModal) box.showModal(); else { box.setAttribute('open', ''); box.classList.add('plain'); } return {box, close};
}
/** Puts text on the clipboard and says so. */
export async function copy(text, said, ok = 'Copied.') { try { await navigator.clipboard.writeText(text); said.textContent = ok; } catch { said.textContent = 'Copying is blocked here. Select the text and copy it yourself.'; } }
/** A group of buttons where one is chosen. */
export function picker(label, options, value, on) {
  const name = 'p' + Math.random().toString(36).slice(2), row = options.map(([v, l]) => { const i = el('input', {type: 'radio', name, value: v, checked: v === value, onchange: () => { set(v); on(v); }}); return [v, el('label', {}, i, l), i]; });
  const set = v => row.forEach(([k, l, i]) => { i.checked = k === v; l.classList.toggle('on', k === v); }); set(value);
  const box = el('fieldset', {className: 'ctl'}, el('legend', {}, label), el('div', {className: 'seg'}, row.map(r => r[1]))); return {box, set};
}
