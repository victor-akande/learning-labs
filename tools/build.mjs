// Writes the page shells, sitemap and offline file list from labs.json. Run it after adding or renaming a lab: node tools/build.mjs
import {readFile, writeFile, mkdir, readdir, stat} from 'node:fs/promises'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), site = 'https://victor-akande.github.io/learning-labs/', {classes, labs} = JSON.parse(await readFile(path.join(root, 'labs.json')));
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const shell = ({at, title, about, script, image, body, style}) => { const up = '../'.repeat(at.split('/').length - 1); return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="#14213d">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:image" content="${site}${image}">
<meta property="og:url" content="${site}${at}">
<link rel="canonical" href="${site}${at}">
<link rel="icon" href="${up}icons/icon-192.png">
<link rel="apple-touch-icon" href="${up}icons/icon-180.png">
<link rel="manifest" href="${up}manifest.webmanifest">
<link rel="stylesheet" href="${up}kit/kit.css">${style ? '\n<link rel="stylesheet" href="style.css">' : ''}
<script type="module" src="${script}"></script>
</head>
${body}
</html>
`; };
const shelfBody = p => `<body data-page="${p}"><noscript>These labs need JavaScript to run.</noscript></body>`, put = async (at, text) => { const f = path.join(root, at); await mkdir(path.dirname(f), {recursive: true}); await writeFile(f, text); }, exists = f => stat(path.join(root, f)).then(() => true, () => false);
const subjects = [...new Set(classes.map(c => c.subject.toLowerCase()))].join(', ').replace(/, ([^,]*)$/, ' and $1');
await put('index.html', shell({at: '', title: 'Learning labs', about: `Free interactive ${subjects} labs. Choose your class, change the variables, test what happens and check your own answers.`, script: 'kit/shelf.js', image: 'icons/share.jpg', body: shelfBody('home')}));
await put('essentials/index.html', shell({at: 'essentials/', title: 'Essentials – Learning labs', about: 'The periodic table, 3D shapes, molecules, graphs and other ideas you come back to again and again.', script: '../kit/shelf.js', image: 'icons/share.jpg', body: shelfBody('essentials')}));
for (const c of classes) await put(`${c.id}/index.html`, shell({at: `${c.id}/`, title: `${c.name} ${c.subject} – Learning labs`, about: `Interactive ${c.subject.toLowerCase()} labs for ${c.name}: ${c.note.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}.`, script: '../../kit/shelf.js', image: 'icons/share.jpg', body: shelfBody(c.id)}));
for (const l of labs) await put(`labs/${l.slug}/index.html`, shell({at: `labs/${l.slug}/`, title: `${l.title} – Learning labs`, about: l.about, script: 'lab.js', image: `labs/${l.slug}/cover.jpg`, style: await exists(`labs/${l.slug}/style.css`), body: '<body><noscript>This lab needs JavaScript to run.</noscript></body>'}));
const pages = ['', 'essentials/', ...classes.map(c => c.id + '/'), ...labs.map(l => `labs/${l.slug}/`)];
await put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
// Everything a device needs to run every lab without the internet.
const files = [...pages, 'labs.json', 'manifest.webmanifest', 'icons/icon-192.png']; const walk = async d => { for (const f of (await readdir(path.join(root, d), {withFileTypes: true})).sort((a, b) => a.name < b.name ? -1 : 1)) f.isDirectory() ? await walk(`${d}/${f.name}`) : /\.(js|css|woff2|jpg|png|json)$/.test(f.name) && files.push(`${d}/${f.name}`); };
for (const d of ['kit', 'vendor', ...labs.map(l => `labs/${l.slug}`)]) await walk(d); let bytes = 0; for (const f of files) bytes += (await stat(path.join(root, f.endsWith('/') || !f ? f + 'index.html' : f))).size;
await put('offline.json', JSON.stringify({mb: Math.ceil(bytes / 1e6), files}) + '\n'); console.log(`${labs.length} labs, ${pages.length} pages, ${files.length} files, ${(bytes / 1e6).toFixed(1)} MB`);
