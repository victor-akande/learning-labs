// The Display panel, the Listen button and offline use. Every page has them.
import {LOOK, paint, saveLook, el, button, popup, picker} from './base.js';

/** Colours, text size, spacing and movement. */
export function openLook() {
  const note = el('p', {className: 'note', role: 'status'}), set = (k, reload) => v => { LOOK[k] = v; saveLook(); paint(); if (reload) { note.textContent = 'This starts the next time the page loads. '; note.append(button('Load it now', () => location.reload())); } };
  const keep = el('input', {type: 'checkbox', checked: LOOK.keep, onchange: () => set('keep')(keep.checked)});
  popup('Display', picker('Colours', [['light', 'Light'], ['cream', 'Cream'], ['blue', 'Pale blue'], ['dark', 'Dark'], ['contrast', 'High contrast']], LOOK.theme, set('theme')).box,
    picker('Text size', [['100', 'Normal'], ['115', 'Large'], ['130', 'Larger'], ['150', 'Largest']], LOOK.size, set('size')).box, picker('Space between lines', [['normal', 'Normal'], ['wide', 'Wide']], LOOK.gap, set('gap')).box,
    picker('Movement', [['normal', 'Normal'], ['less', 'Less']], LOOK.motion, set('motion', true)).box, el('label', {className: 'tick'}, keep, 'Remember on this device'), el('p', {className: 'note'}, 'Leave this off on a shared device. Only these choices are kept, and they never leave the device.'), note);
}

const SAY = [[/cm³/g, ' cubic centimetres '], [/m³/g, ' cubic metres '], [/cm²/g, ' square centimetres '], [/m²/g, ' square metres '], [/m\/s²/g, ' metres per second squared '], [/m\/s/g, ' metres per second '], [/l⁻¹/g, ' per litre '], [/×/g, ' times '], [/÷/g, ' divided by '], [/−/g, ' minus '], [/=/g, ' equals '], [/≈/g, ' is about '], [/≠/g, ' is not equal to '], [/≤/g, ' is less than or equal to '], [/≥/g, ' is greater than or equal to '], [/→/g, ' gives '], [/√/g, ' square root of '], [/°C/g, ' degrees Celsius '], [/°/g, ' degrees '], [/π/g, ' pi '], [/²/g, ' squared '], [/³/g, ' cubed '], [/½/g, ' a half '], [/Ω/g, ' ohms '],
  [/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => ' to the power ' + [...m].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(c) ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) : c === '⁻' ? 'minus ' : 'plus ').join('') + ' '], [/[₀-₉]/g, c => String(c.charCodeAt(0) - 8320)]];
export const spoken = t => SAY.reduce((s, [a, b]) => s.replace(a, b), t).replace(/\s+/g, ' ').trim();
/** Tap any text to hear it. Uses only a voice that is already on the device, so nothing is sent away. Returns null when there is none. */
export function listenButton() {
  const S = window.speechSynthesis; if (!S || !window.SpeechSynthesisUtterance) return null; let on = false, last = null;
  const voice = () => { const v = S.getVoices().filter(x => x.localService && /^en/i.test(x.lang)); return v.find(x => /GB/i.test(x.lang)) || v[0]; }, b = button('Listen', () => { on = !on; b.setAttribute('aria-pressed', on); document.body.classList.toggle('listening', on); if (!on) { S.cancel(); last?.classList.remove('reading'); } else say(null, 'Tap any words to hear them.'); }); b.hidden = true; b.setAttribute('aria-pressed', false);
  const say = (n, t) => { S.cancel(); last?.classList.remove('reading'); last = n; n?.classList.add('reading'); const u = new SpeechSynthesisUtterance(spoken(t)); u.voice = voice(); u.lang = 'en-GB'; u.rate = .95; u.onend = () => n?.classList.remove('reading'); S.speak(u); };
  const look = () => { b.hidden = !voice(); }; look(); S.addEventListener?.('voiceschanged', look);
  document.addEventListener('click', e => { if (!on || b.contains(e.target)) return; const n = e.target.closest('button,a,input,select,label') ? null : e.target.closest('li,p,h1,h2,legend,.readouts div,small,td,th,output,strong'); if (n && n.innerText.trim()) say(n, n.matches('.readouts div') ? [...n.children].map(x => x.textContent).join('. ') : n.innerText); }); return b;
}
// Saves each page as it is opened, so it still works without the internet.
const local = /^(localhost|127\.)/.test(location.hostname); if ('serviceWorker' in navigator && (location.protocol === 'https:' || local)) navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
