import {round} from '../../kit/num.js';
export const KIT = {
  flask: {name: 'Conical flask', use: 'Holds a reacting mixture. The narrow neck helps to stop spills when you swirl it.', clue: 'You can swirl a mixture in it without spilling. It is used in titrations.', acc: 'approximate'},
  beaker: {name: 'Beaker', use: 'Holds, mixes and heats liquids.', clue: 'It holds and heats liquids, but its scale is only a rough guide.', acc: 'approximate'},
  cylinder: {name: 'Measuring cylinder', use: 'Measures a volume of liquid fairly accurately. Turned upside down in water, it collects and measures a gas.', clue: 'It measures most volumes well enough, and can collect a gas over water.', acc: 'fairly accurate'},
  delivery: {name: 'Delivery tube', use: 'Carries gas from the reaction flask to where it is collected.', clue: 'It carries a gas from one place to another.', acc: null},
  dropper: {name: 'Dropper', use: 'Adds a liquid one drop at a time.', clue: 'It adds indicator a drop at a time.', acc: null},
  tube: {name: 'Test tube', use: 'Holds small amounts for reactions and tests. A boiling tube is wider and can be heated.', clue: 'It holds a small amount of a substance for a quick test.', acc: null},
  funnel: {name: 'Funnel', use: 'Pours liquid into a narrow opening, and holds the filter paper.', clue: 'It holds the filter paper.', acc: null},
  paper: {name: 'Filter paper', use: 'Traps the insoluble solid (residue) and lets the liquid (filtrate) through.', clue: 'It keeps back the residue and lets the filtrate through.', acc: null},
  basin: {name: 'Evaporating basin', use: 'Holds a solution while the water evaporates, leaving the solid behind.', clue: 'It is left with crystals in it once the water has gone.', acc: null},
  pipette: {name: 'Pipette with safety filler', use: 'Measures one fixed volume very accurately. The filler means you never use your mouth.', clue: 'It measures one fixed volume very accurately.', acc: 'very accurate'},
  burette: {name: 'Burette', use: 'Delivers any volume very accurately through a tap.', clue: 'It has a tap and delivers any volume very accurately.', acc: 'very accurate'},
  thermometer: {name: 'Thermometer', use: 'Measures temperature.', clue: 'It tells you how hot a mixture is.', acc: null}};
/** How to use each piece well, and when to pick something else. */
export const CARE = {
  flask: ['swirl it with one hand\nstand it on a white tile to see a colour change', 'To measure a volume, use a pipette or a measuring cylinder.'],
  beaker: ['pour from the lip\nfill it no more than two thirds', 'Its marks are only a guide. To measure 20 cm³, use a measuring cylinder.'],
  cylinder: ['stand it on a flat bench\nput your eye level with the liquid\nread the bottom of the curve', 'For a titration, use a pipette and a burette. They are more accurate.'],
  delivery: ['push the bung in firmly\ntake the end out of the water before you stop heating', 'If you need the volume of gas, connect it to a gas syringe or an upside-down measuring cylinder.'],
  dropper: ['squeeze the bulb, dip it, let go\nhold it upright and squeeze gently', 'It has no scale. To add acid and know how much, use a burette.'],
  tube: ['fill it less than a third full\npoint it away from people when you heat it', 'To heat more strongly, use a boiling tube. To swirl a mixture, use a conical flask.'],
  funnel: ['put the end inside the neck of the flask\npour slowly down a glass rod', 'It needs filter paper to separate a solid. On its own it only guides the liquid.'],
  paper: ['fold it in half, then in half again\nopen it into a cone and put it in the funnel\nkeep the liquid below the top of the paper', 'It cannot catch a dissolved solid such as salt. To get salt back, evaporate the water.'],
  basin: ['heat it gently\nstop while a little water is left\nlet the rest dry slowly', 'To keep the water as well, you need to condense the steam. That is distillation.'],
  pipette: ['fit the safety filler\nfill past the line, then let it down to the line\nlet it empty by itself into the flask', 'It gives one volume only. To add any volume, use a burette.'],
  burette: ['fill it with a funnel, then take the funnel out\nread the start, open the tap, read the end\nvolume used = end − start', 'To measure the same volume again and again, a pipette is quicker.'],
  thermometer: ['keep the bulb in the liquid\nwait until the reading stops changing\nread it while it is still in the liquid', 'To record a temperature every second, use a temperature probe.']};
/** Scales you can read. `small` is one small gap, `big` the gap between numbers, `down` means the numbers grow downwards. `r` is the radius in cm and `cm` the height of one unit in cm (typical sizes). */
export const SCALE = {
  beaker: {name: '250 cm³ beaker', max: 250, small: 50, big: 50, unit: 'cm³', r: 3.4, cm: 1 / 36.3, y: v => .38 * v / 50, lo: 0, hi: 2.08},
  cylinder: {name: '100 cm³ measuring cylinder', max: 100, small: 1, big: 10, unit: 'cm³', r: 1.4, cm: 1 / 6.16, y: v => .2 + v / 5 * .13, lo: .14, hi: 3.06},
  burette: {name: '50 cm³ burette', max: 50, small: .1, big: 1, unit: 'cm³', r: .55, cm: 1 / .95, down: true, y: v => 3.1 - v / 2 * .092, lo: 0, hi: 3.3},
  thermometer: {name: 'thermometer', max: 100, small: 1, big: 10, unit: '°C', r: .3, cm: .2, y: v => .4 + v / 5 * .13}};
/** Best you can do by eye: half of one small gap. */
export const half = id => SCALE[id].small / 2;
/** A value to the nearest half gap. */
export const toHalf = (id, v) => round(Math.round(v / half(id) + 1e-9) * half(id), 2);
/** What you read when your eye is `deg` degrees above the level (negative: below). The line of sight crosses the scale at the wrong height. Bending of light in glass is ignored. */
export function seen(id, v, deg) { const s = SCALE[id], shift = Math.tan(deg * Math.PI / 180) * s.r / s.cm; return Math.max(0, Math.min(s.max, toHalf(id, v + (s.down ? -shift : shift)))); }
/** Splits a reading into the numbered mark before it, whole small gaps, and whether half a gap is left. */
export function split(id, v) { const s = SCALE[id], base = Math.min(Math.floor(v / s.big + 1e-9) * s.big, s.max), n = (v - base) / s.small, whole = Math.floor(n + 1e-6); return {base, whole, half: n - whole > .25}; }
/** Fill level (0 to 1) that puts the drawn liquid at this value on the 3D scale. */
export const levelFor = (id, v) => { const s = SCALE[id]; return id === 'thermometer' ? (s.y(v) - .34) / 2.5 : (s.y(v) - s.lo) / (s.hi - s.lo) / .85; };
