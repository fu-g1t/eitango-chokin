// 電波がなくても開けるように、最後に読み込んだファイルを取っておく
const NAME = 'eitango-v10', FILES = ['./', 'index.html', 'logic.js', 'pig.js', 'girl.js', 'app.js', 'lock.js', 'words.enc', 'manifest.webmanifest', 'icons/icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// 同じ場所に置いた別のアプリのキャッシュには触らない
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eitango-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), hit = await c.match(e.request, { ignoreSearch: !font });
    if (font && hit) return hit;
    const net = fetch(e.request, font ? {} : { cache: 'no-cache' }).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 4000))]); // 遅いときは取っておいた方
  })());
});
