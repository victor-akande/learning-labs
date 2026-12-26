// Makes the labs work without the internet. Always asks the network first, so nobody is left with an old version.
const SHELF = 'labs';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const bare = r => { const u = new URL(r.url); u.search = ''; u.hash = ''; return u.href; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const shelf = await caches.open(SHELF);
    const net = fetch(r).then(a => { if (a.ok && a.status === 200) shelf.put(bare(r), a.clone()); return a; });
    // On a very slow connection, use the saved copy after 4 seconds.
    const slow = new Promise(done => setTimeout(async () => { const s = await shelf.match(bare(r)); if (s) done(s); }, 4000));
    try { return await Promise.race([net, slow]); } catch { return await shelf.match(bare(r)) || new Response('You are offline, and this page has not been saved yet.', {status: 503, headers: {'content-type': 'text/plain; charset=utf-8'}}); }
  })());
});
