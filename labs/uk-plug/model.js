import {round, sig, show} from '../../kit/num.js';
export const MAINS = 230;
/** Typical powers in watts. `metal` means a metal case, which needs an earth wire. The rest are double insulated. */
export const APPLIANCES = {
  lamp: {name: 'LED desk lamp', P: 10}, laptop: {name: 'Laptop charger', P: 65}, metal: {name: 'Old metal lamp', P: 60, metal: true}, tv: {name: 'Television', P: 120}, console: {name: 'Games console', P: 200}, vacuum: {name: 'Vacuum cleaner', P: 600}, toaster: {name: 'Metal toaster', P: 900, metal: true},
  dryer: {name: 'Hairdryer', P: 2000}, iron: {name: 'Steam iron', P: 2400, metal: true}, kettle: {name: 'Metal kettle', P: 3000, metal: true}, own: {name: 'My own appliance', P: 1000}};
/** Pin sizes in mm from BS 1363, and where each sits when you look at the wiring side. */
export const PINS = {top: {name: 'earth', place: 'top', long: 22.7, wide: 4, high: 8}, left: {name: 'neutral', place: 'bottom left', long: 17.7, wide: 6.35, high: 4}, right: {name: 'live', place: 'bottom right', long: 17.7, wide: 6.35, high: 4}};
export const RIGHT = {brown: 'right', blue: 'left', green: 'top'}, WIRE = {brown: 'brown', blue: 'blue', green: 'green and yellow'};
export const current = (P, V = MAINS) => P / V;
/** A current to 3 significant figures, or 4 when it is just over the biggest fuse. */
export const amps = I => show(sig(I, I > 13 ? 4 : 3));
/** Which fuse fits. `good` lists every sensible choice, best first. Fuses for UK plugs are made in 3 A, 5 A and 13 A. */
export function fuseFor(P) { const I = current(P); if (I <= 3) return {I, good: [3], edge: false}; if (P <= 720) return {I, good: [3, 5], edge: true}; return {I, good: I <= 5 ? [13, 5] : [13], edge: false}; }
/** What a chosen fuse does in normal use. */
export function fuseResult(P, F) { const {I, good, edge} = fuseFor(P), i = amps(I); if (good.includes(F)) return {ok: true, say: edge ? `The current is ${i} A, right at the limit. National 5 uses 3 A up to 720 W. On a real appliance, follow the maker’s label.` : F === 5 ? `5 A is above ${i} A, so it works. National 5 questions choose between 3 A and 13 A.` : `${F} A is the right choice for ${i} A.`};
  return I > F ? {ok: false, say: `The normal current is ${i} A. A ${F} A fuse would melt as soon as you used the appliance.`} : {ok: false, say: `The appliance only uses ${i} A. With a ${F} A fuse, a fault could heat the thin flex and start a fire before the fuse melts.`}; }
export const power = S => S.app === 'own' ? S.P : APPLIANCES[S.app].P, metal = S => S.app === 'own' ? S.metal : !!APPLIANCES[S.app].metal, nameOf = S => APPLIANCES[S.app].name;

/** Checks a finished plug in the order an electrician would. Each check is {id, ok, say}. */
export function inspect(S) {
  const m = metal(S), P = power(S), {brown, blue, green} = S, out = [], set = new Set([brown, blue]);
  const works = set.has('right') && set.has('left');
  out.push(brown === 'right' ? {id: 'brown', ok: true, say: 'The brown wire is on the live pin, through the fuse.'} : {id: 'brown', ok: false, say: brown === 'none' ? 'The brown wire is loose. There is no complete circuit, and a loose live wire is dangerous.' : brown === 'left' && blue === 'right' ? 'Brown and blue are swapped. The appliance would still work, but its switch and fuse would be on the neutral side. Parts inside would stay live when it is switched off.' : brown === 'top' ? 'The brown wire is on the earth pin. It belongs on the live pin at the bottom right.' : 'The brown wire is on the neutral pin. It belongs on the live pin at the bottom right.'});
  out.push(blue === 'left' ? {id: 'blue', ok: true, say: 'The blue wire is on the neutral pin.'} : {id: 'blue', ok: false, say: blue === 'none' ? 'The blue wire is loose, so there is no complete circuit.' : blue === 'right' ? 'The blue wire is on the live pin. It belongs on the neutral pin at the bottom left.' : 'The blue wire is on the earth pin. It belongs on the neutral pin at the bottom left.'});
  if (m) out.push(green === 'top' ? {id: 'green', ok: true, say: 'The green and yellow wire joins the metal case to the earth pin.'} : {id: 'green', ok: false, say: green === 'right' ? 'The green and yellow wire is on the live pin. The metal case would be at 230 V. This is the most dangerous mistake of all.' : green === 'left' ? 'The green and yellow wire is on the neutral pin. The metal case is not earthed.' : 'The green and yellow wire is loose. The appliance would work, but a fault could make the metal case live and nothing would stop it.'});
  else out.push({id: 'green', ok: true, say: 'It is double insulated, so its cable has no earth wire. The earth pin still opens the socket.'});
  const f = fuseResult(P, Number(S.fuse)); out.push({id: 'fuse', ...f});
  out.push(S.grip === 'outer' ? {id: 'grip', ok: true, say: 'The cord grip holds the outer cable.'} : {id: 'grip', ok: false, say: S.grip === 'inner' ? 'The cord grip is on the thin inner wires. It can cut their insulation. It should hold the outer cable.' : 'The cord grip is loose. A pull on the cable could tear a wire off its pin.'});
  return {checks: out, passed: out.filter(x => x.ok).length, of: out.length, works, caseLive: m && green === 'right', safe: out.every(x => x.ok)};
}
/** One sentence about what would happen. */
export function verdict(S) { const r = inspect(S), bad = r.checks.filter(x => !x.ok); if (r.safe) return 'Safe. Every check has passed.'; if (r.caseLive) return `Dangerous. ${bad.find(x => x.id === 'green').say}`; return `${r.works ? 'It would work, but it is not safe.' : 'It would not work, and it is not safe.'} ${bad[0].say}`; }
/** Pushing a plug into a socket. `gap` is the distance still to go in mm. Depths inside the socket are simplified. */
export const TRAVEL = 32, FLAP = [3, 8], CONTACT = 10;
export function insert(push) { const gap = round(TRAVEL * (1 - push / 100), 1), earth = Math.max(0, round(22.7 - gap, 1)), live = Math.max(0, round(17.7 - gap, 1)), open = Math.min(1, Math.max(0, (earth - FLAP[0]) / (FLAP[1] - FLAP[0]))); return {gap, earth, live, open, earthOn: earth >= CONTACT, liveOn: live >= CONTACT}; }

/** Worked steps for the current settings. */
export function working(S) {
  if (S.mode === 'socket') { const r = insert(S.push); return [{do: 'Compare the lengths of the pins.', maths: `earth 22.7 mm\nlive and neutral 17.7 mm\ndifference 22.7 − 17.7 = 5 mm`, why: 'The earth pin always goes in 5 mm ahead of the others.'},
    {do: 'Find how far the earth pin is inside the socket now.', maths: r.earth ? `22.7 − ${show(r.gap)} = ${show(r.earth)} mm` : `${show(r.gap)} mm still to go, so it is outside`, why: r.open >= 1 ? 'It has pushed the shutters open.' : r.open > 0 ? 'It is pushing the shutters open.' : 'The shutters stay closed, so nothing can be poked into the live hole.'},
    {do: 'Find how far the live and neutral pins are inside.', maths: r.live ? `17.7 − ${show(r.gap)} = ${show(r.live)} mm` : r.gap === 17.7 ? 'just touching the socket' : 'still outside', why: r.liveOn ? 'They have reached the metal contacts, so the appliance is connected.' : 'They have not reached the metal contacts yet.'},
    {do: 'Put the order together.', maths: '1. earth pin opens the shutters\n2. earth connects\n3. live and neutral connect', why: 'The appliance is earthed before any live part is connected, and it stays earthed until after the live pin comes out.'}]; }
  const P = power(S), {I, good, edge} = fuseFor(P), i = amps(I), m = metal(S);
  return [{do: 'Find the current in normal use. The mains voltage in the UK is 230 V.', maths: `P = IV\nI = P ÷ V\nI = ${show(P)} ÷ 230\nI = ${i} A`},
    {do: 'Choose the fuse with a rating just above this current.', maths: edge ? `${i} A is just over 3 A\n${show(P)} W is not more than 720 W: 3 A fuse` : P === 3000 ? `${i} A: 13 A fuse` : `${i} A is ${I <= 3 ? 'less' : 'more'} than 3 A: ${good[0]} A fuse`, why: edge ? 'National 5 uses 3 A up to 720 W. This one is on the edge, so on a real appliance follow the maker’s label.' : P === 3000 ? '13 A is the biggest plug fuse. It carries this tiny bit extra without melting.' : 'National 5 rule: 3 A for appliances up to 720 W, 13 A for more than 720 W.'},
    {do: 'Connect the live and neutral wires.', maths: 'brown to live (bottom right, by the fuse)\nblue to neutral (bottom left)', why: 'The fuse must be in the live wire, so that the appliance is cut off from the 230 V when the fuse melts.'},
    m ? {do: 'It has a metal case, so connect the earth wire.', maths: 'green and yellow to earth (top)', why: 'If a live wire touches the case, a large current flows to earth and the fuse melts.'} : {do: 'Look for the double insulation symbol, a square inside a square.', maths: 'no earth wire needed', why: 'Two layers of insulation keep you away from the live parts.'},
    {do: 'Tighten the cord grip on the outer cable, then screw the cover on.', why: 'A pull on the cable now pulls on the grip and not on the wires.'}];
}
