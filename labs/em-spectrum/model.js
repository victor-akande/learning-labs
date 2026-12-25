import {sig, show, sup} from '../../kit/num.js';
/** Speed of all electromagnetic waves in a vacuum (and very nearly in air), in m/s. */
export const LIGHT = 3e8;
export const LONGEST = 1e5, SHORTEST = 1e-13;
/** The seven bands in order of increasing frequency. `from` is the longest wavelength in metres. The edges are agreed roughly, not exactly. */
export const BANDS = [
  {id: 'radio', name: 'Radio waves', short: 'Radio', from: LONGEST, color: '#7a4a2a', source: 'Radio and TV transmitters, stars', detect: 'An aerial', uses: 'Radio, TV, contactless cards, MRI scans', danger: 'No known harm at everyday levels'},
  {id: 'micro', name: 'Microwaves', short: 'Microwaves', from: .3, color: '#a5501c', source: 'Mobile phones, Wi-Fi routers, satellites, microwave ovens', detect: 'An aerial', uses: 'Phone calls, Wi-Fi, satellite TV, cooking', danger: 'Strong microwaves heat the inside of the body'},
  {id: 'infra', name: 'Infrared', short: 'Infrared', from: 1e-3, color: '#b3261e', source: 'Anything warm: the Sun, fires, people', detect: 'A thermistor, a photodiode or a thermal camera', uses: 'Remote controls, thermal cameras, toasters, treating muscle injuries', danger: 'Burns to the skin'},
  {id: 'light', name: 'Visible light', short: 'Visible', from: 7e-7, color: '#1b7a3d', source: 'The Sun, lamps, LEDs, lasers', detect: 'The eye, a camera, a photodiode', uses: 'Seeing, photography, lasers, optical instruments', danger: 'Very bright light, such as a laser, can damage the eye'},
  {id: 'ultra', name: 'Ultraviolet', short: 'UV', from: 4e-7, color: '#6a3fb5', source: 'The Sun, UV lamps', detect: 'Fluorescent paint or ink, which glows', uses: 'Checking banknotes, setting dental fillings, treating skin conditions, killing germs', danger: 'Sunburn, eye damage and skin cancer'},
  {id: 'x', name: 'X-rays', short: 'X-rays', from: 1e-8, color: '#1f6fc4', source: 'X-ray tubes, very hot gas in space', detect: 'Photographic film or a digital X-ray plate', uses: 'Pictures of bones and teeth, checking bags at airports', danger: 'Ionising: can damage or kill living cells and cause cancer'},
  {id: 'gamma', name: 'Gamma rays', short: 'Gamma', from: 1e-11, color: '#16233d', source: 'Radioactive nuclei, exploding stars', detect: 'A Geiger-Müller tube or photographic film', uses: 'Killing cancer cells, sterilising medical instruments, medical tracers', danger: 'Ionising: can damage or kill living cells and cause cancer'}];
export const until = i => i < BANDS.length - 1 ? BANDS[i + 1].from : SHORTEST;
/** Which band a wavelength belongs to. 700 nm and 400 nm both count as visible. */
export function band(l) { for (let i = BANDS.length - 1; i > 0; i--) if (l < BANDS[i].from * (1 + 1e-9) && !(BANDS[i].id === 'ultra' && l > 3.999e-7)) return i; return 0; }
/** Everyday examples: [id, name, wavelength in metres]. Wavelengths are typical values. */
export const THINGS = [['longwave', 'Long wave radio', 1500], ['card', 'Contactless card', 22.1], ['mri', 'MRI scanner', 4.69], ['fm', 'FM radio', 3], ['tv', 'TV signal', .5], ['phone', 'Mobile phone', .143], ['oven', 'Microwave oven', .122], ['wifi', 'Wi-Fi at 5 GHz', .06], ['sat', 'Satellite TV', .025], ['body', 'Body heat', 1e-5], ['toast', 'Glowing toaster', 2.5e-6], ['fibre', 'Fibre broadband', 1.55e-6], ['remote', 'TV remote', 9.4e-7], ['red', 'Red light', 6.5e-7], ['yellow', 'Yellow light', 5.8e-7], ['green', 'Green light', 5.3e-7], ['blue', 'Blue light', 4.7e-7], ['violet', 'Violet light', 4.1e-7], ['note', 'Banknote checker', 3.65e-7], ['burn', 'Sunburn', 3.05e-7], ['germ', 'Germ-killing lamp', 2.54e-7], ['crystal', 'Crystal studies', 1.5e-10], ['dentist', 'Dentist’s X-ray', 3e-11], ['tracer', 'Medical tracer', 8.9e-12], ['cancer', 'Cancer treatment', 1e-12]].map(([id, name, l]) => ({id, name, l}));
/** Objects to compare a wave with: [id, words, short label, size in metres]. */
export const SIZES = [['loch', 'Loch Ness, about 36 km long', 'Loch Ness', 3.6e4], ['hill', 'Ben Nevis, about 1,300 m high', 'Ben Nevis', 1.3e3], ['pitch', 'a football pitch, about 100 m long', 'football pitch', 100], ['bus', 'a bus, about 11 m long', 'bus', 11], ['person', 'a person, about 1.7 m tall', 'person', 1.7], ['phone', 'a phone, about 15 cm long', 'phone', .15], ['nail', 'a fingernail, about 1 cm wide', 'fingernail', .01], ['pin', 'a pinhead, about 1.5 mm wide', 'pinhead', 1.5e-3], ['hair', 'a hair, about 0.07 mm wide', 'hair', 7e-5], ['cell', 'a red blood cell, about 8 μm wide', 'blood cell', 8e-6], ['bug', 'a bacterium, about 2 μm long', 'bacterium', 2e-6], ['virus', 'a virus, about 100 nm wide', 'virus', 1e-7], ['dna', 'a strand of DNA, about 2 nm wide', 'DNA', 2e-9], ['atom', 'an atom, about 0.2 nm wide', 'atom', 2e-10]].map(([id, words, short, size]) => ({id, words, short, size}));
/** The object closest in size to a wavelength. */
export const nearest = l => SIZES.reduce((a, b) => Math.abs(Math.log(b.size / l)) < Math.abs(Math.log(a.size / l)) ? b : a);
/** Splits a number into standard form with the front number rounded: 4.2857e14 → {n: 4.29, p: 14}. */
export function split(x, sf = 3) { const [n, p] = x.toExponential(sf - 1).split('e'); return {n: Number(n), p: Number(p)}; }
/** Standard form as text: 4.29 × 10¹⁴. */
export const std = (x, sf = 3) => { const {n, p} = split(x, sf); return `${show(n)} × 10${sup(p)}`; };
const UNITS = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'μm'], [1e-9, 'nm'], [1e-12, 'pm']], HZ = [[1e18, 'EHz'], [1e15, 'PHz'], [1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];
/** A wavelength in the unit people would say aloud. Below 1 pm it stays in picometres. */
export function length(l, sf = 3) { const [k, u] = UNITS.find(([k]) => l >= k * .9999) || UNITS.at(-1); return `${show(sig(l / k, sf))} ${u}`; }
export function hertz(f, sf = 3) { const [k, u] = HZ.find(([k]) => f >= k * .9999); return f >= 1e13 ? `${std(f, sf)} Hz` : `${show(sig(f / k, sf))} ${u}`; }
/** The wave set by the controls. Whichever of wavelength or frequency is given is exact; the other follows from v = fλ. */
export function wave(S) { const given = S.give === 'l' ? S.ln * 10 ** S.lp : S.fn * 10 ** S.fp, l = S.give === 'l' ? given : LIGHT / given, f = S.give === 'l' ? LIGHT / given : given; return {l, f, i: band(l)}; }
/** Energy compared with green light, for one photon: the frequencies are in the same proportion as the energies. */
export function energy(f) { const r = f / (LIGHT / 5.3e-7), say = x => x >= 1e6 ? `${show(sig(x / 1e6, 2))} million` : show(sig(x, 2)); return Math.abs(r - 1) < .05 ? 'the same' : r > 1 ? `× ${say(r)}` : `÷ ${say(1 / r)}`; }
/** Rough screen colour for a wavelength in nm, and its name. */
export function colour(nm) { const c = nm < 440 ? [(440 - nm) / 60, 0, 1] : nm < 490 ? [0, (nm - 440) / 50, 1] : nm < 510 ? [0, 1, (510 - nm) / 20] : nm < 580 ? [(nm - 510) / 70, 1, 0] : nm < 645 ? [1, (645 - nm) / 65, 0] : [1, 0, 0], e = nm < 420 ? .55 + .45 * (nm - 380) / 40 : nm > 670 ? .55 + .45 * (720 - nm) / 50 : 1; return `rgb(${c.map(x => Math.round(255 * Math.max(0, Math.min(1, x)) * Math.max(.3, e))).join()})`; }
export const hue = nm => nm < 450 ? 'violet' : nm < 495 ? 'blue' : nm < 570 ? 'green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : 'red';
