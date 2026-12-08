/* Pembaca Quran kanak-kanak (7 Dis 2026, Mira): SATU fail untuk Journal Ibadah dan Home Syafiq.
   Sumber sebenar: JOURNAL-IBADAH/app/js/quran-kanak.js. Ubah di situ, kemudian salin ke HOMESYAFIQ/app/js/ (cmp mesti sama).
   Satu ayat satu skrin: Arab berwarna tajwid + nombor ayat di hujung, butang bulat hukum (pop up), rumi, BM, EN.
   Data: data/mushaf/k1/<n>.json (tools/bina_kanak.py). Home beri <script data-base="https://…/k1/">: simpan dalam cache 'qk-1' (offline).
   QKanak.buka({ s, nama, i, hujung: { t, fn }, tutup(i), sandaran(s) }) · hujung tiada = butang tutup · sandaran = Arab sahaja bila data tak dapat.
   ingat: '<kunci>' = ingat ayat terakhir dalam peranti (localStorage 'qk:<kunci>'), tanya Sambung / Mula semula bila buka; habis surah = lupa.
   Bismillah atas ayat 1 (kecuali surah 1 dan 9) = data surah 1 ayat 1. Audio everyayah.com (Alafasy), perlu internet.
   Dengar = halaman pop up sendiri (9 Dis 2026, Mira): ✕ tutup, 4 kelajuan (mula 0.7x, diingat 'qk:laju'), habis ayat = berhenti; tekan satu perkataan = perkataan tu SAHAJA berulang sampai Berhenti.
   Perkataan yang dibaca jadi besar, ayat penuh kecil di bawah (masa: data/mushaf/w1, tools/bina_masa.py; tiada masa = ayat penuh dibesarkan). Kuiz: data tajwid surah tu sahaja, tiada AI, tiada mata. */
window.QKanak = (function () {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.dataset.base) || '', URLB = BASE || 'data/mushaf/k1/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* kod: [warna, nama, apa dia, cara baca] */
  const H = {
    gh: ['#4fe08a', 'Wajib Ghunnah', 'Huruf ن atau م yang ada sabdu ( ّ ).', 'Dengungkan di hidung, 2 harakat.'],
    ik: ['#ffa24a', "Ikhfa' Hakiki", 'Nun mati atau tanwin jumpa salah satu daripada 15 huruf ikhfa\'.', 'Sorokkan bunyi N, baca samar sambil dengung 2 harakat.'],
    is: ['#ffc078', "Ikhfa' Syafawi", 'Mim mati jumpa huruf ب.', 'Baca M dengan samar di bibir sambil dengung 2 harakat.'],
    iq: ['#3fdcf5', 'Iqlab', 'Nun mati atau tanwin jumpa huruf ب.', 'Tukar bunyi N jadi M, dengung 2 harakat.'],
    ig: ['#b6ee4a', "Idgham Ma'al Ghunnah", 'Nun mati atau tanwin jumpa ي ن م و pada perkataan seterusnya.', 'Masukkan bunyi N ke huruf seterusnya, dengung 2 harakat.'],
    ib: ['#c9b2ff', 'Idgham Bila Ghunnah', 'Nun mati atau tanwin jumpa ل atau ر pada perkataan seterusnya.', 'Bunyi N hilang, terus masuk ke L atau R. Tak dengung.'],
    im: ['#7cecc4', 'Idgham Syafawi', 'Mim mati jumpa huruf م. Nama lain: Idgham Mithlain.', 'Gabungkan dua M jadi satu, dengung 2 harakat.'],
    mj: ['#df8cff', 'Idgham Mutajanisain', 'Dua huruf berjiran yang keluar dari tempat yang sama di mulut, tapi bunyinya lain.', 'Masukkan huruf pertama ke huruf kedua.'],
    mq: ['#df8cff', 'Idgham Mutaqaribain', 'Dua huruf berjiran yang tempat keluar dan bunyinya hampir sama.', 'Masukkan huruf pertama ke huruf kedua.'],
    qa: ['#74b6ff', 'Qalqalah', 'Huruf ق ط ب ج د yang mati, atau bila berhenti padanya.', 'Lantunkan bunyinya, macam bola melantun!'],
    m2: ['#ffe14d', 'Mad 2 Harakat', 'Ada huruf kecil yang memanjangkan bunyi.', 'Panjangkan 2 harakat.'],
    sq: ['#ffe14d', 'Mad Silah Qasirah', 'Ha ganti nama (ـه) yang ada wau kecil atau ya kecil.', 'Panjangkan 2 harakat bila sambung baca.'],
    st: ['#ff8fc7', 'Mad Silah Tawilah', 'Ha ganti nama (ـه) dengan wau / ya kecil, kemudian jumpa hamzah.', 'Panjangkan 4 atau 5 harakat bila sambung baca.'],
    ma: ['#ffb9a3', "Mad 'Aridh Lissukun", 'Huruf mad sebelum huruf terakhir, bila kita berhenti di situ.', 'Bila berhenti, panjangkan 2, 4 atau 6 harakat.'],
    mn: ['#ffb9a3', 'Mad Lin', 'Wau mati atau ya mati selepas baris atas, bila kita berhenti.', 'Bila berhenti, baca lembut 2, 4 atau 6 harakat.'],
    mz: ['#ff8fc7', 'Mad Jaiz Munfasil', 'Huruf mad di hujung perkataan, jumpa hamzah pada perkataan seterusnya.', 'Sambung baca: panjangkan 4 atau 5 harakat. Berhenti di situ: 2 harakat sahaja.'],
    mw: ['#ff6fae', 'Mad Wajib Muttasil', 'Huruf mad jumpa hamzah dalam perkataan yang sama.', 'Wajib panjangkan 4 atau 5 harakat.'],
    ml: ['#ff6b6b', 'Mad Lazim', 'Huruf mad jumpa huruf yang mati atau bersabdu.', 'Panjangkan penuh 6 harakat. Ini yang paling panjang!'],
    ls: ['#93a8d0', 'Lam Syamsiah', 'Lam dalam "al" yang tak disebut.', 'Langkau L, terus ke huruf selepasnya.'],
    hw: ['#93a8d0', 'Hamzah Wasal', 'Alif yang ada kepala sad kecil ( ٱ ).', 'Sambung baca: tak disebut. Mula baca dari sini: disebut.'],
    sn: ['#93a8d0', 'Huruf Senyap', 'Huruf ini ditulis tapi tak disebut bila sambung baca.', 'Bila sambung baca, langkau terus ke huruf seterusnya.']
  };
  const nom = n => '۝' + String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const C = {}, S = { o: null, A: null, B: null, i: 0, gagal: 0, ke: 0, tanya: 0, k: null };
  let tmr = 0, fokus = null;

  const sah = j => j && Array.isArray(j.a) && j.a.length && j.a.every(x => Array.isArray(x) && typeof x[0] === 'string' && Array.isArray(x[1]));
  async function ambil(n) {
    const url = URLB + n + '.json', simpan = BASE && window.caches ? await caches.open('qk-1').catch(() => null) : null;
    if (simpan) { const h = await simpan.match(url).catch(() => null); if (h) { const j = await h.json().catch(() => null); if (sah(j)) return j.a; } }
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
    try {
      const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error('surah ' + r.status);
      const c = r.clone(), j = await r.json(); if (!sah(j)) throw new Error('data surah');
      if (simpan) await simpan.put(url, c).catch(() => {});
      return j.a;
    } finally { clearTimeout(t); }
  }
  function muat(n) { return C[n] || (C[n] = ambil(+n).catch(e => { delete C[n]; throw e; })); }

  /* Safari (iPad) bentuk setiap <span> berasingan, jadi huruf bersambung terputus di sempadan warna: letak penyambung halimunan (ZWJ) di kedua-dua belah.
     Lam-alif = satu bentuk dalam fon, jadi sempadan tak boleh jatuh di tengahnya. */
  const BARIS = /[\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e4\u06e7\u06e8\u06ea-\u06ed\u08f0-\u08ff]/, ALIF = /[\u0627\u0622\u0623\u0625\u0671]/;
  const KIRI = /[\u0626\u0628\u062a-\u062e\u0633-\u063a\u0640-\u0647\u0649\u064a]/, KANAN = /[\u0622-\u063a\u0640-\u064a\u0671]/;
  const asas = (t, i) => { while (i > 0 && BARIS.test(t[i])) i--; return i; };
  const sambung = (t, i) => i > 0 && i < t.length && KIRI.test(t[asas(t, i - 1)]) && (BARIS.test(t[i]) ? false : KANAN.test(t[i]));
  /* Sempadan warna hanya di antara huruf penuh: semua baris, alif kecil dan waqaf ikut hurufnya; lam-alif sekali. Dua hukum pada huruf sama: yang pertama
     diwarnakan (alif kecil menang atas 'senyap'); hukum kedua tetap ada butang dan berwarna dalam pop up (hanya). */
  function julat(x, hanya) {
    const t = x[0], R = [];
    for (const [m0, n0, k] of x[1]) {
      if (hanya && k !== hanya) continue;
      let m = asas(t, m0), n = n0; const q = R[R.length - 1];
      while (n < t.length && BARIS.test(t[n])) n++;
      if (m > 0 && ALIF.test(t[m])) { const l = asas(t, m - 1); if (t[l] === '\u0644') m = l; }
      if (n < t.length && ALIF.test(t[n]) && t[asas(t, n - 1)] === '\u0644') { n++; while (n < t.length && BARIS.test(t[n])) n++; }
      if (q && q[1] > m) { if (q[2] === 'sn' && t[m0] === '\u0670') q[1] = Math.max(q[0], m); else m = q[1]; }
      if (n > m) R.push([m, n, k]);
    }
    return R.filter(z => z[1] > z[0]);
  }
  /* Arab berwarna; hanya = kod hukum yang diwarnakan sahaja (pop up); a..b = julat teks; ekor = HTML dalam perkataan terakhir (nombor ayat).
     Setiap perkataan = kotak tak pecah baris, setiap warna = inline-block: kalau inline biasa, Safari potong tanda waqaf yang melepasi sempadan warna. */
  function warna(x, hanya, a, b, ekor) {
    const t = x[0], R = julat(x, hanya), z = b == null ? t.length : b; let o = '', w = a || 0;
    const ptg = (m, n) => (sambung(t, m) ? '\u200d' : '') + esc(t.slice(m, n)) + (sambung(t, n) ? '\u200d' : '');
    while (w < z) {
      let e = t.indexOf(' ', w); if (e < 0 || e > z) e = z;
      let p = w, k = '';
      for (const [m0, n0, h] of R) {
        const m = Math.max(m0, p), n = Math.min(n0, e); if (n <= m || !H[h]) continue;
        if (m > p) k += `<span>${ptg(p, m)}</span>`;
        k += `<span class="qk-c" style="color:${H[h][0]}"${hanya ? '' : ` data-qk="h:${h}"`}>${ptg(m, n)}</span>`; p = n;
      }
      if (p < e) k += p === w ? ptg(p, e) : `<span>${ptg(p, e)}</span>`;
      o += `<span class="qk-k">${k}${e >= z && ekor ? ekor : ''}</span>${e < z ? ' ' : ''}`; w = e + 1;
    }
    return o;
  }
  const hukum = x => [...new Set(x[1].map(z => z[2]))].filter(k => H[k]);
  /* perkataan dalam ayat ni yang ada hukum k */
  function contoh(x, k) {
    const t = x[0], r = [];
    x[1].forEach(([m, n, c]) => { if (c !== k) return; const a = t.lastIndexOf(' ', m) + 1; let b = t.indexOf(' ', n); if (b >= 0 && (k === 'mz' || k === 'st')) b = t.indexOf(' ', b + 1);   // hamzah pada perkataan seterusnya
      if (b < 0) b = t.length;
      const l = r[r.length - 1]; if (l && a < l[1]) l[1] = Math.max(l[1], b); else r.push([a, b]); });
    return r.map(([a, b]) => `<span>${warna(x, k, a, b)}</span>`).join('');
  }
  function isi(x, no) {
    const L = x[0].length, saiz = L > 420 ? 'xs' : L > 200 ? 's' : L > 110 ? 'm' : '', hk = hukum(x);
    return `<p class="qk-ar ${saiz}" lang="ar" dir="rtl">${warna(x, '', 0, null, no ? `<span class="qk-no" role="img" aria-label="ayat ${no}">&nbsp;${nom(no)}</span>` : '')}</p>
      ${hk.length ? `<div class="qk-hk" role="group" aria-label="Hukum tajwid, tekan untuk belajar">${hk.map(k => { const z = x[1].find(q => q[2] === k);
        return `<button type="button" data-qk="h:${k}"><i style="background:${H[k][0]}" lang="ar">${esc(x[0].slice(z[0], z[1]).replace(/\s+/g, '').replace(/[^ء-يٱٰۥۦ]/g, '').slice(0, 1).replace(/[ٰۥۦ]/, 'ـ$&'))}</i><span>${esc(H[k][1])}</span></button>`; }).join('')}</div>` : ''}
      ${x[2] ? `<div class="qk-tx"><div class="ru"><b>RUMI</b><p>${esc(x[2])}</p></div><div class="bm"><b>BM</b><p lang="ms">${esc(x[3])}</p></div><div class="en"><b>EN</b><p lang="en">${esc(x[4])}</p></div></div>`
        : '<p class="qk-off">Rumi, makna dan warna tajwid keluar bila ada internet.</p>'}`;
  }
  /* ---------- ingat ayat terakhir (peranti ini) ---------- */
  const lsk = () => S.o && S.o.ingat ? 'qk:' + S.o.ingat : '';
  function ingatBaca() { try { return lsk() ? +localStorage.getItem(lsk()) || 0 : 0; } catch (e) { return 0; } }
  function ingatTulis(i) { try { if (!lsk()) return; if (i > 0) localStorage.setItem(lsk(), i); else localStorage.removeItem(lsk()); } catch (e) {} }

  /* ---------- audio qari: ayat 1 didahului Bismillah ---------- */
  const AU = { a: null, t: 0, had: 0 };
  const adaBis = () => S.o && +S.o.s !== 1 && +S.o.s !== 9;
  const mp3 = (s, n) => 'https://everyayah.com/data/Alafasy_128kbps/' + String(s).padStart(3, '0') + String(n).padStart(3, '0') + '.mp3';
  function auBtn(st, pct) {           // st: '' sedia · muat · main · gagal
    const b = document.querySelector('#qkrd [data-qk=da]'); if (!b) return;
    if (b.dataset.st !== st) { b.dataset.st = st; b.innerHTML = { '': '▶ Dengar ayat', muat: '<span class="qk-sp k"></span>Sedang buka… <b></b><i></i>', main: '⏹ Berhenti<i></i>', gagal: '↻ Tak dapat main. Semak internet' }[st]; }
    const p = Math.round(pct || 0), n = b.querySelector('b'), i = b.querySelector('i'); if (n) n.textContent = p + '%'; if (i) i.style.width = p + '%';
  }
  /* masa mula setiap perkataan; tak dapat = null (ayat penuh dibesarkan) */
  const WK = {};
  async function masaAmbil(n) {
    const url = URLB.replace(/k1\/$/, 'w1/') + n + '.json', simpan = BASE && window.caches ? await caches.open('qk-1').catch(() => null) : null;
    const h = simpan && await simpan.match(url).catch(() => null); if (h) { const j = await h.json().catch(() => null); if (j && Array.isArray(j.w)) return j.w; }
    const r = await fetch(url); if (!r.ok) throw new Error('masa ' + r.status);
    const c = r.clone(), j = await r.json(); if (!Array.isArray(j.w)) throw new Error('data masa');
    if (simpan) await simpan.put(url, c).catch(() => {});
    return j.w;
  }
  function masa(n) { if (!WK[n]) { WK[n] = { w: null }; masaAmbil(n).then(w => { WK[n].w = w; dgLukis(); }, () => { delete WK[n]; }); } return WK[n]; }
  /* ---------- halaman Dengar ---------- */
  /* D.G = bahagian [{ x, s, i }] (Bismillah dulu pada ayat 1) · g / k = bahagian dan perkataan semasa · mod: '' berhenti, 'ayat', 'kata' (ulang satu perkataan) */
  let D = null;
  const LAJU = [[1, 'Biasa'], [0.85, 'Perlahan'], [0.7, 'Lagi perlahan'], [0.5, 'Paling perlahan']], JEDA = 700;
  let laju = 0.7; try { const v = +localStorage.getItem('qk:laju'); if (LAJU.some(l => l[0] === v)) laju = v; } catch (e) {}
  const masaG = q => { const W = WK[q.s] && WK[q.s].w, T = W && W[q.i]; return T && T.length === q.x[0].split(' ').length ? T : null; };
  const rentak = a => { a.preservesPitch = a.webkitPreservesPitch = true; a.defaultPlaybackRate = a.playbackRate = laju; };
  function dgLukis() {
    if (!D) return; const ada = D.G.some(masaG);
    D.el.querySelector('.qk-dn').textContent = ada ? 'Tekan satu perkataan untuk ulang perkataan itu' : '';
    D.el.querySelector('.qk-da').innerHTML = D.G.map((q, g) => { const T = masaG(q); return `<div>${q.x[0].split(' ').map((w, k) => T ? `<button type="button" data-qk="dw:${g}:${k}">${esc(w)}</button>` : `<span>${esc(w)}</span>`).join(' ')}</div>`; }).join('');
    D.el.querySelector('.qk-da').hidden = !ada; D.id = ''; dgBesar();
  }
  function dgBesar() {
    const q = D.G[D.g], T = masaG(q), k = T ? D.k : -1, id = D.g + ':' + k, w = D.el.querySelector('.qk-dw'); if (D.id === id) return; D.id = id;
    const L = q.x[0].length; if (!T) { w.innerHTML = `<div class="qk-dp ${L > 200 ? 's' : L > 60 ? 'm' : ''}">${warna(q.x, '')}</div>`; return; }
    const K = q.x[0].split(' '), m = K.slice(0, k).join(' ').length + (k ? 1 : 0);
    w.innerHTML = `<button type="button" class="qk-dk" data-qk="dw:${D.g}:${k}">${warna(q.x, '', m, m + K[k].length)}</button>`;
    const e = w.firstChild, muat = w.clientWidth - 16; if (e.offsetWidth > muat) e.style.fontSize = Math.floor(parseFloat(getComputedStyle(e).fontSize) * muat / e.offsetWidth) + 'px';
    const A = D.el.querySelector('.qk-da'); A.querySelectorAll('.on').forEach(c => c.classList.remove('on'));
    const c = A.querySelector(`[data-qk="dw:${D.g}:${k}"]`); if (c) { c.classList.add('on'); A.scrollTop = c.offsetTop - (A.clientHeight - c.offsetHeight) / 2; }
  }
  /* henti audio, halaman Dengar kekal */
  function dgHenti(st) { clearInterval(AU.t); clearTimeout(AU.had); if (AU.a) { AU.a.onended = AU.a.onerror = AU.a.onloadedmetadata = null; AU.a.pause(); } if (D) D.mod = ''; auBtn(st || ''); }
  function diam() { dgHenti(); const a = AU.a; AU.a = null; if (a) { a.removeAttribute('src'); a.load(); } if (D) { D.el.remove(); D = null; } }
  function dgMain(mod, g, k) {
    dgHenti(); const d = D, a = AU.a || (AU.a = new Audio()); d.mod = mod; d.g = g; d.k = k;   // satu elemen sahaja: Safari benarkan main semula tanpa tekan lagi
    let t0, lalu, jeda = 0, mula = 0, tamat = 0;
    const gagal = () => { if (D === d && AU.a === a) { d.url = ''; dgHenti('gagal'); } };
    const main = () => { const p = a.play(); t0 = Date.now(); lalu = -1; if (p) p.catch(e => { if (!e || e.name !== 'AbortError') gagal(); }); };
    const pasang = () => {
      const q = d.G[d.g], T = masaG(q), url = mp3(q.s, q.i + 1);
      if (mod === 'kata') { mula = T[k] / 1000; const n = T.find((v, j) => j > k && v > T[k]); tamat = n ? n / 1000 : Infinity; }
      const ke = () => { rentak(a); a.currentTime = mula; };
      if (d.url === url) ke(); else { d.url = url; a.src = url; rentak(a); a.onloadedmetadata = ke; }
      dgBesar(); main();
    };
    const ulang = () => { if (jeda) return; jeda = 1; a.pause(); AU.had = setTimeout(() => { jeda = 0; a.currentTime = mula; main(); }, JEDA); };
    a.onerror = gagal;
    a.onended = () => { if (mod === 'kata') return ulang(); if (d.g + 1 < d.G.length) { d.g++; d.k = 0; pasang(); } else dgHenti(); };
    AU.t = setInterval(() => {
      if (jeda) return; const c = a.currentTime;
      if (c > 0 && c !== lalu && (mod !== 'kata' || c >= mula - 0.1)) {
        lalu = c; t0 = Date.now();
        if (mod === 'kata') { if (c >= tamat) return ulang(); const z = tamat < Infinity ? tamat : a.duration; return auBtn('main', z > mula ? Math.min(100, (c - mula) / (z - mula) * 100) : 0); }
        const T = masaG(d.G[d.g]); if (T) { let j = 0; while (j + 1 < T.length && c * 1000 >= T[j + 1]) j++; d.k = j; } dgBesar();
        return auBtn('main', a.duration ? (d.g + c / a.duration) / d.G.length * 100 : 0);
      }
      const w = Date.now() - t0; if (w > 15000) return gagal();
      if (w > 400) auBtn('muat', 95 * (1 - Math.exp(-w / 1500)));
    }, 30);
    auBtn('muat', 0); pasang();
  }
  function dengar() {
    const el = document.getElementById('qkrd'), x = S.A && S.A[S.i]; if (!el || !x || D) return;
    const G = (S.i === 0 && adaBis() && S.B ? [{ x: S.B, s: 1, i: 0 }] : []).concat({ x, s: +S.o.s, i: S.i }), d = document.createElement('div');
    d.className = 'qk-dg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Dengar ayat ' + (S.i + 1));
    d.innerHTML = `<div class="qk-in"><div class="qk-h"><span><b>🔊 Dengar</b><small>${esc(S.o.nama)} · ayat ${S.i + 1}</small></span><button type="button" class="qk-x" data-qk="dx" aria-label="Tutup Dengar">✕</button></div>
      <div class="qk-dw" lang="ar" dir="rtl"></div><p class="qk-dn"></p><div class="qk-da" lang="ar" dir="rtl"></div>
      <div class="qk-dl" role="group" aria-label="Kelajuan">${LAJU.map(l => `<button type="button" data-qk="dl:${l[0]}" aria-pressed="${l[0] === laju}"><b>${l[0]}x</b>${l[1]}</button>`).join('')}</div>
      <div class="qk-al"><button type="button" data-qk="da"></button></div></div>`;
    el.appendChild(d); D = { el: d, G, g: 0, k: 0, mod: '', id: '', url: '' }; G.forEach(q => masa(q.s)); dgLukis(); dgMain('ayat', 0, 0); d.querySelector('.qk-x').focus({ preventScroll: true });
  }
  function dgTekan(a) {
    if (a === 'dx') return diam();
    if (a === 'da') return D.mod ? dgHenti() : dgMain('ayat', 0, 0);
    const p = a.split(':');
    if (p[0] === 'dw') return dgMain('kata', +p[1], +p[2]);
    if (p[0] === 'dl') { laju = +p[1]; try { localStorage.setItem('qk:laju', laju); } catch (e) {} if (AU.a) rentak(AU.a);
      D.el.querySelectorAll('.qk-dl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.qk === a)); }
  }

  /* ---------- kuiz tajwid: 5 soalan dari surah yang dibuka ---------- */
  /* hukum yang boleh sama-sama betul pada huruf yang sama tak boleh jadi pilihan bersama */
  const SAMA = [['m2', 'sq', 'ma', 'mn'], ['mz', 'st'], ['ls', 'hw', 'sn'], ['gh', 'ig', 'im'], ['mj', 'mq', 'ib', 'ig', 'im']];
  const kocok = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const salah = k => Object.keys(H).filter(h => h !== k && !SAMA.some(g => g.includes(k) && g.includes(h)));
  function kolam() {
    const R = [];
    (S.A || []).forEach((x, ay) => { const J = x[1].map(z => julat([x[0], [z]])[0]);
      x[1].forEach((z, i) => { if (H[z[2]] && J[i] && !J.some((q, j) => j !== i && q && q[0] < J[i][1] && q[1] > J[i][0])) R.push({ ay, z, k: z[2] }); }); });   // huruf dengan dua hukum: langkau
    return R;
  }
  function kuiz() {
    const P = kocok(kolam()), ada = {}, A = [], B = []; P.forEach(q => { if (ada[q.k]) B.push(q); else { ada[q.k] = 1; A.push(q); } });   // hukum berlainan dulu
    S.k = { i: 0, betul: 0, pilih: '', L: kocok(A.concat(B).slice(0, 5)).map(q => {
      const w = []; for (const h of kocok(salah(q.k))) { if (w.length < 2 && !w.some(v => !salah(v).includes(h))) w.push(h); }
      return Object.assign(q, { op: kocok([q.k].concat(w)) }); }) };
    lukis();
  }
  function kuizPapar(el) {
    const K = S.k, n = K.L.length, q = K.L[K.i], kepala = t => `<div class="qk-h"><span><b>Kuiz Tajwid</b><small>${t}</small></span><button type="button" class="qk-x" data-qk="kx" aria-label="Tutup kuiz">✕</button></div>`;
    if (!q) {
      el.innerHTML = `<div class="qk-in">${kepala(esc(S.o.nama))}<div class="qk-b"><div class="qk-m qk-w"><div class="qk-bt" role="img" aria-label="${K.betul} betul daripada ${n}">${K.L.map((_, i) => `<span class="${i < K.betul ? 'y' : ''}">★</span>`).join('')}</div>
        <p><b>${K.betul} / ${n} betul</b></p><p>${K.betul === n ? 'Hebat! Semua betul!' : K.betul * 2 >= n ? 'Bagus! Cuba lagi untuk semua bintang.' : 'Tak apa. Tengok warna dalam surah, kemudian cuba lagi.'}</p></div></div>
        <div class="qk-f"><button type="button" class="qk-btn" data-qk="k">↻ Kuiz lagi</button><button type="button" class="qk-btn go" data-qk="kx">Sambung baca ›</button></div></div>`;
      return;
    }
    const x = S.A[q.ay], t = x[0], h = H[q.k]; let a = t.lastIndexOf(' ', q.z[0]) + 1, b = t.indexOf(' ', q.z[1]);
    if (b >= 0 && (q.k === 'mz' || q.k === 'st')) b = t.indexOf(' ', b + 1);
    if (b < 0) b = t.length;
    const hj = b === t.length, dah = K.pilih, ok = dah === q.k;
    el.innerHTML = `<div class="qk-in">${kepala(`soalan ${K.i + 1} / ${n}`)}<div class="qk-bar"><i style="width:${((K.i + (dah ? 1 : 0)) / n * 100).toFixed(1)}%"></i></div>
      <div class="qk-b"><div class="qk-m qk-kz"><p class="qk-t">Huruf kuning ini hukum apa?</p><p class="qk-ar" lang="ar" dir="rtl">${warna([t, [q.z]], q.k, a, b, hj ? `<span class="qk-no">&nbsp;${nom(q.ay + 1)}</span>` : '')}</p>
      ${hj && ['ma', 'mn', 'qa'].includes(q.k) ? '<p class="qk-t s">Kita berhenti di hujung ayat.</p>' : ''}
      <div class="qk-op">${q.op.map(o => `<button type="button" class="qk-btn ${dah ? (o === q.k ? 'ok' : o === dah ? 'no' : '') : ''}" data-qk="j:${o}" ${dah ? 'disabled' : ''}>${dah && o === q.k ? '✓ ' : dah === o ? '✗ ' : ''}${esc(H[o][1])}</button>`).join('')}</div>
      ${dah ? `<div class="qk-jw ${ok ? 'y' : ''}" role="status"><b>${ok ? '🎉 Betul!' : 'Jawapannya ' + esc(h[1])}</b><p>${esc(h[2])}</p><p>${esc(h[3])}</p></div>` : ''}</div></div>
      <div class="qk-f"><button type="button" class="qk-btn go" data-qk="kn" ${dah ? '' : 'disabled'}>${K.i < n - 1 ? 'Seterusnya ›' : 'Tengok bintang ›'}</button></div></div>`;
    if (dah) { const j = el.querySelector('.qk-jw'); if (j.scrollIntoView) j.scrollIntoView({ block: 'nearest' }); }
  }
  const bis = () => S.i === 0 && adaBis() && S.B ? `<div class="qk-bs"><p lang="ar" dir="rtl">${warna(S.B, '')}</p>${S.B[2] ? `<small>${esc(S.B[2])}</small>` : ''}</div>` : '';

  function lukis() {
    const el = document.getElementById('qkrd'), o = S.o; if (!el || !o) return;
    diam(); if (S.k) return kuizPapar(el);
    const A = S.A, n = A ? A.length : 0, akhir = n && S.i >= n - 1;
    if (n && S.tanya) {
      el.innerHTML = `<div class="qk-in"><div class="qk-h"><span><b>${esc(o.nama)}</b></span><button type="button" class="qk-x" data-qk="x" aria-label="Tutup">✕</button></div>
        <div class="qk-b"><div class="qk-m qk-w qk-sb"><p>Hari tu kamu berhenti di ayat ${S.tanya + 1}.</p><button type="button" class="qk-btn go" data-qk="s">Sambung ayat ${S.tanya + 1} ›</button><button type="button" class="qk-btn" data-qk="m">↻ Mula semula</button></div></div></div>`;
      return;
    }
    el.innerHTML = `<div class="qk-in"><div class="qk-h"><span><b>${esc(o.nama)}</b>${n ? `<small>ayat ${S.i + 1} / ${n}</small>` : ''}</span><button type="button" class="qk-x" data-qk="x" aria-label="Tutup">✕</button></div>
      <div class="qk-bar"><i style="width:${n ? ((S.i + 1) / n * 100).toFixed(1) : 0}%"></i></div>
      ${n ? `<div class="qk-al"><button type="button" data-qk="a">🔊 Dengar</button>${A.some(x => x[1].length) ? '<button type="button" data-qk="k">🎯 Kuiz tajwid</button>' : ''}</div>` : ''}
      <div class="qk-b">${n ? `<div class="qk-m">${bis()}${isi(A[S.i], S.i + 1)}</div>`
        : S.gagal ? '<div class="qk-m qk-w"><p>Tak dapat buka surah. Sambung internet, kemudian cuba lagi.</p><button type="button" class="qk-btn" data-qk="r">↻ Cuba lagi</button></div>'
        : '<div class="qk-m qk-w"><span class="qk-sp"></span><p>Sedang buka surah… <b id="qk-pct">0%</b></p><div class="qk-ld"><i id="qk-ldi"></i></div></div>'}</div>
      <div class="qk-f"><button type="button" class="qk-btn" data-qk="p" ${S.i <= 0 ? 'disabled' : ''}>‹ Sebelum</button>${akhir
        ? `<button type="button" class="qk-btn ok" data-qk="${o.hujung ? 'e' : 'x'}">${esc(o.hujung ? o.hujung.t : '✓ HABIS! Tutup')}</button>`
        : `<button type="button" class="qk-btn go" data-qk="n" ${n ? '' : 'disabled'}>Seterusnya ›</button>`}</div></div>`;
  }
  function pop(k, bs) {
    const el = document.getElementById('qkrd'), x = bs ? S.B : S.A && S.A[S.i]; if (!el || !H[k] || !x) return; popTutup(); kad(el, k, x);
  }
  /* kad hukum tajwid k untuk ayat x, dalam el (juga diguna hafal.js Home Syafiq) */
  function kad(el, k, x) {
    const h = H[k], d = document.createElement('div'); d.className = 'qk-pop'; d.dataset.qk = 'c';
    d.innerHTML = `<div class="qk-card" role="dialog" aria-modal="true" aria-label="${esc(h[1])}" data-qk="-" style="--c:${h[0]}"><div class="qk-ph"><i></i><h2>${esc(h[1])}</h2></div>
      <div class="qk-ex" lang="ar" dir="rtl">${contoh(x, k)}</div><h3>Apa dia?</h3><p>${esc(h[2])}</p><h3>Macam mana nak baca?</h3><p class="cr">${esc(h[3])}</p>
      ${/harakat/.test(h[2] + h[3]) ? '<p class="nt">1 harakat = lebih kurang satu kali buka atau tutup jari.</p>' : ''}<button type="button" class="qk-btn go" data-qk="c">Faham!</button></div>`;
    el.appendChild(d); d.querySelector('button').focus({ preventScroll: true });
  }
  function popTutup() { const p = document.querySelector('#qkrd .qk-pop'); if (p) p.remove(); return !!p; }
  function tanggal() { diam(); S.k = null; S.tanya = 0; clearInterval(tmr); const el = document.getElementById('qkrd'); if (el) el.remove(); document.removeEventListener('keydown', kunci); S.o = null; S.ke++; if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true }); fokus = null; }
  function tutup() { const o = S.o, i = S.A ? S.i : -1; if (o && !o.hujung && S.A && !S.tanya && S.i >= S.A.length - 1) ingatTulis(0); tanggal(); if (o && o.tutup) o.tutup(i); }
  function kunci(e) { if (e.key !== 'Escape' || popTutup()) return; if (D) return diam(); if (S.k) { S.k = null; lukis(); } else tutup(); }
  function tekan(e) {
    const t = e.target.closest('[data-qk]'); if (!t || !S.o) return; e.stopPropagation();
    const a = t.dataset.qk, n = S.A ? S.A.length : 0;
    if (D) return dgTekan(a);
    if (a.slice(0, 2) === 'h:') return pop(a.slice(2), !!t.closest('.qk-bs'));
    if (a === 'a') return dengar();
    if (a === 'k') return kuiz();
    if (a === 'kx') { S.k = null; return lukis(); }
    if (S.k) {
      const K = S.k, q = K.L[K.i];
      if (a.slice(0, 2) === 'j:' && q && !K.pilih) { K.pilih = a.slice(2); if (K.pilih === q.k) K.betul++; lukis(); }
      else if (a === 'kn' && K.pilih) { K.i++; K.pilih = ''; lukis(); }
      return;
    }
    if (a === 's' || a === 'm') { S.i = a === 's' ? S.tanya : 0; S.tanya = 0; ingatTulis(S.i); return lukis(); }
    if (a === 'c') return void popTutup();
    if (a === 'x') return tutup();
    if (a === 'r') return mula();
    if (a === 'e') { const f = S.o.hujung.fn; ingatTulis(0); tanggal(); return f(); }
    if (a === 'p' && S.i > 0) S.i--; else if (a === 'n' && S.i < n - 1) S.i++; else return;
    ingatTulis(S.i); lukis();
  }
  function mula() {
    const o = S.o, ke = ++S.ke, t0 = Date.now(); S.A = null; S.gagal = 0; lukis(); clearInterval(tmr);
    tmr = setInterval(() => { const p = Math.min(95, Math.round(95 * (1 - Math.exp(-(Date.now() - t0) / 1500)))), a = document.getElementById('qk-pct'), b = document.getElementById('qk-ldi'); if (a) a.textContent = p + '%'; if (b) b.style.width = p + '%'; }, 120);
    /* Bismillah = surah 1 ayat 1 dari data yang sama; lambat / gagal = surah tetap dibuka */
    const B = adaBis() ? Promise.race([muat(1).then(A => A[0], () => o.sandaran ? o.sandaran(1).then(T => [T[0], [], '', '', '']) : null).catch(() => null), new Promise(f => setTimeout(f, 4000, null))]) : null;
    Promise.all([muat(o.s).catch(e => { if (!o.sandaran) throw e; return o.sandaran(o.s).then(T => T.map(t => [t, [], '', '', ''])); }), B])
      .then(([A, b]) => { if (S.ke !== ke) return; S.A = A; S.B = b; S.i = Math.max(0, Math.min(S.i, A.length - 1)); const g = S.i ? 0 : ingatBaca(); S.tanya = g > 0 && g < A.length ? g : 0; }, () => { if (S.ke === ke) S.gagal = 1; })
      .then(() => { if (S.ke === ke) { clearInterval(tmr); lukis(); } });
  }
  function buka(o) {
    if (S.o) tanggal(); gaya(); fokus = document.activeElement; S.o = o; S.i = Math.max(0, +o.i || 0);
    const el = document.createElement('div'); el.id = 'qkrd'; el.className = 'qkrd'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.nama);
    el.addEventListener('click', tekan); document.body.appendChild(el); document.addEventListener('keydown', kunci); el.tabIndex = -1; el.focus({ preventScroll: true }); mula();
  }
  function gaya() {
    if (document.getElementById('qk-css')) return; const s = document.createElement('style'); s.id = 'qk-css';
    s.textContent = `
.qkrd{position:fixed;inset:0;z-index:10000;background:#06122b;color:#f2f8ff;display:flex;justify-content:center;font-family:Fredoka,Nunito,system-ui,sans-serif;text-align:left}
.qkrd:focus{outline:0}.qkrd *{box-sizing:border-box}.qkrd p,.qkrd h2,.qkrd h3{margin:0;color:inherit;letter-spacing:0;text-transform:none}
.qkrd button{font-family:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.qk-in{width:min(960px,100%);height:100%;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) clamp(14px,3vw,24px) max(14px,env(safe-area-inset-bottom))}
.qk-h{display:flex;align-items:center;justify-content:space-between;gap:12px}.qk-h b{font-size:clamp(22px,3.4vw,30px)}.qk-h small{font-size:clamp(16px,2.3vw,20px);color:#9fd8ff;margin-left:10px;white-space:nowrap}
.qk-x{flex:none;width:56px;height:56px;border-radius:50%;border:2px solid #3fe0ff;background:transparent;color:#fff;font-size:24px;padding:0}
.qk-bar,.qk-ld{flex:none;height:12px;border-radius:8px;background:#13306a;margin:12px 0;overflow:hidden}.qk-bar i,.qk-ld i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fe0ff,#3ddc84);transition:width .25s}
.qk-al{flex:none;display:flex;gap:10px;margin-bottom:10px}.qk-al button{position:relative;overflow:hidden;flex:1;min-height:56px;border-radius:18px;border:2px solid #2c5aa8;background:#0d2350;color:#fff;font-size:clamp(16px,2.4vw,21px);font-weight:700;padding:4px 10px}
.qk-al i{position:absolute;left:0;bottom:0;height:6px;width:0;background:linear-gradient(90deg,#3fe0ff,#3ddc84);transition:width .15s}.qk-al [data-st=main]{border-color:#3ddc84}.qk-al [data-st=gagal]{border-color:#ffa24a}.qkrd .qk-sp.k{width:20px;height:20px;border-width:3px;margin:0 8px 0 0;vertical-align:-4px}
.qk-bs{text-align:center;margin-bottom:6px;padding-bottom:8px;border-bottom:2px solid #13306a}.qkrd .qk-bs p{font:400 clamp(28px,4.8vw,42px)/1.9 "KFGQPC Hafs",Amiri,"Geeza Pro",serif;color:#fff}.qk-bs .qk-c{cursor:pointer}.qk-bs small{font-size:clamp(15px,2.1vw,19px);color:#ffe08a}
.qk-sb .qk-btn{display:block;width:100%}.qkrd .qk-t{text-align:center;font-size:clamp(21px,3.2vw,28px);font-weight:700}.qkrd .qk-t.s{font-size:clamp(16px,2.2vw,19px);font-weight:400;color:#9fd8ff}
.qk-kz .qk-c{color:#ffe14d!important}.qk-kz .qk-no{color:#7fa6e0}.qkrd .qk-kz .qk-ar{font-size:clamp(46px,9vw,84px)}.qk-op{display:grid;gap:12px;margin:16px auto 0;max-width:620px}.qk-op .qk-btn:disabled{opacity:.45}.qk-op .qk-btn.ok:disabled,.qk-op .qk-btn.no:disabled{opacity:1}.qk-btn.no{background:#8e2334;border-color:#ff8b98}
.qk-jw{max-width:620px;margin:16px auto 0;background:#0d2350;border:3px solid #ffa24a;border-radius:20px;padding:14px 18px;font-size:clamp(18px,2.7vw,23px);line-height:1.4}.qk-jw.y{border-color:#3ddc84}
.qk-bt{font-size:clamp(44px,8vw,68px);line-height:1.2;color:#1d3f7c;white-space:nowrap}.qk-bt .y{color:#ffd45e}
.qk-b{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex}.qk-m{width:100%;margin:auto;padding:4px 0 18px}
.qkrd .qk-ar{font-family:"KFGQPC Hafs",Amiri,"Geeza Pro",serif;font-weight:400;font-size:clamp(38px,7.4vw,66px);line-height:1.95;text-align:center;color:#fff}
.qkrd .qk-ar.m{font-size:clamp(34px,6.2vw,54px)}.qkrd .qk-ar.s{font-size:clamp(31px,5.2vw,46px)}.qkrd .qk-ar.xs{font-size:clamp(29px,4.6vw,40px)}
.qk-k{display:inline-block;white-space:nowrap}.qk-k>span{display:inline-block}.qk-ar .qk-c{cursor:pointer}.qk-no{color:#ffd45e;white-space:nowrap}
.qk-hk{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 10px;margin:12px 0 18px}
.qk-hk button{width:104px;display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;padding:0;color:#dcebff;font-size:15px;font-weight:600;line-height:1.15}
.qk-hk i{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;color:#06122b;font:400 30px/1 "KFGQPC Hafs",Amiri,serif;border:3px solid rgba(255,255,255,.85)}
.qk-hk button:active i{transform:scale(.92)}.qkrd button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.qk-tx{display:grid;gap:10px}.qk-tx>div{display:grid;grid-template-columns:58px 1fr;gap:10px;align-items:baseline;background:#0d2350;border-radius:18px;padding:13px 16px}
.qk-tx b{font-size:14px;color:#9fd8ff}.qk-tx p{font-size:clamp(19px,2.9vw,25px);line-height:1.45;overflow-wrap:anywhere}.qk-tx .ru p{color:#ffe08a;font-weight:600}.qk-tx .en p{color:#c8f3dc}
.qkrd .qk-off{text-align:center;color:#9fd8ff;font-size:18px;margin-top:14px}
.qk-w{text-align:center;font-size:22px;max-width:420px}.qk-w .qk-btn{margin-top:18px;padding:0 28px}.qk-sp{display:inline-block;width:52px;height:52px;border-radius:50%;border:6px solid #13306a;border-top-color:#3fe0ff;animation:qksp .8s linear infinite;margin-bottom:14px}@keyframes qksp{to{transform:rotate(1turn)}}
.qk-f{flex:none;display:flex;gap:12px;padding-top:12px}.qk-f .qk-btn{flex:1}
.qk-btn{min-height:clamp(60px,8vw,76px);border-radius:22px;border:2px solid #3fe0ff;background:#0b2450;color:#fff;font-weight:700;font-size:clamp(18px,2.8vw,24px);padding:6px 12px}.qk-btn:disabled{opacity:.35}
.qk-btn.go{background:linear-gradient(180deg,#ffb547,#ff8a00);color:#1a1200;border:0}.qk-btn.ok{background:linear-gradient(180deg,#3be6a8,#13a874);color:#04261a;border:0}
.qk-pop{position:absolute;inset:0;background:rgba(2,8,22,.72);display:flex;padding:18px;overflow-y:auto}
.qk-card{margin:auto;width:min(560px,100%);background:#102a5e;border:4px solid var(--c);border-radius:28px;padding:22px;animation:qkin .18s ease-out}@keyframes qkin{from{transform:scale(.9)}}
.qk-ph{display:flex;align-items:center;gap:14px}.qk-ph i{flex:none;width:44px;height:44px;border-radius:50%;background:var(--c)}.qkrd .qk-ph h2{font:700 clamp(25px,4vw,32px)/1.15 Fredoka,Nunito,system-ui,sans-serif}
.qk-ex{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 26px;margin:14px 0;padding:4px 12px;max-height:230px;overflow-y:auto;background:#06122b;border-radius:18px;font:400 clamp(34px,5.4vw,44px)/1.95 "KFGQPC Hafs",Amiri,serif}
.qkrd .qk-card h3{font:600 17px/1.3 Fredoka,Nunito,system-ui,sans-serif;color:#9fd8ff;margin-top:10px}.qkrd .qk-card p{font-size:clamp(20px,2.9vw,23px);line-height:1.4}.qkrd .qk-card .cr{font-weight:700;color:var(--c)}.qkrd .qk-card .nt{font-size:16px;color:#c3d5f5;margin-top:8px}.qk-card .qk-btn{width:100%;margin-top:18px}
.qk-dg{position:absolute;inset:0;z-index:2;background:#06122b;display:flex;justify-content:center;text-align:center}
.qk-dg .qk-h{text-align:left}.qkrd .qk-x{text-align:center}.qk-dw,.qk-da{font-family:"KFGQPC Hafs",Amiri,"Geeza Pro",serif;color:#fff}.qk-dw{flex:1;min-height:0;overflow:auto;display:flex;align-items:center;justify-content:center}.qk-dw .qk-c{pointer-events:none}
.qkrd .qk-dk{flex:none;white-space:nowrap;background:none;border:0;padding:0;color:#fff;font-family:"KFGQPC Hafs",Amiri,"Geeza Pro",serif;font-weight:400;font-size:min(23vw,22vh,210px);line-height:1.7;animation:qkdw .16s ease-out}@keyframes qkdw{from{transform:scale(.8)}}
.qkrd .qk-dn{flex:none;color:#9fd8ff;font-size:clamp(16px,2.3vw,20px);margin:4px 0}
.qk-da{position:relative;flex:none;max-height:32%;overflow-y:auto;font-size:clamp(28px,4.8vw,44px);line-height:1.8;padding-bottom:8px}.qk-da[hidden]{display:none}.qkrd .qk-da button,.qk-da span{display:inline-block;font:inherit;font-family:"KFGQPC Hafs",Amiri,"Geeza Pro",serif;color:#c3d5f5;background:#0d2350;border:0;padding:0 12px;margin:3px 2px;border-radius:14px}.qk-da span{background:none}.qkrd .qk-da .on{background:#ffd84d;color:#06122b}
.qk-dl{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.qk-dl button{min-height:64px;border-radius:18px;border:2px solid #2c5aa8;background:#0d2350;color:#fff;font-size:clamp(13px,2vw,18px);line-height:1.15;padding:6px 4px}.qk-dl b{display:block;font-size:clamp(19px,2.8vw,24px)}.qk-dl [aria-pressed=true]{background:#ffd84d;border-color:#ffd84d;color:#06122b}
.qk-dp{margin:auto;font-size:clamp(50px,11vw,104px);line-height:1.8}.qk-dp.m{font-size:clamp(44px,8.6vw,78px)}.qk-dp.s{font-size:clamp(36px,6.2vw,56px)}
@media (max-width:480px){.qk-hk button{width:84px;font-size:13px}.qk-hk i{width:52px;height:52px;font-size:26px}.qk-tx>div{grid-template-columns:1fr;gap:2px;padding:11px 14px}}
@media (prefers-reduced-motion:reduce){.qk-card,.qk-dk{animation:none}}`;
    document.head.appendChild(s);
  }
  return { buka, muat, nom, H, warna, isi, kad, gaya };
})();
