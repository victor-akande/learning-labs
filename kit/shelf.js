// Home page, class pages and the essentials page. All three read labs.json, so a new lab only needs one entry there.
import {el} from './kit.js';
const page = document.body.dataset.page, root = page === 'home' ? '' : '../'.repeat(page.split('/').length), {classes, labs} = await (await fetch(root + 'labs.json')).json();
const card = (l, from) => el('li', {}, el('a', {href: `${root}labs/${l.slug}/${from ? `?class=${from}` : ''}`}, el('img', {src: `${root}labs/${l.slug}/cover.jpg`, alt: '', loading: 'lazy', width: 640, height: 400}), el('div', {}, el('strong', {}, l.title), el('p', {}, l.about))));
const shelf = (list, from) => el('ul', {className: 'shelf'}, list.map(l => card(l, from))), group = (list, key) => { const m = new Map(); for (const x of list) m.set(key(x), [...(m.get(key(x)) || []), x]); return [...m]; };
const main = el('main', {className: 'wrap'}), nav = (...links) => main.append(el('nav', {className: 'top'}, links)), head = (t, lead) => main.append(el('h1', {}, t), el('p', {className: 'lead'}, lead));
if (page === 'home') {
  head('Learning labs', 'Choose your class. Change a variable, predict what will happen, then test it. Nothing to install and no sign-in. Nothing you do here is sent anywhere.');
  // Finds a lab by any word in its title, description or topic.
  const found = el('div', {}), box = el('input', {type: 'search', id: 'find', placeholder: 'Try “fractions” or “moles”', autocomplete: 'off', oninput: () => { const q = box.value.trim().toLowerCase().split(/\s+/).filter(Boolean), hits = labs.filter(l => q.every(w => `${l.title} ${l.about} ${l.topic}`.toLowerCase().includes(w))); found.replaceChildren(...(!q.length ? [] : hits.length ? [shelf(hits)] : [el('p', {className: 'note'}, 'No lab matches that yet. Try a shorter word.')])); }});
  main.append(el('div', {className: 'find'}, el('label', {htmlFor: 'find'}, 'Find a lab'), box), found);
  const subjects = el('div', {className: 'subjects'}); main.append(subjects);
  for (const [s, list] of group(classes, c => c.subject)) { const box = el('section', {}, el('h2', {}, s), el('ul', {className: 'classes'}, list.map(c => { const n = labs.filter(l => l.classes.includes(c.id)).length; return el('li', {}, el('a', {href: c.id + '/'}, el('strong', {}, c.name), el('span', {}, c.note), el('small', {}, `${n} labs`))); }))); box.style.setProperty('--n', list.length); subjects.append(box); }
  main.append(el('h2', {}, el('a', {href: 'essentials/'}, 'Essentials for every class')), el('p', {className: 'lead'}, 'The ideas you come back to again and again.'), shelf(labs.filter(l => l.essential)));
} else if (page === 'essentials') {
  nav(el('a', {href: root}, '← All classes')); head('Essentials', 'The ideas you come back to again and again, in one place.');
  for (const [s, list] of group(labs.filter(l => l.essential), l => l.essential)) main.append(el('h2', {}, s), shelf(list));
} else {
  const c = classes.find(x => x.id === page), mine = labs.filter(l => l.classes.includes(page));
  nav(el('a', {href: root}, '← All classes'), el('a', {href: root + 'essentials/'}, 'Essentials')); head(`${c.name} ${c.subject}`, c.note + '.');
  for (const [t, list] of group(mine, l => l.topic)) main.append(el('h2', {}, t), shelf(list, page));
}
document.body.append(main); document.body.dataset.ready = '1';
