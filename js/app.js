/* Journal Ibadah: semua skrin. Data melalui JIDB (store.js), tarikh melalui JIH (hijri.js). */
(function () {
  'use strict';
  const DB = window.JIDB, H = window.JIH;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tajuk = s => String(s || '').replace(/(^|[^\p{L}\p{N}'’])['’]?\p{L}/gu, c => c.toUpperCase());
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const pd = s => { const a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
  const today = () => ymd(new Date());
  const uidNew = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const val = id => { const e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; };

  const SLOTS = [['tmalam', 'Tengah malam'], ['pagi', 'Pagi'], ['tengahari', 'Tengahari'], ['petang', 'Petang'], ['malam', 'Malam']];
  const SLOT_AMALAN = ['pagi', 'tengahari', 'petang', 'malam', 'tmalam'];
  const TAG_DOA = [['tahajud', 'Tahajud'], ['taubat', 'Taubat']];   // tag doa (14 Dis 2026, Mira): medan `tag` [kunci], juga jadi menu dalam tab Doa
  const slotName = k => (SLOTS.find(s => s[0] === k) || ['', ''])[1];
  const FARDU = [['subuh', 'Subuh', 'pagi', '05:50'], ['zohor', 'Zohor', 'tengahari', '13:05'], ['asar', 'Asar', 'petang', '16:27'], ['maghrib', 'Maghrib', 'malam', '19:02'], ['isyak', 'Isyak', 'malam', '20:16']];
  const CATS = ['Harian', 'Perlindungan', 'Ampun', 'Diri', 'Anak', 'Pasangan', 'Keluarga', 'Niat', 'Amalan'];   // borang: semua
  const DOA_CATS = CATS.filter(c => c !== 'Amalan');   // menu tab Doa: amalan duduk dalam tab Amalan
  const NIAT_SUB = ['Solat sunat', 'Puasa', 'Lain-lain'];
  // kumpulan "Senarai amalan" (medan kump dalam seed.js); item tanpa kumpulan masuk Lain-lain
  const KUMP = ['Solat', 'Surah Dan Ayat', 'Zikir Harian', 'Rezeki Dan Hajat', 'Rumah, Anak Dan Kesihatan', 'Ramadhan Dan Puasa', 'Lain-lain'];
  const SRC = { quran: ['Al-Quran', 'q'], hadis: ['Hadis', 'h'], kongsi: ['Amalan dikongsi', 'a'], umum: ['', ''] };
  const ZSETS = ['Lepas solat', 'Pagi', 'Petang', 'Sebelum tidur', 'Bebas'];
  const TABS = [['home', 'Home'], ['doa', 'Doa'], ['amal', 'Amalan'], ['zikir', 'Zikir'], ['haf', 'Hafalan'], ['puasa', 'Puasa'], ['solat', 'Solat'], ['cal', 'Hari Penting'], ['fam', 'Keluarga'], ['recheck', 'Recheck']];
  const UTAMA = 5;
  const sistemGelap = matchMedia('(prefers-color-scheme: dark)');
  const mode = () => DB.ls.get('mode', sistemGelap.matches ? 'gelap' : 'cerah');
  /* saiz tulisan Arab (zoom skrin dikunci): 3 langkah, disimpan dalam phone macam mod (DB.ls 'asize' = 0 | 1 | 2), dipilih dalam Profil. CSS: --asize */
  const ASIZE = [[1, 'Biasa'], [1.2, 'Besar'], [1.4, 'Lebih besar']];
  const asize = () => { const i = +DB.ls.get('asize', 0) || 0; return ASIZE[i] ? i : 0; };
  const tabBtn = ([id, nama]) => `<button class="${id === S.tab ? 'on' : ''}" data-act="tab" data-t="${id}" aria-label="${nama}" ${id === S.tab ? 'aria-current="page"' : ''}><svg class="ic"><use href="#i-${id}"/></svg><b>${nama}</b></button>`;
  const skyArt = '<svg class="skyart" viewBox="0 0 230 115" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M159 15a28 28 0 1 0 24 39 28 28 0 0 1-24-39Z" fill="#ffd792"/><path d="M106 28v12m-6-6h12m88 0v14m-7-7h14m-36 30v9m-4-4h8" stroke="#ffe5ae"/><path d="M31 105q94-51 199-20M59 115q80-40 171-20" stroke="#ffd792" opacity=".35" fill="none"/></svg>';
  const SURAH = { 1: 'Al-Fatihah', 18: 'Al-Kahfi', 32: 'As-Sajdah', 36: 'Yasin', 56: 'Al-Waqi\'ah', 67: 'Al-Mulk', 93: 'Ad-Dhuha', 94: 'Asy-Syarh', 95: 'At-Tin', 96: 'Al-\'Alaq', 97: 'Al-Qadr', 98: 'Al-Bayyinah', 99: 'Az-Zalzalah', 100: 'Al-\'Adiyat', 101: 'Al-Qari\'ah', 102: 'At-Takathur', 103: 'Al-\'Asr', 104: 'Al-Humazah', 105: 'Al-Fil', 106: 'Quraisy', 107: 'Al-Ma\'un', 108: 'Al-Kauthar', 109: 'Al-Kafirun', 110: 'An-Nasr', 111: 'Al-Masad', 112: 'Al-Ikhlas', 113: 'Al-Falaq', 114: 'An-Nas' };
  const RAK = {
    lazim: [1].concat(Array.from({ length: 22 }, (_, i) => 93 + i)).map(n => ({ k: 's' + n, t: SURAH[n], s: 'Surah ' + n })),
    sunat: [{ k: 's67', t: 'Al-Mulk', s: 'Sebelum tidur' }, { k: 's18', t: 'Al-Kahfi', s: 'Hari Jumaat' }, { k: 's32', t: 'As-Sajdah', s: 'Sebelum tidur' }, { k: 's56', t: 'Al-Waqi\'ah', s: 'Surah 56' }, { k: 's36', t: 'Yasin', s: 'Surah 36' }, { k: 'a2-255', t: 'Ayat Kursi', s: 'Al-Baqarah 255' }, { k: 'a2-285', t: 'Dua ayat akhir Al-Baqarah', s: 'Al-Baqarah 285 hingga 286' }]
  };

  const S = { kad: {}, gab: null, susun: '', susunKad: '', gbLulus: false, tab: 'home', uid: DB.auth.uid(), gate: 'kod', doaCat: 'Semua', cari: '', niatSub: 'Solat sunat', open: '', zset: 'Lepas solat', zi: 0, kump: '', rak: 'lazim', pm: null, solatView: 'jejak', panduan: '', hm: null, fam: '', sheet: null };

  /* ---------- pembantu data ---------- */
  const me = () => DB.get('prof/' + S.uid) || {};
  const ahli = () => DB.list('prof/').filter(p => !p.bot);   // bot:1 = jambatan Mac mini (Hero Maliq), bukan ahli keluarga
  const isAdmin = () => !!me().admin;
  /* doa / zikir / niat: set terbina dalam app (seed.js) SENTIASA dipaparkan kepada semua orang, terus dari kod.
     Dokumen lib/<id> dalam Sheet = doa tambahan Mira, atau suntingan yang menindih item terbina; { hapus: 1 } = item terbina dipadam. */
  const SEED = {}; (window.JI_SEED || []).forEach(x => { const o = Object.assign({}, x); delete o.id; delete o.v; SEED[x.id] = o; });
  const lib = id => { const d = DB.get('lib/' + id); if (d && d.hapus) return null; return SEED[id] ? Object.assign({}, SEED[id], d || {}) : d; };
  /* susunan senarai (Mira, 3 Dis): Al-Quran, hadis, set asal, kemudian amalan dikongsi; dalam setiap satu ikut ord lalu tajuk */
  const susun = it => ({ quran: 0, hadis: 1, umum: 2, kongsi: 3 })[it.src] ?? 2;
  /* doa gabungan (14 Dis 2026, Mira): dokumen dengan `kad` [id ikut turutan]; setiap kad kekal dokumen sendiri dengan `dlm` = id doa gabungan
     dan tak disenaraikan berasingan. Pisahkan = kosongkan `dlm`, padam dokumen gabungan. */
  const dalamGabung = i => !!i.dlm && !!(lib(i.dlm) || {}).kad;
  const kadDari = i => (i.kad || []).map(id => { const k = lib(id); return k && Object.assign(k, { _id: id }); }).filter(Boolean);
  const libAll = () => [...new Set(Object.keys(SEED).concat(DB.list('lib/').map(i => i._id)))]
    .map(id => { const it = lib(id); return it && Object.assign(it, { _id: id }); }).filter(i => i && !dalamGabung(i))
    .sort((a, b) => susun(a) - susun(b) || (a.ord || 99) - (b.ord || 99) || String(a.t).localeCompare(String(b.t)));
  window.JI_libAll = libAll;   // untuk ujian automatik
  const hasBacaan = it => !!(it && (it.kad || it.ar || it.img || it.rumi || it.bm || it.en || it.nota || it.surah || (it.q && it.q.length)));
  /* data mushaf: ayat terpilih (data/ayat.json) dan surah penuh (data/quran/<n>.json) */
  const Q = { ayat: null, surah: {} };
  function qText(it) {
    if (!it.q || !Q.ayat) return null;
    const vs = it.q.map(r => Object.assign({ no: r[1] }, Q.ayat[r[0] + ':' + r[1]])).filter(v => v.ar);
    if (!vs.length) return null;
    const j = k => vs.map(v => v[k]).join(' ');
    return { ar: vs.map(v => esc(v.ar) + ` <span class="aya">${v.no}</span>`).join(' '), ru: j('ru'), bm: j('bm'), en: j('en') };
  }
  async function loadSurah(k) {
    if (Q.surah[k]) return Q.surah[k];
    let d;
    if (k[0] === 's') {
      const r = await fetch('data/quran/' + k.slice(1) + '.json'); if (!r.ok) throw new Error('surah');
      d = await r.json(); d.a = d.a.map((v, i) => Object.assign({ s: d.n, no: i + 1 }, v));
    } else {
      const refs = k === 'a2-255' ? [[2, 255]] : [[2, 285], [2, 286]];
      d = { n: 0, a: refs.map(r => Object.assign({ s: r[0], no: r[1] }, (Q.ayat || {})[r[0] + ':' + r[1]])) };
    }
    return (Q.surah[k] = d);
  }
  const qLoading = {};
  function needSurah(k) { if (Q.surah[k] || qLoading[k]) return; qLoading[k] = 1; loadSurah(k).then(render).catch(() => {}).finally(() => { delete qLoading[k]; }); }
  /* basmala pembukaan surah (selain Al-Fatihah dan At-Taubah): Arab, rumi, dan BM / EN bila terj */
  /* satu kotak terjemahan; butang kecil BM | EN di penjuru tukar SEMUA kotak serentak (pilihan diingat dalam phone) */
  function terjBox(bm, en) {
    if (!bm && !en) return '';
    if (!bm || !en) return `<div class="tx solo ${bm ? 'bm' : 'en'}"><b>${bm ? 'BM' : 'EN'}</b>${esc(bm || en)}</div>`;
    return `<div class="tx dua"><button class="lg" data-act="lang" aria-label="Tukar terjemahan BM / EN"><span class="l-bm">BM</span><span class="l-en">EN</span></button><span class="t-bm">${esc(bm)}</span><span class="t-en" lang="en">${esc(en)}</span></div>`;
  }
  function basmala(n, terj) {
    const b = Q.ayat && Q.ayat['1:1']; if (!b || !n || n === 1 || n === 9) return '';
    return `<div class="bis"><div class="arab">${esc(b.ar)}</div><div class="rumi">${esc(b.ru)}</div>` +
      (terj ? terjBox(b.bm, b.en) : '') + '</div>';
  }
  /* surah penuh dalam bacaan (cth Al-Mulk sebelum tidur) */
  function surahBacaan(n) {
    const d = Q.surah['s' + n]; if (!d) { needSurah('s' + n); return '<div class="sm">Memuatkan surah…</div>'; }
    return basmala(n, true) + d.a.map(v => `<div class="sv"><div class="arab">${esc(v.ar)} <span class="aya">${v.no}</span></div><div class="rumi">${esc(v.ru)}</div>` +
      terjBox(v.bm, v.en) + '</div>').join('');
  }
  const rakItem = k => RAK.lazim.concat(RAK.sunat).find(x => x.k === k) || { k, t: '', s: '' };
  const tickDoc = () => DB.get('priv/' + S.uid + '/tick-' + today()) || { k: {} };
  const puasaDoc = () => DB.get('priv/' + S.uid + '/puasa') || { d: {} };
  function fmtTm(t) {
    if (!t) return '';
    const a = t.split(':'), h = +a[0], m = a[1], suf = h < 12 ? 'pg' : h < 14 ? 'tgh' : h < 19 ? 'ptg' : 'mlm';
    return ((h % 12) || 12) + ':' + m + ' ' + suf;
  }
  function entryTitle(e) { if (e.t) return tajuk(e.t); const it = e.id && lib(e.id); return it ? tajuk(it.t) : 'Amalan'; }
  /* waktu solat ikut zon JAKIM (api.waktusolat.app). Sebulan disimpan dalam phone; zon dalam priv/<uid>/set. */
  const MYT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const MYD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: 'numeric', day: 'numeric' });
  const myNow = () => { const o = {}; MYD.formatToParts(new Date()).forEach(x => { o[x.type] = +x.value; }); return o; };   // {year, month, day} di Malaysia
  const W = { busy: '', gagal: '', at: 0 };
  const zonKu = () => (DB.get('priv/' + S.uid + '/set') || {}).zon || '';
  function waktuHari() {
    const z = zonKu(); if (!z) return null;
    const now = myNow(), key = z + '-' + now.year + '-' + now.month, c = DB.ls.get('waktu', null);
    if (!c || c.k !== key) { fetchWaktu(z, now, key); return null; }
    const p = (c.p || []).find(x => x.day === now.day); if (!p) return null;
    const t = sec => MYT.format(new Date(sec * 1000));
    return { imsak: t(p.imsak || p.fajr - 600), subuh: t(p.fajr), zohor: t(p.dhuhr), asar: t(p.asr), maghrib: t(p.maghrib), isyak: t(p.isha) };
  }
  function skyNow() {
    const w = waktuHari() || {}, now = MYT.format(new Date());
    const waktu = FARDU.filter(([k, , , anggaran]) => now >= (w[k] || anggaran));
    return waktu.at(-1)?.[0] || 'isyak';
  }
  function fetchWaktu(z, now, key) {
    if (W.busy === key || (W.gagal === key && Date.now() - W.at < 120000)) return;
    W.busy = key;
    fetch('https://api.waktusolat.app/v2/solat/' + encodeURIComponent(z) + '?year=' + now.year + '&month=' + now.month)
      .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(j => {
        if (!Array.isArray(j.prayers) || !j.prayers.length) throw new Error('kosong');
        DB.ls.set('waktu', { k: key, p: j.prayers.map(x => ({ day: x.day, imsak: x.imsak, fajr: x.fajr, dhuhr: x.dhuhr, asr: x.asr, maghrib: x.maghrib, isha: x.isha })) });
      })
      .then(() => { W.gagal = ''; }, () => { W.gagal = key; W.at = Date.now(); })
      .finally(() => { W.busy = ''; render(); });
  }
  function zonNota() {
    const z = zonKu(), r = (Q.zon || []).find(x => x[0] === z), w = z && waktuHari();
    if (!z) return '<p class="sm">Waktu solat anggaran. <button class="lnk" data-act="zonPilih">Pilih zon JAKIM</button></p>';
    if (!w && Q.zon && !r) return `<p class="sm">Zon ${esc(z)} dah tiada dalam senarai JAKIM terkini (zon mungkin bertukar). Waktu anggaran dipapar. <button class="lnk" data-act="zonPilih">Pilih semula</button></p>`;
    return `<p class="sm">${w ? 'Waktu solat JAKIM' : W.gagal ? 'Waktu JAKIM tak dapat dimuat, guna anggaran' : 'Memuatkan waktu JAKIM…'} · ${esc(z)}${r ? ' ' + esc(r[2]) : ''} <button class="lnk" data-act="zonPilih">Tukar</button></p>`;
  }
  function slotRows(uid, slot, fardu) {
    const p = DB.get('prof/' + uid) || {}, w = fardu ? waktuHari() : null;
    let rows = (p.tl || []).filter(e => e.slot === slot).map((e, i) => Object.assign({ o: i }, e));
    if (fardu) FARDU.filter(f => f[2] === slot).forEach(f => rows.push({ k: 'f-' + f[0], t: f[1], tm: (w && w[f[0]]) || f[3], fz: 1, o: -1 }));
    return rows.sort((a, b) => (a.tm || '99') < (b.tm || '99') ? -1 : (a.tm || '99') > (b.tm || '99') ? 1 : a.o - b.o);
  }
  function setTl(fn) { const p = me(); p.tl = fn(p.tl || []); DB.put('prof/' + S.uid, p); }
  function puasaCount(doc) { const hy = (H.hij(new Date()) || {}).y; return Object.keys(doc.d).filter(k => (H.hij(pd(k)) || {}).y === hy).length; }
  function puasaJenis(dstr) {
    const d = pd(dstr), h = H.hij(d);
    if (h && h.m === 9) return 'Ramadan';
    const e = H.ev(h); if (e && /Asyura|Tasu|Arafah/.test(e[0])) return e[0];
    if (H.putih(h)) return 'Hari putih';
    if (d.getDay() === 1 || d.getDay() === 4) return 'Isnin dan Khamis';
    return 'Lain-lain';
  }
  /* priv/<uid>/puasa (7 Dis 2026): d = hari BERPUASA { tarikh: jenis } (ini sahaja yang dikira), r = AKAN puasa { tarikh: jenis } (belum dikira, belum
     tolak baki ganti), x = TAK JADI { tarikh: jenis asal atau 1 }, s = sticker berbuka { tarikh: 1–12 }. Satu tarikh dalam satu keadaan sahaja. */
  const STIKER = ['Kurma', 'Bulan sabit', 'Pelita', 'Air sirap', 'Bubur lambuk', 'Ketupat', 'Kucing bersongkok', 'Kuih lapis', 'Teko dan teh', 'Masjid', 'Air kelapa', 'Kucing kekenyangan'];
  const STIKER_URUT = [7, 4, 2, 6, 11, 3, 12, 1, 8, 10, 5, 9];
  /* sticker setiap hari puasa: yang dah disimpan kekal; yang belum ada dapat sticker paling kurang keluar (semua 12 keluar dulu sebelum berulang) */
  function stikerPeta(doc) {
    const out = {}, n = {}, hari = Object.keys(doc.d).sort();
    hari.forEach(x => { const v = (doc.s || {})[x]; if (v) { out[x] = v; n[v] = (n[v] || 0) + 1; } });
    hari.forEach(x => {
      if (out[x]) return;
      const v = STIKER_URUT.reduce((a, b) => ((n[b] || 0) < (n[a] || 0) ? b : a));
      out[x] = v; n[v] = (n[v] || 0) + 1;
    });
    return out;
  }
  const stikerImg = (n, c = '') => `<img class="${c}" src="icons/puasa/${String(n).padStart(2, '0')}.webp" alt="Sticker ${STIKER[n - 1]}">`;
  /* keadaan: 'puasa' | 'plan' | 'batal' | '' (kosong). Tarikh akan datang tak pernah masuk d. */
  function tandaPuasa(dstr, st, jenis) {
    const doc = puasaDoc();
    ['d', 'r', 'x', 's'].forEach(k => { doc[k] = doc[k] || {}; });
    const stk = doc.s[dstr], asal = doc.d[dstr] || doc.r[dstr] || doc.x[dstr] || 1;
    ['d', 'r', 'x', 's'].forEach(k => { delete doc[k][dstr]; });
    if (st === 'puasa') { doc.d[dstr] = jenis; if (stk) doc.s[dstr] = stk; }
    else if (st === 'plan') doc.r[dstr] = jenis;
    else if (st === 'batal') doc.x[dstr] = asal;   // ingat jenis asal supaya "Jadi puasa semula" pulih sebagai Ganti
    doc.s = stikerPeta(doc);
    DB.put('priv/' + S.uid + '/puasa', doc);
    DB.merge('prof/' + S.uid, { puasaN: puasaCount(doc), puasaHari: doc.d[today()] ? today() : '', hy: (H.hij(new Date()) || {}).y || 0 });
  }
  const setPuasa = (dstr, jenis) => tandaPuasa(dstr, !jenis ? '' : dstr > today() ? 'plan' : 'puasa', jenis);
  const stPuasa = (doc, x) => (doc.d[x] ? 'puasa' : (doc.r || {})[x] ? 'plan' : (doc.x || {})[x] ? 'batal' : '');
  const jenisAsal = x => { const p = puasaDoc(), v = (p.r || {})[x] || (p.x || {})[x]; return typeof v === 'string' ? v : ''; };
  /* dah berbuka: hari lepas, atau hari ini selepas Maghrib JAKIM. Tiada waktu JAKIM = tunggu 8 malam (jangan tunjuk sticker sebelum Maghrib sebenar) */
  const dahBuka = x => x < today() || (x === today() && MYT.format(new Date()) >= ((waktuHari() || {}).maghrib || '20:00'));
  /* ---------- puasa ganti (5 Dis 2026, Mira lulus lakaran https://claude.ai/artifact/8YdF7oHiN8uRRvw6tcs9eu) ----------
     priv/<uid>/ganti: { L: baki lewat masa disimpan, C: baki Ramadan th, th: tahun Hijri Ramadan C, gs: tarikh tanda 'Ganti' yang dah wujud masa
     simpan (tak dikira lagi), hamil, tua, uz: hari lewat kerana uzur berterusan (tiada fidyah lewat), flG / flN: hari fidyah lewat
     yang dah wajib masa simpan (gandaan hidup / tutup), jd: 'ik' | 'hm' | 'any', ng: 'sel' | 'wp' | 'lain', br, kadar, ganda: 0/1 }
     Baki = asas tolak tanda 'Ganti' baru (mana-mana tarikh, selain gs; ganti tolak baki lewat dulu). Fidyah yang dah wajib TAK turun bila diganti.
     Tarikh dalam gs yang tandanya DIBUANG selepas simpan = baki naik semula satu (masuk baki lewat kalau L > 0, kalau tidak baki Ramadan th);
     hari fidyah yang dah wajib (flG / flN) tak disentuh. gs wujud = baki pernah disimpan (dokumen tetapan kadar sahaja tiada gs).
     Mazhab Syafie: lewat melepasi Ramadan seterusnya tanpa uzur = ganti + fidyah, berganda ikut tahun (ganti tak berganda);
     hamil / menyusu risau anak = ganti + fidyah; tua / sakit tiada harapan sembuh = fidyah sahaja; uzur berterusan = tiada fidyah lewat (Mufti WP). */
  const gantiDoc = () => DB.get('priv/' + S.uid + '/ganti');
  const bolehGanti = d => { const h = H.hij(d); return !!h && h.m !== 9 && !H.haram(h); };   // Ramadan dan hari haram puasa tak dikira ganti
  const tandaGanti = () => Object.keys(puasaDoc().d).filter(x => puasaDoc().d[x] === 'Ganti' && bolehGanti(pd(x)));
  const KADAR = {
    sel: ['Selangor', [['Super spesial tempatan 5%', 2], ['Wangi, perang, ponni, import, pulut', 4.3], ['Basmathi, Jepun, merah', 6.3]], 'https://www.zakatselangor.com.my'],
    wp: ['Wilayah Persekutuan', [['Secupak beras (MAIWP)', 4]], 'https://www.zakat.com.my'],
    lain: ['Negeri lain', null, '']
  };
  const JADUAL = { ik: 'Isnin & Khamis', hm: 'Hujung minggu', any: 'Mana-mana hari' };
  const rm = n => 'RM' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
  const tambahHari = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const hariIni = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const thKini = () => { const h = H.hij(new Date()) || { y: 0, m: 0 }; return h.m >= 9 ? h.y : h.y - 1; };   // Ramadan terakhir yang dah bermula
  const ramC = {};
  function mulaRamadanY(y) {                    // 1 Ramadan tahun Hijri y
    if (ramC[y]) return ramC[y];
    const t = hariIni(), h = H.hij(t) || { y, m: 9, d: 1 }, anggar = Math.round((y - h.y) * 354.37 + (9 - h.m) * 29.53 + (1 - h.d));
    for (let i = 0; i <= 50; i++) for (const s of [anggar + i, anggar - i]) { const d = tambahHari(t, s), x = H.hij(d); if (x && x.y === y && x.m === 9 && x.d === 1) return (ramC[y] = d); }
    return (ramC[y] = tambahHari(t, anggar));
  }
  function gantiKira() {
    const g = gantiDoc() || {}, kini0 = thKini(), th = g.th || kini0, lewatTh = Math.max(0, kini0 - th);
    const lama = new Set(g.gs || []), baru = g.gs ? tandaGanti().filter(x => !lama.has(x)) : [];
    const pd0 = puasaDoc().d, balik = (g.gk || []).filter(x => pd0[x] !== 'Ganti').length;   // gk = tanda yang PERNAH ditolak dari baki; dibuang selepas simpan = baki naik semula (rekod Ganti lama sebelum baki diisi tak dikira)
    const kira = b => baru.filter(x => x < b).length;   // tanda Ganti baru bertarikh sebelum b
    const L0 = g.L || 0, guna = baru.length, L = L0 + (L0 ? balik : 0), C = (g.C || 0) + (L0 ? 0 : balik);
    const lewatL = Math.max(0, L - guna), kiniC = Math.max(0, C - Math.max(0, guna - L));
    const lewat = lewatL + (lewatTh ? kiniC : 0), kini = lewatTh ? 0 : kiniC, jum = lewat + kini;
    const ng = KADAR[g.ng] ? g.ng : 'sel', senarai = KADAR[ng][1];
    const br = senarai ? senarai[Math.min(g.br ?? (ng === 'sel' ? 1 : 0), senarai.length - 1)] : ['Kadar sendiri', +g.kadar || 4];
    const kadar = br[1], ganda = g.ganda !== 0;
    /* hari fidyah lewat: yang dah wajib masa simpan + setiap Ramadan yang masuk sejak itu (baki yang belum diganti pada 1 Ramadan tu) */
    let rollG = 0; for (let i = 1; i <= lewatTh; i++) rollG += Math.max(0, L + C - kira(ymd(mulaRamadanY(th + i))));
    const rollN = lewatTh ? Math.max(0, C - Math.max(0, kira(ymd(mulaRamadanY(th + 1))) - L)) : 0;
    const fl = { G: (g.flG ?? L0) + rollG, N: (g.flN ?? L0) + rollN };
    const hariFid = Math.max(0, (ganda ? fl.G : fl.N) - (g.uz || 0)) + (g.hamil || 0) + (g.tua || 0);
    const tambah = kini + (ganda ? lewat : 0);       // hari yang kena fidyah (lagi) kalau masih tinggal bila Ramadan masuk
    return { ada: !!g.gs, g, th, lewatTh, lewat, kini, jum, asal: L + C, dah: Math.max(0, Math.min(L + C, guna)), ng, br, kadar, ganda, fl,
      hariLewat: Math.max(0, (ganda ? fl.G : fl.N) - (g.uz || 0)), fidWajib: hariFid * kadar, tambah, fidTambah: tambah * kadar,
      akhir: mulaRamadanY(kini0 + 1), jd: g.jd || 'ik', hamil: g.hamil || 0, tua: g.tua || 0, uz: g.uz || 0 };
  }
  /* jadual cadangan: hari ikut pilihan dijarak sama rata dari esok hingga sehari sebelum Ramadan, simpan 4 hari di hujung kalau cukup.
     Dikira semula setiap hari, jadi tarikh yang terlepas teranjak sendiri. */
  function gantiJadual(k) {
    const pu = puasaDoc(), t = hariIni(), mula = tambahHari(t, 1), dah = Object.assign({}, pu.d, pu.r, pu.x);
    // tarikh "Akan puasa" jenis Ganti dikira dalam jadual dulu; baki selebihnya baru disebar
    const janji = Object.keys(pu.r || {}).filter(x => pu.r[x] === 'Ganti' && x > today() && pd(x) < k.akhir && bolehGanti(pd(x))).sort().slice(0, k.jum).map(pd), n = k.jum - janji.length;
    const campur = c => janji.concat(c).sort((a, b) => a - b);
    const sah = (d, jd) => { const w = d.getDay(); if (!bolehGanti(d) || dah[ymd(d)]) return false; return jd === 'ik' ? w === 1 || w === 4 : jd === 'hm' ? w === 0 || w === 6 : true; };
    const calon = (jd, simpan) => { const out = [], hujung = tambahHari(k.akhir, -1 - simpan); for (let d = mula; d <= hujung; d = tambahHari(d, 1)) if (sah(d, jd)) out.push(d); return out; };
    const sebar = c => Array.from({ length: n }, (_, i) => c[Math.floor(i * c.length / n)]);
    const hari = Math.max(1, Math.round((k.akhir - t) / 864e5));
    if (!k.jum) return { tarikh: [], status: 'siap', simpan: 0, hari };
    if (!n) return { tarikh: janji, status: 'ok', simpan: 0, hari };
    let c = calon(k.jd, 4); if (c.length >= n) return { tarikh: campur(sebar(c)), status: 'ok', simpan: janji.some(d => d >= tambahHari(k.akhir, -4)) ? 0 : 4, hari };
    c = calon(k.jd, 0); if (c.length >= n) return { tarikh: campur(sebar(c)), status: 'ok', simpan: 0, hari };
    c = calon('any', 0); if (c.length >= n) return { tarikh: campur(sebar(c)), status: 'laju', simpan: 0, hari };
    return { tarikh: campur(c), status: 'tak', simpan: 0, hari };
  }
  function gantiSet(up) {                       // ubah tetapan (jadual, kadar) tanpa sentuh baki
    DB.put('priv/' + S.uid + '/ganti', Object.assign({}, gantiDoc() || {}, up));
  }
  /* simpan baki baru. o: { L, C, th, hamil, tua, uz, jd } = baki yang dipaparkan. Hari fidyah lewat yang dah wajib dibawa ke depan;
     tambah / kurang baki lewat = tambah / kurang hari fidyah lewat. bayar: fidyah ditanda dah dibayar (kosongkan). */
  function gantiSimpan(o, bayar) {
    const k = gantiKira(), beza = o.L - k.lewat, kini = tandaGanti(), lama = new Set(k.g.gs || []), gk0 = new Set(k.g.gk || []);
    const gk = kini.filter(x => gk0.has(x) || (k.g.gs && !lama.has(x)));   // tanda yang dah ditolak dari baki (baru sejak simpan lepas + yang lama masih bertanda)
    DB.put('priv/' + S.uid + '/ganti', Object.assign({}, k.g, {
      L: o.L, C: o.C, th: o.th, hamil: o.hamil, tua: o.tua, uz: Math.min(o.uz || 0, o.L), jd: o.jd, gs: kini, gk,
      flG: bayar ? 0 : Math.max(0, (k.ada ? k.fl.G : 0) + beza), flN: bayar ? 0 : Math.max(0, (k.ada ? k.fl.N : 0) + beza)
    }));
  }
  /* Rumi ke Jawi ikut peraturan ringkas. Tak sempurna; pengguna boleh betulkan. */
  function jawi(nama) {
    const D2 = { ng: 'ڠ', ny: 'ڽ', sy: 'ش', kh: 'خ', gh: 'غ' };
    const C = { b: 'ب', c: 'چ', d: 'د', f: 'ف', g: 'ݢ', h: 'ه', j: 'ج', k: 'ک', l: 'ل', m: 'م', n: 'ن', p: 'ڤ', q: 'ق', r: 'ر', s: 'س', t: 'ت', v: 'ۏ', w: 'و', y: 'ي', z: 'ز', x: 'کس' };
    return String(nama || '').toLowerCase().split(/\s+/).filter(Boolean).map(w => {
      w = w.replace(/[^a-z]/g, ''); let out = '';
      for (let i = 0; i < w.length; i++) {
        const two = w.substr(i, 2), ch = w[i], first = i === 0, last = i === w.length - 1;
        if (D2[two]) { out += D2[two]; i++; continue; }
        if (C[ch]) { out += C[ch]; continue; }
        if (ch === 'a') out += first ? 'ا' : last ? 'ا' : '';
        else if (ch === 'i' || ch === 'e') out += first ? 'اي' : 'ي';
        else if (ch === 'o' || ch === 'u') out += first ? 'او' : 'و';
      }
      return out;
    }).join(' ');
  }
  function resize(file, max, q) {
    return new Promise((ok, no) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', q));
      };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('gambar')); };
      img.src = url;
    });
  }
  /* alamat sync berkunci dengan kod keluarga (config.js apiEnc = base64 salt16 | iv12 | ciphertext) */
  async function bukaApi(kod) {
    try {
      const b = Uint8Array.from(atob(window.JI_CONFIG.apiEnc), c => c.charCodeAt(0)), te = new TextEncoder();
      const base = await crypto.subtle.importKey('raw', te.encode('ji-api|' + kod), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b.slice(0, 16), iterations: 300000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const url = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, key, b.slice(28)));
      return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) || /^http:\/\/\[::1\]:\d+\/api$/.test(url) ? url : '';
    } catch (e) { return ''; }
  }
  const kunci = () => !DB.remote && !!window.JI_CONFIG.apiEnc;   // sync keluarga dah hidup tapi phone ni belum buka kunci
  let toastT = 0;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400); }

  /* ---------- kepingan paparan ---------- */
  const avatar = (p, cls) => `<span class="av ${cls || ''}">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : esc(String(p.name || '?').slice(0, 2))}</span>`;
  /* ---------- Recheck: doa / amalan yang perlu disemak balik (14 Dis 2026) ----------
     Tanda disimpan dalam profil penanda: prof/<uid>.rc = { <id doa>: masa }, jadi semua ahli nampak tanpa ubah Code.gs.
     Ahli buang tanda sendiri sahaja. Pentadbir buang tanda sesiapa: prof/<pentadbir>.rcOk = { <id doa>: masa }, tanda sebelum masa tu tak dikira. */
  function rcOk(id) { return Math.max(0, ...ahli().filter(p => p.admin).map(p => +(p.rcOk || {})[id] || 0)); }
  const rcSiapa = id => { const ok = rcOk(id); return ahli().filter(p => +(p.rc || {})[id] > ok).map(p => ({ uid: p._id, name: p.name, at: +p.rc[id] })).sort((a, b) => a.at - b.at); };
  const rcSenarai = () => [...new Set(ahli().flatMap(p => Object.keys(p.rc || {})))]
    .map(id => ({ id, it: lib(id), oleh: rcSiapa(id) })).filter(x => x.it && x.oleh.length)
    .sort((a, b) => b.oleh.at(-1).at - a.oleh.at(-1).at);
  const rcBoleh = oleh => isAdmin() || oleh.some(o => o.uid === S.uid);   // boleh buang dari senarai
  function rcBtn(id) {
    const on = rcSiapa(id).length > 0;
    return `<button class="rcb ${on ? 'on' : ''}" data-act="recheck" data-id="${esc(id)}" aria-pressed="${on}">${on ? '✓ ' : ''}RECHECK</button>`;
  }
  /* satu baris senarai doa / amalan: tajuk (buka), label sumber dan butang RECHECK */
  const barisDoa = (i, act, c) => `<div class="row ${c || ''}"><button class="rt" data-act="${act}" data-id="${esc(i._id)}"><span class="ttl">${esc(tajuk(i.t))}</span></button><span class="rk">${srcTag(i)}${rcBtn(i._id)}</span></div>`;
  function vRecheck() {
    const list = rcSenarai(), tgl = at => { const d = new Date(at); return d.getDate() + ' ' + H.MM[d.getMonth()].slice(0, 3); };
    return skyHead('Recheck', list.length ? list.length + ' perlu disemak balik' : 'Doa dan amalan untuk disemak balik') + (list.length
      ? `<div class="box">${list.map(x => `<div class="row"><button class="rt" data-act="lihat" data-id="${esc(x.id)}"><span class="ttl">${esc(tajuk(x.it.t))}</span><br><span class="sm">${esc(x.it.cat || 'Doa')} · ${x.oleh.map(o => esc(o.name) + ', ' + tgl(o.at)).join(' · ')}</span></button>${rcBoleh(x.oleh) ? `<button class="btn ghost mini" data-act="rcSiap" data-id="${esc(x.id)}">${isAdmin() ? 'Dah semak' : 'Buang'}</button>` : ''}</div>`).join('')}</div>`
      : '<p class="empty">Belum ada. Tekan RECHECK pada mana-mana doa atau amalan untuk masukkan ke sini.</p>');
  }
  const srcTag = it => { const s = SRC[it.src] || SRC.umum; return s[0] ? `<span class="tag ${s[1]}">${s[0]}</span>` : ''; };
  /* kad bergilir: leret (scroll snap) ikut turutan yang dipilih; titik kecil sahaja sebagai penunjuk. Kedudukan diingat semasa skrin dilukis semula. */
  /* Susun kad (14 Dis 2026, Mira): SATU tempat untuk tukar susunan, tambah dan buang kad. Terus dalam halaman, ayat penuh nampak, setiap ubahan terus disimpan. */
  function susunKad(it) {
    const ks = kadDari(it), calon = DB.list('cad/').sort((a, b) => (a.at || 0) - (b.at || 0)).map(c => Object.assign(c, { cad: 1 })).concat(gbLulus());
    const isi = k => { const q = qText(k) || {}, ar = k.ar || (q.ar || '').replace(/<[^>]*>/g, ''); return `<span class="ttl">${esc(tajuk(k.t))}</span>${ar ? `<div class="sk-ar" dir="rtl" lang="ar">${esc(ar)}</div>` : ''}<div class="sk-ru">${esc(k.rumi || q.ru || '')}</div>`; };
    return `<p class="sm">Tukar nombor atau tekan anak panah. Semua terus disimpan.</p>
      ${ks.map((k, n) => `<div class="sk ${S.susunKad === k._id ? 'kini' : ''}" id="sk-${esc(k._id)}"><div class="sk-a"><select class="gb-n on" data-sk="${esc(k._id)}" aria-label="Nombor kad">${ks.map((_, m) => `<option value="${m}"${m === n ? ' selected' : ''}>${m + 1}</option>`).join('')}</select>
        <button class="btn ghost" data-act="skGerak" data-id="${esc(k._id)}" data-d="-1" aria-label="Naik"${n ? '' : ' disabled'}>↑</button><button class="btn ghost" data-act="skGerak" data-id="${esc(k._id)}" data-d="1" aria-label="Turun"${n < ks.length - 1 ? '' : ' disabled'}>↓</button><span class="grow"></span>
        <button class="lnk" data-act="form" data-id="${esc(k._id)}">Edit</button><button class="lnk sk-x" data-act="padam" data-id="${esc(k._id)}">Padam</button></div>${isi(k)}</div>`).join('')}
      <span class="lbl">Tambah kad${calon.length ? ` (${calon.length})` : ''}</span>
      ${calon.map(k => `<div class="sk">${isi(k)}<span class="sm">${k.cad ? 'Menunggu lulus, terus lulus bila dimasukkan' : 'Dah lulus'}</span><button class="btn" data-act="skMasuk" data-id="${esc(k._id)}">+ Masukkan</button></div>`).join('') || '<p class="sm">Tiada kad baru. Hantar gambar doa ke Telegram, nanti ia keluar di sini.</p>'}
      <div class="btns"><button class="btn" data-act="susun" data-id="">Siap</button><button class="btn ghost" data-act="pisah" data-id="${esc(it._id)}">Pisahkan semua kad</button></div>`;
  }
  const susunKe = (gid, id) => { S.susun = gid; S.susunKad = id; S.doaCat = 'Semua'; S.cari = ''; S.open = gid; render(); requestAnimationFrame(() => document.getElementById(id ? 'sk-' + id : 'doa-' + gid)?.scrollIntoView({ block: id ? 'center' : 'start' })); };
  function kadMasuk(id, gid) {        // kad menunggu / dah lulus masuk hujung doa gabungan
    const g = lib(gid), c = DB.get('cad/' + id); if (!isAdmin() || !g || !g.kad || !(c || lib(id))) return;
    if (c) { DB.put('lib/' + id, Object.assign(bersihCad(c), { dlm: gid })); DB.del('cad/' + id); } else DB.merge('lib/' + id, { dlm: gid });
    DB.merge('lib/' + gid, { kad: kadDari(g).map(k => k._id).filter(x => x !== id).concat(id) });
    if (gab().no[id]) { delete gab().no[id]; DB.ls.set('gabNo', gab().no); }
    susunKe(gid, id); toast('Masuk sebagai kad terakhir. Tukar nombornya kalau perlu.');
  }
  function kadPindah(id, ke) {
    const gid = (lib(id) || {}).dlm, g = gid && lib(gid); if (!isAdmin() || !g || !g.kad) return;
    const ids = kadDari(g).map(k => k._id).filter(x => x !== id); ids.splice(Math.max(0, Math.min(ke, ids.length)), 0, id);
    DB.merge('lib/' + gid, { kad: ids }); susunKe(gid, id);
  }
  function gabungan(it) {
    if (S.susun === it._id && isAdmin()) return susunKad(it);
    const ks = kadDari(it), kini = Math.min(S.kad[it._id] || 0, ks.length - 1);
    return `<div class="kad-g" data-kad="${esc(it._id)}" tabindex="0" role="group" aria-label="${ks.length} kad, leret ke kiri untuk kad seterusnya">${ks.map((k, n) => `<div class="kad-s" aria-label="Kad ${n + 1} dari ${ks.length}"><div class="kad-no" aria-hidden="true"><b>${n + 1}</b> / ${ks.length}</div>${bacaan(k)}${isAdmin() ? `<button class="lnk kad-e" data-act="form" data-id="${esc(k._id)}">Edit kad ini</button>` : ''}</div>`).join('')}</div>
      <div class="kad-t" aria-hidden="true">${ks.map((k, n) => `<i class="${n === kini ? 'on' : ''}"></i>`).join('')}</div>`;
  }
  function bacaan(it) {
    let h = '';
    if (it.kad) return gabungan(it);
    if (it.nota) h += `<div class="nota">${esc(it.nota)}</div>`;
    if (it.surah) return h + surahBacaan(+it.surah) + (it.ref ? `<div class="sm">${esc(it.ref)}</div>` : '');
    const qt = qText(it), rumi = it.rumi || (qt && qt.ru), bm = it.bm || (qt && qt.bm), en = it.en || (qt && qt.en);
    if (qt) h += `<div class="arab">${qt.ar}</div>`;
    else if (it.ar) h += `<div class="arab">${esc(it.ar)}</div>`;
    else if (it.img) h += /^i:/.test(it.img) ? `<img class="arimg" data-img="${esc(it.img.slice(2))}" alt="Ayat Arab">` : `<img class="arimg" src="${esc(it.img)}" alt="Ayat Arab">`;
    else if (it.q) h += '<div class="sm">Memuatkan ayat…</div>';
    if (rumi) h += `<div class="rumi besar">${esc(rumi)}</div>`;
    h += terjBox(bm, en);
    if (it.ref) h += `<div class="sm">${esc(it.ref)}</div>`;
    if (it.asal) h += `<button class="btn ghost mini asal-b" data-act="asal" data-id="${esc(it.asal)}">Lihat gambar asal</button>`;
    return h;
  }
  const head = (t, s, right) => `<div class="ph-head"><div>${s ? `<div class="s">${esc(s)}</div>` : ''}<div class="t">${esc(t)}</div></div>${right || ''}</div>`;
  const modeBtn = () => `<button class="mode" data-act="mode" aria-label="Tukar ke mod ${mode() === 'gelap' ? 'cerah' : 'gelap'}"><svg class="ic"><use href="#i-mode"/></svg></button>`;
  const skyHead = (t, s, right = modeBtn()) => `<header class="sky sky-head">${skyArt}${head(t, s, right)}</header>`;
  /* Murajaah (js/murajaah.js): segmen ke-4 tab Hafalan + kad Home */
  const MJ = window.JIMurajaah({ DB, S, esc, render: () => render(), openSheet: (n, o) => openSheet(n, o), closeSheet: () => closeSheet(), toast: m => toast(m), today, ymd, head, avatar });
  /* Mod Kanak-kanak (js/anak.js): kotak Anak saya dalam Keluarga */
  const AK = window.JIAnak({ DB, S, esc, render: () => render(), openSheet: (n, o) => openSheet(n, o), closeSheet: () => closeSheet(), toast: m => toast(m), today, ymd }, MJ);
  const opts = (arr, cur) => arr.map(o => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
  const field = (id, label, inner) => `<div class="field"><label for="${id}">${label}</label>${inner}</div>`;

  /* ---------- pintu masuk: kod keluarga, pilih profil, daftar ---------- */
  function vGate() {
    const profs = ahli();
    const top = '<div class="hero"><span class="lbl">Jurnal ibadah keluarga</span><span class="bk">Journal<br>Ibadah</span><span class="rule"></span></div>'
      + (DB.remote || kunci() ? '' : '<p class="sm" style="text-align:center">Mod cuba: data disimpan dalam phone ni sahaja dan akan bermula semula bila sync keluarga dihidupkan.</p>');
    if (S.gate === 'kod') {
      const baru = !DB.remote && !kunci() && !DB.get('meta/kod');
      return top + `<div class="box gate">${field('g-kod', 'Kod keluarga', '<input id="g-kod" autocomplete="off" autocapitalize="characters">')}
        <p class="sm">${baru ? 'Kau orang pertama. Tetapkan satu kod yang akan dikongsi dengan keluarga.' : 'Masukkan kod yang dikongsi dalam keluarga.'}</p>
        <button class="btn wide" data-act="gKod">Teruskan</button></div>`;
    }
    if (S.gate === 'pilih') {
      return top + `<div class="box"><span class="lbl">Siapa kau?</span>${profs.map(p => `<button class="row" data-act="gPilih" data-u="${esc(p._id)}">${avatar(p)}<span class="grow ttl">${esc(p.name)}</span><span class="go">›</span></button>`).join('') || '<p class="sm">Belum ada profil.</p>'}</div>
        <button class="btn wide" data-act="gBaru">Daftar profil baru</button>`;
    }
    if (S.gate === 'pin') {
      const p = DB.get('prof/' + S.gateUid) || {};
      return top + `<div class="box gate"><div class="row">${avatar(p)}<span class="grow ttl">${esc(p.name)}</span></div>${field('g-pin', 'PIN 4 angka', '<input id="g-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">')}
        <button class="btn wide" data-act="gPin">Masuk</button><button class="btn ghost wide" data-act="gBalik">Bukan aku</button></div>`;
    }
    return top + profForm(null);
  }
  function profForm(p) {
    const e = p || {};
    return `<div class="box">
      <button class="av big" data-act="pickPhoto" id="pf-prev">${S.photo || e.photo ? `<img src="${esc(S.photo || e.photo)}" alt="">` : '+ Gambar'}</button>
      <input type="file" id="pf-file" accept="image/*" hidden>
      ${field('pf-name', 'Nama panggilan', `<input id="pf-name" value="${esc(e.name || '')}" autocomplete="off">`)}
      ${field('pf-jawi', 'Nama Jawi (dijana sendiri, betulkan kalau salah)', `<input id="pf-jawi" class="jawi-in" value="${esc(e.jawi || '')}" autocomplete="off">`)}
      ${field('pf-rel', 'Hubungan', `<input id="pf-rel" value="${esc(e.rel || '')}" placeholder="cth: adik Mira" autocomplete="off">`)}
      ${field('pf-bio', 'Biodata ringkas', `<textarea id="pf-bio">${esc(e.bio || '')}</textarea>`)}
      ${p ? '' : field('pf-pin', 'PIN 4 angka (pilih sendiri)', '<input id="pf-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">')}
      <button class="btn wide" data-act="${p ? 'pfSave' : 'gDaftar'}">${p ? 'Simpan' : 'Daftar'}</button>
      ${p ? '<button class="btn ghost wide" data-act="keluar">Keluar dari profil ni</button>' : (ahli().length ? '<button class="btn ghost wide" data-act="gBalik">Kembali</button>' : '')}
    </div>`;
  }

  /* baris bawah togol puasa di Home: baki ganti + jalan pintas ke tab Puasa */
  function homeGanti() {
    const k = gantiKira(), j = k.jum ? gantiJadual(k) : null, nx = j && j.tarikh[0], siap = k.ada && k.asal > 0;   // "siap" hanya kalau memang pernah ada baki
    const kiri = k.jum ? `<span class="c num">${k.jum}</span><span class="grow">hari belum ganti<br><span class="sm">${j.hari} hari ke Ramadan${nx ? ' · seterusnya ' + H.DD[nx.getDay()] + ' ' + nx.getDate() + ' ' + H.MM[nx.getMonth()].slice(0, 3) : ''}</span></span>`
      : `<span class="grow">${siap ? 'Ganti siap ✓' : 'Puasa ganti dan fidyah'}<br><span class="sm">${siap ? 'Tiada puasa belum ganti' : k.ada ? 'Tiada baki ganti' : 'Rekod baki dan jadual ganti'}</span></span>`;
    return `<button class="gw-p" data-act="tab" data-t="puasa">${kiri}<b class="go2">Tab Puasa ›</b></button>`;
  }

  /* Notis Home yang boleh ditutup (✕, diingat dalam phone `DB.ls` ni-<id>); hilang sendiri selepas tarikh `hingga`. */
  const NOTIS = [{ id: 'rejab1448', hingga: '2026-12-11', tajuk: 'Tiga Waktu Mustajab Minggu Ini', isi: [
    ['Malam 1 Rejab', 'Khamis, 10 Disember, selepas Maghrib. Menurut Imam al-Syafie RA, malam pertama Rejab termasuk dalam lima malam yang mustajab untuk berdoa.'],
    ['Hari Jumaat, 1 Rejab 1448H', 'Jumaat ialah penghulu segala hari (Sayyidul Ayyam). Satu waktu mustajab tersembunyi pada siang Jumaat; menurut sebahagian ulama, ia ialah satu jam terakhir sebelum Maghrib.'],
    ['Selepas Asar hingga Maghrib', 'Waktu ini juga antara waktu yang mustajab untuk berdoa pada hari Jumaat.']] }];
  function homeNotis() {
    const t = today();
    return NOTIS.filter(n => t <= n.hingga && !DB.ls.get('ni-' + n.id, 0)).map(n => `<div class="box notis"><button class="nx" data-act="notisTutup" data-id="${n.id}" aria-label="Tutup notis">✕</button><h3>${esc(n.tajuk)}</h3>${n.isi.map(r => `<p><b>${esc(r[0])}</b><br>${esc(r[1])}</p>`).join('')}</div>`).join('');
  }

  /* Notis dalam garis masa Hari Aku, antara Maghrib dan Isyak: malam 1 Rejab 1448 sahaja (10 Dis hingga Subuh 11 Dis 2026). */
  function tlNotis() {
    const t = today();
    if (!(t === '2026-12-10' || (t === '2026-12-11' && new Date().getHours() < 6))) return '';
    return '<div class="tr tn"><span class="tm"></span><span class="ln"></span><div class="tnb"><b>Malam 1 Rejab: malam mustajab berdoa</b><span>Selepas Maghrib malam ini. Tekan gambar untuk besarkan.</span><div class="tng">' +
      [1, 2].map(n => `<button data-act="rejabGambar" aria-label="List doa bahagian ${n}"><img src="img/rejab-${n}.jpg" alt="List doa Malam 1 Rejab bahagian ${n}"></button>`).join('') +
      '</div><button class="lnk" data-act="lihat" data-id="d-malam-rejab">Baca sebagai teks ›</button></div></div>';
  }

  /* ---------- Home ---------- */
  function vHome() {
    const p = me(), now = new Date(), h = H.hij(now), e = H.ev(h), tk = tickDoc().k, pu = !!puasaDoc().d[today()], akan = !!(puasaDoc().r || {})[today()];
    let isl;
    if (e) isl = `<b>${esc(e[0])}</b>${esc(e[1])}`;
    else {
      const nx = H.akanDatang(now, 1)[0], sn = H.sunat(now, h);
      isl = (sn ? `<b>Sunat puasa hari ini</b>${sn === 'Hari putih' ? 'Hari putih, 13 hingga 15 setiap bulan Hijri.' : 'Hari ' + sn + '.'} ` : '') +
        (nx ? `${sn ? '<br>' : '<b>Seterusnya: ' + esc(nx.nama) + '</b>'}${sn ? 'Seterusnya: ' + esc(nx.nama) + ', ' : ''}${nx.date.getDate()} ${H.MM[nx.date.getMonth()]} (${nx.lagi} hari lagi).` : '');
    }
    let tl = '';
    SLOTS.forEach(sl => {
      const rows = slotRows(S.uid, sl[0], true), boleh = rows.some(r => r.id && hasBacaan(lib(r.id)));
      tl += `<div class="tr sl"><span class="tm">${sl[0] === 'tmalam' ? '12:00 pg' : ''}</span><span class="ln"></span><span class="ttl">${sl[1]}</span>${boleh ? `<button class="rd" data-act="baca" data-s="${sl[0]}">Baca semua ›</button>` : '<span></span>'}</div>`;
      rows.forEach(r => {
        tl += `<div class="tr ${r.fz ? 'fz ' : ''}${tk[r.k] ? 'dn' : ''}"><span class="tm">${fmtTm(r.tm)}</span><span class="ln"></span>` +
          (r.fz ? `<span class="ttl">${esc(r.t)}</span>` : `<button class="ttl nm" data-act="entry" data-k="${esc(r.k)}">${esc(entryTitle(r))}</button>`) +
          `<button class="ck ${tk[r.k] ? 'on' : ''}" data-act="tick" data-k="${esc(r.k)}" aria-label="Tanda dah buat">${tk[r.k] ? '✓' : ''}</button></div>`;
        if (r.k === 'f-maghrib') tl += tlNotis();
      });
    });
    /* cover "Malam emas padat" (option C, Mira pilih 3 Dis 2026): gambar kiri, tajuk tengah, nama Jawi kanan; salam Jawi antara dua garis emas; kad tarikh kaca emas */
    return `<div class="cover">
      <div class="hero sky">${skyArt}<div class="idn"><button data-act="profil" aria-label="Profil">${avatar(p, 'pf')}</button><span class="bk">Journal Ibadah</span><span class="jnama">${esc(p.jawi || p.name || '')}</span>${modeBtn()}</div>
        <span class="salam"><span>السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ</span></span></div>
      <div class="day"><span class="l">${H.fmtM(now)}</span><span class="h">${esc(H.fmtH(h))}</span>
        ${isl ? `<span class="isl">${isl}</span>` : ''}
        <div class="glass gw${pu ? ' pu-on' : ''}"><button class="gw-t" data-act="puasaHari">${pu ? '<span class="grow"><span class="ber">BERPUASA</span></span>' : `<span class="grow"><b>Puasa hari ini</b><br>${akan ? 'Dah dirancang. Tekan bila kau berpuasa' : 'Tekan kalau kau berpuasa'}</span>`}<span class="tog ${pu ? 'on' : ''}"></span></button>${homeGanti()}</div></div></div>
      ${homeNotis()}
      <div class="box"><div class="row" style="min-height:0"><span class="lbl grow">Hari aku</span><button class="btn ghost" data-act="addCustom">+ Amalan</button></div>
        <div class="tl">${tl}</div>${zonNota()}</div>` + (() => {
        const pos = (DB.get('priv/' + S.uid + '/haf') || {}).pos; if (!pos) return '';
        return `<div class="box"><span class="lbl">Sambung hafalan</span><div class="row" style="min-height:0"><span class="grow ttl">${esc(rakItem(pos.k).t)}, ayat ${pos.no}</span><button class="btn" data-act="hafOpen" data-k="${esc(pos.k)}">Sambung</button></div></div>`;
      })() + MJ.home();
  }

  /* ---------- Amalan (cadangan ikut waktu) ---------- */
  function vAmal() {
    const mine = new Set((me().tl || []).map(e => e.id).filter(Boolean)), all = libAll();
    let tl = '';
    SLOT_AMALAN.forEach(sk => {
      const its = all.filter(i => i.slot === sk);
      tl += `<div class="tr sl"><span class="tm"></span><span class="ln"></span><span class="ttl">${slotName(sk)}</span><span></span></div>`;
      tl += its.map(i => `<div class="tr ${mine.has(i._id) ? 'dn' : ''}"><span class="tm"></span><span class="ln"></span><button class="ttl nm" data-act="lihat" data-id="${esc(i._id)}">${esc(tajuk(i.t))}</button>` +
        (mine.has(i._id) ? '<span class="add on">✓</span>' : `<button class="add" data-act="addLib" data-id="${esc(i._id)}" aria-label="Tambah ke garis masa">+</button>`) + '</div>').join('') ||
        '<div class="tr"><span class="tm"></span><span class="ln"></span><span class="sm">Belum ada cadangan</span><span></span></div>';
    });
    const amal = all.filter(i => i.cat === 'Amalan');
    const kumpOf = x => KUMP.includes(x.kump) ? x.kump : 'Lain-lain';
    const senarai = amal.length ? `<div class="box"><span class="lbl">Senarai amalan</span>${KUMP.map(k => {
      const isi = amal.filter(x => kumpOf(x) === k); if (!isi.length) return '';
      const on = S.kump === k;
      return `<button class="row kp ${on ? 'on' : ''}" data-act="kump" data-c="${esc(k)}" aria-expanded="${on}"><span class="grow ttl">${esc(k)}</span><span class="sm num">${isi.length}</span><span class="kv">${on ? '▾' : '›'}</span></button>` +
        (on ? isi.map(i => barisDoa(i, 'lihat', 'anak')).join('') : '');
    }).join('')}</div>` : '';
    return skyHead('Amalan', 'Amalan dan cadangan ikut waktu') + senarai + `<span class="lbl" style="padding:0 4px">Cadangan ikut waktu</span><div class="box"><div class="tl">${tl}</div></div>`;
  }

  /* ---------- Doa (termasuk Niat dan peti lulus) ---------- */
  /* carian (14 Dis 2026): semua kategori termasuk Niat; tajuk dulu, kemudian rumi / maksud / nota / rujukan / Arab (tanpa baris) */
  const ringkas = s => String(s || '').normalize('NFD').replace(/[\p{M}'’‘ʿʾ`]/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').toLowerCase().trim();
  function cariDoa() {
    const kata = ringkas(S.cari).split(' ').filter(Boolean); if (!kata.length) return null;
    const kena = h => kata.every(k => h.includes(k)), tj = [], isi = [];
    libAll().filter(i => !i.zikir && i.cat !== 'Amalan').forEach(i => {
      const q = qText(i) || {}, anak = kadDari(i).map(k => { const w = qText(k) || {}; return [k.t, k.rumi, k.bm, k.en, k.nota, k.ar, k.ref, w.ru, w.bm, w.en, (w.ar || '').replace(/<[^>]*>/g, '')].join(' '); }).join(' ');
      if (kena(ringkas(i.t))) tj.push(i);
      else if (kena(ringkas([i.t, i.cat, i.sub, i.ref, i.rumi, i.bm, i.en, i.nota, i.ar, q.ru, q.bm, q.en, (q.ar || '').replace(/<[^>]*>/g, ''), anak].join(' ')))) isi.push(i);
    });
    return { tj, isi };
  }
  function vDoa() {
    const buka = !!S.open && doaList().some(i => i._id === S.open);
    return doaAtas(buka) + (buka ? '' : `<div class="cari"><svg class="ic" aria-hidden="true"><use href="#i-cari"/></svg><input id="d-cari" type="search" enterkeyhint="search" autocomplete="off" placeholder="Cari doa…" aria-label="Cari doa" value="${esc(S.cari)}"><button id="d-padam" data-act="cariPadam" aria-label="Padam carian" ${S.cari ? '' : 'hidden'}>✕</button></div>`) +
      `<div id="doa-isi">${doaIsi()}</div>`;
  }
  // tab Doa: doa sahaja (zikir dalam tab Zikir, amalan dalam tab Amalan)
  function doaList() {
    const c = cariDoa(); if (c) return c.tj.concat(c.isi);
    if (TAG_DOA.some(t => t[0] === S.doaCat)) return libAll().filter(i => !i.zikir && (i.tag || []).includes(S.doaCat));
    let list = libAll().filter(i => !i.zikir && i.cat !== 'Amalan' && (S.doaCat === 'Semua' ? i.cat !== 'Niat' : i.cat === S.doaCat));
    if (S.doaCat === 'Niat') list = list.filter(i => (i.sub || NIAT_SUB[0]) === S.niatSub);
    if (S.doaCat === 'Semua') list = list.slice().sort((a, b) => DOA_CATS.indexOf(a.cat) - DOA_CATS.indexOf(b.cat));   // sort stabil: susunan dalam kategori kekal
    return list;
  }
  /* butang tag di bawah doa: pentadbir tekan untuk hidup / mati (p = 'lib' atau 'cad'); ahli lain nampak tag yang hidup sahaja */
  const tagBtn = (i, p) => {
    const on = i.tag || [];
    if (!isAdmin()) return TAG_DOA.filter(t => on.includes(t[0])).map(t => `<span class="tag">${t[1]}</span>`).join('');
    return `<div class="dtags"><span class="lbl">Tag</span>${TAG_DOA.map(t => `<button class="dtag ${on.includes(t[0]) ? 'on' : ''}" data-act="dtag" data-p="${p}/${esc(i._id)}" data-t="${t[0]}" aria-pressed="${on.includes(t[0])}">${on.includes(t[0]) ? '✓ ' : ''}${t[1]}</button>`).join('')}</div>`;
  };
  /* doa dari Telegram (doa_auto.py Mac mini): `dari` + `semak` hanya untuk kotak Menunggu lulus, tak ikut masuk senarai doa */
  const bersihCad = c => { const d = Object.assign({}, c); delete d.semak; delete d.dari; return d; };
  /* doa yang baru masuk senarai (digabung / diluluskan / ditambah < 24 jam): disenarai di atas sekali dengan tanda BARU */
  const doaBaru = () => libAll().filter(i => !i.zikir && !SEED[i._id] && (i.at || 0) > Date.now() - 864e5).sort((a, b) => (b.at || 0) - (a.at || 0));
  function kotakBaru() {
    const l = doaBaru().slice(0, 8);
    return l.length ? `<div class="box baru-l"><span class="lbl">Doa baru</span>${l.map(i => `<button class="baru-b" data-act="keDoa" data-id="${esc(i._id)}"><span class="baru">BARU</span><span class="grow">${esc(tajuk(i.t))}${i.kad ? `<br><span class="sm">${i.kad.length} kad digabung, swipe</span>` : ''}</span><span class="go">›</span></button>`).join('')}</div>` : '';
  }
  function doaAtas(buka) {
    const adm = isAdmin(), cad = DB.list('cad/').sort((a, b) => (a.at || 0) - (b.at || 0));
    const dg = adm ? libAll().filter(i => i.kad) : [];
    const baru = adm ? cadBaru(cad) : new Set();
    const inbox = adm && cad.length ? `<div class="box"><span class="lbl">Menunggu lulus (${cad.length})</span>${cad.length > 1 ? `<p class="sm">Nak jadikan satu doa: pilih nombor pada setiap kad, kemudian tekan Gabung di bawah.</p><button class="btn ghost wide" data-act="gbIsi">Isi nombor 1 hingga ${cad.length} ikut turutan</button>` : ''}${baru.size ? `<div class="baru-l"><span class="lbl">Kad baru (${baru.size}), tekan untuk pergi</span>${cad.filter(c => baru.has(c._id)).map(c => `<button class="baru-b" data-act="keKad" data-id="${esc(c._id)}"><span class="baru">BARU</span><span>${esc(tajuk(c.t))}</span></button>`).join('')}</div>` : ''}${cad.map(c => `<div class="row" style="align-items:flex-start;flex-direction:column;gap:6px">
        <div class="kad-atas" id="kad-${esc(c._id)}">${gbKotak(c._id)}${baru.has(c._id) ? '<span class="baru">BARU</span>' : ''}</div><span class="ttl">${esc(tajuk(c.t))}</span><span class="sm">Dari ${esc(c.dari ? c.dari + ' (Telegram)' : (DB.get('prof/' + c.by) || {}).name || 'ahli')} · ${esc(c.cat || '')}</span>${c.semak ? `<div class="nota"><b>Semak:</b> ${esc(c.semak)}</div>` : ''}${bacaan(c)}
        <div class="btns"><button class="btn" data-act="lulus" data-id="${esc(c._id)}">Lulus</button><button class="btn ghost" data-act="form" data-cad="${esc(c._id)}">Betulkan</button><button class="btn warn" data-act="tolak" data-id="${esc(c._id)}">Tolak</button></div>${dg.length ? `<select class="sk-ke" data-masuk="${esc(c._id)}" aria-label="Masukkan ke doa gabungan"><option value="">Masukkan ke doa gabungan…</option>${dg.map(g => `<option value="${esc(g._id)}">${esc(tajuk(g.t))} (${g.kad.length} kad)</option>`).join('')}</select>` : ''}${tagBtn(c, 'cad')}</div>`).join('')}</div>` : '';
    const mineCad = !adm ? cad.filter(c => c.by === S.uid) : [];
    const lama = adm && !DB.ls.get('lamaTutup', 0) ? DB.lama() : [];
    const lamaBox = lama.length ? `<div class="box"><span class="lbl">Doa lama dalam phone ni (${lama.length})</span>
        <p class="sm" style="overflow-wrap:anywhere">Doa yang kau tambah sebelum sync keluarga hidup: ${lama.slice(0, 5).map(i => esc(tajuk(i.t))).join(', ')}${lama.length > 5 ? ', …' : ''}</p>
        <div class="btns"><button class="btn" data-act="lamaMasuk">Bawa masuk ${lama.length} doa</button><button class="btn ghost" data-act="lamaTutup">Abaikan</button></div></div>` : '';
    const kanan = buka ? '<button class="btn ghost" data-act="tutupDoa">‹ Kembali</button>'
      : `<button class="btn ghost" data-act="form">${adm ? '+ Tambah' : 'Cadang doa'}</button>`;
    const atas = buka ? '<div class="lekat">' + head('Doa', '', kanan) + '</div>' :
      skyHead('Doa', 'Doa harian dan niat', '<div class="btns">' + kanan + modeBtn() + '</div>');
    const dl = adm && !buka ? gbLulus() : [];
    const gb = dl.length ? `<button class="btn ghost wide" data-act="gbLulus" aria-expanded="${S.gbLulus}">${S.gbLulus ? 'Tutup' : 'Gabung'} doa yang dah lulus (${dl.length})</button>` + (S.gbLulus ? `<div class="box"><span class="lbl">Dah lulus, belum digabung</span>${dl.map(i => `<div class="row" style="align-items:flex-start;flex-direction:column;gap:6px">${gbKotak(i._id)}<span class="ttl">${esc(tajuk(i.t))}</span>${bacaan(i)}</div>`).join('')}</div>` : '') : '';
    return atas + lamaBox + (buka ? '' : kotakBaru()) + inbox + gb +
      (mineCad.length ? `<p class="sm">${mineCad.length} cadangan kau sedang menunggu kelulusan.</p>` : '');
  }
  function doaIsi() {
    const adm = isAdmin(), c = cariDoa(), list = doaList();
    const label = (i, n) => c ? (!n && c.tj.length ? 'Tajuk' : n === c.tj.length ? 'Dalam bacaan dan maksud' : '') : S.doaCat === 'Semua' && (!n || list[n - 1].cat !== i.cat) ? i.cat || 'Lain-lain' : '';
    const tajukKump = (i, n) => { const l = label(i, n); return l ? `<span class="lbl kc">${esc(l)}</span>` : ''; };
    return (c ? `<p class="sm" role="status">${list.length ? list.length + ' doa dijumpai' : ''}</p>` : `<div class="menu">${['Semua'].concat(DOA_CATS).map(c => [c, c]).concat(TAG_DOA).map(c => `<button class="${c[0] === S.doaCat ? 'on' : ''}" data-act="cat" data-c="${c[0]}">${c[1]}</button>`).join('')}</div>`) +
      (!c && S.doaCat === 'Niat' ? `<div class="seg">${NIAT_SUB.map(n => `<button class="${n === S.niatSub ? 'on' : ''}" data-act="nsub" data-c="${n}">${n}</button>`).join('')}</div>` : '') +
      (list.length ? `<div class="box">${list.map((i, n) => tajukKump(i, n) + (S.open === i._id ? `<div class="row doa-buka" id="doa-${esc(i._id)}" style="flex-direction:column;align-items:stretch;gap:8px">
          ${barisDoa(i, 'open')}${adm && !i.kad ? gbKotak(i._id) : ''}${bacaan(i)}
          <div class="btns"><button class="btn" data-act="addLib" data-id="${esc(i._id)}">+ Dashboard aku</button>${adm ? `${i.kad && S.susun !== i._id ? `<button class="btn ghost" data-act="susun" data-id="${esc(i._id)}">Susun kad</button>` : ''}<button class="btn ghost" data-act="form" data-id="${esc(i._id)}">${i.kad ? 'Tukar tajuk' : 'Edit'}</button><button class="btn warn" data-act="padam" data-id="${esc(i._id)}">${i.kad ? 'Padam semua' : 'Padam'}</button>` : ''}</div>${tagBtn(i, 'lib')}</div>`
        : barisDoa(i, 'open'))).join('')}</div>`
        : `<p class="empty">${c ? 'Tiada doa untuk “' + esc(S.cari.trim()) + '”. Cuba satu perkataan sahaja. Amalan dan zikir ada dalam tab masing-masing.' : 'Belum ada dalam kategori ni.'}</p>`);
  }
  function doaForm(o) {
    const e = o.item || {}, adm = isAdmin(), ind = o.id && e.dlm && lib(e.dlm), ks = ind && ind.kad ? kadDari(ind) : [], no = ks.findIndex(k => k._id === o.id) + 1;   // no = nombor kad dalam doa gabungan
    S.formImg = e.img || '';
    return `<div class="in">${head(no ? `Edit kad ${no} / ${ks.length}` : o.item ? 'Edit doa' : adm ? 'Tambah doa' : 'Cadang doa', adm ? '' : 'Keluar lepas Mira luluskan')}
      ${field('f-t', 'Tajuk', `<input id="f-t" value="${esc(e.t || '')}">`)}
      ${field('f-cat', 'Kategori', `<select id="f-cat">${opts(CATS, e.cat || 'Harian')}</select>`)}
      ${field('f-sub', 'Jenis niat (kalau kategori Niat)', `<select id="f-sub">${opts(NIAT_SUB, e.sub || NIAT_SUB[0])}</select>`)}
      ${field('f-slot', 'Waktu dicadangkan', `<select id="f-slot">${opts([['', 'Tiada waktu khusus']].concat(SLOT_AMALAN.map(s => [s, slotName(s)])), e.slot || '')}</select>`)}
      ${e.kad ? '<p class="sm">Isi setiap kad diubah dengan "Edit kad ini" di bawah kad tu.</p>' : ''}<div class="f-isi"${e.kad ? ' hidden' : ''}>
      ${field('f-src', 'Sumber', `<select id="f-src">${opts([['kongsi', 'Amalan dikongsi (social media)'], ['quran', 'Al-Quran'], ['hadis', 'Hadis'], ['umum', 'Tiada label']], e.src || 'kongsi')}</select>`)}
      ${field('f-ref', 'Rujukan (surah, ayat atau perawi)', `<input id="f-ref" value="${esc(e.ref || '')}">`)}
      <div class="field"><label>Gambar ayat Arab (screenshot, dipotong)</label><button class="btn ghost" data-act="pickImg" style="align-self:flex-start">${e.img ? 'Tukar gambar' : 'Pilih gambar'}</button><input type="file" id="f-file" accept="image/*" hidden><div id="f-prev">${e.img ? (/^i:/.test(e.img) ? `<img class="arimg" data-img="${esc(e.img.slice(2))}" alt="">` : `<img class="arimg" src="${esc(e.img)}" alt="">`) : ''}</div></div>
      ${field('f-nota', 'Nota / cara amal', `<textarea id="f-nota">${esc(e.nota || '')}</textarea>`)}
      ${field('f-rumi', 'Rumi', `<textarea id="f-rumi">${esc(e.rumi || '')}</textarea>`)}
      ${field('f-bm', 'Maksud BM', `<textarea id="f-bm">${esc(e.bm || '')}</textarea>`)}
      ${field('f-en', 'Maksud EN', `<textarea id="f-en">${esc(e.en || '')}</textarea>`)}</div>
      <button class="btn wide" data-act="formSave" data-id="${esc(o.id || '')}" data-cad="${esc(o.cad || '')}">${adm ? 'Simpan' : 'Hantar cadangan'}</button>
      ${adm && o.id ? `<button class="btn warn wide" data-act="padam" data-id="${esc(o.id)}">${no ? 'Padam kad ini' : 'Padam doa ini'}</button>` : ''}
      <button class="btn ghost wide" data-act="tutup">Batal</button></div>`;
  }

  /* ---------- Keluarga ---------- */
  function vFam() {
    const profs = ahli(), hy = (H.hij(new Date()) || {}).y;
    const pn = p => (p.hy === hy ? Number(p.puasaN) || 0 : 0);
    if (S.fam) {
      const p = DB.get('prof/' + S.fam); if (!p) { S.fam = ''; return vFam(); }
      let tl = '';
      SLOTS.forEach(sl => {
        const rows = slotRows(S.fam, sl[0], false); if (!rows.length) return;
        tl += `<div class="tr sl"><span class="tm"></span><span class="ln"></span><span class="ttl">${sl[1]}</span><span></span></div>` +
          rows.map(r => `<button class="tr" data-act="famEntry" data-k="${esc(r.k)}"><span class="tm">${esc(fmtTm(r.tm))}</span><span class="ln"></span><span class="ttl nm">${esc(entryTitle(r))}</span><span class="go">›</span></button>`).join('');
      });
      return head(p.name, p.rel || '', '<button class="btn ghost" data-act="famBack">‹ Semua</button>') +
        `<div class="box"><div class="row" style="min-height:0">${avatar(p, 'pf')}<span class="grow"><span class="ttl">${esc(p.name)}</span><br><span class="sm">${esc(p.bio || '')}</span></span></div>
          <div class="pz"><span class="c num">${pn(p)}</span><span class="grow sm">hari berpuasa<br>sepanjang tahun ${hy || ''}H</span></div>
          ${p.puasaHari === today() ? '<span class="tag r" style="align-self:flex-start">Puasa hari ini</span>' : ''}
          ${isAdmin() && S.fam !== S.uid ? `<button class="btn ghost" style="align-self:flex-start" data-act="pinReset" data-u="${esc(S.fam)}">Set semula PIN</button>` : ''}</div>
        ${AK.famBox(S.fam)}<div class="box"><span class="lbl">Hari ${esc(p.name)}</span>${tl ? `<div class="tl">${tl}</div>` : '<p class="sm">Belum ada amalan dalam garis masa.</p>'}</div>`;
    }
    return skyHead('Keluarga', profs.length + ' ahli berdaftar') + `<div class="box">${profs.map(p => `<button class="row" data-act="fam" data-u="${esc(p._id)}">${avatar(p)}
      <span class="grow"><span class="ttl">${esc(p.name)}${p._id === S.uid ? ' (aku)' : ''}</span><br><span class="sm">${Array.isArray(p.tl) ? p.tl.length : 0} amalan${p.rel ? ' · ' + esc(p.rel) : ''}</span></span>
      <span class="fs"><span class="sm num">${pn(p)} hari puasa</span>${p.puasaHari === today() ? '<span class="tag r">Puasa hari ini</span>' : ''}</span></button>`).join('')}</div>` + AK.famBox(S.uid) +
      (window.JI_CONFIG.api ? '' : '<p class="sm">Mod tempatan: profil keluarga lain akan muncul lepas app disambung ke Sheet.</p>');
  }

  /* ---------- Zikir & Tasbih ---------- */
  function vZikir() {
    const its = libAll().filter(i => i.zikir === S.zset), cnt = DB.ls.get('tasbih-' + today(), {});
    if (S.zi >= its.length) S.zi = 0;
    const it = its[S.zi], n = it ? cnt[it._id] || 0 : 0, tgt = it ? it.n || 33 : 33, pct = Math.min(100, Math.round(n / tgt * 100));
    return skyHead('Zikir & Tasbih') + `<div class="menu">${ZSETS.map(z => `<button class="${z === S.zset ? 'on' : ''}" data-act="zset" data-c="${z}">${z}</button>`).join('')}</div>` +
      (it ? `<button class="box tasbih" data-act="kira" data-id="${esc(it._id)}" aria-label="Kira satu">
          ${it.ar ? `<div class="arab" style="text-align:center">${esc(it.ar)}</div>` : ''}<div class="rumi">${esc(it.rumi || tajuk(it.t))}</div>
          <div class="ring" style="background:conic-gradient(var(--pine) ${pct}%,var(--line) 0)"><div><span class="c num">${n}</span><span class="sm num">daripada ${tgt}</span></div></div>
          <span class="sm">Tekan mana-mana dalam kotak ni untuk kira</span></button>
        ${terjBox(it.bm, it.en)}
        ${it.nota ? `<div class="nota">${esc(it.nota)}</div>` : ''}${it.ref ? `<div class="sm">${esc(it.ref)}</div>` : ''}
        <div class="btns"><button class="btn ghost" data-act="reset" data-id="${esc(it._id)}">Ulang dari 0</button></div>
        <div class="box">${its.map((x, i) => `<button class="row" data-act="zi" data-i="${i}"><span class="grow ttl" ${i === S.zi ? 'style="color:var(--pine)"' : ''}>${esc(tajuk(x.t))}</span><span class="sm num">${cnt[x._id] || 0} / ${x.n || 33}</span></button>`).join('')}</div>`
        : '<p class="empty">Belum ada zikir dalam set ni.</p>');
  }

  /* ---------- Hafalan ---------- */
  function vHaf() {
    const st = (DB.get('priv/' + S.uid + '/haf') || { s: {} }).s, all = RAK.lazim.concat(RAK.sunat);
    const hafal = all.filter(x => st[x.k] === 'hafal').length;
    const tag = k => st[k] === 'hafal' ? '<span class="tag q">Hafal</span>' : st[k] === 'sedang' ? '<span class="tag a">Sedang hafal</span>' : '<span class="tag r">Belum mula</span>';
    const body = S.rak === 'mj' ? MJ.tab() : S.rak === 'harian' ? `<div class="box">${ZSETS.map(z => `<button class="row" data-act="keZikir" data-c="${z}"><span class="grow ttl">Zikir ${z.toLowerCase()}</span><span class="go">›</span></button>`).join('')}</div>`
      : `<div class="box">${RAK[S.rak].map(x => `<button class="row" data-act="hafOpen" data-k="${x.k}"><span class="grow"><span class="ttl">${esc(tajuk(x.t))}</span><br><span class="sm">${esc(x.s)}</span></span>${tag(x.k)}</button>`).join('')}</div>`;
    return skyHead('Hafalan', hafal + ' daripada ' + all.length + ' hafal') +
      `<div class="seg">${[['lazim', 'Surah lazim'], ['sunat', 'Surah sunat'], ['harian', 'Harian'], ['mj', 'Murajaah']].map(r => `<button class="${r[0] === S.rak ? 'on' : ''}" data-act="rak" data-c="${r[0]}">${r[1]}</button>`).join('')}</div>` + body;
  }

  /* ---------- Puasa ---------- */
  /* lakaran yang Mira luluskan 7 Dis 2026: https://claude.ai/artifact/FRkmhdyfWVciG2Zb1DVq17 (kad hari ini, tab Bulan / Minggu, butang kaca, sticker lepas berbuka) */
  const ST_NAMA = { plan: 'Akan puasa', puasa: 'Berpuasa', batal: 'Tak jadi puasa' }, namaJenis = t => (t === 'Ganti' ? 'Ganti Ramadan' : t);
  const pBtn = (x, st, t, c) => `<button class="kb ${c || ''}" data-act="pBuat" data-d="${x}" data-s="${st}">${t}</button>`;
  function pAksi(doc, x) {
    const st = stPuasa(doc, x), t = today(), tak = pBtn(x, 'batal', 'Tak jadi puasa', 'no');
    if (st === 'puasa') return tak;
    if (x > t) return st === 'plan' ? tak : pBtn(x, 'plan', st === 'batal' ? 'Jadi puasa semula' : 'Akan puasa', 'big');
    return pBtn(x, 'puasa', x === t ? 'Puasa hari ini' : 'Saya puasa hari itu', 'big') + (st === 'plan' ? tak : '');
  }
  function imsakNota() {
    if (!zonKu()) return '<p class="sm">Pilih zon supaya pop up imsak dan waktu berbuka betul. <button class="lnk" data-act="zonPilih">Pilih zon JAKIM</button></p>';
    const w = waktuHari(); if (!w) return `<p class="sm">${W.gagal ? 'Waktu imsak tak dapat dimuat. Semak internet.' : 'Memuatkan waktu imsak…'}</p>`;
    return `<p class="sm">Imsak ${fmtTm(w.imsak)} · Subuh ${fmtTm(w.subuh)} · Berbuka ${fmtTm(w.maghrib)}</p>`;
  }
  function pHariIni(doc, stk) {
    const x = today(), st = stPuasa(doc, x), d = pd(x), siap = st === 'puasa' && dahBuka(x), baru = siap && S.stk !== x;
    if (siap) S.stk = x;            // animasi lekat sekali sahaja, bukan setiap kali skrin dilukis semula
    const nota = st === 'puasa' ? namaJenis(doc.d[x]) : st === 'plan' ? 'Dah dirancang: ' + namaJenis(doc.r[x]) : st === 'batal' ? 'Ditanda tak jadi puasa' : H.haram(H.hij(d)) ? 'Ikut takwim, hari ini haram berpuasa' : H.sunat(d, H.hij(d)) ? 'Sunat puasa hari ini' : 'Belum ditanda';
    return `<section class="box kaca" id="p-hari"><div><h3 class="ph3">${H.DD[d.getDay()]}, ${d.getDate()} ${H.MM[d.getMonth()]}</h3><span class="sm">${esc(nota)}</span></div>
      ${siap ? `<div class="hadiah">${stikerImg(stk[x], baru ? 'baru' : '')}<b>Alhamdulillah, selesai puasa hari ini</b></div>` : (st === 'puasa' ? '<div class="kb big ok">✓ Berpuasa hari ini</div>' : '') + pAksi(doc, x)}
      ${imsakNota()}</section>`;
  }
  function pMinggu(doc, stk, pelan) {
    const t = hariIni(), a = tambahHari(t, -t.getDay() + (S.pw || 0) * 7), z = tambahHari(a, 6), bl = d => d.getDate() + ' ' + H.MM[d.getMonth()].slice(0, 3);
    let o = `<div class="row" style="min-height:0"><button class="kb nav" data-act="pw" data-n="-1" aria-label="Minggu sebelum">‹</button><span class="lbl grow" style="text-align:center">${bl(a)} – ${bl(z)}</span><button class="kb nav" data-act="pw" data-n="1" aria-label="Minggu selepas">›</button></div><div>`;
    for (let i = 0; i < 7; i++) {
      const d = tambahHari(a, i), x = ymd(d), st = stPuasa(doc, x), fut = x > today(), jn = doc.d[x] || (doc.r || {})[x], h = H.hij(d);
      const nota = [x === today() ? 'Hari ini' : '', st === 'batal' ? 'Tak jadi puasa' : jn ? namaJenis(jn) : pelan.has(x) ? 'Jadual ganti' : H.haram(h) ? 'Haram puasa' : H.sunat(d, h) ? 'Sunat puasa' : ''].filter(Boolean).join(' · ');
      const btn = st === 'puasa' ? (dahBuka(x) ? `<button class="ms" data-act="pJenis" data-d="${x}" aria-label="Ubah tanda ${bl(d)}">${stikerImg(stk[x])}</button>` : pBtn(x, 'batal', '✓ Berpuasa', 'ok'))
        : st === 'plan' && fut ? pBtn(x, 'batal', '✓ Akan puasa', 'plan') : fut ? pBtn(x, 'plan', 'Akan puasa') : pBtn(x, 'puasa', 'Puasa', st === 'plan' ? 'plan' : '');
      o += `<div class="mg ${x === today() ? 'now' : ''}"><b class="c">${d.getDate()}</b><span class="ttl">${H.DD[d.getDay()]}<br><span class="sm">${esc(nota)}</span></span>${btn}</div>`;
    }
    return o + '</div>';
  }
  function vPuasa() {
    const doc = puasaDoc(), stk = stikerPeta(doc), pilih = S.pd || today(), now = new Date(), h = H.hij(now), k = gantiKira(), j = gantiJadual(k);
    const pelan = new Set(j.tarikh.map(ymd)), tgl = d => d.getDate() + ' ' + H.MM[d.getMonth()].slice(0, 3);
    const m = S.pm || new Date(now.getFullYear(), now.getMonth(), 1), y = m.getFullYear(), mo = m.getMonth(), n = new Date(y, mo + 1, 0).getDate();
    let g = ['A', 'I', 'S', 'R', 'K', 'J', 'S'].map(w => `<span class="wd">${w}</span>`).join('');
    for (let i = 0; i < m.getDay(); i++) g += '<span></span>';
    for (let d = 1; d <= n; d++) {
      const ky = ymd(new Date(y, mo, d)), st = stPuasa(doc, ky), jn = doc.d[ky] || (doc.r || {})[ky], siap = st === 'puasa' && dahBuka(ky);
      g += `<button class="${siap ? 'stk ' : st ? 'p-' + st + ' ' : pelan.has(ky) ? 'pl ' : ''}${siap && jn === 'Ganti' ? 'gt1 ' : ''}${ky === today() ? 'now ' : ''}${ky === pilih ? 'pick' : ''}" data-act="pDay" data-d="${ky}" aria-label="${d} ${H.MM[mo]}${st ? ', ' + ST_NAMA[st] + (jn ? ', ' + esc(namaJenis(jn)) : '') : pelan.has(ky) ? ', jadual ganti' : ''}">${siap ? stikerImg(stk[ky]) : ''}${d}</button>`;
    }
    const dP = pd(pilih), stP = stPuasa(doc, pilih), jP = doc.d[pilih] || (doc.r || {})[pilih];
    const bulan = `<div class="row" style="min-height:0"><button class="kb nav" data-act="pm" data-n="-1" aria-label="Bulan sebelum">‹</button><span class="lbl grow" style="text-align:center">${H.MM[mo]} ${y}</span><button class="kb nav" data-act="pm" data-n="1" aria-label="Bulan selepas">›</button></div>
        <div class="dots pk">${g}</div>
        <div class="legend"><span><i class="k-ak"></i>Akan puasa</span><span><i class="k-g"></i>Berpuasa</span><span><i class="k-x"></i>Tak jadi</span><span><i class="k-pl"></i>Jadual ganti</span><span><i class="k-gt"></i>Dah ganti</span></div>
        <div class="p-aksi" id="p-aksi"><div><b>${H.DD[dP.getDay()]}, ${dP.getDate()} ${H.MM[dP.getMonth()]}</b><br><span class="sm">${esc([ST_NAMA[stP], jP && namaJenis(jP), !stP && pelan.has(pilih) ? 'Jadual ganti' : '', H.haram(H.hij(dP)) ? 'Ikut takwim, haram berpuasa' : ''].filter(Boolean).join(' · ') || 'Belum ditanda')}</span></div>
          ${pAksi(doc, pilih)}<button class="kb" data-act="pJenis" data-d="${pilih}">${jP ? 'Tukar jenis puasa' : 'Pilih jenis puasa'}</button></div>`;
    const hy = (h || {}).y, pec = {};
    Object.keys(doc.d).forEach(x => { if ((H.hij(pd(x)) || {}).y === hy) pec[doc.d[x]] = (pec[doc.d[x]] || 0) + 1; });
    const nPec = Object.values(pec).reduce((a, b) => a + b, 0);
    /* kotak baki */
    const baki = `<section class="gb"><div class="row" style="min-height:0"><span class="lbl grow">Puasa belum ganti</span><button class="btn ghost" data-act="gUbah">✎ Ubah</button></div>
      <div class="gn"><span class="c num">${k.jum}</span><span>hari lagi<br><span class="sm">${!k.ada ? 'Tekan Ubah untuk isi baki kau' : k.asal ? 'daripada ' + k.asal + ' · ' + k.dah + ' dah diganti' : 'Tiada baki'}</span></span></div>
      ${k.asal ? `<div class="bar"><i style="width:${Math.round(Math.min(1, k.dah / k.asal) * 100)}%"></i></div>` : ''}
      ${k.ada ? `<div class="btns">${k.lewatTh ? '' : `<span class="tag h">Ramadan ${k.th}: ${k.kini} hari</span>`}<span class="tag ${k.lewat ? 'r' : 'a'}">Lewat (dah lepas Ramadan): ${k.lewat}</span></div>` : ''}</section>`;
    /* timeline ganti sebelum Ramadan */
    let tl = '';
    if (k.jum) {
      const t0 = hariIni(), span = k.akhir - t0, pct = d => Math.max(0, Math.min(100, (d - t0) / span * 100));
      const st = { ok: ['h', '✓ Sempat'], laju: ['r', 'Perlu laju'], tak: ['r', 'Tak sempat'] }[j.status];
      const seminggu = k.jum / (j.hari / 7), pace = j.status === 'tak' ? 'Hari tak cukup: fidyah akan dikenakan' : seminggu <= 1 ? '1 hari seminggu cukup' : Math.ceil(seminggu) + ' hari seminggu';
      const tanda = []; let last = -99;
      for (let i = 1; i < j.hari; i++) {
        const d = tambahHari(t0, i), e = H.ev(H.hij(d)); if (!e || /Ramadan/.test(e[0])) continue;
        const p = pct(d); if (p - last < 24 || p > 90) continue; last = p; tanda.push([e[0], p]);
      }
      const titik = j.tarikh.map(d => `<i class="tp" style="left:${pct(d).toFixed(1)}%"></i>`).join('');
      const lbl = tanda.map(([t, p]) => `<i class="tk" style="left:${p.toFixed(1)}%"></i><span class="tl-l" style="left:${p.toFixed(1)}%;transform:translateX(${p < 12 ? -10 : p > 80 ? -90 : -50}%)">${esc(t)}</span>`).join('');
      const tiles = j.tarikh.slice(0, 7).map((d, i) => `<span class="gt ${i ? '' : 'nx'}"><b>${H.DD[d.getDay()].toUpperCase()}</b><span class="c">${d.getDate()}</span><small>${H.MM[d.getMonth()].slice(0, 3)}${i ? '' : ' · seterusnya'}</small></span>`).join('') +
        (j.tarikh.length > 7 ? `<span class="gt rg"><b>LAGI</b><span class="c">+${j.tarikh.length - 7}</span><small>tarikh</small></span>` : j.simpan ? `<span class="gt rg"><b>RUANG</b><span class="c">${j.simpan}</span><small>hari simpanan</small></span>` : '');
      tl = `<section class="box"><div class="row" style="min-height:0"><span class="lbl grow">Ganti sebelum Ramadan</span><span class="tag ${st[0]}">${st[1]}</span></div>
        <p class="gh">${j.hari} hari lagi ke 1 Ramadan<br><span>${pace}</span></p>
        <div class="trk" aria-label="Garis masa dari hari ini hingga 1 Ramadan, ${j.tarikh.length} tarikh ganti dijadualkan">
          <span class="te l">Hari ini<br><b>${tgl(now)}</b></span><span class="te r">1 Ramadan<br><b>${tgl(k.akhir)}</b></span>
          <i class="ln"></i><i class="s0"></i><i class="s1"></i>${titik}${lbl}</div>
        <div class="row gj"><span class="lbl grow">Jadual cadangan</span><button class="lnk" data-act="gJd">${JADUAL[k.jd]} ▾</button></div>
        <div class="gts">${tiles}</div>
        <p class="sm">Tarikh yang terlepas (haid, sakit, sibuk) dianjak sendiri ke ${k.jd === 'any' ? 'hari' : JADUAL[k.jd]} seterusnya. Kalau tak cukup hari, status jadi Perlu laju dan jadual guna hari lain.</p></section>`;
    } else if (k.ada && k.asal) tl = `<section class="box"><div class="row" style="min-height:0"><span class="lbl grow">Ganti sebelum Ramadan</span><span class="tag h">Siap ✓</span></div><p class="sm">Semua puasa dah diganti. Alhamdulillah.</p></section>`;
    /* fidyah */
    const kd = KADAR[k.ng], tA = '1 Ramadan (' + tgl(k.akhir) + ' ' + k.akhir.getFullYear() + ')';
    const pecahWajib = [k.hariLewat ? k.hariLewat + ' hari lewat' + (k.ganda && k.lewatTh ? ' (termasuk gandaan)' : '') : '', k.hamil ? k.hamil + ' hari hamil / menyusu' : '', k.tua ? k.tua + ' hari tak mampu kekal' : ''].filter(Boolean).join(', ');
    const fid = `<section class="box"><div class="row" style="min-height:0"><span class="lbl grow">Anggaran fidyah</span><span class="sm">secupak beras sehari</span></div>
      <div class="fd2"><button data-act="fid"><small>Negeri</small><b>${esc(kd[0])} ▾</b></button><button data-act="fid"><small>${kd[1] ? 'Beras yang dimakan' : 'Kadar sehari'}</small><b>${esc(String(k.br[0]).split(',')[0])} · ${rm(k.kadar)} ▾</b></button></div>
      ${k.jum ? `<div class="fb ok"><span class="grow">Siap ganti ${k.jum} hari sebelum <b>${tA}</b></span><span class="c">RM0</span></div>` : ''}
      ${k.tambah ? `<div class="fb no"><div class="row" style="min-height:0"><span class="grow">Kalau ${k.tambah} hari masih tinggal bila masuk Ramadan</span><span class="c">+${rm(k.fidTambah)}</span></div><small>${k.tambah} hari × ${rm(k.kadar)} untuk setahun lagi lewat. Ganti tetap wajib.</small></div>` : ''}
      <div class="row fw"><span class="grow">Fidyah yang dah wajib${pecahWajib ? `<br><span class="sm">${pecahWajib}</span>` : ''}</span><b class="num">${rm(k.fidWajib)}</b></div>
      ${k.fidWajib ? '<button class="btn ghost" data-act="fidBayar" style="align-self:flex-start">Dah bayar fidyah ✓</button>' : ''}
      <p class="sm">Anggaran sahaja. Kadar ikut zakat negeri (Selangor 2026: RM2 / RM4.30 / RM6.30; WP: RM4). Mazhab Syafie: fidyah ${k.ganda ? 'berganda ikut tahun lewat' : 'dikira sekali (gandaan ditutup)'}, ganti tak berganda. Tiada fidyah lewat kalau uzur (sakit, musafir, hamil, menyusu) berterusan sampai Ramadan seterusnya: isi dalam Ubah. Sahkan dan bayar di laman zakat negeri.</p>
      ${kd[2] ? `<a class="lnk" href="${kd[2]}" target="_blank" rel="noopener" style="align-self:flex-start">Bayar di laman zakat ${esc(kd[0])} ↗</a>` : ''}</section>`;
    const mg = S.pv === 'minggu';
    return skyHead('Puasa', 'Tahun ' + (hy || '') + 'H · peribadi') + pHariIni(doc, stk) +
      `<section class="box kaca"><div class="pseg"><button class="${mg ? '' : 'on'}" data-act="pv" data-v="bulan" aria-pressed="${!mg}">Bulan</button><button class="${mg ? 'on' : ''}" data-act="pv" data-v="minggu" aria-pressed="${mg}">Minggu</button></div>${mg ? pMinggu(doc, stk, pelan) : bulan}</section>` + baki + tl + fid +
      `<details class="box"><summary class="lbl">Pecahan tahun ${hy || ''}H (kau sahaja nampak) · ${nPec} hari</summary>${Object.keys(pec).length ? Object.keys(pec).sort().map(x => `<div class="row"><span class="grow ttl">${esc(x === 'Ganti' ? 'Ganti Ramadan' : x)}</span><span class="sm num">${pec[x]}</span></div>`).join('') : '<p class="sm">Belum ada puasa ditanda tahun ni.</p>'}</details>`;
  }

  /* ---------- Solat (rekod di bawah priv/<uid>/) ---------- */
  const SUNAT = [
    ['subuh', 'Qabliyah Subuh'], ['dhuha', 'Dhuha'], ['q-zohor', 'Qabliyah Zohor'],
    ['b-zohor', "Ba'diyah Zohor"], ['b-maghrib', "Ba'diyah Maghrib"], ['b-isyak', "Ba'diyah Isyak"],
    ['tahajjud', 'Tahajjud'], ['witir', 'Witir'], ['masjid', 'Tahiyyatul Masjid'], ['isyraq', 'Isyraq'],
    ['awwabin', 'Awwabin'], ['hajat', 'Hajat'], ['taubat', 'Taubat'], ['istikharah', 'Istikharah']
  ];
  const MUSAFIR = ['Qasar', 'Jamak Taqdim', "Jamak Ta'khir", 'Jamak Qasar'];
  const waktuMusafir = jenis => jenis === 'Qasar' ? ['Zohor', 'Asar', 'Isyak'] : ['Zohor + Asar', 'Maghrib + Isyak'];
  const priv = k => 'priv/' + S.uid + '/' + k;
  const sunatDoc = d => DB.get(priv('sunat-' + d)) || {};
  const qadaDoc = () => DB.get(priv('qada')) || {};
  const musafirDoc = () => DB.get(priv('musafir')) || {};

  function sunatHari() {
    const now = new Date(), ticks = sunatDoc(ymd(now));
    const minggu = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
      const siap = Object.values(sunatDoc(ymd(d))).some(Boolean);
      return `<span class="${siap ? 'on' : ''}" aria-label="${H.fmtM(d)}, ${siap ? 'ada tanda' : 'tiada tanda'}">${H.DD[d.getDay()].slice(0, 3)}<br>${siap ? '✓' : '·'}</span>`;
    }).join('');
    return `<div class="row"><h3 class="grow">Solat Sunat Hari Ini</h3><span class="tag a">${SUNAT.filter(([k]) => ticks[k]).length} / ${SUNAT.length}</span></div>
      <div class="week" aria-label="Jejak solat sunat 7 hari">${minggu}</div>
      <div class="sunat-list">${SUNAT.map(([k, n]) => `<button class="row" data-act="sunatTick" data-k="${k}" aria-pressed="${!!ticks[k]}"><span class="ck ${ticks[k] ? 'on' : ''}" aria-hidden="true">${ticks[k] ? '✓' : ''}</span><span class="ttl">${esc(tajuk(n))}</span></button>`).join('')}</div>`;
  }

  function musafirLog() {
    const catatan = Object.entries(musafirDoc()).sort(([, a], [, b]) => b.tarikh.localeCompare(a.tarikh) || b.at - a.at);
    return catatan.map(([id, x]) => `<div class="row"><span class="grow"><span class="ttl">${esc(x.jenis)} · ${esc(x.waktu)}</span><br>
      <span class="sm">${H.fmtM(pd(x.tarikh))}${x.tempat ? ' · ' + esc(x.tempat) : ''}</span></span>
      <button class="btn warn" data-act="musafirPadam" data-id="${esc(id)}">Padam</button></div>`).join('') || '<p class="sm">Belum ada catatan.</p>';
  }

  function qadaRows() {
    const q = qadaDoc(), jumlah = FARDU.reduce((n, [k]) => n + (q[k] || 0), 0);
    return `<div class="row"><h3 class="grow">Solat Qada / Ganti</h3><span class="tag a">Baki <b id="qada-jumlah">${jumlah}</b></span></div>
      ${FARDU.map(([k, n]) => `<div class="row"><span class="grow ttl">${n}</span>
        <button class="btn ghost qada-btn" data-act="qada" data-k="${k}" data-n="-1" aria-label="Tolak satu baki ${n}" ${q[k] ? '' : 'disabled'}>−</button>
        <b class="num" data-baki="${k}">${q[k] || 0}</b>
        <button class="btn ghost qada-btn" data-act="qada" data-k="${k}" data-n="1" aria-label="Tambah satu baki ${n}">+</button></div>`).join('')}`;
  }

  function vSolat() {
    const data = window.JI_SOLAT, item = data.items.find(x => x.id === S.panduan);
    if (item) {
      const t = tajuk('Solat Sunat ' + item.nama);
      return `<div class="lekat">${head(t, 'Panduan ringkas · Mazhab Syafie', '<button class="btn ghost" data-act="panduanKembali">‹ Kembali</button>')}</div>
        <div class="box"><h3>Waktu Dan Rakaat</h3><p>${esc(item.waktu || 'Menunggu semakan sumber.')}</p><p>${esc(item.rakaat || 'Menunggu semakan sumber.')}</p></div>
        <div class="box"><h3>Niat Dalam Hati</h3><p>${esc(item.niat || 'Menunggu semakan sumber.')}</p><p class="panduan-note">Lafaz Arab + rumi: menunggu sumber</p></div>
        <div class="box"><h3>Cara Solat</h3>${item.langkah ? `<ol class="panduan-steps">${item.langkah.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : '<p class="sm">Menunggu semakan sumber.</p>'}</div>
        <div class="box"><h3>Surah Dicadangkan</h3><p>${esc(item.surah || 'Menunggu semakan sumber.')}</p></div>
        <div class="box"><h3>Nota</h3><p>${esc(item.nota || 'Menunggu semakan sumber.')}</p>
          ${item.ref ? `<a class="panduan-ref" href="${esc(item.ref)}" target="_blank" rel="noopener">Rujukan rasmi</a>` : ''}</div>`;
    }
    const menu = `<div class="menu solat-menu" aria-label="Paparan Solat">${[['jejak', 'Jejak'], ['panduan', 'Panduan Solat Sunat']].map(([id, nama]) => `<button class="${id === S.solatView ? 'on' : ''}" aria-pressed="${id === S.solatView}" data-act="solatView" data-k="${id}">${nama}</button>`).join('')}</div>`;
    const buka = S.solatView === 'panduan';
    const body = buka ? data.kumpulan.map(k => `<section class="box"><h3>${k}</h3>${data.items.filter(x => x.kumpulan === k).map(x =>
      `<button class="row" data-act="panduanOpen" data-id="${x.id}"><span class="grow ttl">${esc(tajuk('Solat Sunat ' + x.nama))}</span><span class="go">›</span></button>`).join('')}</section>`).join('') :
      `<section class="box" id="sunat-hari">${sunatHari()}</section>
      <section class="box"><h3>Solat Musafir</h3><form id="musafir" class="musafir-form">
        ${field('m-jenis', 'Jenis catatan', `<select id="m-jenis">${opts(MUSAFIR)}</select>`)}
        ${field('m-waktu', 'Solat', `<select id="m-waktu">${opts(waktuMusafir(MUSAFIR[0]))}</select>`)}
        ${field('m-tarikh', 'Tarikh', `<input id="m-tarikh" type="date" value="${today()}" required>`)}
        ${field('m-tempat', 'Nota tempat (pilihan)', '<input id="m-tempat" maxlength="160" placeholder="Contoh: Ipoh">')}
        <button class="btn wide" type="submit">Tambah Catatan</button>
      </form><div id="musafir-log" class="musafir-log" aria-live="polite">${musafirLog()}</div></section>
      <section class="box" id="qada">${qadaRows()}</section>`;
    return skyHead('Solat', 'Jejak peribadi dan panduan') + menu + body;
  }

  /* ---------- Hari Penting ---------- */
  function vCal() {
    const now = new Date();
    const upcoming = H.hariPenting(now);
    const senarai = `<section class="box"><h3>Akan Datang</h3><p class="sm">Anggaran, ikut pengumuman rasmi</p>
      ${upcoming.map(x => `<div class="row akan-datang"><span class="grow"><span class="ttl">${esc(x.nama)}</span><br>
        <span class="sm">${H.fmtM(x.date)}${x.akhir ? ' hingga ' + H.fmtM(x.akhir) : ''}</span><br><span class="sm">${esc(x.hijri)}</span></span>
        <span class="tag a">${x.lagi ? 'dalam ' + x.lagi + ' hari' : x.akhir && x.date < pd(today()) ? 'Sedang berlangsung' : 'Hari ini'}</span></div>`).join('') || '<p class="sm">Tarikh Hijri tak dapat dikira dalam pelayar ini.</p>'}
      <p class="sm">Malam ke-21 bermula selepas Maghrib. Tarikh Puasa Enam menunjukkan enam hari terawal sebagai pilihan.</p></section>`;
    const m = S.hm || new Date(now.getFullYear(), now.getMonth(), 1), y = m.getFullYear(), mo = m.getMonth(), n = new Date(y, mo + 1, 0).getDate();
    let g = ['A', 'I', 'S', 'R', 'K', 'J', 'S'].map(w => `<div class="wd">${w}</div>`).join('');
    for (let i = 0; i < m.getDay(); i++) g += '<div></div>';
    for (let d = 1; d <= n; d++) {
      const dt = new Date(y, mo, d), hh = H.hij(dt), wd = dt.getDay(); let c = 'd';
      if (H.haram(hh)) c += ' hr'; else if (H.ev(hh) || H.malam(dt)) c += ' bs'; else if (wd === 1 || wd === 4) c += ' ps';
      if (H.putih(hh)) c += ' pu';
      if (ymd(dt) === today()) c += ' now';
      g += `<div class="${c}"><b>${d}</b><small>${hh ? hh.d : ''}</small></div>`;
    }
    const f = H.hij(m), l = H.hij(new Date(y, mo, n));
    const kalendar = `<div class="box"><div class="row" style="min-height:0"><button class="btn ghost" data-act="hm" data-n="-1" aria-label="Bulan sebelum">‹</button><span class="grow" style="text-align:center"><span class="ttl">${H.MM[mo]} ${y}</span><br><span class="sm">${f ? H.HM[f.m - 1] + (f.m !== l.m ? ' / ' + H.HM[l.m - 1] : '') + ' ' + l.y : ''}</span></span><button class="btn ghost" data-act="hm" data-n="1" aria-label="Bulan selepas">›</button></div>
      <div class="cal">${g}</div><div class="legend"><span><i class="k-ps"></i>Sunat puasa Isnin / Khamis</span><span><i class="k-pu"></i>Hari putih</span><span><i class="k-bs"></i>Hari kebesaran</span><span><i class="k-hr"></i>Haram puasa</span></div></div>`;
    return skyHead('Hari Penting', 'Kalendar Masihi dan Hijri') + senarai + kalendar;
  }

  /* ---------- helaian ---------- */
  function shEntry(o) {
    const src = o.uid || S.uid, e = ((DB.get('prof/' + src) || {}).tl || []).find(x => x.k === o.k); if (!e) return '';
    const it = e.id && lib(e.id), own = src === S.uid;
    return `<div class="in">${head(entryTitle(e), slotName(e.slot) + (e.tm ? ' · ' + fmtTm(e.tm) : ''), it ? srcTag(it) : '')}
      ${it && hasBacaan(it) ? `<div class="box">${bacaan(it)}</div>` : '<p class="sm">Tiada bacaan untuk amalan ni.</p>'}
      ${own ? `<button class="btn warn wide" data-act="rmEntry" data-k="${esc(e.k)}">Buang dari garis masa aku</button>` : `<button class="btn wide" data-act="salin" data-u="${esc(src)}" data-k="${esc(e.k)}">+ Tambah ke dashboard aku</button>`}
      <button class="btn ghost wide" data-act="tutup">Tutup</button></div>`;
  }
  function shLihat(o) {
    const it = lib(o.id); if (!it) return '';
    return `<div class="in">${head(tajuk(it.t), it.cat || '', srcTag(it))}${hasBacaan(it) || it.src === 'quran' ? `<div class="box">${bacaan(it)}</div>` : '<p class="sm">Amalan ni tiada bacaan khusus.</p>'}
      <button class="btn wide" data-act="addLib" data-id="${esc(o.id)}">+ Dashboard aku</button><div class="btns">${rcBtn(o.id)}</div>${isAdmin() ? `<div class="btns"><button class="btn ghost" data-act="form" data-id="${esc(o.id)}">Edit</button><button class="btn warn" data-act="padam" data-id="${esc(o.id)}">Padam</button></div>` : ''}<button class="btn ghost wide" data-act="tutup">Tutup</button></div>`;
  }
  function shAdd(o) {
    const it = o.id ? lib(o.id) : null;
    return `<div class="in">${head(it ? tajuk(it.t) : 'Amalan sendiri', 'Masuk garis masa aku')}
      ${it ? '' : field('a-t', 'Nama amalan', '<input id="a-t" autocomplete="off">')}
      ${field('a-slot', 'Waktu', `<select id="a-slot">${opts(SLOT_AMALAN.map(s => [s, slotName(s)]), (it && it.slot) || 'pagi')}</select>`)}
      ${field('a-tm', 'Jam (pilihan)', '<input id="a-tm" type="time">')}
      <button class="btn wide" data-act="addSave" data-id="${esc(o.id || '')}">Tambah</button><button class="btn ghost wide" data-act="tutup">Batal</button></div>`;
  }
  function shBaca(o) {
    const rows = ((me().tl) || []).filter(e => e.slot === o.slot && e.id && hasBacaan(lib(e.id)));
    if (!rows.length) return '';
    const i = Math.min(o.i, rows.length - 1), e = rows[i], it = lib(e.id), tk = tickDoc().k;
    return `<div class="in full">${head(slotName(o.slot), 'Bacaan ' + (i + 1) + ' daripada ' + rows.length, '<button class="btn ghost" data-act="tutup">Tutup</button>')}
      <div class="bar"><i style="width:${Math.round((i + 1) / rows.length * 100)}%"></i></div>
      <div class="box"><div class="row" style="min-height:0"><span class="grow ttl">${esc(tajuk(it.t))}</span>${srcTag(it)}</div>${bacaan(it)}</div>
      <div class="btns" style="justify-content:space-between"><button class="btn ghost" data-act="bacaPrev" ${i ? '' : 'disabled style="opacity:.4"'}>‹ Sebelum</button><button class="btn" data-act="bacaNext" data-k="${esc(e.k)}">${i === rows.length - 1 ? 'Dah baca · selesai' : 'Dah baca · seterusnya ›'}</button></div>
      <div class="box"><span class="lbl">Urutan ${slotName(o.slot).toLowerCase()} aku</span>${rows.map((r, j) => `<div class="row"><span class="grow ttl" ${j === i ? 'style="color:var(--pine)"' : ''}>${esc(entryTitle(r))}</span>
        <button class="btn ghost" data-act="naik" data-k="${esc(r.k)}" ${j ? '' : 'disabled style="opacity:.3"'} aria-label="Naik">↑</button><span class="ck ${tk[r.k] ? 'on' : ''}">${tk[r.k] ? '✓' : ''}</span></div>`).join('')}</div></div>`;
  }
  function shPDay(o) {
    const doc = puasaDoc(), cur = doc.d[o.d] || (doc.r || {})[o.d], auto = puasaJenis(o.d), d = pd(o.d), k = gantiKira();
    const pelan = k.jum && gantiJadual(k).tarikh.some(x => ymd(x) === o.d);
    const types = Array.from(new Set(k.jum || cur === 'Ganti' ? ['Ganti', auto, 'Enam Syawal', 'Nazar', 'Lain-lain'] : [auto, 'Ganti', 'Enam Syawal', 'Nazar', 'Lain-lain'])).filter(t => t !== 'Ganti' || bolehGanti(d) || cur === 'Ganti');
    const nota = t => t !== 'Ganti' ? '' : `<br><span class="sm">${pelan ? 'tarikh ni dalam jadual ganti · ' : ''}${k.jum ? 'baki ' + k.jum + ' hari' : 'tolak baki puasa belum ganti'}</span>`;
    return `<div class="in">${head(d.getDate() + ' ' + H.MM[d.getMonth()], H.DD[d.getDay()] + ' · ' + H.fmtH(H.hij(d)))}<div class="box"><span class="lbl">Puasa apa?</span>
      ${types.map(t => `<button class="row" data-act="pSet" data-d="${o.d}" data-j="${esc(t)}"><span class="grow ttl"${t === 'Ganti' && k.jum ? ' style="color:var(--sky)"' : ''}>${esc(t === 'Ganti' ? 'Ganti Ramadan' : t)}${nota(t)}</span><span class="ck ${cur === t ? 'on' : ''}">${cur === t ? '✓' : ''}</span></button>`).join('')}</div>
      ${types.includes('Ganti') ? '<p class="sm">' + (o.d > today() ? 'Baki ganti turun bila kau tekan Puasa pada hari tu. ' : 'Buang tanda Ganti = baki naik semula. ') + 'Ganti pada tarikh luar jadual pun dikira; jadual disusun semula.</p>' : '<p class="sm">Tarikh ni tak boleh dikira puasa ganti.</p>'}
      ${stPuasa(doc, o.d) ? `<button class="btn warn wide" data-act="pSet" data-d="${o.d}" data-j="">Buang tanda puasa</button>` : ''}<button class="btn ghost wide" data-act="tutup">Tutup</button></div>`;
  }
  /* helaian Ubah baki: nilai dalam S.sheet.o sampai tekan Simpan */
  function shGanti(o) {
    const step = (f, v, lbl, max) => `<button class="btn ghost qada-btn" data-act="gStep" data-f="${f}" data-n="-1" aria-label="Tolak satu ${lbl}" ${v ? '' : 'disabled'}>−</button><b class="gs num">${v}</b><button class="btn ghost qada-btn" data-act="gStep" data-f="${f}" data-n="1" aria-label="Tambah satu ${lbl}" ${max != null && v >= max ? 'disabled' : ''}>+</button>`;
    const akhir = mulaRamadanY(o.th + 1), jum = o.L + o.C;
    return `<div class="in">${head('Ubah baki ganti', 'Puasa belum ganti', '<button class="btn ghost" data-act="tutup">Tutup</button>')}
      <div class="box"><div class="row"><span class="grow"><b class="ttl">Ramadan ${o.th}</b><br><span class="sm">ganti sebelum 1 Ramadan (${akhir.getDate()} ${H.MM[akhir.getMonth()].slice(0, 3)} ${akhir.getFullYear()})</span></span>${step('C', o.C, 'baki Ramadan ' + o.th)}</div>
        <div class="row"><span class="grow"><b class="ttl">Lewat dari ${o.th - 1} atau sebelum</b><br><span class="sm" style="color:var(--rose)">dah lepas Ramadan: fidyah dah wajib</span></span>${step('L', o.L, 'baki lewat')}</div></div>
      <div class="box"><span class="lbl">Sebab (untuk kira fidyah)</span>
        <div class="row"><span class="grow">Haid, nifas, sakit, musafir<br><span class="sm">ganti sahaja</span></span><b class="gs num">${Math.max(0, jum - o.hamil)}</b></div>
        <div class="row"><span class="grow">Hamil / menyusu, risau anak<br><span class="sm">ganti + fidyah (daripada ${jum} hari di atas)</span></span>${step('hamil', o.hamil, 'hari hamil / menyusu', jum)}</div>
        <div class="row"><span class="grow">Tua / sakit tiada harapan sembuh<br><span class="sm">fidyah sahaja, tak perlu ganti (tak masuk baki)</span></span>${step('tua', o.tua, 'hari tak mampu kekal')}</div>
        ${o.L ? `<div class="row"><span class="grow">Lewat kerana uzur berterusan<br><span class="sm">sakit / musafir / hamil / menyusu sampai Ramadan seterusnya: tiada fidyah lewat (daripada ${o.L} hari lewat)</span></span>${step('uz', o.uz, 'hari lewat kerana uzur', o.L)}</div>` : ''}</div>
      <div class="box"><span class="lbl">Jadual ganti</span><div class="menu" style="margin-right:0;padding-right:0;flex-wrap:wrap;gap:4px 18px">${Object.keys(JADUAL).map(x => `<button class="${o.jd === x ? 'on' : ''}" data-act="gJdSet" data-j="${x}">${JADUAL[x]}</button>`).join('')}</div></div>
      <button class="btn wide" data-act="gSimpan">Simpan · jumlah ${jum} hari</button></div>`;
  }
  function shFid() {
    const k = gantiKira(), ng = k.ng, kd = KADAR[ng];
    const ck = on => `<span class="ck ${on ? 'on' : ''}">${on ? '✓' : ''}</span>`;
    return `<div class="in">${head('Kadar fidyah', 'Secupak beras sehari', '<button class="btn ghost" data-act="tutup">Tutup</button>')}
      <div class="box"><span class="lbl">Negeri</span>${Object.keys(KADAR).map(x => `<button class="row" data-act="fidNg" data-n="${x}"><span class="grow ttl">${KADAR[x][0]}</span>${ck(ng === x)}</button>`).join('')}</div>
      ${kd[1] ? `<div class="box"><span class="lbl">Beras yang dimakan</span>${kd[1].map((b, i) => `<button class="row" data-act="fidBr" data-i="${i}"><span class="grow ttl">${esc(b[0])}</span><span class="sm num">${rm(b[1])}</span>${ck(k.br === b)}</button>`).join('')}</div>`
        : `<div class="box">${field('f-kadar', 'Kadar sehari (RM), ikut laman zakat negeri kau', `<input id="f-kadar" inputmode="decimal" value="${esc(k.kadar)}">`)}<button class="btn" data-act="fidKadar">Simpan kadar</button></div>`}
      <div class="box"><button class="row" data-act="fidGanda"><span class="grow"><b class="ttl">Gandakan ikut tahun lewat</b><br><span class="sm">Mazhab Syafie (pandangan muktamad). Sesetengah negeri tak gandakan: semak dengan zakat negeri.</span></span><span class="tog ${k.ganda ? 'on' : ''}""></span></button></div></div>`;
  }
  function shSurah(o) {
    const x = rakItem(o.k), d = Q.surah[o.k], hd = DB.get('priv/' + S.uid + '/haf') || { s: {} }, st = hd.s[o.k] || '', pos = hd.pos && hd.pos.k === o.k ? hd.pos.no : 0;
    const top = head(x.t, x.s, '<button class="btn ghost" data-act="hafTutup">Tutup</button>');
    if (!d) return `<div class="in full">${top}<p class="empty">Memuatkan…</p></div>`;
    const bis = basmala(d.n, S.terj);
    return `<div class="in full">${top}
      <div class="seg">${[['', 'Belum mula'], ['sedang', 'Sedang hafal'], ['hafal', 'Hafal']].map(v => `<button class="${v[0] === st ? 'on' : ''}" data-act="hafSet" data-k="${o.k}" data-v="${v[0]}">${v[1]}</button>`).join('')}</div>
      <div class="btns"><button class="btn ${S.sorok ? '' : 'ghost'}" data-act="sorok">${S.sorok ? 'Ayat disorok' : 'Sorok ayat'}</button><button class="btn ${S.terj ? '' : 'ghost'}" data-act="terj">Terjemahan</button><button class="btn ghost" data-act="ulang">Ulang ${S.ulang || 1}x</button></div>
      ${bis}${d.a.map(v => { const hid = S.sorok && !(S.rev || {})[v.no]; return `<div class="box ay" id="ay-${v.no}">
        <div class="row" style="min-height:0"><button class="add ${S.main === v.s + ':' + v.no ? 'on' : ''}" data-act="main" data-s="${v.s}" data-n="${v.no}" aria-label="Dengar ayat ${v.no}">${S.main === v.s + ':' + v.no ? '■' : '▶'}</button><span class="grow sm">Ayat ${v.no}${pos === v.no ? ' · penanda' : ''}</span><button class="btn ghost" data-act="tanda" data-k="${o.k}" data-n="${v.no}">${pos === v.no ? 'Ditanda' : 'Tanda sini'}</button></div>
        ${hid ? `<button class="hid" data-act="dedah" data-n="${v.no}">Cuba baca dulu, tekan untuk semak</button>` : `<div class="arab">${esc(v.ar)} <span class="aya">${v.no}</span></div>`}
        ${hid ? '' : `<div class="rumi">${esc(v.ru)}</div>`}${S.terj && !hid ? terjBox(v.bm, v.en) : ''}</div>`; }).join('')}
      <p class="sm">Teks: Mushaf Uthmani (Kompleks Raja Fahd). BM: Abdullah Basmeih. EN: Saheeh International. Audio: Mishary Alafasy, perlukan internet.</p></div>`;
  }
  function shZon() {
    const z = zonKu(), by = {};
    (Q.zon || []).forEach(x => (by[x[1]] = by[x[1]] || []).push(x));
    return `<div class="in full">${head('Zon waktu solat', 'JAKIM · pilih kawasan kau', '<button class="btn ghost" data-act="tutup">Tutup</button>')}` +
      (Q.zon ? Object.keys(by).map(n => `<div class="box"><span class="lbl">${esc(n)}</span>${by[n].map(x => `<button class="row" data-act="zonSet" data-z="${esc(x[0])}"><span class="grow"><span class="ttl">${esc(x[2])}</span><br><span class="sm">${esc(x[0])}</span></span><span class="ck ${x[0] === z ? 'on' : ''}">${x[0] === z ? '✓' : ''}</span></button>`).join('')}</div>`).join('')
        : '<p class="empty">Senarai zon tak dapat dimuatkan.</p>') + '</div>';
  }
  const shProfil = () => `<div class="in">${head('Profil', 'Ubah bila-bila')}${profForm(me())}
      <div class="box"><span class="lbl">Saiz tulisan Arab (phone ni sahaja)</span><div class="seg">${ASIZE.map((a, i) => `<button class="${i === asize() ? 'on' : ''}" data-act="asize" data-n="${i}">${a[1]}</button>`).join('')}</div>
        ${Q.ayat && Q.ayat['1:1'] ? `<div class="arab" style="text-align:center">${esc(Q.ayat['1:1'].ar)}</div>` : ''}</div>
      <button class="btn ghost wide" data-act="tutup">Tutup</button><p class="sm" style="text-align:center">Versi ${esc(window.JI_CONFIG.version)}</p></div>`;
  const shRejab = () => `<div class="in">${head('Malam 1 Rejab', 'List 20 doa', '<button class="btn ghost" data-act="tutup">Tutup</button>')}${[1, 2].map(n => `<img class="tnf" src="img/rejab-${n}.jpg" alt="List doa bahagian ${n}">`).join('')}</div>`;
  /* Gabung (14 Dis 2026, Mira: tiada pop up): kotak nombor terus pada kad yang sedang dibaca, bar Gabung melekat di bawah. Nombor disimpan dalam phone ni. */
  const gab = () => S.gab || (S.gab = { no: DB.ls.get('gabNo', {}), t: '' });
  const gbItem = id => { const c = DB.get('cad/' + id), i = c || lib(id); return i && !dalamGabung(i) ? Object.assign(i, { _p: (c ? 'cad/' : 'lib/') + id }) : null; };
  const gbPilihan = () => Object.keys(gab().no).filter(gbItem).sort((a, b) => gab().no[a] - gab().no[b]);
  const gbTajuk = t => String(t || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const gbLulus = () => libAll().filter(i => String(i._id).startsWith('tg-') && !i.kad && (i.at || 0) > Date.now() - 30 * 864e5).sort((a, b) => (a.at || 0) - (b.at || 0));   // doa Telegram yang dah lulus tapi belum digabung
  const gbPilih = n => Array.from({ length: Math.max(20, DB.list('cad/').length + 5, n, ...Object.values(gab().no).map(x => x + 1)) + 1 }, (_, k) => `<option value="${k}"${k === n ? ' selected' : ''}>${k || '–'}</option>`).join('');
  /* tanda BARU: kad yang mula nampak dalam phone ni < 24 jam (Mira, 14 Dis 2026). Kali pertama: kad sedia ada dikira lama, kecuali kad tambahan. */
  function cadBaru(cad) {
    const m = DB.ls.get('cadLihat', null), k = {}, kini = Date.now();
    cad.forEach(c => { k[c._id] = m ? m[c._id] || kini : c._id.startsWith('tg-lengkap') ? kini : 1; });
    if (cad.length && JSON.stringify(k) !== JSON.stringify(m)) DB.ls.set('cadLihat', k);
    return new Set(cad.filter(c => kini - k[c._id] < 864e5).map(c => c._id));
  }
  function gbKotak(id) { const n = gab().no[id] || 0; return `<label class="gb-k"><select class="gb-n ${n ? 'on' : ''}" data-gb="${esc(id)}" aria-label="Nombor gabung">${gbPilih(n)}</select><span class="sm">Nombor<br>gabung</span></label>`; }
  function gbSegar() {               // kemas kotak dan bar tanpa lukis semula skrin (kedudukan bacaan kekal)
    const g = gab(); DB.ls.set('gabNo', g.no);
    document.querySelectorAll('[data-gb]').forEach(s => { const n = g.no[s.dataset.gb] || 0; s.innerHTML = gbPilih(n); s.classList.toggle('on', !!n); });
    gbBar();
  }
  function gbNombor(id, n) {         // nombor dah dipakai: kad bernombor = bertukar tempat, kad baru = diselit dan yang lain turun satu
    const g = gab(), lama = g.no[id], lain = Object.keys(g.no).find(x => x !== id && g.no[x] === n);
    if (n && lain && lama) g.no[lain] = lama;
    else if (n && lain) { let m = n, x = lain; while (x) { const k = m + 1, y = Object.keys(g.no).find(z => z !== x && z !== id && g.no[z] === k); g.no[x] = k; x = y; m = k; } }
    if (n) g.no[id] = n; else delete g.no[id];
    gbSegar();
  }
  function bukaDoa(id) {              // buka doa dalam senarai dan bawa skrin ke situ
    S.susun = ''; S.open = id; S.kad[id] = 0; render();
    requestAnimationFrame(() => document.getElementById('doa-' + id)?.scrollIntoView({ block: 'start' }));
  }
  function gbBar() {                 // di luar #app supaya tajuk yang sedang ditaip tak hilang bila sync
    let b = $('#gbbar');
    if (!b) {
      b = document.createElement('div'); b.id = 'gbbar'; b.hidden = true;
      b.innerHTML = '<input id="gb-t" autocomplete="off" aria-label="Tajuk doa gabungan" placeholder="Tajuk doa"><button class="btn" id="gb-ok" data-act="gbSimpan"></button><button class="btn ghost" data-act="gbKosong" aria-label="Kosongkan semua nombor">✕</button>';
      document.body.append(b);
    }
    const ada = !!S.uid && S.tab === 'doa' && !S.sheet && !kunci() && isAdmin(), ps = ada ? gbPilihan() : [];
    b.hidden = !ps.length; document.body.classList.toggle('gb-ada', !!ps.length);
    if (!ps.length) return;
    b.style.bottom = $('#tabbar').offsetHeight + 'px';
    const ok = $('#gb-ok'), t = $('#gb-t'); ok.disabled = ps.length < 2; ok.textContent = ps.length < 2 ? 'Pilih lagi' : 'Gabung ' + ps.length;
    if (!gab().t && document.activeElement !== t) t.value = gbTajuk(gbItem(ps[0]).t);
  }
  const SH = { rejab: shRejab, lagi: () => `<div class="in lagi">${head('Lagi', '', '<button class="btn ghost" data-act="tutup">Tutup</button>')}<div class="lagi-grid">${TABS.slice(UTAMA).map(tabBtn).join('')}</div></div>`, entry: shEntry, lihat: shLihat, add: shAdd, baca: shBaca, pday: shPDay, ganti: shGanti, fid: shFid, profil: shProfil, form: doaForm, surah: shSurah, zon: shZon, ...MJ.sheets, ...AK.sheets };
  /* audio ayat demi ayat (everyayah.com, Alafasy) */
  const AU = new Audio(); let auLeft = 0;
  const p3 = n => String(n).padStart(3, '0');
  function stopAudio() { AU.pause(); S.main = ''; auLeft = 0; }
  AU.addEventListener('ended', () => { if (--auLeft > 0) { AU.currentTime = 0; AU.play().catch(() => {}); } else { S.main = ''; render(); } });
  AU.addEventListener('error', () => { if (S.main) { S.main = ''; toast('Audio tak dapat dimainkan. Semak internet.'); render(); } });
  function openSheet(name, o) { S.sheet = { name, o: o || {} }; S.sheetDirty = true; render(); }
  function closeSheet() { if (S.main) stopAudio(); S.sheet = null; S.photo = ''; render(); }

  /* ---------- render ---------- */
  const VIEWS = { home: vHome, fam: vFam, amal: vAmal, doa: vDoa, zikir: vZikir, haf: vHaf, puasa: vPuasa, cal: vCal, solat: vSolat, recheck: vRecheck };
  function render() {
    if (KL.jalan) { KL.tunda = true; return; }       // tengah swipe kad: lukis selepas berhenti
    const app = $('#app'), tb = $('#tabbar'), sh = $('#sheet');
    document.documentElement.dataset.mode = mode();
    document.documentElement.style.setProperty('--asize', ASIZE[asize()][0]);
    $('meta[name="theme-color"]').content = mode() === 'gelap' ? '#10172e' : '#fffbf2';
    document.documentElement.setAttribute('data-lang', DB.ls.get('lang', 'bm'));
    S.uid = DB.auth.uid();
    if (kunci()) { S.gate = 'kod'; tb.hidden = true; sh.hidden = true; if (!$('#g-kod')) app.innerHTML = vGate(); return; }
    if (!S.uid || !DB.get('prof/' + S.uid)) { tb.hidden = true; sh.hidden = true; app.innerHTML = vGate(); return; }
    tb.hidden = false;
    document.body.dataset.sky = skyNow();
    tb.innerHTML = TABS.slice(0, UTAMA).map(tabBtn).join('') +
      `<button class="${TABS.slice(UTAMA).some(t => t[0] === S.tab) ? 'on' : ''}" data-act="lagi" aria-expanded="${S.sheet?.name === 'lagi'}" aria-controls="sheet"><svg class="ic"><use href="#i-lagi"/></svg><b>Lagi</b></button>`;
    if ($('#musafir') && S.tab === 'solat' && S.solatView === 'jejak') {
      // Kekalkan borang yang sedang diisi jika rekod dimuat semula.
      $('#sunat-hari').innerHTML = sunatHari();
      $('#qada').innerHTML = qadaRows();
      $('#musafir-log').innerHTML = musafirLog();
    } else if (S.tab === 'doa' && document.activeElement?.id === 'd-cari') {
      // sedang menaip carian: lukis senarai sahaja supaya papan kekunci phone tak tertutup
      $('#doa-isi').innerHTML = doaIsi(); $('#d-padam').hidden = !S.cari;
    } else app.innerHTML = VIEWS[S.tab]();
    if (S.sheet) {
      // borang: jangan lukis semula masa pengguna menaip
      const borang = S.sheet.name === 'form' || S.sheet.name === 'add' || S.sheet.name === 'profil' || S.sheet.name === 'akForm';
      if (!borang || S.sheetDirty) { const h = SH[S.sheet.name](S.sheet.o); if (!h) { S.sheet = null; sh.hidden = true; return; } sh.innerHTML = h; }
      S.sheetDirty = false; sh.hidden = false;
    } else { sh.hidden = true; sh.innerHTML = ''; }
    gbBar();
    hydrate();
  }
  /* tinggi ikut kad yang sedang dibuka (bukan kad paling panjang); dikira semula bila isi / fon siap dimuat */
  const KAD_JARAK = 28, kadLangkah = g => g.clientWidth + KAD_JARAK;      // sama dengan column-gap .kad-g
  const KL = { sentuh: false, jalan: false, t: 0, tunda: false };          // semasa swipe: jangan ubah tinggi / lukis semula, kad boleh tersangkut separuh
  function kadHenti(g) {              // swipe dah berhenti: pastikan tepat pada satu kad, baru kemas tinggi dan titik
    clearTimeout(KL.t);
    if (KL.sentuh && Date.now() - KL.mula < 5000) { KL.t = setTimeout(() => kadHenti(g), 400); return; }      // jari masih di skrin (had 5 s, kalau touchend terlepas)
    KL.sentuh = false;
    if (g.isConnected) {
      const n = Math.max(0, Math.min(g.children.length - 1, Math.round(g.scrollLeft / kadLangkah(g)))), x = n * kadLangkah(g);
      if (Math.abs(g.scrollLeft - x) > 2 && !KL.paksa) { KL.paksa = true; g.scrollTo({ left: x, behavior: 'smooth' }); KL.t = setTimeout(() => kadHenti(g), 350); return; }
      if (Math.abs(g.scrollLeft - x) > 2) g.scrollLeft = x;
      S.kad[g.dataset.kad] = n; kadTinggi(g); if (g.nextElementSibling) [...g.nextElementSibling.children].forEach((t, k) => t.classList.toggle('on', k === n));
    }
    KL.paksa = KL.jalan = false; if (KL.tunda) { KL.tunda = false; render(); }
  }
  const kadTinggi = g => { const k = g.children[S.kad[g.dataset.kad] || 0]; if (k && k.offsetHeight) g.style.height = k.offsetHeight + 'px'; };
  const KADRO = new ResizeObserver(es => !KL.jalan && new Set(es.map(e => e.target.parentElement).filter(Boolean)).forEach(kadTinggi));
  function hydrate() {
    document.querySelectorAll('.kad-g').forEach(g => { const n = S.kad[g.dataset.kad]; if (n) g.scrollLeft = n * kadLangkah(g); kadTinggi(g); [...g.children].forEach(k => KADRO.observe(k)); });
    MJ.fit(); if (document.fonts) document.fonts.ready.then(() => MJ.fit());
    document.querySelectorAll('img[data-img]:not([src])').forEach(im => { DB.imgGet(im.dataset.img).then(d => { if (d) im.src = d; }).catch(() => {}); });
  }

  /* ---------- tindakan ---------- */
  const A = {
    tab(el) { S.tab = el.dataset.t; S.fam = ''; S.open = ''; S.cari = ''; S.panduan = ''; window.scrollTo(0, 0); closeSheet(); },
    mode() { DB.ls.set('mode', mode() === 'gelap' ? 'cerah' : 'gelap'); render(); },
    asize(el) {   // Profil ialah borang (tak dilukis semula supaya taipan tak hilang): tukar terus pada halaman
      DB.ls.set('asize', +el.dataset.n || 0); document.documentElement.style.setProperty('--asize', ASIZE[asize()][0]);
      el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
    },
    lagi() { openSheet('lagi'); },
    rejabGambar() { openSheet('rejab'); },
    tutup() { closeSheet(); },
    notisTutup(el) { DB.ls.set('ni-' + el.dataset.id, 1); render(); },
    /* pintu masuk */
    async gKod() {
      const k = val('g-kod').toUpperCase(); if (k.length < 4) return toast('Kod sekurang-kurangnya 4 aksara');
      if (kunci()) {
        if (S.buka) return; S.buka = true; toast('Menyemak kod…');
        const url = await bukaApi(k); S.buka = false;
        if (!url) return toast('Kod salah');
        try { localStorage.setItem('ji-api', url); localStorage.setItem('ji-api-e', window.JI_CONFIG.apiEnc); sessionStorage.setItem('ji-kod', k); } catch (e) { return toast('Simpanan phone disekat'); }
        location.reload(); return;
      }
      if (window.JI_CONFIG.apiEnc && !(await bukaApi(k))) return toast('Kod salah');   // kod mesti sama dengan kunci alamat (elak Sheet baru didaftar dengan kod lain)
      try { await DB.auth.kod(k); } catch (e) { return toast(e.message); }
      S.gate = ahli().length ? 'pilih' : 'daftar'; render();
    },
    gPilih(el) { S.gateUid = el.dataset.u; S.gate = 'pin'; render(); },
    gBaru() { S.gate = 'daftar'; S.photo = ''; render(); },
    gBalik() { S.gate = 'pilih'; render(); },
    async gPin() {
      try { await DB.auth.masuk(S.gateUid, val('g-pin')); } catch (e) { return toast(e.message); }
      S.uid = DB.auth.uid(); S.tab = 'home'; render();
    },
    async gDaftar() {
      const name = val('pf-name'), pin = val('pf-pin');
      if (!name) return toast('Isi nama panggilan');
      if (!/^\d{4}$/.test(pin)) return toast('PIN mesti 4 angka');
      // elak profil berganda: nama yang sama dah ada = orang tu patut pilih nama dia, bukan daftar baru
      if (ahli().some(p => String(p.name || '').trim().toLowerCase() === name.trim().toLowerCase())) {
        S.gate = 'pilih'; render(); return toast('Nama ' + name + ' dah ada. Tekan nama kau dalam senarai dan masukkan PIN.');
      }
      let r;
      try { r = await DB.auth.daftar(uidNew(), pin, { name, jawi: val('pf-jawi') || jawi(name), rel: val('pf-rel'), bio: val('pf-bio'), photo: S.photo || '' }); } catch (e) { return toast(e.message); }
      S.uid = DB.auth.uid(); S.photo = ''; S.jawiManual = false; S.tab = 'home'; render();
      toast(r.admin ? 'Selamat datang. Kau pentadbir app ni.' : 'Selamat datang');
    },
    profil() { S.photo = ''; openSheet('profil'); },
    pfSave() {
      const name = val('pf-name'); if (!name) return toast('Isi nama panggilan');
      const up = { name, jawi: val('pf-jawi') || jawi(name), rel: val('pf-rel'), bio: val('pf-bio') };
      if (S.photo) up.photo = S.photo;
      DB.merge('prof/' + S.uid, up); closeSheet(); toast('Profil disimpan');
    },
    keluar() { DB.auth.keluar(); S.uid = ''; S.seedOk = false; S.sheet = null; S.gate = 'pilih'; render(); },
    pickPhoto() { $('#pf-file').click(); },
    pickImg() { $('#f-file').click(); },
    /* garis masa */
    zonPilih() { openSheet('zon'); },
    zonSet(el) { DB.merge('priv/' + S.uid + '/set', { zon: el.dataset.z }); W.gagal = ''; closeSheet(); toast('Zon ' + el.dataset.z + ' dipilih'); },
    tick(el) { const d = tickDoc(), k = el.dataset.k; if (d.k[k]) delete d.k[k]; else d.k[k] = 1; DB.put('priv/' + S.uid + '/tick-' + today(), d); },
    puasaHari() {
      const on = !!puasaDoc().d[today()], akan = jenisAsal(today()); setPuasa(today(), on ? '' : akan || puasaJenis(today())); toast(on ? 'Tanda puasa dibuang' : 'Ditanda berpuasa hari ini');
      // ada baki ganti dan hari ni boleh diganti: buka helaian "Puasa apa?" (sama macam kalendar tab Puasa) supaya boleh pilih Ganti Ramadan
      if (!on && !akan && gantiKira().jum && bolehGanti(pd(today()))) openSheet('pday', { d: today() });
    },
    entry(el) { openSheet('entry', { k: el.dataset.k }); },
    rmEntry(el) { setTl(tl => tl.filter(e => e.k !== el.dataset.k)); closeSheet(); toast('Dibuang dari garis masa'); },
    addCustom() { openSheet('add', {}); },
    addLib(el) {
      if ((me().tl || []).some(e => e.id === el.dataset.id)) return toast('Dah ada dalam garis masa kau');
      openSheet('add', { id: el.dataset.id });
    },
    addSave(el) {
      const id = el.dataset.id, t = id ? '' : val('a-t');
      if (!id && !t) return toast('Isi nama amalan');
      const e = { k: (id ? 'l-' : 'c-') + uidNew(), slot: val('a-slot'), tm: val('a-tm') };
      if (id) e.id = id; else e.t = t;
      setTl(tl => tl.concat([e])); closeSheet(); toast('Masuk garis masa ' + slotName(e.slot).toLowerCase());
    },
    recheck(el) {
      const id = el.dataset.id, oleh = rcSiapa(id);
      if (oleh.length && rcBoleh(oleh)) return A.rcSiap(el);
      if (oleh.length) return toast('Dah ada dalam senarai Recheck');
      const p = me(); p.rc = Object.assign({}, p.rc, { [id]: Math.max(Date.now(), rcOk(id) + 1) });
      DB.put('prof/' + S.uid, p); toast('Masuk senarai Recheck');
    },
    rcSiap(el) {
      const id = el.dataset.id, oleh = rcSiapa(id), p = me(); if (!rcBoleh(oleh)) return;
      if (p.rc) delete p.rc[id];
      if (isAdmin() && oleh.some(o => o.uid !== S.uid)) p.rcOk = Object.assign({}, p.rcOk, { [id]: Math.max(Date.now(), oleh.at(-1).at) });
      DB.put('prof/' + S.uid, p); toast(rcSiapa(id).length ? 'Tanda kau dibuang' : 'Dibuang dari senarai Recheck');
    },
    susun(el) { const id = el.dataset.id; if (id) susunKe(id, ''); else { const g = S.susun; S.susun = ''; S.susunKad = ''; bukaDoa(g); } },
    skGerak(el) { const id = el.dataset.id, g = lib((lib(id) || {}).dlm) || {}; kadPindah(id, kadDari(g).findIndex(k => k._id === id) + +el.dataset.d); },
    skMasuk(el) { kadMasuk(el.dataset.id, S.susun); },
    keDoa(el) { S.doaCat = 'Semua'; S.cari = ''; bukaDoa(el.dataset.id); },
    keKad(el) { document.getElementById('kad-' + el.dataset.id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
    gbIsi() { const g = gab(); g.no = {}; DB.list('cad/').sort((a, b) => (a.at || 0) - (b.at || 0)).forEach((c, n) => { g.no[c._id] = n + 1; }); gbSegar(); },
    gbKosong() { const g = gab(); g.no = {}; g.t = ''; gbSegar(); },
    gbLulus() { S.gbLulus = !S.gbLulus; render(); },
    gbSimpan() {
      const t = val('gb-t'), its = gbPilihan().map(gbItem).filter(Boolean); if (!isAdmin()) return;
      if (!t) return toast('Isi tajuk'); if (its.length < 2) return toast('Pilih sekurang-kurangnya 2');
      const id = uidNew(), kad = [], tag = new Set(), src = (its[0].kad ? kadDari(its[0])[0] : its[0]) || {};
      its.forEach(i => {
        const p = i._p, lid = p.slice(4); (i.tag || []).forEach(x => tag.add(x)); delete i._p;
        if (i._id) delete i._id;
        if (i.kad) { kadDari(i).forEach(k => { kad.push(k._id); DB.merge('lib/' + k._id, { dlm: id }); }); DB.del('lib/' + lid); }   // doa yang dah bergabung: kadnya masuk ikut turutan
        else if (p.startsWith('cad/')) { kad.push(lid); DB.put('lib/' + lid, Object.assign(bersihCad(i), { dlm: id })); DB.del('cad/' + lid); }
        else { kad.push(lid); DB.merge('lib/' + lid, { dlm: id }); }
      });
      DB.put('lib/' + id, { t, cat: its[0].cat || 'Harian', sub: its[0].sub || '', slot: '', src: src.src || 'kongsi', tag: [...tag], kad, at: Date.now() });
      S.gab = { no: {}, t: '' }; DB.ls.set('gabNo', {}); S.gbLulus = false; S.doaCat = 'Semua'; S.cari = ''; bukaDoa(id); toast(kad.length + ' kad digabung');
    },
    pisah(el) {
      const id = el.dataset.id, i = lib(id); if (!isAdmin() || !i || !i.kad || !confirm('Pisahkan semula kad-kad ni?')) return;
      kadDari(i).forEach(k => DB.merge('lib/' + k._id, { dlm: '' })); DB.del('lib/' + id); S.susun = ''; S.open = ''; render(); toast('Kad dipisahkan');
    },
    dtag(el) {
      const p = el.dataset.p, t = el.dataset.t; if (!isAdmin()) return;
      const on = (p.startsWith('lib/') ? lib(p.slice(4)) : DB.get(p) || {})?.tag || [];
      DB.merge(p, { tag: on.includes(t) ? on.filter(x => x !== t) : on.concat(t) });   // doa terbina: hanya medan tag menindih seed
    },
    /* screenshot asal doa dari Telegram (medan `asal` = id gambar dalam tab IMG); loader bar ikut masa sebab Apps Script tak beri kemajuan sebenar */
    async asal(el) {
      document.querySelector('.asal-pop')?.remove();
      const p = document.createElement('div'); p.className = 'asal-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Gambar asal');
      p.innerHTML = '<button class="asal-x" aria-label="Tutup">✕</button><div class="asal-ld" role="status"><i class="asal-sp"></i><span>Membuka gambar… <b>0%</b></span><div class="asal-bar"><i></i></div></div>';
      p.addEventListener('click', ev => { if (ev.target === p || ev.target.closest('.asal-x')) p.remove(); });
      document.body.append(p);
      const t0 = Date.now(), jam = setInterval(() => { const n = Math.min(95, Math.round(100 * (1 - Math.exp(-(Date.now() - t0) / 2500)))); const b = p.querySelector('b'); if (!b || !p.isConnected) return clearInterval(jam); b.textContent = n + '%'; p.querySelector('.asal-bar i').style.width = n + '%'; }, 120);
      try {
        const d = await DB.imgGet(el.dataset.id); if (!d) throw new Error('tiada');
        const im = new Image(); im.alt = 'Gambar asal doa'; im.src = d; p.querySelector('.asal-ld').replaceWith(im);
      } catch (e) { p.querySelector('.asal-ld').innerHTML = '<span>Gambar tak dapat dibuka. Semak internet, kemudian cuba lagi.</span>'; }
      clearInterval(jam);
    },
    lihat(el) { openSheet('lihat', { id: el.dataset.id }); },
    baca(el) { openSheet('baca', { slot: el.dataset.s, i: 0 }); },
    bacaPrev() { S.sheet.o.i = Math.max(0, S.sheet.o.i - 1); render(); },
    bacaNext(el) {
      const d = tickDoc(); d.k[el.dataset.k] = 1; DB.put('priv/' + S.uid + '/tick-' + today(), d);
      const n = (me().tl || []).filter(e => e.slot === S.sheet.o.slot && e.id && hasBacaan(lib(e.id))).length;
      if (S.sheet.o.i >= n - 1) { closeSheet(); toast('Selesai. Semoga diterima.'); } else { S.sheet.o.i++; render(); $('#sheet .in').scrollTop = 0; }
    },
    naik(el) {
      const slot = S.sheet.o.slot;
      setTl(tl => {
        const idx = tl.map((e, i) => (e.slot === slot && e.id && hasBacaan(lib(e.id)) ? i : -1)).filter(i => i >= 0), pos = idx.findIndex(i => tl[i].k === el.dataset.k);
        if (pos > 0) { const a = idx[pos - 1], b = idx[pos], t = tl[a]; tl[a] = tl[b]; tl[b] = t; }
        return tl;
      });
    },
    /* doa */
    cat(el) { S.doaCat = el.dataset.c; S.open = ''; render(); },
    kump(el) { S.kump = S.kump === el.dataset.c ? '' : el.dataset.c; render(); },
    nsub(el) { S.niatSub = el.dataset.c; S.open = ''; render(); },
    lang() { const l = DB.ls.get('lang', 'bm') === 'bm' ? 'en' : 'bm'; DB.ls.set('lang', l); document.documentElement.setAttribute('data-lang', l); },
    tutupDoa() { S.open = ''; render(); window.scrollTo(0, 0); },
    cariPadam() { S.cari = ''; const i = $('#d-cari'); i.value = ''; i.focus(); render(); },
    open(el) { $('#d-cari')?.blur(); S.open = S.open === el.dataset.id ? '' : el.dataset.id; render(); },
    form(el) {
      const id = el.dataset.id || '', cad = el.dataset.cad || '';
      openSheet('form', { id, cad, item: id ? lib(id) : cad ? DB.get('cad/' + cad) : null });
    },
    async formSave(el) {
      const t = val('f-t'); if (!t) return toast('Isi tajuk');
      // baca borang SEBELUM muat naik gambar (borang mungkin ditutup / ditukar semasa menunggu)
      const sheet = S.sheet, old = (sheet && sheet.o.item) || {};
      const f = { t, cat: val('f-cat'), sub: val('f-sub'), slot: val('f-slot'), src: val('f-src'), ref: val('f-ref'), rumi: val('f-rumi'), bm: val('f-bm'), en: val('f-en'), nota: val('f-nota') };
      let img = S.formImg || '';
      if (/^data:/.test(img)) {           // gambar baru: simpan berasingan, dokumen pegang id sahaja
        const iid = uidNew();
        try { await DB.imgPut(iid, img); } catch (e) { return toast('Gambar tak dapat disimpan: ' + e.message); }
        img = 'i:' + iid;
      }
      const adm = isAdmin();
      const it = Object.assign({}, old, f, { img });
      delete it._p; delete it._id; delete it.semak; delete it.dari;
      if (it.cat !== 'Niat') delete it.sub;
      if (adm) {
        DB.put('lib/' + (el.dataset.id || uidNew()), it);
        if (el.dataset.cad) DB.del('cad/' + el.dataset.cad);
        toast('Disimpan');
      } else { DB.put('cad/' + uidNew(), Object.assign(it, { by: S.uid, at: Date.now() })); toast('Cadangan dihantar untuk kelulusan'); }
      if (S.sheet === sheet) closeSheet();
    },
    async lamaMasuk() {
      if (!isAdmin()) return;
      const lama = DB.lama(), siap = DB.ls.get('lamaSiap', []); let n = 0, gagal = 0;
      for (const it of lama) {
        const id = it._id; delete it._id;
        if (/^i:/.test(it.img || '')) {   // gambar dalam phone: hantar ke Sheet juga
          try { const d = await DB.imgGet(it.img.slice(2)); if (d) await DB.imgPut(it.img.slice(2), d); else it.img = ''; } catch (e) { gagal++; continue; }
        }
        DB.put('lib/' + id, Object.assign(it, { at: Date.now() })); siap.push(id); n++;
      }
      DB.ls.set('lamaSiap', siap);
      await DB.flush().catch(() => {});   // outbox kekal dalam phone kalau gagal; dihantar semula bila online
      const tunggu = DB.pending() > 0;
      toast(n + ' doa ' + (tunggu ? 'disimpan, akan dihantar ke keluarga bila ada internet' : 'dibawa masuk') + (gagal ? '. ' + gagal + ' gagal (gambar tak dapat dihantar), tekan lagi bila ada internet' : ''));
      render();
    },
    lamaTutup() { DB.ls.set('lamaTutup', 1); render(); },
    lulus(el) { const c = DB.get('cad/' + el.dataset.id); if (!c || !isAdmin()) return; DB.put('lib/' + el.dataset.id, bersihCad(c)); DB.del('cad/' + el.dataset.id); toast('Diluluskan'); },
    tolak(el) { if (isAdmin() && confirm('Tolak cadangan ni? Ia akan dibuang.')) { DB.del('cad/' + el.dataset.id); toast('Ditolak'); } },
    padam(el) {
      const id = el.dataset.id, kd = kadDari(lib(id) || {}), gid = (lib(id) || {}).dlm, ind = gid && lib(gid);
      if (ind && ind.kad) {            // satu kad dalam doa gabungan: kad lain kekal, nombor dikira semula
        const ks = kadDari(ind), no = ks.findIndex(k => k._id === id), baki = ks.filter(k => k._id !== id);
        if (!isAdmin() || no < 0 || !confirm(`Padam kad ${no + 1} dari ${ks.length}? Kad lain kekal.`)) return;
        if (baki.length > 1) DB.merge('lib/' + gid, { kad: baki.map(k => k._id) });
        else { baki.forEach(k => DB.merge('lib/' + k._id, { dlm: '' })); DB.del('lib/' + gid); S.open = baki.length ? baki[0]._id : ''; }      // tinggal satu: jadi doa biasa
        if (SEED[id]) DB.put('lib/' + id, { hapus: 1, at: Date.now() }); else DB.del('lib/' + id);
        S.kad[gid] = Math.min(no, baki.length - 1);
        if (S.sheet) closeSheet(); else render();
        return toast('Kad dipadam');
      }
      if (!isAdmin() || !confirm(kd.length ? 'Padam doa ni dan semua ' + kd.length + ' kad di dalamnya untuk semua orang? (Pisahkan = simpan kad berasingan)' : 'Padam doa ni untuk semua orang?')) return;
      kd.forEach(k => { if (SEED[k._id]) DB.put('lib/' + k._id, { hapus: 1, at: Date.now() }); else DB.del('lib/' + k._id); });
      if (SEED[id]) DB.put('lib/' + id, { hapus: 1, at: Date.now() }); else DB.del('lib/' + id);   // item terbina: tanda dipadam
      S.open = ''; if (S.sheet) closeSheet(); toast('Dipadam');
    },
    /* keluarga */
    fam(el) { S.fam = el.dataset.u; window.scrollTo(0, 0); render(); },
    famBack() { S.fam = ''; render(); },
    async pinReset(el) {
      const pin = prompt('PIN baru 4 angka untuk ahli ni:'); if (pin == null) return;
      if (!/^\d{4}$/.test(pin)) return toast('PIN mesti 4 angka');
      try { await DB.auth.pinReset(el.dataset.u, pin); toast('PIN ditukar'); } catch (e) { toast(e.message); }
    },
    famEntry(el) { openSheet('entry', { uid: S.fam, k: el.dataset.k }); },
    salin(el) {
      const e = ((DB.get('prof/' + el.dataset.u) || {}).tl || []).find(x => x.k === el.dataset.k); if (!e) return;
      if (e.id && (me().tl || []).some(x => x.id === e.id)) return toast('Dah ada dalam garis masa kau');
      const n = { k: (e.id ? 'l-' : 'c-') + uidNew(), slot: e.slot, tm: e.tm || '' };
      if (e.id) n.id = e.id; else n.t = e.t;
      setTl(tl => tl.concat([n])); closeSheet(); toast('Masuk garis masa kau');
    },
    /* zikir */
    zset(el) { S.zset = el.dataset.c; S.zi = 0; render(); },
    zi(el) { S.zi = +el.dataset.i; render(); },
    kira(el) {
      const k = 'tasbih-' + today(), c = DB.ls.get(k, {}), it = lib(el.dataset.id), tgt = (it && it.n) || 33;
      c[el.dataset.id] = (c[el.dataset.id] || 0) + 1; DB.ls.set(k, c);
      if (c[el.dataset.id] === tgt) {
        if (navigator.vibrate) navigator.vibrate([80, 60, 80]);
        const n = libAll().filter(i => i.zikir === S.zset).length;
        if (S.zi < n - 1) { S.zi++; toast('Cukup ' + tgt + '. Seterusnya.'); } else toast('Cukup ' + tgt + '. Set selesai.');
      } else if (navigator.vibrate) navigator.vibrate(8);
      render();
    },
    reset(el) { const k = 'tasbih-' + today(), c = DB.ls.get(k, {}); delete c[el.dataset.id]; DB.ls.set(k, c); render(); },
    keZikir(el) { S.tab = 'zikir'; S.zset = el.dataset.c; S.zi = 0; render(); },
    /* hafalan */
    rak(el) { S.rak = el.dataset.c; render(); },
    hafOpen(el) {
      const k = el.dataset.k; S.rev = {}; S.sorok = false; S.tab = 'haf'; openSheet('surah', { k });
      loadSurah(k).then(() => {
        render();
        const pos = (DB.get('priv/' + S.uid + '/haf') || {}).pos, e = pos && pos.k === k && document.getElementById('ay-' + pos.no);
        if (e) e.scrollIntoView({ block: 'start' });
      }).catch(() => { closeSheet(); toast('Surah tak dapat dimuatkan'); });
    },
    hafTutup() { stopAudio(); closeSheet(); },
    hafSet(el) { const d = DB.get('priv/' + S.uid + '/haf') || { s: {} }; if (el.dataset.v) d.s[el.dataset.k] = el.dataset.v; else delete d.s[el.dataset.k]; DB.put('priv/' + S.uid + '/haf', d); },
    tanda(el) { const d = DB.get('priv/' + S.uid + '/haf') || { s: {} }; d.pos = { k: el.dataset.k, no: +el.dataset.n }; if (!d.s[el.dataset.k]) d.s[el.dataset.k] = 'sedang'; DB.put('priv/' + S.uid + '/haf', d); toast('Penanda di ayat ' + el.dataset.n); },
    sorok() { S.sorok = !S.sorok; S.rev = {}; render(); },
    terj() { S.terj = !S.terj; render(); },
    ulang() { S.ulang = { 1: 3, 3: 5, 5: 10, 10: 1 }[S.ulang || 1]; render(); },
    dedah(el) { (S.rev = S.rev || {})[el.dataset.n] = 1; render(); },
    main(el) {
      const id = el.dataset.s + ':' + el.dataset.n;
      if (S.main === id) { stopAudio(); return render(); }
      S.main = id; auLeft = S.ulang || 1;
      AU.src = 'https://everyayah.com/data/Alafasy_128kbps/' + p3(el.dataset.s) + p3(el.dataset.n) + '.mp3';
      AU.play().catch(() => { S.main = ''; toast('Audio tak dapat dimainkan'); render(); });
      render();
    },
    solatView(el) { S.solatView = el.dataset.k; render(); },
    panduanOpen(el) {
      S.panduanScroll = window.scrollY;
      S.panduan = el.dataset.id;
      render(); window.scrollTo(0, 0);
      $('.lekat button')?.focus({ preventScroll: true });
    },
    panduanKembali() {
      const id = S.panduan;
      S.panduan = ''; render(); window.scrollTo(0, S.panduanScroll);
      $(`[data-act="panduanOpen"][data-id="${id}"]`)?.focus({ preventScroll: true });
    },
    sunatTick(el) {
      const k = el.dataset.k, d = today(), ticks = sunatDoc(d);
      DB.merge(priv('sunat-' + d), { [k]: !ticks[k] });
    },
    qada(el) {
      const k = el.dataset.k, q = qadaDoc();
      DB.merge(priv('qada'), { [k]: Math.max(0, (q[k] || 0) + Number(el.dataset.n)) });
    },
    musafirPadam(el) {
      const catatan = musafirDoc();
      delete catatan[el.dataset.id];
      DB.put(priv('musafir'), catatan);
    },
    /* puasa, hari penting */
    pm(el) { const m = S.pm || new Date(); S.pm = new Date(m.getFullYear(), m.getMonth() + (+el.dataset.n), 1); S.pd = ymd(S.pm).slice(0, 7) === today().slice(0, 7) ? today() : ymd(S.pm); render(); },
    pw(el) { S.pw = (S.pw || 0) + Number(el.dataset.n); render(); },
    pv(el) { S.pv = el.dataset.v; render(); },
    pDay(el) { S.pd = el.dataset.d; render(); $('#p-aksi')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    pJenis(el) { openSheet('pday', { d: el.dataset.d }); },
    pBuat(el) {
      const x = el.dataset.d, st = el.dataset.s;
      if (st === 'puasa' && x === today()) { if (!puasaDoc().d[x]) A.puasaHari(); return; }
      const doc = puasaDoc(), lama = doc.d[x], akan = jenisAsal(x), k = gantiKira();
      const jenis = st === 'batal' ? '' : akan || (st === 'plan' && k.jum && gantiJadual(k).tarikh.some(d => ymd(d) === x) ? 'Ganti' : puasaJenis(x));
      tandaPuasa(x, st, jenis);
      const k2 = gantiKira();
      toast(st === 'plan' ? 'Akan puasa: ' + namaJenis(jenis) : st === 'batal' ? 'Ditanda tak jadi puasa' + (lama === 'Ganti' && k2.jum > k.jum ? ' · baki ganti ' + k2.jum + ' hari' : '') : 'Ditanda berpuasa' + (jenis === 'Ganti' && k2.jum < k.jum ? ' · tinggal ' + k2.jum + ' hari ganti' : ''));
      if (st === 'puasa' && !akan && k.jum && bolehGanti(pd(x))) openSheet('pday', { d: x });
    },
    pSet(el) {
      const lama = puasaDoc().d[el.dataset.d], baru = el.dataset.j, sebelum = gantiKira().jum;
      const plan = el.dataset.d > today() || stPuasa(puasaDoc(), el.dataset.d) === 'plan';   // tukar jenis rancangan = kekal rancangan, baki belum turun
      tandaPuasa(el.dataset.d, !baru ? '' : plan ? 'plan' : 'puasa', baru); closeSheet();
      if (plan) { if (baru) toast('Akan puasa: ' + namaJenis(baru)); return; }
      if (lama !== 'Ganti' && baru !== 'Ganti') return;
      const k = gantiKira();
      if (baru === 'Ganti' && lama !== 'Ganti') toast(k.jum < sebelum ? 'Ganti ditanda · tinggal ' + k.jum + ' hari' : 'Ganti ditanda');
      else if (lama === 'Ganti' && baru !== 'Ganti') toast(k.jum > sebelum ? 'Baki ganti naik semula: ' + k.jum + ' hari' : 'Tanda Ganti dibuang');
    },
    /* puasa ganti */
    gUbah() { const k = gantiKira(); openSheet('ganti', { L: k.lewat, C: k.kini, hamil: k.hamil, tua: k.tua, uz: Math.min(k.uz, k.lewat), jd: k.jd, th: thKini() }); },
    gStep(el) {
      const o = S.sheet.o, f = el.dataset.f; o[f] = Math.max(0, (o[f] || 0) + Number(el.dataset.n));
      o.hamil = Math.min(o.hamil, o.L + o.C); o.uz = Math.min(o.uz || 0, o.L); render();
    },
    gJdSet(el) { S.sheet.o.jd = el.dataset.j; render(); },
    gSimpan() { const o = S.sheet.o; gantiSimpan(o); closeSheet(); toast('Baki disimpan: ' + (o.L + o.C) + ' hari'); },
    gJd() {
      const k = gantiKira(), ks = Object.keys(JADUAL), jd = ks[(ks.indexOf(k.jd) + 1) % ks.length];
      gantiSet({ jd }); toast('Jadual: ' + JADUAL[jd]);
    },
    fid() { openSheet('fid'); },
    fidNg(el) { gantiSet({ ng: el.dataset.n, br: el.dataset.n === 'sel' ? 1 : 0 }); },
    fidBr(el) { gantiSet({ br: +el.dataset.i }); },
    fidKadar() { const v = parseFloat(val('f-kadar').replace(',', '.')); if (!(v > 0 && v < 1000)) return toast('Masukkan kadar dalam RM, contoh 4.50'); gantiSet({ kadar: v }); toast('Kadar ' + rm(v) + ' sehari'); },
    fidBayar() {
      const k = gantiKira();
      if (!confirm('Tanda fidyah ' + rm(k.fidWajib) + ' dah dibayar? Jumlah fidyah yang dah wajib jadi RM0. Baki ganti kekal.')) return;
      gantiSimpan({ L: k.lewat, C: k.kini, th: k.lewatTh ? thKini() : k.th, hamil: 0, tua: 0, uz: 0, jd: k.jd }, true); toast('Fidyah ditanda dah dibayar');
    },
    fidGanda() { gantiSet({ ganda: gantiKira().ganda ? 0 : 1 }); },
    hm(el) { const m = S.hm || new Date(); S.hm = new Date(m.getFullYear(), m.getMonth() + (+el.dataset.n), 1); render(); },
    ...MJ.actions,
    ...AK.actions
  };

  const SEKALI = new Set(['gKod', 'gPin', 'gDaftar', 'pinReset', 'formSave', 'lamaMasuk']);
  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-act]');
    if (!el) { if (ev.target.id === 'sheet') closeSheet(); return; }
    if (el.disabled) return;
    const f = A[el.dataset.act]; if (!f) return;
    if (SEKALI.has(el.dataset.act)) {          // butang yang hantar ke Sheet: satu tekan sahaja sehingga siap (elak profil berganda)
      if (S.sibuk) return;
      S.sibuk = true; el.disabled = true; const asal = el.textContent; el.textContent = 'Sebentar…';
      Promise.resolve(f(el)).catch(e => { console.error(e); toast('Ada masalah, cuba lagi'); })
        .finally(() => { S.sibuk = false; if (el.isConnected) { el.disabled = false; el.textContent = asal; } });
      return;
    }
    Promise.resolve(f(el)).catch(e => { console.error(e); toast('Ada masalah, cuba lagi'); });
  });
  document.addEventListener('submit', ev => {
    if (ev.target.id !== 'musafir') return;
    ev.preventDefault();
    const jenis = val('m-jenis'), waktu = val('m-waktu'), tarikh = val('m-tarikh');
    if (!S.uid || !MUSAFIR.includes(jenis) || !waktuMusafir(jenis).includes(waktu) || !tarikh) return;
    DB.merge(priv('musafir'), { [uidNew()]: { jenis, waktu, tarikh, tempat: val('m-tempat'), at: Date.now() } });
    $('#m-tempat').value = '';
  });
  document.addEventListener('change', async ev => {
    if (ev.target.id === 'm-jenis') $('#m-waktu').innerHTML = opts(waktuMusafir(ev.target.value));
    if (ev.target.dataset.ch && MJ.change[ev.target.dataset.ch]) { MJ.change[ev.target.dataset.ch](ev.target); return; }
    if (ev.target.dataset.ch && AK.change[ev.target.dataset.ch]) { AK.change[ev.target.dataset.ch](ev.target); return; }
    const t = ev.target, f = t.files && t.files[0]; if (!f) return;
    try {
      if (t.id === 'pf-file') { S.photo = await resize(f, 220, 0.72); if (S.photo.length > 38000) S.photo = await resize(f, 150, 0.6); $('#pf-prev').innerHTML = `<img src="${S.photo}" alt="">`; }
      if (t.id === 'f-file') { S.formImg = await resize(f, 900, 0.7); if (S.formImg.length > 380000) S.formImg = await resize(f, 700, 0.55); $('#f-prev').innerHTML = `<img class="arimg" src="${S.formImg}" alt="">`; }
    } catch (e) { toast('Gambar tak dapat dibaca'); }
  });
  document.addEventListener('change', ev => { const d = ev.target.dataset || {}; if (d.gb) gbNombor(d.gb, +ev.target.value); if (d.sk) kadPindah(d.sk, +ev.target.value); if (d.masuk && ev.target.value) kadMasuk(d.masuk, ev.target.value); });
  document.addEventListener('touchstart', ev => { if (ev.target.closest?.('.kad-g')) { KL.sentuh = true; KL.mula = Date.now(); KL.paksa = false; } }, { passive: true });
  ['touchend', 'touchcancel'].forEach(e => document.addEventListener(e, ev => {
    if (!KL.sentuh || ev.touches.length) return; KL.sentuh = false;
    const g = document.querySelector('.kad-g'); if (g && KL.jalan) { clearTimeout(KL.t); KL.t = setTimeout(() => kadHenti(g), 140); }
  }, { passive: true }));
  document.addEventListener('scroll', ev => {             // swipe kad gabungan: ingat kedudukan, gerakkan titik
    const g = ev.target; if (!g.classList || !g.classList.contains('kad-g') || !g.clientWidth) return;
    if (!KL.jalan && Math.abs(g.scrollLeft - (S.kad[g.dataset.kad] || 0) * kadLangkah(g)) < 2) return;
    KL.jalan = true; clearTimeout(KL.t); KL.t = setTimeout(() => kadHenti(g), 140);
    }, true);
  document.addEventListener('input', ev => {            // jana nama Jawi masa menaip nama, selagi Jawi belum disentuh
    if (ev.target.id === 'd-cari') { S.cari = ev.target.value; S.open = ''; $('#doa-isi').innerHTML = doaIsi(); $('#d-padam').hidden = !S.cari; hydrate(); }
    if (ev.target.id === 'gb-t') gab().t = ev.target.value;
    if (ev.target.id === 'pf-jawi') S.jawiManual = true;
    if (ev.target.id === 'pf-name' && !S.jawiManual) { const j = $('#pf-jawi'); if (j) j.value = jawi(ev.target.value); }
  });
  document.addEventListener('keydown', ev => { if (ev.target.id === 'd-cari' && ev.key === 'Enter') ev.target.blur(); });
  window.addEventListener('ji-nota', e => toast(e.detail));
  window.addEventListener('ji-penuh', () => toast('Simpanan phone penuh. Buang gambar yang besar.'));

  /* ---------- mula ---------- */
  sistemGelap.addEventListener('change', render);
  fetch('data/ayat.json').then(r => r.json()).then(j => { Q.ayat = j; render(); }).catch(() => {});
  /* senarai zon: terkini dari API (disimpan seminggu), sandaran data/zon.json */
  (function zonLoad() {
    const c = DB.ls.get('zon', null);
    if (c && Array.isArray(c.z) && c.z.length) Q.zon = c.z;
    if (c && Date.now() - c.at < 7 * 864e5) return;
    fetch('https://api.waktusolat.app/zones').then(r => { if (!r.ok) throw new Error('zon'); return r.json(); })
      .then(j => { const z = j.filter(x => x && x.jakimCode).map(x => [x.jakimCode, x.negeri || '', x.daerah || '']); if (!z.length) throw new Error('kosong'); Q.zon = z; DB.ls.set('zon', { at: Date.now(), z }); render(); })
      .catch(() => { if (!Q.zon) fetch('data/zon.json').then(r => r.json()).then(j => { Q.zon = j; render(); }).catch(() => {}); });
  })();
  window.addEventListener('online', () => { W.gagal = ''; render(); });
  function kemasLangit() {
    if (!$('#tabbar').hidden && document.visibilityState === 'visible') document.body.dataset.sky = skyNow();
  }
  document.addEventListener('visibilitychange', kemasLangit);
  setInterval(kemasLangit, 60000);
  /* pop up imsak (7 Dis 2026, Mira): hari yang ditanda puasa / akan puasa, dan setiap hari Ramadan kecuali "Tak jadi"; hanya masa app terbuka (tiada notifikasi).
     15, 10, 5 minit: hilang sendiri selepas 3 saat. Masuk imsak (sampai Subuh): kekal sampai ditekan. Setiap satu keluar sekali sehari (DB.ls 'imsakPop'). */
  let popT = 0, bukaLama = '';
  const popTutup = () => { clearTimeout(popT); const e = $('#imsak'); if (e) e.remove(); };
  function popBuka(n, w) {
    popTutup();
    const e = document.createElement('div'); e.id = 'imsak'; e.className = 'imsak'; e.setAttribute('role', n ? 'status' : 'alertdialog'); e.setAttribute('aria-label', 'Peringatan imsak');
    e.innerHTML = n ? `<div><h3>Imsak dah dekat</h3><strong>${n}</strong><p>minit lagi, pukul ${fmtTm(w.imsak)}</p><i></i></div>`
      : `<div><h3>Dah masuk waktu imsak</h3><strong>${fmtTm(w.imsak).split(' ')[0]}</strong><p>Subuh pukul ${fmtTm(w.subuh)}</p><button class="kb big">Okay, tutup</button></div>`;
    document.body.appendChild(e);
    if (n) popT = setTimeout(popTutup, 3000);
    else { const b = e.querySelector('button'); b.onclick = () => { DB.ls.set('imsakPop', { d: S.uid + today(), n: [15, 10, 5, 0] }); popTutup(); }; b.focus(); }
  }
  function semakImsak() {
    if (document.visibilityState !== 'visible') return;
    if (!S.uid || $('#tabbar').hidden) return popTutup();
    const x = today(), kini = x + dahBuka(x);
    if (kini !== bukaLama) { const mula = !bukaLama; bukaLama = kini; if (!mula && S.tab === 'puasa') render(); }   // masuk Maghrib / hari baru: butang hijau jadi sticker
    const doc = puasaDoc(), st = stPuasa(doc, x), ram = (H.hij(new Date()) || {}).m === 9;   // Ramadan: setiap hari tanpa perlu tanda, kecuali "Tak jadi puasa"
    if (st === 'batal' || (!st && !ram)) return popTutup();
    const w = waktuHari(); if (!w) return;
    const p = DB.ls.get('waktu', { p: [] }).p.find(q => q.day === myNow().day); if (!p) return;
    const im = p.imsak || p.fajr - 600, saat = Date.now() / 1000, baki = im - saat;
    const n = baki <= 0 ? (saat < p.fajr ? 0 : -1) : [15, 10, 5].find(m => baki <= m * 60 && baki > m * 60 - 60) ?? -1;
    if (n < 0) return;
    const l = DB.ls.get('imsakPop', null), ada = l && l.d === S.uid + x ? l.n : [];
    if (ada.includes(n)) return;
    if (!n) { if (!$('#imsak button')) popBuka(0, w); return; }     // ditanda dah keluar hanya bila Mira tekan tutup
    DB.ls.set('imsakPop', { d: S.uid + x, n: ada.concat(n) }); popBuka(n, w);
  }
  setInterval(semakImsak, 2000);
  document.addEventListener('visibilitychange', semakImsak);
  if (DB.auth.hasKod()) S.gate = 'pilih';
  DB.on(render);
  /* kunci zoom (Mira, 5 Dis 2026): iPhone abaikan user-scalable=no, jadi sekat pinch dan tekan dua kali di sini */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let tapAkhir = 0, tapEl = null;
  document.addEventListener('touchend', e => {
    const t = Date.now();
    const el = e.target.closest('.qada-btn');   // butang + / − sahaja: tekan laju tetap dikira, tak zoom. Tempat lain dibiar (dulu leret laju jadi klik hantu)
    if (t - tapAkhir < 350 && el && el === tapEl && !el.disabled) { e.preventDefault(); el.click(); }   // dua tekan pada butang yang SAMA sahaja
    tapAkhir = t; tapEl = el;
  }, { passive: false });
  render();
  (function sambungKod() {   // kod yang ditaip sebelum muat semula (buka kunci alamat sync)
    let k = ''; try { k = sessionStorage.getItem('ji-kod') || ''; sessionStorage.removeItem('ji-kod'); } catch (e) {}
    const i = $('#g-kod'); if (!k || !DB.remote || DB.auth.hasKod() || !i) return;
    i.value = k; S.sibuk = true; A.gKod().catch(() => {}).finally(() => { S.sibuk = false; });
  })();
  if ('serviceWorker' in navigator && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
  /* versi baru (5 Dis 2026): semak config.js dari pelayan masa buka dan setiap kali app kembali ke depan; beza = jalur "Versi baru" */
  const VER = window.JI_CONFIG.version;
  async function semakVersi() {
    if (/^(localhost|127\.)/.test(location.hostname) || $('#versi')) return;
    try {
      const t = await (await fetch('js/config.js?t=' + Date.now(), { cache: 'no-store' })).text(), v = (t.match(/version: '([^']+)'/) || [])[1];
      if (!v || v === VER) return;
      const b = document.createElement('button'); b.id = 'versi'; b.className = 'versi';
      b.innerHTML = '<b>Versi baru ada</b><span>Tekan untuk kemaskini</span>';
      b.onclick = async () => {
        b.disabled = true; b.querySelector('span').textContent = 'Mengemaskini…';
        // cache mushaf (ji-mushaf-*) kekal: data tak berubah, Murajaah dan Mod Kanak-kanak perlukannya bila offline
        // app ni SAHAJA: Home Syafiq kongsi domain miracikcit.github.io, jadi cache hs-* dan service worker dia jangan disentuh (semakan Codex 6 Dis)
        try { const asas = new URL('./', location.href).href, r = await navigator.serviceWorker?.getRegistrations?.(); await Promise.all((r || []).filter(x => String(x.scope).startsWith(asas)).map(x => x.unregister()));
          const ks = (await caches.keys()).filter(k => k.startsWith('ji-') && !k.startsWith('ji-mushaf-')), m = await caches.open('ji-mushaf-1');
          for (const k of ks) { try { const c = await caches.open(k); for (const q of await c.keys()) if (q.url.includes('/data/mushaf/') && !(await m.match(q, { ignoreSearch: true }))) { const x = await c.match(q); if (x) await m.put(q, x); } } catch (e) {} await caches.delete(k); } } catch (e) {}
        location.replace(location.pathname + '?v=' + v);
      };
      document.body.appendChild(b);
    } catch (e) {}
  }
  semakVersi();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) semakVersi(); });
})();
