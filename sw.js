/* Journal Ibadah: simpan app dalam phone supaya boleh dibuka tanpa internet. Rangkaian dulu, cache bila offline. */
const V = '2026.12.06-3';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css?v=' + V, 'js/config.js?v=' + V, 'js/store.js?v=' + V, 'js/hijri.js?v=' + V, 'js/seed.js?v=' + V, 'js/solat.js?v=' + V, 'js/murajaah.js?v=' + V, 'js/anak.js?v=' + V, 'js/app.js?v=' + V, 'js/pasang.js?v=' + V, 'data/ayat.json', 'data/zon.json', 'data/quran/67.json', 'data/mushaf/index.json', 'data/mushaf/hafs.ttf', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open('ji-' + V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ji-') && k !== 'ji-' + V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const same = u.origin === location.origin, font = u.hostname.includes('fonts.g');
  if (!same && !font) return;
  const segar = same && !u.search.includes('v=') && !/\.(png|json)$/.test(u.pathname);   // index.html, config: jangan guna cache browser
  e.respondWith(fetch(e.request, segar ? { cache: 'no-cache' } : undefined).then(r => { if (r.ok) { const c = r.clone(); caches.open('ji-' + V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
