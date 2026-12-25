// The spinning 3D atom: a nucleus of protons and neutrons with electrons moving round their shells.
import {Group, Mesh, SphereGeometry, TorusGeometry, MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, Matrix4} from '../../vendor/three.min.js';
import {stage3d, label3d, empty} from '../../kit/stage3d.js';
import {calm} from '../../kit/kit.js';
const BLUE = '#4c9bf0', RED = '#e8632b', GREY = '#aab4c3', RING = '#6b7ea3', OUTER = '#ffc23d';
const ball = new SphereGeometry(1, 16, 12), electron = new SphereGeometry(.105, 16, 12), m4 = new Matrix4();
/** Fills a ball with n points spread evenly, so nucleons look packed together. */
const packed = n => Array.from({length: n}, (_, i) => { const r = Math.cbrt((i + .5) / n), y = 1 - 2 * ((i * .7548777 + .3) % 1), q = Math.sqrt(1 - y * y), a = i * .5698403 * Math.PI * 2; return [r * q * Math.cos(a), r * y, r * q * Math.sin(a)]; });
function build({sym, z, n, shells, tilt, sign}) {
  const g = new Group(), rings = [], size = Math.min(.12, .5 / Math.cbrt(z + n)), R = size * 1.12 * Math.cbrt(z + n), step = .52, r0 = Math.max(.95, R + .45);
  const spots = packed(z + n), make = (color, list) => { if (!list.length) return; const im = new InstancedMesh(ball, new MeshStandardMaterial({color, roughness: .5}), list.length); list.forEach((p, i) => im.setMatrixAt(i, m4.makeScale(size, size, size).setPosition(p[0] * R, p[1] * R, p[2] * R))); g.add(im); };
  // protons and neutrons are mixed through the ball in the right proportion
  const p = [], q = []; spots.forEach((s, i) => (Math.floor((i + 1) * z / (z + n)) > Math.floor(i * z / (z + n)) ? p : q).push(s)); make(RED, p); make(GREY, q);
  shells.forEach((k, i) => { const ring = new Group(), r = r0 + i * step, last = i === shells.length - 1; ring.add(new Mesh(new TorusGeometry(r, last ? .017 : .011, 6, 90), new MeshBasicMaterial({color: last ? OUTER : RING})));
    const mat = new MeshStandardMaterial({color: last ? OUTER : BLUE, roughness: .35, emissive: last ? '#6b4700' : '#12325c'}); for (let e = 0; e < k; e++) { const a = e / k * Math.PI * 2 + i * .5 + Math.PI / 2, b = new Mesh(electron, mat); b.position.set(r * Math.cos(a), r * Math.sin(a), 0); ring.add(b); }
    const holder = new Group(); holder.add(ring); if (tilt) holder.rotation.set(Math.PI / 2 + Math.sin(i * 2.1) * .75, Math.cos(i * 1.7) * .6, 0); g.add(holder); rings.push([ring, .55 / (1 + i * .35) * (i % 2 ? -1 : 1)]); });
  const edge = shells.length ? r0 + (shells.length - 1) * step : R; const tag = label3d(sym + sign, {size: .42, color: '#fff', bg: 'rgba(22,35,61,.82)'}); tag.position.set(0, -edge - .5, 0); g.add(tag); g.userData = {rings, edge}; return g;
}
/** Shows one atom, or two side by side. Returns null when the device has no 3D. */
export function atoms3d(parent) {
  const st = stage3d(parent, {eye: [0, 0, 9], look: [0, 0, 0], near: 2.5, far: 40, label: 'Spinning 3D model of the chosen atom. Drag to turn it.'}); if (!st) return null; st.orbit.maxPolarAngle = Math.PI; st.hemi.intensity = 2;
  const all = new Group(); st.scene.add(all); let list = [], spin = 1, span = 0, wide = 0, fit = () => { const k = st.cam.aspect || 1.6, half = Math.tan(st.cam.fov * Math.PI / 360), need = Math.max(span / half, wide / (half * k)); st.cam.position.setLength(Math.max(3, need * 1.08)); };
  let seen = 0; st.run(dt => { if (Math.abs(st.cam.aspect - seen) > .01) { seen = st.cam.aspect; fit(); } if (!calm) for (const g of list) for (const [r, v] of g.userData.rings) r.rotation.z += dt * v * spin; });
  return {show(items, speed) { spin = speed; empty(all); list = items.map(build); const e = list.map(g => g.userData.edge + .5); if (list.length > 1) { list[0].position.x = -e[0]; list[1].position.x = e[1]; } list.forEach(g => all.add(g)); span = Math.max(...e) + .45; wide = list.length > 1 ? e[0] * 2 + .2 : e[0]; if (list.length > 1) { all.position.x = (e[0] - e[1]) ; wide = e[0] + e[1]; } else all.position.x = 0; fit(); },
    speed(v) { spin = v; }, front() { st.cam.position.set(0, 0, st.cam.position.length()); }, dom: st.dom};
}
