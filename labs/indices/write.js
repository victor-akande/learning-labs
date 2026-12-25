import {C} from '../../kit/kit.js';
const UP = {'⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−', '⁺': '+', 'ᐟ': '/', 'ⁿ': 'n', 'ᵐ': 'm'}, FONT = 'Lexend, Verdana, sans-serif';
/** Draws one line of maths on a canvas: powers are raised, and a root sign gets a bar over the number, letter or bracket after it. Returns the width. */
export function write(ctx, s, x, y, {size = 18, bold = 1, color = C.ink, align = 'left'} = {}) {
  const small = Math.max(12, size * .66), font = k => `${bold ? 700 : 400} ${k}px ${FONT}`, bits = [];
  for (let i = 0; i < s.length;) {
    if (UP[s[i]]) { let t = ''; while (i < s.length && UP[s[i]]) t += UP[s[i++]]; bits.push({t, up: 1}); continue; }
    if (s[i] === '√') { const m = s.slice(i + 1).match(/^(\([^)]*\)|[\d,.]+|[a-z])/); const t = m ? m[0] : ''; bits.push({t: t.replace(/^\(|\)$/g, ''), root: 1}); i += 1 + t.length; continue; }
    let t = ''; while (i < s.length && !UP[s[i]] && s[i] !== '√') t += s[i++]; bits.push({t});
  }
  let w = 0; for (const b of bits) { ctx.font = font(b.up ? small : size); b.w = ctx.measureText(b.t).width + (b.root ? size * .62 : b.up ? 1 : 0); w += b.w; }
  x -= align === 'center' ? w / 2 : align === 'right' ? w : 0; ctx.fillStyle = ctx.strokeStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  for (const b of bits) { ctx.font = font(b.up ? small : size); const k = size;
    if (b.root) { ctx.lineWidth = Math.max(1.4, k * .085); ctx.lineJoin = 'round'; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x + k * .04, y - k * .3); ctx.lineTo(x + k * .16, y - k * .38); ctx.lineTo(x + k * .32, y + k * .04); ctx.lineTo(x + k * .52, y - k * .9); ctx.lineTo(x + b.w + 1, y - k * .9); ctx.stroke(); ctx.fillText(b.t, x + k * .58, y); }
    else ctx.fillText(b.t, x + (b.up ? 1 : 0), y - (b.up ? k * .38 : 0));
    x += b.w; }
  return w;
}
