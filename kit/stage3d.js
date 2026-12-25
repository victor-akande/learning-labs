// Shared 3D stage: camera, lights, orbiting, resizing, and a plain message when WebGL is missing.
import {Scene, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, Color, OrbitControls, MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide} from '../vendor/three.min.js';
import {el} from './kit.js';
export function stage3d(parent, {bg = '#16233d', eye = [0, 2.4, 7], look = [0, 1.4, 0], label}) {
  const box = el('div', {className: 'three'}); parent.append(box);
  let renderer; try { renderer = new WebGLRenderer({antialias: true}); } catch { box.replaceWith(el('p', {className: 'nogl'}, 'This device cannot show 3D. The controls, results and questions below still work.')); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); box.append(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', label);
  const scene = new Scene(); scene.background = new Color(bg);
  const cam = new PerspectiveCamera(38, 1, .1, 60); cam.position.set(...eye);
  const orbit = new OrbitControls(cam, renderer.domElement); orbit.target.set(...look); orbit.enableDamping = true; orbit.enablePan = false; orbit.minDistance = 3; orbit.maxDistance = 13; orbit.maxPolarAngle = Math.PI * .54;
  const hemi = new HemisphereLight('#dfeaff', '#33415e', 1.5), key = new DirectionalLight('#fff', 2.2); key.position.set(4, 7, 5); scene.add(hemi, key);
  new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 480 ? 50 : 38; cam.updateProjectionMatrix(); }).observe(box);
  let visible = true; new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(box);
  return {scene, cam, orbit, hemi, key, dom: renderer.domElement, run(step) { let last = performance.now(), t = 0;
    renderer.setAnimationLoop(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!visible || document.hidden) return; t += dt; step(dt, t); orbit.update(); renderer.render(scene, cam); }); }};
}
export const glass = (o = {}) => new MeshPhysicalMaterial({color: '#cfe4ff', transparent: true, opacity: .24, roughness: .06, clearcoat: 1, side: DoubleSide, depthWrite: false, ...o});
export const solid = (color, o = {}) => new MeshStandardMaterial({color, roughness: .55, ...o});
