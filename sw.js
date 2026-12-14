/* Journal Ibadah: simpan app dalam phone supaya boleh dibuka tanpa internet. Rangkaian dulu, cache bila offline.
   Data mushaf (data/mushaf/**: surah, muka surat, fon) dalam cache berasingan MUSHAF yang KEKAL bila versi naik
   (cache dulu, sebab datanya tak berubah), supaya Murajaah dan Mod Kanak-kanak jalan offline selepas kemaskini.
   Data mushaf dibina semula? Tukar nama MUSHAF (cth 'ji-mushaf-2'): cache lama dibuang, phone ambil yang baru. */
const V = '2026.12.14-11';
const MUSHAF = 'ji-mushaf-1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css?v=' + V, 'js/config.js?v=' + V, 'js/store.js?v=' + V, 'js/hijri.js?v=' + V, 'js/seed.js?v=' + V, 'js/solat.js?v=' + V, 'js/murajaah.js?v=' + V, 'js/quran-kanak.js?v=' + V, 'js/anak.js?v=' + V, 'js/app.js?v=' + V, 'js/pasang.js?v=' + V, 'data/ayat.json', 'data/zon.json', 'data/quran/67.json', 'img/rejab-1.jpg', 'img/rejab-2.jpg', 'icons/icon-180.png', 'icons/icon-192.png'].concat(Array.from({ length: 12 }, (_, i) => 'icons/puasa/' + String(i + 1).padStart(2, '0') + '.webp'));   // sticker berbuka puasa
/* disimpan masa pasang: indeks, ayat kembar, fon, Al-Fatihah + Juz 30 (surah 78–114) dan muka suratnya (1, 582–604). Selebihnya disimpan bila dibuka. */
const siri = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const MUSHAF_ASAS = ['index.json', 'kembar.json', 'hafs.ttf'].concat([1].concat(siri(78, 114)).flatMap(n => [n + '.json', 'k1/' + n + '.json']), [1].concat(siri(582, 604)).map(p => 'p/' + p + '.json')).map(f => 'data/mushaf/' + f);
function ambil(url) {                // fetch dengan had masa 20 s, tanpa cache HTTP browser (elak salinan basi kekal dalam cache mushaf)
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
  return fetch(url, { cache: 'no-cache', signal: ac.signal }).finally(() => clearTimeout(t));
}
/* isi yang belum ada sahaja; gagal satu fail tak gagalkan pemasangan (fail tu disimpan kemudian bila dibuka) */
const isiMushaf = () => caches.open(MUSHAF).then(c => Promise.all(MUSHAF_ASAS.map(f => c.match(f).then(ada => ada || ambil(f).then(r => (r.status === 200 ? c.put(f, r) : null))).catch(() => {}))));
self.addEventListener('install', e => { e.waitUntil(caches.open('ji-' + V).then(c => c.addAll(CORE)).then(isiMushaf).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const m = await caches.open(MUSHAF);
    for (const k of (await caches.keys()).filter(k => k.startsWith('ji-') && k !== 'ji-' + V && k !== MUSHAF)) {
      try { const c = await caches.open(k);     // surah / muka surat yang dah dimuat turun dalam cache versi lama: pindah dulu
        for (const q of await c.keys()) if (q.url.includes('/data/mushaf/') && !(await m.match(q, { ignoreSearch: true }))) { const r = await c.match(q); if (r) await m.put(q, r); } } catch (err) {}
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const same = u.origin === location.origin, font = u.hostname.includes('fonts.g');
  if (!same && !font) return;
  if (same && u.pathname.includes('/data/mushaf/')) {          // cache dulu; tiada = ambil dan simpan kekal
    e.respondWith(caches.open(MUSHAF).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request, { cache: 'no-cache' }).then(n => { if (n.status === 200) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  if (same && /\/js\/config\.js$/.test(u.pathname) && u.searchParams.has('t')) return;   // semakan versi (config.js?t=…): terus ke rangkaian, jangan disimpan
  const segar = same && !u.search.includes('v=') && !/\.(png|webp|json)$/.test(u.pathname);   // index.html, config: jangan guna cache browser
  e.respondWith(fetch(e.request, segar ? { cache: 'no-cache' } : undefined).then(r => { if (r.ok) { const c = r.clone(); caches.open('ji-' + V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
