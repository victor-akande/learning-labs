// Draws balls, sticks and labels. Uses WebGL when the device has it, and a flat picture that still turns when it does not.
import {stage3d, label3d, solid} from '../../kit/stage3d.js';
import {canvas, text, animate, draggable} from '../../kit/kit.js';
import {InstancedMesh, SphereGeometry, CylinderGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Matrix4, Quaternion, Vector3} from '../../vendor/three.min.js';
/** Dark or light lettering, whichever shows up better on this colour. */
const inkOn = c => { const n = parseInt(c.slice(1), 16), l = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; return l > 150 ? '#16233d' : '#ffffff'; };
/** One ball: position, radius, colour, optional letters, see-through (true, or how solid from 0 to 1), and how big to print the letters. Keep the object and move `p` to animate it. */
export const ball = (p, r, c, t = '', ghost = false, print = 1) => ({p, r, c, t, ghost, print, k: `${c}|${t}|${+ghost}`});
export const stick = (a, b, r, c = '#8b95a5') => ({a, b, r, c});
/** Circle of short sticks, for the rim of a glass. */
export const ring = (y, r, w, c, n = 28) => Array.from({length: n}, (_, i) => { const at = k => [r * Math.cos(k / n * 6.2832), y, r * Math.sin(k / n * 6.2832)]; return stick(at(i), at(i + 1), w, c); });

export function viewer(view, o) {
  const s = stage3d(view, o); return s ? deep(s, o) : flat(view, o);
}
function deep(s, {follow = true}) {
  const pools = new Map(), signs = new Map(), M = new Matrix4(), P = new Vector3(), Z = new Vector3(), Q = new Quaternion(), Q0 = new Quaternion(), Y = new Vector3(0, 1, 0), D = new Vector3(), right = new Vector3(1, 0, 0), up = new Vector3(0, 1, 0), back = new Vector3(0, 0, 1), home = s.key.position.clone(); let frame = 0;
  const letters = t => { const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 72px Lexend, Verdana, sans-serif'; x.font = f; c.width = Math.max(96, Math.ceil(x.measureText(t).width) + 12); c.height = 96; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; return {c, x, wide: c.width / 96}; };
  const pool = (key, n, make) => { let p = pools.get(key); if (!p || p.cap < n) { if (p) for (const m of p.meshes) { s.scene.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); m.dispose(); } const cap = Math.max(12, Math.ceil(n * 1.3)); p = {cap, ...make(cap)}; for (const m of p.meshes) { m.frustumCulled = false; s.scene.add(m); } pools.set(key, p); } p.n = 0; p.frame = frame; return p; };
  const makeBalls = b => cap => { const fine = cap > 400 ? [14, 10] : cap > 110 ? [20, 14] : [32, 22], body = new InstancedMesh(new SphereGeometry(1, ...fine), new MeshStandardMaterial({color: b.c, roughness: .32, ...(b.ghost ? {transparent: true, opacity: b.ghost === true ? .13 : b.ghost, depthWrite: false} : {})}), cap), out = {meshes: [body]};
    if (b.t) { const L = letters(b.t); L.x.fillStyle = b.ghost ? '#4f5d76' : inkOn(b.c); L.x.fillText(b.t, L.c.width / 2, 52); const map = new CanvasTexture(L.c); map.colorSpace = SRGBColorSpace; out.wide = L.wide; out.meshes.push(new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({map, transparent: true, depthWrite: false, opacity: b.ghost ? .35 : 1}), cap)); } return out; };
  const makeSticks = c => cap => ({meshes: [new InstancedMesh(new CylinderGeometry(1, 1, 1, 10), solid(c, {roughness: .45}), cap)]});
  return {three: s, right, up, cam: s.cam, orbit: s.orbit, run(step) { s.run((dt, t) => { s.cam.updateMatrixWorld(); right.setFromMatrixColumn(s.cam.matrixWorld, 0); up.setFromMatrixColumn(s.cam.matrixWorld, 1); back.setFromMatrixColumn(s.cam.matrixWorld, 2).normalize(); if (follow) s.key.position.copy(s.cam.position).addScaledVector(right, 4).addScaledVector(up, 6); else s.key.position.copy(home); step(dt, t); }); },
    spin(on) { s.orbit.autoRotate = on; s.orbit.autoRotateSpeed = 1.6; },
    draw(balls, sticks = [], signsNow = []) { frame++; const need = new Map(); for (const b of balls) need.set(b.k, (need.get(b.k) || 0) + 1); const live = new Map(), sn = new Map();
      for (const b of balls) { let p = live.get(b.k); if (!p) live.set(b.k, p = pool(b.k, need.get(b.k), makeBalls(b))); const i = p.n++; P.set(...b.p); Z.setScalar(b.r); p.meshes[0].setMatrixAt(i, M.compose(P, Q0, Z)); if (p.meshes[1]) { D.copy(s.cam.position).sub(P).normalize(); P.addScaledVector(D, b.r * 1.04); Q.setFromUnitVectors(back, D).multiply(s.cam.quaternion); const h = b.r * b.print * (b.t.length > 2 ? .95 : 1.15); Z.set(h * p.wide, h, 1); p.meshes[1].setMatrixAt(i, M.compose(P, Q, Z)); } }
      for (const q of sticks) sn.set(q.c, (sn.get(q.c) || 0) + 1);
      for (const q of sticks) { const k = 'stick' + q.c; let p = live.get(k); if (!p) live.set(k, p = pool(k, sn.get(q.c), makeSticks(q.c))); D.set(q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]); const l = D.length() || 1e-6; Q.setFromUnitVectors(Y, D.divideScalar(l)); P.set((q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, (q.a[2] + q.b[2]) / 2); Z.set(q.r, l, q.r); p.meshes[0].setMatrixAt(p.n++, M.compose(P, Q, Z)); }
      for (const p of pools.values()) { const on = p.frame === frame; for (const m of p.meshes) { m.visible = on; if (on) { m.count = p.n; m.instanceMatrix.needsUpdate = true; } } }
      for (const g of signs.values()) g.visible = false;
      for (const t of signsNow) { const k = `${t.t}|${t.size}|${t.color}|${t.bg}`; let g = signs.get(k); if (!g) { if (signs.size > 40) { for (const [a, q] of signs) if (!q.visible) { s.scene.remove(q); q.material.map.dispose(); q.material.dispose(); signs.delete(a); } } g = label3d(t.t, t); signs.set(k, g); s.scene.add(g); } g.position.set(...t.p); g.visible = true; } }};
}
/** The same picture without WebGL: balls sorted by distance and drawn as shaded circles. Drag to turn it. */
function flat(view, {eye = [0, 2, 7], look = [0, 0, 0], label, bg = '#16233d', fov = 38}) {
  const d = [0, 1, 2].map(i => eye[i] - look[i]), far = Math.hypot(...d); let yaw = Math.atan2(d[0], d[2]), pitch = Math.asin(d[1] / far), turning = false, balls = [], sticks = [], signs = [], last = null; const right = {x: 1, y: 0, z: 0}, up = {x: 0, y: 1, z: 0}, cam = {position: {x: 0, y: 0, z: 0}}, v = {n: 0};
  const note = view.querySelector('.nogl'); if (note) note.textContent = 'This device cannot show full 3D, so here is a flat picture. You can still drag it to turn it.';
  /** Ends a stick at the surface of its ball, so it does not cover the letters. */
  const trim = (a, b) => { const o = balls.find(q => (q.p[0] - a[0]) ** 2 + (q.p[1] - a[1]) ** 2 + (q.p[2] - a[2]) ** 2 < q.r * q.r * .3); if (!o) return a; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, k = Math.min(.45, o.r * .9 / l); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); };
  const cv = canvas(view, w => Math.min(460, Math.max(280, w * .7)), (ctx, w, h) => { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), f = h / 2 / Math.tan(fov / 2 * Math.PI / 180);
    Object.assign(right, {x: cy, y: 0, z: -sy}); Object.assign(up, {x: -sy * sp, y: cp, z: -cy * sp});
    const to = p => { const x = p[0] - look[0], y = p[1] - look[1], z = p[2] - look[2], a = x * cy - z * sy, b = x * sy + z * cy, deep = far - (y * sp + b * cp); return [w / 2 + a * f / deep, h / 2 - (y * cp - b * sp) * f / deep, deep, f / deep]; };
    const all = [...sticks.map(q => { const a = to(trim(q.a, q.b)), b = to(trim(q.b, q.a)); return {z: (a[2] + b[2]) / 2, a, b, q}; }), ...balls.map(b => { const a = to(b.p); return {z: a[2], a, ball: b}; })].sort((a, b) => b.z - a.z);
    for (const i of all) { if (i.ball) { const {r, c, t, ghost} = i.ball, R = r * i.a[3], g = ctx.createRadialGradient(i.a[0] - R * .35, i.a[1] - R * .4, R * .1, i.a[0], i.a[1], R); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, c); g.addColorStop(1, c); ctx.globalAlpha = ghost ? Math.max(.2, +(ghost === true ? 0 : ghost)) : 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(i.a[0], i.a[1], R, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.stroke(); if (t && R > 7) text(ctx, t, i.a[0], i.a[1] + 1, {size: Math.max(9, R * i.ball.print * (t.length > 2 ? .7 : .95)), bold: 1, color: inkOn(c), align: 'center', base: 'middle'}); ctx.globalAlpha = 1; }
      else { ctx.strokeStyle = i.q.c; ctx.lineWidth = Math.max(1, i.q.r * 2 * i.a[3]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(i.a[0], i.a[1]); ctx.lineTo(i.b[0], i.b[1]); ctx.stroke(); } }
    for (const s of signs) { const a = to(s.p), size = Math.max(12, s.size * .72 * a[3]); if (s.bg) { ctx.font = `700 ${size}px Lexend, Verdana, sans-serif`; const k = ctx.measureText(s.t).width / 2 + 5; ctx.fillStyle = s.bg; ctx.beginPath(); ctx.roundRect(a[0] - k, a[1] - size * .8, 2 * k, size * 1.6, 5); ctx.fill(); } text(ctx, s.t, a[0], a[1] + 1, {size, bold: 1, color: s.color || '#fff', align: 'center', base: 'middle'}); }
  }, label);
  draggable(cv.c, {grab: (x, y) => { last = [x, y]; return 'turn'; }, move: (_, x, y) => { yaw -= (x - last[0]) * .01; pitch = Math.max(-1.4, Math.min(1.4, pitch + (y - last[1]) * .01)); last = [x, y]; cv.redraw(); }, drop: () => { last = null; }});
  return {three: null, right, up, cam, orbit: null, canvas: cv.c, spin(on) { turning = on; }, run(step) { let t = 0; animate(dt => { if (turning && !last) yaw += dt * .17; t += dt; step(dt, t); }); }, draw(b, q = [], g = []) { balls = b; sticks = q; signs = g; cv.redraw(); }};
}
