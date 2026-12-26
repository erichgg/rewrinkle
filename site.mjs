// Builds the website: the page in docs/, with the app itself under play/.   node site.mjs OUT_FOLDER
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const here = import.meta.dirname, [, , out] = process.argv, play = path.join(out, 'play'), read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(here, 'docs'), out, { recursive: true });
fs.cpSync(path.join(here, 'web'), play, { recursive: true });

// The lessons, in one file. Like the Windows app, it only takes ones two readers have checked.
const learn = path.join(here, 'web/learn'), list = d => fs.existsSync(d) ? fs.readdirSync(d).sort().map(f => path.join(d, f)) : [], ready = v => new Set((v.checked || []).map(c => c.by).filter(Boolean)).size >= 2;
const courses = list(path.join(learn, 'courses')).map(d => {
  const files = list(d).filter(f => f.endsWith('.json')).map(read), course = files.find(f => f.units), written = files.filter(f => !f.units && ready(f));
  return { ...course, lessons: course.units.flatMap(u => u.lessons).map(id => written.find(l => l.id === id)).filter(Boolean) };
}).filter(c => c.lessons.length).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
fs.writeFileSync(path.join(play, 'learn.json'), JSON.stringify({ courses, articles: list(path.join(learn, 'articles')).filter(f => f.endsWith('.json')).map(read).filter(ready), studies: read(path.join(learn, 'studies.json')) }));
for (const f of ['courses', 'articles', 'studies.json', 'trusted.json']) fs.rmSync(path.join(play, 'learn', f), { recursive: true, force: true });

fs.writeFileSync(path.join(play, 'app.webmanifest'), JSON.stringify({ name: 'Rewrinkle', short_name: 'Rewrinkle', description: 'Lessons, articles, and brain games that make you do the thinking.', start_url: './', scope: './', display: 'standalone', background_color: '#0b3b33', theme_color: '#0b3b33', icons: [{ src: 'icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icon.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
const index = path.join(play, 'index.html');
fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('<html lang="en">', '<html lang="en" data-online>').replace('<title>Rewrinkle</title>', `<title>Rewrinkle: learn, read, and play in your browser</title>
<meta name="description" content="Free lessons, articles, and 30 brain games. No account, no ads, and your progress stays on your device.">
<link rel="canonical" href="https://erichgg.github.io/rewrinkle/play/">
<meta name="theme-color" content="#0b3b33">
<link rel="manifest" href="app.webmanifest">
<link rel="apple-touch-icon" href="icon.png">`).replace('<div id="app"></div>', '<div id="app"></div>\n<noscript>Rewrinkle needs JavaScript to run its games. <a href="../">Read about it</a>.</noscript>'));

// The app, its lessons, and its games are kept for playing offline. A new version comes in whole, and takes over the next time the app's opened.
// Articles and their photos are many megabytes, so each one is kept the first time it's opened, and a phone never downloads them all.
const files = fs.readdirSync(play, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.relative(play, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).filter(f => !/LICENSE|CREDITS/.test(f)).sort(), kept = files.filter(f => !/^read\/(a|img)\//.test(f));
const version = createHash('sha256').update(files.map(f => f + createHash('sha256').update(fs.readFileSync(path.join(play, f))).digest('hex')).join()).digest('hex').slice(0, 12);
fs.writeFileSync(path.join(play, 'offline.js'), `const NAME = 'rewrinkle-${version}', FILES = ${JSON.stringify(['./', ...kept.filter(f => f !== 'index.html')])};
addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n.startsWith('rewrinkle-') && n !== NAME).map(n => caches.delete(n))))));
addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.open(NAME).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request).then(r => { if (r.ok && /\\/read\\/(a|img)\\//.test(e.request.url)) c.put(e.request, r.clone()); return r; }))); });
`);
console.log(`website in ${out}, version ${version}: ${files.length} files, ${kept.length} kept for offline from the start, ${(files.reduce((a, f) => a + fs.statSync(path.join(play, f)).size, 0) / 1e6).toFixed(1)} MB, ${courses.reduce((a, c) => a + c.lessons.length, 0)} lessons`);
