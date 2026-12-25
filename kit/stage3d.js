// Shared 3D stage: camera, lights, orbiting, resizing, and a plain message when WebGL is missing.
import {Scene, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, Color, OrbitControls, MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace} from '../vendor/three.min.js';
import {el} from './kit.js';
export function stage3d(parent, {bg = '#16233d', eye = [0, 2.4, 7], look = [0, 1.4, 0], near = 3, far = 13, label}) {
  const box = el('div', {className: 'three'}); parent.append(box);
  let renderer; try { renderer = new WebGLRenderer({antialias: true}); } catch { box.replaceWith(el('p', {className: 'nogl'}, 'This device cannot show 3D. The controls, results and questions below still work.')); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); box.append(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', label);
  const scene = new Scene(); scene.background = new Color(bg);
  const cam = new PerspectiveCamera(38, 1, .1, 120); cam.position.set(...eye);
  const orbit = new OrbitControls(cam, renderer.domElement); orbit.target.set(...look); orbit.enableDamping = true; orbit.enablePan = false; orbit.minDistance = near; orbit.maxDistance = far; orbit.maxPolarAngle = Math.PI * .54;
  const hemi = new HemisphereLight('#dfeaff', '#33415e', 1.5), key = new DirectionalLight('#fff', 2.2); key.position.set(4, 7, 5); scene.add(hemi, key);
  new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 480 ? 50 : 38; cam.updateProjectionMatrix(); }).observe(box);
  let visible = true; new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(box);
  return {scene, cam, orbit, hemi, key, dom: renderer.domElement, run(step) { let last = performance.now(), t = 0;
    renderer.setAnimationLoop(now => { const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; if (!visible || document.hidden) return; t += dt; step(dt, t); orbit.update(); renderer.render(scene, cam); }); }};
}
export const glass = (o = {}) => new MeshPhysicalMaterial({color: '#cfe4ff', transparent: true, opacity: .24, roughness: .06, clearcoat: 1, side: DoubleSide, depthWrite: false, ...o});
export const solid = (color, o = {}) => new MeshStandardMaterial({color, roughness: .55, ...o});
/** A label that always faces the student. `size` is its height in scene units. Call dispose() on its material and map when you rebuild. */
export function label3d(t, {size = .3, color = '#ffffff', bg, bold = true} = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = `${bold ? 700 : 400} 64px Lexend, Verdana, sans-serif`; x.font = font; c.width = Math.ceil(x.measureText(t).width) + 40; c.height = 92;
  x.font = font; x.textBaseline = 'middle'; x.textAlign = 'center'; if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, c.width, c.height, 22); x.fill(); } x.fillStyle = color; x.fillText(t, c.width / 2, 50);
  const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace; const s = new Sprite(new SpriteMaterial({map, transparent: true, depthTest: false})); s.scale.set(size * c.width / c.height, size, 1); s.renderOrder = 10; return s;
}
/** Removes everything in a group and frees its memory. Use before rebuilding a model. */
export function empty(g) { for (const o of [...g.children]) { g.remove(o); o.traverse(n => { n.geometry?.dispose(); for (const m of [n.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); } }
