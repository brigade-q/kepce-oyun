// İnternetsiz oynama. Oyun sayfası: önce ağ (yeni sürüm kendiliğinden gelir), ağ yoksa ya da 4 sn'de cevap vermezse kopya.
const CACHE = 'kepce-site-1';
const FILES = ['./', 'manifest.webmanifest', 'simge-180.png', 'simge-192.png', 'simge-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('kepce-site-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  const net = fetch(page ? new Request(self.registration.scope, { cache: 'no-cache' }) : e.request).then(async (r) => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone()).catch(() => {});
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const old = await caches.match(key, { cacheName: CACHE });
    if (!old) return net;
    if (!page) return old;
    const late = new Promise((ok) => setTimeout(() => ok(null), 4000));
    const r = await Promise.race([net.catch(() => null), late]);
    return r?.ok ? r : old;
  })());
});
