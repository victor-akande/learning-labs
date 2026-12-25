// Drawing helpers shared by the chemistry calculation labs: atoms as labelled balls, and formulae with proper small numbers.
import {C} from '../../kit/kit.js';
import {ATOM} from '../../kit/chem.js';
const LOW = '₀₁₂₃₄₅₆₇₈₉', HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', PLAIN = '0123456789+−';
/** Black or white, whichever is easier to read on this colour. */
export const inkOn = hex => { const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, l = .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); return l > .2 ? C.ink : '#fff'; };
const runs = s => { const out = []; for (const c of String(s)) { const k = LOW.includes(c) ? 'low' : HIGH.includes(c) ? 'high' : 'mid', ch = k === 'low' ? PLAIN[LOW.indexOf(c)] : k === 'high' ? PLAIN[HIGH.indexOf(c)] : c, last = out[out.length - 1]; if (last && last.k === k) last.t += ch; else out.push({k, t: ch}); } return out; };
const font = (size, bold) => `${bold ? 700 : 400} ${size}px Lexend, Verdana, sans-serif`;
/** Writes chemistry text with small lowered and raised numbers at any size. Returns its width. With measure: true it only measures. */
export function chem(ctx, s, x, y, {size = 15, bold, color = C.ink, align = 'left', measure} = {}) {
  const R = runs(s), small = Math.max(10, Math.round(size * .68)); let w = 0; for (const r of R) { ctx.font = font(r.k === 'mid' ? size : small, bold); r.w = ctx.measureText(r.t).width + (r.k === 'mid' ? 0 : 1); w += r.w; } if (measure) return w;
  let p = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  for (const r of R) { ctx.font = font(r.k === 'mid' ? size : small, bold); ctx.fillText(r.t, p, y + size * .35 + (r.k === 'low' ? size * .2 : r.k === 'high' ? -size * .36 : 0)); p += r.w; } return w;
}
/** An atom: a coloured ball that always shows its symbol. */
export function ball(ctx, sym, x, y, r, {alpha = 1, plain} = {}) { ctx.save(); ctx.globalAlpha *= alpha; const c = ATOM[sym] || '#9aa3ad'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = r > 14 ? 1.75 : 1.25; ctx.strokeStyle = C.ink; ctx.stroke();
  if (!plain && r >= 7) { ctx.font = font(Math.max(sym.length > 1 ? 8 : 9, Math.round(r * (sym.length > 1 ? .92 : 1.1))), 1); ctx.fillStyle = inkOn(c); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sym, x, y + r * .06); } ctx.restore(); }
