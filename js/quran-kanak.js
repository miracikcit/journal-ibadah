/* Pembaca Quran kanak-kanak (7 Dis 2026, Mira): SATU fail untuk Journal Ibadah dan Home Syafiq.
   Sumber sebenar: JOURNAL-IBADAH/app/js/quran-kanak.js. Ubah di situ, kemudian salin ke HOMESYAFIQ/app/js/ (cmp mesti sama).
   Satu ayat satu skrin: Arab berwarna tajwid + nombor ayat di hujung, butang bulat hukum (pop up), rumi, BM, EN.
   Data: data/mushaf/k1/<n>.json (tools/bina_kanak.py). Home beri <script data-base="https://…/k1/">: simpan dalam cache 'qk-1' (offline).
   QKanak.buka({ s, nama, i, hujung: { t, fn }, tutup(i), sandaran(s) }) · hujung tiada = butang tutup · sandaran = Arab sahaja bila data tak dapat. */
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
  const C = {}, S = { o: null, A: null, i: 0, pct: 0, gagal: 0, ke: 0 };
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
    return `<p class="qk-ar ${saiz}" lang="ar" dir="rtl">${warna(x, '', 0, null, `<span class="qk-no" role="img" aria-label="ayat ${no}">&nbsp;${nom(no)}</span>`)}</p>
      ${hk.length ? `<div class="qk-hk" role="group" aria-label="Hukum tajwid, tekan untuk belajar">${hk.map(k => { const z = x[1].find(q => q[2] === k);
        return `<button type="button" data-qk="h:${k}"><i style="background:${H[k][0]}" lang="ar">${esc(x[0].slice(z[0], z[1]).replace(/\s+/g, '').replace(/[^ء-يٱٰۥۦ]/g, '').slice(0, 1).replace(/[ٰۥۦ]/, 'ـ$&'))}</i><span>${esc(H[k][1])}</span></button>`; }).join('')}</div>` : ''}
      ${x[2] ? `<div class="qk-tx"><div class="ru"><b>RUMI</b><p>${esc(x[2])}</p></div><div class="bm"><b>BM</b><p lang="ms">${esc(x[3])}</p></div><div class="en"><b>EN</b><p lang="en">${esc(x[4])}</p></div></div>`
        : '<p class="qk-off">Rumi, makna dan warna tajwid keluar bila ada internet.</p>'}`;
  }
  function lukis() {
    const el = document.getElementById('qkrd'), o = S.o; if (!el || !o) return;
    const A = S.A, n = A ? A.length : 0, akhir = n && S.i >= n - 1;
    el.innerHTML = `<div class="qk-in"><div class="qk-h"><span><b>${esc(o.nama)}</b>${n ? `<small>ayat ${S.i + 1} / ${n}</small>` : ''}</span><button type="button" class="qk-x" data-qk="x" aria-label="Tutup">✕</button></div>
      <div class="qk-bar"><i style="width:${n ? ((S.i + 1) / n * 100).toFixed(1) : 0}%"></i></div>
      <div class="qk-b">${n ? `<div class="qk-m">${isi(A[S.i], S.i + 1)}</div>`
        : S.gagal ? '<div class="qk-m qk-w"><p>Tak dapat buka surah. Sambung internet, kemudian cuba lagi.</p><button type="button" class="qk-btn" data-qk="r">↻ Cuba lagi</button></div>'
        : '<div class="qk-m qk-w"><span class="qk-sp"></span><p>Sedang buka surah… <b id="qk-pct">0%</b></p><div class="qk-ld"><i id="qk-ldi"></i></div></div>'}</div>
      <div class="qk-f"><button type="button" class="qk-btn" data-qk="p" ${S.i <= 0 ? 'disabled' : ''}>‹ Sebelum</button>${akhir
        ? `<button type="button" class="qk-btn ok" data-qk="${o.hujung ? 'e' : 'x'}">${esc(o.hujung ? o.hujung.t : '✓ HABIS! Tutup')}</button>`
        : `<button type="button" class="qk-btn go" data-qk="n" ${n ? '' : 'disabled'}>Seterusnya ›</button>`}</div></div>`;
  }
  function pop(k) {
    const el = document.getElementById('qkrd'), h = H[k], x = S.A && S.A[S.i]; if (!el || !h || !x) return; popTutup();
    const d = document.createElement('div'); d.className = 'qk-pop'; d.dataset.qk = 'c';
    d.innerHTML = `<div class="qk-card" role="dialog" aria-modal="true" aria-label="${esc(h[1])}" data-qk="-" style="--c:${h[0]}"><div class="qk-ph"><i></i><h2>${esc(h[1])}</h2></div>
      <div class="qk-ex" lang="ar" dir="rtl">${contoh(x, k)}</div><h3>Apa dia?</h3><p>${esc(h[2])}</p><h3>Macam mana nak baca?</h3><p class="cr">${esc(h[3])}</p>
      ${/harakat/.test(h[2] + h[3]) ? '<p class="nt">1 harakat = lebih kurang satu kali buka atau tutup jari.</p>' : ''}<button type="button" class="qk-btn go" data-qk="c">Faham!</button></div>`;
    el.appendChild(d); d.querySelector('button').focus({ preventScroll: true });
  }
  function popTutup() { const p = document.querySelector('#qkrd .qk-pop'); if (p) p.remove(); return !!p; }
  function tanggal() { clearInterval(tmr); const el = document.getElementById('qkrd'); if (el) el.remove(); document.removeEventListener('keydown', kunci); S.o = null; S.ke++; if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true }); fokus = null; }
  function tutup() { const o = S.o, i = S.A ? S.i : -1; tanggal(); if (o && o.tutup) o.tutup(i); }
  function kunci(e) { if (e.key === 'Escape' && !popTutup()) tutup(); }
  function tekan(e) {
    const t = e.target.closest('[data-qk]'); if (!t || !S.o) return; e.stopPropagation();
    const a = t.dataset.qk, n = S.A ? S.A.length : 0;
    if (a[0] === 'h') return pop(a.slice(2));
    if (a === 'c') return void popTutup();
    if (a === 'x') return tutup();
    if (a === 'r') return mula();
    if (a === 'e') { const f = S.o.hujung.fn; tanggal(); return f(); }
    if (a === 'p' && S.i > 0) S.i--; else if (a === 'n' && S.i < n - 1) S.i++; else return;
    lukis();
  }
  function mula() {
    const o = S.o, ke = ++S.ke, t0 = Date.now(); S.A = null; S.gagal = 0; lukis(); clearInterval(tmr);
    tmr = setInterval(() => { const p = Math.min(95, Math.round(95 * (1 - Math.exp(-(Date.now() - t0) / 1500)))), a = document.getElementById('qk-pct'), b = document.getElementById('qk-ldi'); if (a) a.textContent = p + '%'; if (b) b.style.width = p + '%'; }, 120);
    muat(o.s).catch(e => { if (!o.sandaran) throw e; return o.sandaran(o.s).then(T => T.map(t => [t, [], '', '', ''])); })
      .then(A => { if (S.ke !== ke) return; S.A = A; S.i = Math.max(0, Math.min(S.i, A.length - 1)); }, () => { if (S.ke === ke) S.gagal = 1; })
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
@media (max-width:480px){.qk-hk button{width:84px;font-size:13px}.qk-hk i{width:52px;height:52px;font-size:26px}.qk-tx>div{grid-template-columns:1fr;gap:2px;padding:11px 14px}}
@media (prefers-reduced-motion:reduce){.qk-card{animation:none}}`;
    document.head.appendChild(s);
  }
  return { buka, muat, nom, H };
})();
