/* Mod Kanak-kanak (6 Dis 2026, design A "Misi Bintang" pilihan Mira): ibu bapa tambah anak sendiri, sesi murajaah di phone ibu bapa.
   Data dalam profil ibu bapa (nampak semua ahli keluarga, keputusan Mira): prof/<uid>.anak = [{
     id, n (nama), av (emoji), s: [nombor surah], q: 3|5 soalan, hint: 1|0, st: jumlah bintang,
     log: {tarikh: bil sesi} (90 hari), mq: {surah: tarikh habis baca Muqaddam}, lemah: {'s:a': {c: 0..2, due}} (ayat jawapan), hero: 'maliq' (sambung Hero Maliq) }]
   Ayat lemah: Ulang = esok; Boleh 3 kali = buang (jarak 1, 3, 7 hari), sama macam Hero Maliq.
   Hero Maliq: Mac mini (jambatan_journal.py) tulis prof/<bot>.hero.maliq {s, ak, lemah, rv}; baca log anak hero:'maliq' untuk mata Hero.
   Teks ayat dari data mushaf Murajaah (MJ.loadS / MJ.ay), tiada Arab ditaip. */
window.JIAnak = function (C, MJ) {
  'use strict';
  const { DB, S, esc, render, openSheet, closeSheet, toast, today, ymd } = C;
  const AV = ['🌙', '⭐', '🚀', '🦁', '🐱', '🌷', '🦋', '🐳', '🦄', '🐢'];
  const ASAS = [1].concat(Array.from({ length: 37 }, (_, i) => 78 + i));   // Al-Fatihah + Juz 30
  /* Muqaddam (8 Dis 2026, Mira: gaya dashboard Muqaddam Maliq di Home Syafiq): Al-Fatihah, kemudian An-Nas hingga An-Naba'. [surah, nama, ayat]
     TAK ditulis ke `log`: log anak hero:'maliq' jadi Hero Points melalui jambatan. Pelekat dan hari berturut kira log + mq. */
  const MQ = [[1,'Al-Fatihah',7],[114,'An-Nas',6],[113,'Al-Falaq',5],[112,'Al-Ikhlas',4],[111,'Al-Masad',5],[110,'An-Nasr',3],[109,'Al-Kafirun',6],[108,'Al-Kauthar',3],[107,"Al-Ma'un",7],[106,'Quraisy',4],[105,'Al-Fil',5],[104,'Al-Humazah',9],[103,"Al-'Asr",3],[102,'At-Takathur',8],[101,"Al-Qari'ah",11],[100,"Al-'Adiyat",11],[99,'Az-Zalzalah',8],[98,'Al-Bayyinah',8],[97,'Al-Qadr',5],[96,"Al-'Alaq",19],[95,'At-Tin',8],[94,'Asy-Syarh',8],[93,'Ad-Duha',11],[92,'Al-Lail',21],[91,'Asy-Syams',15],[90,'Al-Balad',20],[89,'Al-Fajr',30],[88,'Al-Ghasyiyah',26],[87,"Al-A'la",19],[86,'At-Tariq',17],[85,'Al-Buruj',22],[84,'Al-Insyiqaq',25],[83,'Al-Mutaffifin',36],[82,'Al-Infitar',19],[81,'At-Takwir',29],[80,"'Abasa",42],[79,"An-Nazi'at",46],[78,"An-Naba'",40]], MQ_HARI = 3;
  const tambah = (t, n) => { const d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const senarai = uid => { const a = (DB.get('prof/' + uid) || {}).anak; return Array.isArray(a) ? a : []; };
  const simpan = list => DB.merge('prof/' + S.uid, { anak: list });
  const cari = id => senarai(S.uid).find(a => a.id === id);
  const kemas = (id, fn) => { const l = senarai(S.uid).map(a => Object.assign({}, a)), a = l.find(x => x.id === id); if (!a) return; fn(a); simpan(l); return a; };
  const heroData = () => { const b = DB.list('prof/').find(p => p.bot && p.hero && p.hero.maliq); return b ? b.hero.maliq : null; };
  function streak(log) { log = log || {}; let n = 0, t = today(); if (!log[t]) t = tambah(t, -1); while (log[t]) { n++; t = tambah(t, -1); } return n; }
  /* 8 Dis 2026 (Mira): Muqaddam disambung dua hala dengan Home Syafiq untuk anak hero:'maliq'. a.mq = dibaca di sini, hero.mq = dibaca di Home Syafiq (tak disalin ke a.mq) */
  const mqM = a => Object.assign({}, a.hero === 'maliq' ? (heroData() || {}).mq : null, a.mq);
  const mqN = a => { const M = mqM(a); return MQ.filter(x => M[x[0]]).length; };
  /* anak pentadbir bernama Maliq disambung sendiri (sekali; togol yang Mira tutup disimpan '' dan tak dihidupkan semula) */
  function sambung(id) {
    const a = cari(id), l = senarai(S.uid);
    if (a && a.hero === undefined && /^maliq$/i.test(String(a.n).trim()) && (DB.get('prof/' + S.uid) || {}).admin && !l.some(x => x.hero === 'maliq')) kemas(id, k => { k.hero = 'maliq'; });
  }
  const aktif = a => { const o = Object.assign({}, a.log); Object.values(mqM(a)).forEach(t => { o[t] = o[t] || 1; }); return o; };
  const mqHari = a => { const M = mqM(a), t = today(), dah = MQ.filter(x => M[x[0]] === t); return MQ.filter(x => dah.includes(x) || MQ.filter(y => !M[y[0]]).slice(0, Math.max(0, MQ_HARI - dah.length)).includes(x)); };
  const umur = a => 'Muqaddam ' + mqN(a) + ' / ' + MQ.length + ' · ' + streak(aktif(a)) + ' hari berturut';
  function muqaddam(a) {
    const M = mqM(a), t = today(), n = mqN(a), tot = MQ.length, L = mqHari(a), rd = L.filter(x => M[x[0]]).length, nx = L.find(x => !M[x[0]]), id = esc(a.id);
    const av = `<span class="ak-av">${esc(a.av || '⭐')}</span>`, dots = `<span class="akm-dots" aria-hidden="true">${L.map(x => `<i class="${M[x[0]] ? 'on' : ''}"></i>`).join('')}</span>`;
    return [`<div class="akm-top"><div><h2>Muqaddam</h2><b>${n} / ${tot} surah</b></div><span class="akm-bar"><i style="width:${(n / tot * 100).toFixed(1)}%"></i></span></div>
      ${nx && rd < MQ_HARI ? `<button class="akm-now" data-act="akBaca" data-id="${id}" data-n="${nx[0]}">${av}<span class="akm-nt"><small>${rd ? 'SAMBUNG BACA' : 'JOM BACA HARI NI'}</small><b>${esc(nx[1])}</b>${dots}<em>${rd} / ${L.length} surah hari ni</em></span><span class="akm-go">${rd ? 'SAMBUNG' : 'MULA'} ›</span></button>`
        : `<div class="akm-now">${av}<span class="akm-nt"><small>${n >= tot ? 'KHATAM MUQADDAM!' : 'HEBAT!'}</small><b>${n >= tot ? 'MasyaAllah, ' + esc(a.n) + '!' : 'Hari ni dah siap ✓'}</b>${n >= tot ? '' : dots + '<em>Esok sambung lagi</em>'}</span></div>`}`,
      `<div class="akm-grid">${MQ.map((x, i) => { const d = M[x[0]], now = !d && L.includes(x); return `<button class="akm-card ${d ? 'done' : now ? 'now' : 'lock'}" data-act="akBaca" data-id="${id}" data-n="${x[0]}"><span class="akm-no">${d ? '✓' : i + 1}</span><span class="akm-ct"><b>${esc(x[1])}</b><small>${x[2]} ayat${d ? '<br>dah baca' : now ? '<br>hari ni' : ''}</small></span></button>`; }).join('')}</div>`];
  }
  function bacaMq(id, n) {
    const a = cari(id), x = MQ.find(y => y[0] === n); if (!a) return;
    QKanak.buka({ s: n, nama: x ? x[1] : MJ.sname(n), ingat: 'j:' + id + ':' + n, sandaran: s => MJ.loadS(s).then(A => A.map(v => v[0])),
      hujung: x && !mqM(a)[n] ? { t: '✓ DAH BACA SURAH NI', fn: () => {
        const b = kemas(id, k => { k.mq = Object.assign({}, k.mq); k.mq[n] = k.mq[n] || today(); }); render(); if (!b) return;
        const L = mqHari(b), nx = L.find(y => !mqM(b)[y[0]]);   // 3 surah sehari: terus buka surah seterusnya
        if (nx) bacaMq(id, nx[0]); else toast(mqN(b) >= MQ.length ? 'Khatam Muqaddam! MasyaAllah' : 'Muqaddam hari ni dah siap ✓');
      } } : null });
  }
  const bintang = (n, cls) => `<svg class="ak-st ${cls || ''}" viewBox="-25 -25 50 50" aria-hidden="true"><use href="#ak-star"/></svg>`.repeat(n);
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="ak-star" d="m0-24 7 15 17 2-12 12 3 17L0 14l-15 8 3-17-12-12 17-2Z" stroke-linejoin="round"/></defs></svg>';
  const LANGIT = `<svg class="ak-art" viewBox="0 0 340 180" aria-hidden="true"><circle cx="170" cy="88" r="70" fill="#574984" opacity=".42"/><ellipse cx="170" cy="85" rx="138" ry="36" transform="rotate(-18 170 85)" fill="none" stroke="#b9acf0" stroke-dasharray="3 7"/><path d="M-43 42V-3Q-43-34 0-63Q43-34 43-3V42Z" transform="translate(170 100)" fill="#28345e" stroke="#ffd792" stroke-width="2"/><path d="M178 61a27 27 0 1 0 17 39 24 24 0 0 1-17-39" fill="#ffd792"/>${[[64, 58, .65], [270, 79, .75], [108, 130, .35], [230, 34, .33], [295, 124, .28], [38, 113, .25]].map(([x, y, s]) => `<use href="#ak-star" transform="translate(${x} ${y}) scale(${s})" fill="#ffd792"/>`).join('')}</svg>`;

  /* ---------- Keluarga: kotak "Anak saya" / anak ahli lain ---------- */
  function kad(a, uid) {
    const h = a.hero === 'maliq' ? heroData() : null;
    return `<button class="ak-kid" data-act="${uid === S.uid ? 'akBuka' : 'akLihat'}" data-id="${esc(a.id)}" data-u="${esc(uid)}"><span class="ak-av">${esc(a.av || '⭐')}</span>
      <span class="grow"><b>${esc(a.n)}</b><small>${esc(umur(a))} · ${+a.st || 0} ★</small>${h ? `<small class="ak-hero">Hero Maliq: ${(h.s || []).length + (h.ak ? 1 : 0)} lulus · ${(h.lemah || []).length} ayat lemah</small>` : ''}</span><span class="go">›</span></button>`;
  }
  function famBox(uid) {
    const l = senarai(uid), sendiri = uid === S.uid;
    if (!sendiri && !l.length) return '';
    return `<div class="ak-box">${DEFS}<div class="ak-top"><span class="lbl">${sendiri ? 'Anak saya' : 'Anak'}</span><span class="ak-tag">Mod Kanak-kanak</span></div>
      ${l.map(a => kad(a, uid)).join('') || '<p class="sm">Tambah anak untuk baca Muqaddam dan murajaah bersama. Kemajuan anak nampak pada semua ahli keluarga.</p>'}
      ${sendiri ? '<button class="ak-btn" data-act="akTambah">+ Tambah anak</button>' : ''}</div>`;
  }

  /* ---------- helaian anak (ibu bapa) ---------- */
  function shAnak(o) {
    const a = cari(o.id); if (!a) return '';
    const minggu = weekRow(aktif(a)), [mqAtas, mqGrid] = muqaddam(a);
    const lem = Object.keys(a.lemah || {}).sort();
    return `<div class="in full ak">${DEFS}<div class="ak-head"><button class="ak-x" data-act="tutup">‹ Keluarga</button><button class="ak-tag" data-act="akUbah" data-id="${esc(a.id)}">⚙ Ubah tetapan</button></div>
      <div class="ak-me"><span class="ak-av big">${esc(a.av || '⭐')}</span><h1>${esc(a.n)}</h1><p>${esc(umur(a))} · ${+a.st || 0} ★</p></div>
      ${(a.s || []).length ? `<button class="ak-btn" data-act="akMula" data-id="${esc(a.id)}">Misi hafalan · ${a.q || 3} soalan</button>` : ''}
      ${mqAtas}
      ${mqGrid}
      ${minggu}
      ${(a.s || []).length ? `<div class="ak-card"><span class="lbl">Surah hafalan ${esc(a.n)} (${a.s.length})</span><div class="ak-chips">${a.s.map(n => `<button class="ak-chip" data-act="akBaca" data-id="${esc(a.id)}" data-n="${n}">📖 ${esc(MJ.sname(n))}</button>`).join('')}</div></div>` : ''}
      ${lem.length ? `<div class="ak-card"><span class="lbl">Ayat nak diulang</span><p class="ak-sur">${lem.map(k => { const [s, x] = k.split(':'); return esc(MJ.sname(+s)) + ' ' + x; }).join(' · ')}</p></div>` : ''}
      </div>`;
  }
  function weekRow(log) {
    log = log || {}; const d = new Date(today() + 'T00:00:00'), mon = tambah(today(), -((d.getDay() + 6) % 7));
    return `<div class="ak-week"><h3>Pelekat minggu ini</h3><ol>${['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Aha'].map((h, i) => { const t = tambah(mon, i), ada = !!log[t]; return `<li aria-label="${h}${ada ? ', ada pelekat' : ''}"><span class="${ada ? 'on' : ''}">${ada ? '★' : ''}</span>${h}</li>`; }).join('')}</ol></div>`;
  }
  /* anak ahli lain: baca sahaja */
  function shLihat(o) {
    const a = senarai(o.u).find(x => x.id === o.id); if (!a) return '';
    const p = DB.get('prof/' + o.u) || {};
    return `<div class="in full ak">${DEFS}<div class="ak-head"><button class="ak-x" data-act="tutup">‹ Kembali</button><span class="ak-tag">Anak ${esc(p.name || '')}</span></div>
      <div class="ak-me"><span class="ak-av big">${esc(a.av || '⭐')}</span><h1>${esc(a.n)}</h1><p>${esc(umur(a))} · ${+a.st || 0} ★</p></div>${weekRow(aktif(a))}
      ${(a.s || []).length ? `<div class="ak-card"><span class="lbl">Surah hafalan</span><p class="ak-sur">${a.s.map(n => esc(MJ.sname(n))).join(' · ')}</p></div>` : ''}</div>`;
  }

  /* borang tambah / ubah anak */
  function shForm(o) {
    const a = o.id ? cari(o.id) || {} : {}, f = S.akF || (S.akF = { n: a.n || '', av: a.av || AV[0], s: (a.s || []).slice(), q: a.q || 3, hint: a.hint == null ? 1 : a.hint, hero: a.hero || '' });
    const lain = f.s.filter(n => !ASAS.includes(n)), h = heroData(), admin = !!(DB.get('prof/' + S.uid) || {}).admin;
    const chip = n => `<button class="ak-chip ${f.s.includes(n) ? 'on' : ''}" data-act="akS" data-n="${n}">${esc(MJ.sname(n))}</button>`;
    return `<div class="in full ak">${DEFS}<div class="ak-head"><button class="ak-x" data-act="akBatal">‹ Batal</button><span class="ak-tag">${o.id ? 'Ubah' : 'Tambah'} anak</span></div>
      <div class="ak-card"><label class="lbl" for="ak-n">Nama</label><input id="ak-n" class="ak-in" maxlength="24" value="${esc(f.n)}" autocomplete="off">
        <span class="lbl">Ikon</span><div class="ak-avs">${AV.map(v => `<button class="${v === f.av ? 'on' : ''}" data-act="akAv" data-v="${v}">${v}</button>`).join('')}</div></div>
      ${o.id ? `<div class="ak-card"><span class="lbl">Surah hafalan untuk misi (${f.s.length})</span>
        ${h && f.hero === 'maliq' && (h.s || []).length ? '<button class="ak-btn ghost" data-act="akHeroS">Ambil surah dari Hero Maliq</button>' : ''}
        <div class="ak-chips">${ASAS.map(chip).join('')}${lain.map(chip).join('')}</div>
        <select class="ak-in" data-ch="akSL"><option value="">+ Surah lain…</option>${(MJ.M.idx ? MJ.M.idx.s : []).filter(x => !ASAS.includes(x.n) && !f.s.includes(x.n)).map(x => `<option value="${x.n}">${x.n}. ${esc(x.t)}</option>`).join('')}</select></div>` : ''}
      <div class="ak-card"><span class="lbl">Setiap misi</span><div class="ak-row">${[3, 5].map(n => `<button class="ak-chip ${f.q === n ? 'on' : ''}" data-act="akQ" data-n="${n}">${n} soalan</button>`).join('')}</div>
        <button class="ak-row ak-tg" data-act="akHint"><span class="grow">Butang petunjuk (perkataan pertama)</span><span class="tog ${f.hint ? 'on' : ''}"></span></button>
        ${admin ? `<button class="ak-row ak-tg" data-act="akHero"><span class="grow">Sambung Hero Maliq (Home Syafiq)<small>Muqaddam disambung dua hala, murajaah di sini dapat Hero Points</small></span><span class="tog ${f.hero ? 'on' : ''}"></span></button>` : ''}</div>
      <button class="ak-btn" data-act="akSimpan" data-id="${esc(o.id || '')}">Simpan</button>
      ${o.id ? `<button class="ak-btn ghost danger" data-act="akBuang" data-id="${esc(o.id)}">Buang ${esc(f.n || 'anak')}</button>` : ''}</div>`;
  }

  /* ---------- sesi anak ---------- */
  let sibuk = 0;
  async function mula(id) {
    const a = cari(id); if (!a || sibuk) return;
    if (!(a.s || []).length) { toast('Pilih surah dulu dalam Ubah tetapan'); return; }
    sibuk = 1;
    try {
      await MJ.loadIdx(); await Promise.all(a.s.map(MJ.loadS));
      if (!S.sheet || S.sheet.name !== 'akAnak' || S.sheet.o.id !== id) return;   // dah keluar masa memuat
      const pool = [];
      a.s.forEach(s => { const c = (MJ.sinfo(s) || {}).c || 0; for (let t = 2; t <= c; t++) pool.push({ s, a: t - 1 }); });   // soalan ayat a, jawapan a+1
      if (!pool.length) { toast('Surah terlalu pendek untuk sambung ayat'); return; }
      const L = a.lemah || {}, due = Object.keys(L).filter(k => L[k].due <= today()).map(k => k.split(':').map(Number)).filter(([s, x]) => pool.some(q => q.s === s && q.a === x - 1)).map(([s, x]) => ({ s, a: x - 1 }));
      const rest = pool.filter(q => !due.some(d => d.s === q.s && d.a === q.a));
      for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
      const qs = due.concat(rest).slice(0, Math.min(a.q || 3, pool.length));
      S.ak = { id, qs, i: 0, step: 'q', hint: 0, ans: 0, res: [], sv: [], ts: a.s.length >= 2 };
      openSheet('akSesi');
    } catch (e) { console.error(e); toast('Data surah tak dapat dimuatkan. Semak internet.'); }
    finally { sibuk = 0; }
  }
  function shSesi() {
    const m = S.ak, a = m && cari(m.id); if (!a) return '';
    const tot = m.qs.length, q = m.qs[m.i];
    const top = `<div class="ak-head"><button class="ak-x" data-act="akKeluar">‹ Keluar</button><span class="ak-tag">${esc(a.av || '⭐')} ${esc(a.n)}</span></div>
      <div class="ak-prog" role="img" aria-label="Soalan ${Math.min(m.i + 1, tot)} daripada ${tot}">${m.qs.map((_, i) => `<i class="${i < m.i || m.step === 'end' ? 'done' : i === m.i ? 'now' : ''}"></i>`).join('')}</div>`;
    if (m.step === 'end') {
      const ok = m.res.filter(r => r).length, sv = m.sv.filter(Boolean).length, n = Math.max(1, Math.min(3, Math.round((ok + sv) / (tot + m.sv.length) * 3)));
      return `<div class="in full ak">${DEFS}${top}<svg class="ak-art big" viewBox="0 0 340 180" role="img" aria-label="${n} bintang"><circle cx="170" cy="93" r="84" fill="#4d4079"/><circle cx="170" cy="93" r="70" fill="none" stroke="#b7a3ee" stroke-dasharray="2 7"/>${[[92, 94, -16, 1.1, 1], [170, 68, 0, 1.65, 2], [248, 94, 16, 1.1, 3]].map(([x, y, r, s, k]) => `<use href="#ak-star" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${k <= n ? '#ffd792' : '#3a3466'}" stroke="#ffd79266"/>`).join('')}</svg>
        <h2 class="ak-h2">MasyaAllah, ${esc(a.n)}!</h2><p class="ak-res">${ok} / ${tot} ayat boleh · +${n} ★ · ${streak(aktif(a))} hari berturut</p>
        ${m.res.length - ok ? `<p class="ak-res soft">${m.res.length - ok} ayat akan diulang esok.</p>` : ''}
        ${weekRow(aktif(a))}<button class="ak-btn" data-act="akKeluar">Siap</button></div>`;
    }
    const v = MJ.ay(q.s, q.a + 1), pv = MJ.ay(q.s, q.a);
    if (m.step === 'surah') {
      const pick = m.pick, opts = m.opts, betul = pick === q.s || MJ.kembar(q.s, q.a + 1).includes(pick);
      return `<div class="in full ak">${DEFS}${top}${LANGIT}<h2 class="ak-h2">Surah apa ni?</h2>${v ? `<div class="ak-ayah ans"><div class="mq" data-no="${QKanak.nom(q.a + 1)}">${esc(v[0])}</div></div>` : ''}
        <div class="ak-ans">${opts.map(n => `<button class="${pick ? (n === q.s || (n === pick && betul) ? 'ok' : n === pick ? 'no' : '') : ''}" ${pick ? 'disabled' : ''} data-act="akSurah" data-n="${n}"><b>${esc(MJ.sname(n))}</b><span class="mq-sm">${esc((MJ.sinfo(n) || {}).ar || '')}</span></button>`).join('')}</div>
        ${pick ? `<p class="ak-res">${betul ? 'Betul! ⭐' : 'Ini surah ' + esc(MJ.sname(q.s))}</p><button class="ak-btn" data-act="akNext">${m.i + 1 < tot ? 'Seterusnya' : 'Lihat bintang'}</button>` : ''}</div>`;
    }
    return `<div class="in full ak">${DEFS}${top}<div class="ak-stars3">${bintang(1, 's')}${bintang(1)}${bintang(1, 's')}</div>
      <h2 class="ak-h2">Sambung ayat ni!</h2>
      <div class="ak-ayah"><div class="mq" data-no="${QKanak.nom(q.a)}">${pv ? esc(pv[0]) : ''}</div></div>
      ${m.ans && v ? `<div class="ak-ayah ans"><span class="lbl">Ayat seterusnya</span><div class="mq" data-no="${QKanak.nom(q.a + 1)}">${esc(v[0])}</div></div>`
        : m.hint && v ? `<div class="ak-hint mq">${esc(MJ.kata1(v[0]))} …</div>` : ''}
      <div class="ak-row c">${a.hint !== 0 && !m.hint && !m.ans ? '<button class="ak-chip" data-act="akHintOn">💡 Petunjuk</button>' : ''}${!m.ans ? '<button class="ak-chip" data-act="akAns">Tengok jawapan</button>' : ''}</div>
      <div class="ak-act"><button class="ak-btn" data-act="akJawab" data-r="1">✓ Boleh!</button><button class="ak-btn ghost" data-act="akJawab" data-r="0">↻ Ulang</button></div></div>`;
  }
  function opsyen(q, a) {
    const kb = MJ.kembar(q.s, q.a + 1), lain = n => n !== q.s && !kb.includes(n);   // surah kembar (ayat sama teks) pun betul, jadi tak boleh jadi pilihan salah
    const own = (a.s || []).filter(lain);
    let pool = own.length >= 3 ? own : own.concat(ASAS.filter(n => lain(n) && !own.includes(n)));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const o = [q.s].concat(pool.slice(0, 3));
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }
  function seterusnya() {
    const m = S.ak;
    if (m.i + 1 < m.qs.length) { m.i++; m.step = 'q'; m.hint = 0; m.ans = 0; m.pick = 0; }
    else {
      m.step = 'end';
      const ok = m.res.filter(r => r).length, sv = m.sv.filter(Boolean).length, n = Math.max(1, Math.min(3, Math.round((ok + sv) / (m.qs.length + m.sv.length) * 3)));
      kemas(m.id, a => { a.log = Object.assign({}, a.log); a.log[today()] = (a.log[today()] || 0) + 1; Object.keys(a.log).sort().slice(0, -90).forEach(k => delete a.log[k]); a.st = (+a.st || 0) + n; });
    }
    render(); const sh = document.getElementById('sheet'); if (sh) sh.scrollTop = 0;
  }
  const baru = () => S.sheetDirty = true;
  const nm = () => { const e = document.getElementById('ak-n'); if (e && S.akF) S.akF.n = e.value; };
  const idxForm = () => MJ.loadIdx().then(() => { if (S.sheet && S.sheet.name === 'akForm') { nm(); baru(); render(); } }).catch(() => {});
  const actions = {
    akTambah() { S.akF = null; openSheet('akForm', {}); idxForm(); },
    akBuka(el) { sambung(el.dataset.id); MJ.loadIdx().catch(() => {}); openSheet('akAnak', { id: el.dataset.id }); },
    akLihat(el) { openSheet('akLihat', { id: el.dataset.id, u: el.dataset.u }); },
    akUbah(el) { S.akF = null; openSheet('akForm', { id: el.dataset.id }); idxForm(); },
    akBatal() { const id = S.sheet.o.id; S.akF = null; if (id) openSheet('akAnak', { id }); else closeSheet(); },
    akAv(el) { nm(); S.akF.av = el.dataset.v; baru(); render(); },
    akS(el) { const f = S.akF, n = +el.dataset.n; nm(); f.s = f.s.includes(n) ? f.s.filter(x => x !== n) : f.s.concat(n); baru(); render(); },
    akQ(el) { nm(); S.akF.q = +el.dataset.n; baru(); render(); },
    akHint() { nm(); S.akF.hint = S.akF.hint ? 0 : 1; baru(); render(); },
    akHero() { nm(); S.akF.hero = S.akF.hero ? '' : 'maliq'; baru(); render(); },
    akHeroS() { const h = heroData(), f = S.akF; nm(); ((h && h.s) || []).forEach(n => { if (!f.s.includes(n)) f.s.push(n); }); baru(); render(); toast('Surah Hero Maliq ditambah'); },
    akSimpan(el) {
      const f = S.akF, n = String((document.getElementById('ak-n') || {}).value || '').trim().slice(0, 24);
      if (!n) { toast('Tulis nama anak'); return; }
      const id = el.dataset.id, l = senarai(S.uid).map(a => Object.assign({}, a));
      const rec = { n, av: f.av, s: f.s.slice().sort((x, y) => x - y), q: f.q, hint: f.hint, hero: f.hero || (id ? '' : undefined) };
      let tid = id;
      if (id) {
        const a = l.find(x => x.id === id);
        if (!a) { S.akF = null; closeSheet(); toast('Anak ni dah dibuang dari phone lain'); return; }   // dibuang di peranti lain masa borang terbuka
        Object.assign(a, rec);
      }
      else { if (l.length >= 8) { toast('Maksimum 8 anak'); return; } tid = Date.now().toString(36); l.push(Object.assign({ id: tid, st: 0, log: {}, lemah: {} }, rec)); }
      if (rec.hero) l.forEach(a => { if (a.id !== tid && a.hero === rec.hero) a.hero = ''; });   // satu anak sahaja untuk Hero Maliq
      simpan(l); S.akF = null; sambung(tid); toast('Disimpan'); openSheet('akAnak', { id: tid });
    },
    akBuang(el) { const a = cari(el.dataset.id); if (!a || !confirm('Buang ' + a.n + ' dan semua bintangnya?')) return; simpan(senarai(S.uid).filter(x => x.id !== a.id)); S.akF = null; closeSheet(); toast('Dibuang'); },
    akBaca(el) { const n = +el.dataset.n, id = el.dataset.id; MJ.loadIdx().catch(() => {}).then(() => bacaMq(id, n)); },
    akMula(el) { return mula(el.dataset.id); },
    akHintOn() { S.ak.hint = 1; render(); },
    akAns() { S.ak.ans = 1; render(); },
    akJawab(el) {
      const m = S.ak; if (!m || Date.now() - (m.tj || 0) < 450) return; m.tj = Date.now();   // tekan dua kali laju = satu jawapan sahaja
      if (!cari(m.id)) { S.ak = null; closeSheet(); toast('Anak ni dah dibuang dari phone lain'); return; }
      const q = m.qs[m.i], ok = el.dataset.r === '1', k = q.s + ':' + (q.a + 1);
      m.res.push(ok);
      kemas(m.id, a => { const L = a.lemah = Object.assign({}, a.lemah), o = L[k];
        if (!ok) L[k] = { c: 0, due: tambah(today(), 1) };
        else if (o && o.due <= today()) { o.c = (o.c || 0) + 1; if (o.c >= 3) delete L[k]; else o.due = tambah(today(), [1, 3, 7][o.c]); } });
      if (m.ts) { m.step = 'surah'; m.opts = opsyen(q, cari(m.id)); m.pick = 0; render(); } else seterusnya();
    },
    akSurah(el) { const m = S.ak, q = m.qs[m.i]; m.pick = +el.dataset.n; m.sv.push(m.pick === q.s || MJ.kembar(q.s, q.a + 1).includes(m.pick)); render(); },
    akNext() { seterusnya(); },
    akKeluar() { const id = S.ak && S.ak.id; S.ak = null; if (id) openSheet('akAnak', { id }); else closeSheet(); }
  };
  const change = { akSL(t) { const n = +t.value; if (n && S.akF && !S.akF.s.includes(n)) { nm(); S.akF.s.push(n); baru(); render(); } } };
  return { famBox, sheets: { akAnak: shAnak, akLihat: shLihat, akForm: shForm, akSesi: shSesi }, actions, change };
};
