import {lab, el, calm} from '../../kit/kit.js';
import {stage3d, glass, solid} from '../../kit/stage3d.js';
import {Group, Mesh, CylinderGeometry, BoxGeometry, TorusGeometry, SphereGeometry, PlaneGeometry, LatheGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, Color, ShaderMaterial, AdditiveBlending, PointLight, DoubleSide} from '../../vendor/three.min.js';
import {IONS, observe, matching} from './model.js';
const SALT = {chloride: 'chloride', nitrate: 'nitrate'};
let hidden = 'K', on = null, residue = null, heat = 0, tint = new Color('#fff'), scene3, place = 'rest', busy = false, guess, powder, collar, U;
const ion = S => S.sample === 'mystery' ? hidden : S.metal, pick = () => { hidden = Object.keys(IONS)[Math.floor(Math.random() * 7)]; };
const SPOT = {rest: [1.75, 1.0, .9], dish: [1.65, .22, .75], acid: [-1.75, .55, .8], flame: [.2, 2.55, .12]};
const wait = ms => new Promise(r => setTimeout(r, calm ? 60 : ms));
const FRAG = `varying vec2 u;uniform float t,air,amt;uniform vec3 tint;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float x=(u.x-.5)*2.,y=u.y;x+=(n(vec2(u.x*3.,y*3.5-t*3.))-.5)*mix(.75,.16,air)*y;
float H=mix(1.,.84,air),yy=y/H,W=mix(.46,.36,air)*pow(max(0.,1.-yy),.65)*mix(.55,1.,smoothstep(0.,.25,yy));
float body=smoothstep(1.,.15,abs(x)/max(W,.001))*step(yy,1.),ci=.17*max(0.,1.-yy/.42),inner=smoothstep(1.,.5,abs(x)/max(ci,.001))*step(yy,.42)*air;
vec3 blue=vec3(.12,.34,1.)*.8,safe=vec3(1.,.66,.16)*1.25,c=mix(safe,blue,air);
float up=smoothstep(.2,.42,yy)*amt*air;c=mix(c,tint*1.35,up);c=mix(c,vec3(.45,.8,1.),inner*.8);
gl_FragColor=vec4(c,1.)*clamp(body*mix(.95,.62+up*.4,air)+inner*.5,0.,1.);}`;
function build(view) {
  const s = scene3 = stage3d(view, {bg: '#0d1526', eye: [1.2, 3.1, 7.2], look: [0, 1.75, 0], label: '3D lab bench with a Bunsen burner, a sample dish and a wire loop. Drag to look around.'}); if (!s) return;
  const {scene} = s, add = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; }, steel = solid('#aeb9c9', {metalness: .75, roughness: .3}), dark = solid('#2f3a4e', {metalness: .4});
  s.hemi.intensity = .75; s.key.intensity = 1.3;
  add(new BoxGeometry(9, .2, 5), solid('#5b4632'), 0, -.1, 0); add(new BoxGeometry(2.6, .05, 2.2), solid('#c9ced6'), 0, .025, 0);
  add(new CylinderGeometry(.62, .72, .16, 48), dark, 0, .13); add(new CylinderGeometry(.13, .13, 1.35, 32), steel, 0, .85); add(new CylinderGeometry(.17, .17, .1, 32), steel, 0, 1.52);
  collar = new Group(); collar.position.y = .52; scene.add(collar); add(new CylinderGeometry(.18, .18, .3, 32), solid('#c99a3b', {metalness: .7, roughness: .3}), 0, 0, 0, collar); add(new CylinderGeometry(.065, .065, .04, 20), solid('#05070c'), 0, 0, .175, collar).rotation.x = Math.PI / 2;
  add(new TubeGeometry(new CatmullRomCurve3([[-.1, .28, 0], [-.7, .26, -.2], [-1.4, .08, -1], [-3, .08, -1.6]].map(p => new Vector3(...p))), 40, .07, 10), solid('#c4622d'));
  const dish = [[0, 0], [.35, .02], [.48, .12]].map(p => new Vector2(...p)); add(new LatheGeometry(dish, 40), glass({opacity: .4}), 1.65, .02, .75);
  powder = add(new SphereGeometry(.3, 28, 12, 0, 7, 0, Math.PI / 2), solid('#f2f4f7', {roughness: 1}), 1.65, .05, .75); powder.scale.y = .42;
  const bk = [[0, 0], [.38, 0], [.4, .04], [.4, .85], [.44, .88]].map(p => new Vector2(...p)); add(new LatheGeometry(bk, 40), glass(), -1.75, .01, .8); add(new CylinderGeometry(.37, .37, .4, 32), glass({color: '#9cc8f2', opacity: .4}), -1.75, .24, .8);
  const loop = new Group(); scene.add(loop); add(new TorusGeometry(.08, .014, 10, 28), steel, 0, 0, 0, loop); const wire = add(new CylinderGeometry(.012, .012, .8, 8), steel, .45, .13, .06, loop); wire.rotation.z = -1.25; const grip = add(new CylinderGeometry(.05, .05, .9, 14), solid('#7a4a2a'), 1.22, .39, .06, loop); grip.rotation.z = -1.25; loop.position.set(...SPOT.rest);
  U = {t: {value: 0}, air: {value: 1}, amt: {value: 0}, tint: {value: new Color('#fff')}};
  const fire = add(new PlaneGeometry(2.1, 2.5), new ShaderMaterial({uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FRAG, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide}), 0, 2.8, 0);
  const lamp = new PointLight('#6aa0ff', 6, 9); lamp.position.set(0, 2.8, .3); scene.add(lamp); const goal = new Vector3(), base = new Color();
  s.run((dt, t) => { if (!calm) U.t.value = t; fire.rotation.y = Math.atan2(s.cam.position.x, s.cam.position.z); goal.set(...SPOT[place]); loop.position.lerp(goal, calm ? 1 : 1 - Math.exp(-dt * 5)); U.amt.value += (heat - U.amt.value) * Math.min(1, dt * 4);
    base.set(U.air.value > .5 ? '#5a8cff' : '#ffb647').lerp(tint, U.amt.value * U.air.value); lamp.color.copy(base); lamp.intensity = 7 + 8 * U.amt.value; });
}
const lock = (api, v) => { busy = v; api.btns.forEach(b => { b.disabled = v; }); };
function info(api) { api.readouts({'On the loop': on ? 'sample' : residue ? 'old sample' : 'clean', 'Air hole': api.S.air >= 50 ? 'open' : 'closed', 'Flame': api.S.air >= 50 ? 'blue, very hot' : 'yellow safety flame'}); }
async function clean(api) { lock(api, true); heat = 0; api.status('Dipping the loop in acid, then heating it until the flame shows no colour.'); place = 'acid'; await wait(1100); place = 'flame'; await wait(900); place = 'rest'; on = residue = null; lock(api, false); info(api); api.status('The loop is clean. Dip it in the sample.'); }
async function dip(api) { lock(api, true); heat = 0; place = 'dish'; await wait(1100); if (on && on !== ion(api.S)) residue = on; on = ion(api.S); place = 'rest'; lock(api, false); info(api); api.status(residue ? 'The loop has the new sample on it, but the last one is still there too.' : 'The sample is on the loop. Hold it in the edge of the flame.'); }
async function hold(api) { if (!on) { api.status('There is nothing on the loop. Dip it in the sample first.'); return; }
  lock(api, true); place = 'flame'; api.status('Heating…'); await wait(1000); const o = observe(on, residue, api.S.air / 100); tint.set(IONS[on].hex); if (o.why === 'dirty') tint.lerp(new Color(IONS[residue].hex), .5); U?.tint.value.copy(tint).convertLinearToSRGB(); heat = 1; await wait(500); lock(api, false);
  api.seen = o.clear ? o.word : 'unclear'; api.status(o.why === 'air' ? 'The yellow safety flame hides the colour. Open the air hole to get a hot blue flame, then try again.' : o.why === 'dirty' ? `The colours are mixed: ${o.words.join(' and ')}. The loop was not cleaned after the last test, so this result cannot be trusted.` : `The flame turns ${o.word}. ${api.S.sample === 'mystery' ? 'Which metal ion could it be?' : `The ${IONS[on].name} ions give the colour, not the ${api.S.salt} ions.`}`);
  const run = ++api.run; setTimeout(() => { if (api.run === run && !busy) { heat = 0; place = 'rest'; } }, 9000); }
const label = k => k === 'red' ? 'lithium or strontium' : IONS[k].name;
lab({cover: {set: {metal: 'Cu'}, click: ['2. Dip in the sample', '3. Hold in the flame'], wait: 2600}, title: 'Flame tests in 3D', level: 'S3 Chemistry · chemical analysis',
  lead: 'Clean the loop, dip it in a sample and hold it in the flame. Then try to spoil the test, to see why each step matters. Drag the bench to look around.',
  controls: [
    {id: 'sample', type: 'choice', label: 'Sample', value: 'known', options: [['known', 'I choose it'], ['mystery', 'Mystery sample']]},
    {id: 'metal', type: 'choice', label: 'Metal ion', value: 'Na', options: Object.entries(IONS).map(([k, v]) => [k, `${v.name} ${v.sym}`]), showIf: S => S.sample === 'known'},
    {id: 'salt', type: 'choice', label: 'Negative ion', value: 'chloride', options: Object.entries(SALT), help: 'Does changing this change the colour?', showIf: S => S.sample === 'known'},
    {id: 'air', type: 'range', label: 'Air hole open', min: 0, max: 100, step: 5, value: 100, unit: '%'}],
  presets: [['Copper(II) chloride', {metal: 'Cu'}], ['Copper(II) nitrate', {metal: 'Cu', salt: 'nitrate'}], ['Air hole closed', {metal: 'K', air: 0}], ['Mystery sample', {sample: 'mystery'}]],
  start(api) { api.run = 0; api.seen = 'not tested'; build(api.view); api.btns = [api.button('1. Clean the loop', () => clean(api)), api.button('2. Dip in the sample', () => dip(api)), api.button('3. Hold in the flame', () => hold(api), 'main')];
    const sel = el('select', {}, ['', ...Object.keys(IONS).filter(k => IONS[k].word !== 'red'), 'red'].map(k => el('option', {value: k}, k ? label(k) : 'Choose a metal ion'))); sel.setAttribute('aria-label', 'Metal ion in the mystery sample');
    guess = el('div', {className: 'actions'}, el('div', {className: 'ctl', style: 'margin:0;flex:1 1 200px'}, sel), el('button', {type: 'button', onclick: () => { if (!sel.value) return; const right = sel.value === 'red' ? IONS[hidden].word === 'red' : sel.value === hidden;
      api.status(right ? `Correct. ${IONS[hidden].word === 'red' ? 'Both lithium and strontium give red, so this test alone cannot separate them.' : `${IONS[hidden].word[0].toUpperCase() + IONS[hidden].word.slice(1)} means ${IONS[hidden].name}.`}` : `Not yet. ${sel.value === 'red' ? 'Lithium and strontium give red' : `${IONS[sel.value].name} gives ${IONS[sel.value].word}`}. Test the sample again with a clean loop and a blue flame.`); }}, 'Check'),
      el('button', {type: 'button', className: 'quiet', onclick: () => { pick(); sel.value = ''; if (on) residue = on; on = null; heat = 0; info(api); api.status('New mystery sample in the dish. What should you do to the loop first?'); }}, 'New mystery')); api.view.after(guess); },
  update(api, changed) { const {S} = api; if (U) { U.air.value = S.air / 100; collar.rotation.y = (1 - S.air / 100) * Math.PI; const cu = S.sample === 'known' && S.metal === 'Cu'; powder.material.color.set(cu ? '#58b9b0' : '#f2f4f7'); } guess.hidden = S.sample !== 'mystery';
    if (changed.includes('sample') && S.sample === 'mystery') pick(); if (changed.some(k => ['sample', 'metal', 'salt'].includes(k)) && on) { residue = on; on = null; heat = 0; api.run++; place = 'rest'; }
    info(api); if (!busy) api.status(residue ? 'You changed the sample. What should you do to the loop first?' : S.air < 50 ? 'The air hole is closed, so this is the yellow safety flame.' : `Sample: ${S.sample === 'mystery' ? 'unknown' : `${IONS[S.metal].name} ${S.salt}`}. Predict the flame colour, then test it.`); },
  tasks: [
    {q: 'Sodium chloride and sodium nitrate are tested. What do you expect?', options: ['Both yellow', 'Two different colours', 'Only the chloride is yellow'], answer: 'Both yellow', hint: 'Change only the negative ion and test again.', traps: [['Two different colours', 'Only the metal ion gives the colour. Keep sodium and change the negative ion to check.']], why: 'Both contain sodium ions, and the metal ion gives the colour.'},
    {q: 'A flame turns red. What is the best conclusion?', options: ['It is lithium', 'It is strontium', 'It is lithium or strontium'], answer: 'It is lithium or strontium', hint: 'Test lithium, then strontium. Compare the colour words.', traps: [['It is lithium', 'Strontium gives red as well.'], ['It is strontium', 'Lithium gives red as well.']], why: 'Two ions give red, so you would need more information.'},
    {q: 'You test potassium straight after sodium without cleaning the loop. What goes wrong?', options: ['Nothing', 'The sodium colour hides or mixes with lilac', 'The flame goes out'], answer: 'The sodium colour hides or mixes with lilac', hint: 'Try it: test sodium, switch to potassium, skip step 1.', why: 'Sodium left on the loop still gives yellow, so the result cannot be trusted.'},
    {q: 'Why must the air hole be open?', options: ['To save gas', 'The blue flame does not hide the colour', 'To cool the loop'], answer: 'The blue flame does not hide the colour', hint: 'Close the air hole and test potassium.', why: 'A yellow safety flame covers up the test colour. The blue flame is hotter too.', setup: {metal: 'K', air: 0}}],
  runs: {columns: ['Sample', 'Air hole', 'Flame seen'], take: ({S, seen}) => [S.sample === 'mystery' ? 'mystery' : `${IONS[S.metal].name} ${S.salt}`, S.air + '%', seen]}});
