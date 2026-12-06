/* Murajaah (6 Dis 2026): uji hafazan + catatan ayat lemah, segmen ke-4 tab Hafalan dan kad di Home.
   Data mushaf: data/mushaf/ (KFGQPC Hafs, Mushaf Madinah 604 ms, quran-ws/quran-text CC BY 4.0, dibina tools/bina_mushaf.py).
   Data peribadi: priv/<uid>/mj = { set: {mod, s, j, p0, p1, n, ts, kd}, log: {tarikh: bil sesi},
     nota: {'s:a': {j: 'k'|'a' (perkataan / ayat), c: lancar 0..5, due: tarikh, at, ark: 1 = arkib}} }
   Ayat lemah = ayat yang kena disambung (ayat SELEPAS ayat soalan). Lancar 5 kali = arkib. Jarak ulang: 1, 1, 3, 7, 7 hari.
   Dipanggil dari app.js: window.JIMurajaah(ctx) -> { tab, home, sheets, actions }. */
window.JIMurajaah = function (C) {
  'use strict';
  const { DB, S, esc, render, openSheet, closeSheet, toast, today, ymd } = C;
  const M = { idx: null, s: {}, p: {}, busy: 0 };
  const JARAK = [1, 1, 3, 7, 7];
  const MOD = [['hafal', 'Semua yang aku hafal'], ['juz', 'Satu juzuk'], ['surah', 'Satu surah'], ['ms', 'Julat muka surat'], ['awal', 'Awal surah'], ['nota', 'Dari catatan']];
  const ARD = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const tambah = (t, n) => { const d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const key = (s, a) => s + ':' + a;
  const doc = () => { const d = DB.get('priv/' + S.uid + '/mj') || {}; d.set = Object.assign({ mod: 'hafal', n: 5, ts: 1, kd: 1, s: 67, j: 30, p0: 582, p1: 604 }, d.set || {}); d.log = d.log || {}; d.nota = d.nota || {}; return d; };
  const simpan = d => DB.put('priv/' + S.uid + '/mj', d);
  const sname = n => (M.idx && M.idx.s[n - 1] || {}).t || 'Surah ' + n;
  const sinfo = n => M.idx && M.idx.s[n - 1];

  /* ---------- muat data ---------- */
  function loadIdx() {
    if (M.idx || M.li) return M.li;
    const kb = fetch('data/mushaf/kembar.json').then(r => (r.ok ? r.json() : {})).catch(() => ({}));   // tiada = teka surah macam biasa
    return (M.li = fetch('data/mushaf/index.json').then(r => { if (!r.ok) throw new Error('idx'); return r.json(); }).then(j => kb.then(k => { M.kb = k; M.idx = j; render(); return j; })).catch(e => { M.li = null; throw e; }));
  }
  function loadS(n) { if (M.s[n]) return Promise.resolve(M.s[n]); return fetch('data/mushaf/' + n + '.json').then(r => { if (!r.ok) throw new Error('surah'); return r.json(); }).then(j => (M.s[n] = j.a)); }
  function loadP(p) { if (M.p[p]) return Promise.resolve(M.p[p]); return fetch('data/mushaf/p/' + p + '.json').then(r => r.json()).then(j => (M.p[p] = j.l)); }
  const ay = (s, a) => (M.s[s] || [])[a - 1];   // [teks, ms, baris]
  /* ayat kembar: teks sama dalam surah lain (data/mushaf/kembar.json, dibina tools/bina_kembar.py). Teka surah: surah kembar pun betul, dan tak jadi pilihan salah */
  const kembar = (s, a) => (M.kb || {})[key(s, a)] || [];
  const kata1 = t => String(t || '').split(' ').find(w => /\p{L}/u.test(w)) || '';   // perkataan pertama; langkau tanda rubu' hizb (U+06DE) di awal ayat

  /* ---------- skop soalan ---------- */
  /* item separa surah dalam tab Hafalan (RAK.sunat, app.js): [surah, dari, hingga, nama]. Soalan kekal DALAM julat:
     ayat pertama julat ditanya dengan nama (bukan sambung ayat sebelumnya yang tak dihafal), dan tak masuk "Awal surah". */
  const SEPARA = { 'a2-255': [2, 255, 255, 'Ayat Kursi'], 'a2-285': [2, 285, 286, 'Dua ayat akhir Al-Baqarah'] };
  function hafalRanges() {           // dari tanda "Hafal" tab Hafalan
    const st = (DB.get('priv/' + S.uid + '/haf') || { s: {} }).s, r = [];
    Object.keys(st).filter(k => st[k] === 'hafal').forEach(k => {
      if (k[0] === 's') { const n = +k.slice(1); if (sinfo(n)) r.push([n, 1, sinfo(n).c]); }
      else if (SEPARA[k]) r.push(SEPARA[k]);
    });
    return r;
  }
  const hafalPenuh = () => hafalRanges().filter(r => r[1] === 1);   // surah penuh sahaja
  /* soalan untuk ayat jawapan t: { s, a: t - 1 }; dalam julat separa sp: + lo (ayat pertama julat) dan nm (nama julat) */
  const soal = (s, t, sp) => { const x = sp.find(r => r[0] === s && t >= r[1] && t <= r[2]); return x ? { s, a: t - 1, lo: x[1], nm: x[3] } : { s, a: t - 1 }; };
  const bernama = q => q.a === 0 || (!!q.lo && q.a < q.lo);   // soalan yang dah sebut nama surah (awal surah / awal julat separa)
  function ranges(set) {             // senarai [surah, ayat dari, ayat hingga]
    const I = M.idx.s;
    if (set.mod === 'hafal') return hafalRanges();
    if (set.mod === 'surah') return [[set.s, 1, I[set.s - 1].c]];
    if (set.mod === 'juz') {
      const a = M.idx.juz[set.j - 1], b = M.idx.juz[set.j] || [115, 1], r = [];
      for (let s = a[0]; s <= Math.min(b[0], 114); s++) {
        const from = s === a[0] ? a[1] : 1, to = s === b[0] ? b[1] - 1 : I[s - 1].c;
        if (to >= from) r.push([s, from, to]);
      }
      return r;
    }
    if (set.mod === 'ms') return I.filter(x => x.p1 >= set.p0 && x.p0 <= set.p1).map(x => [x.n, 1, x.c, set.p0, set.p1]);
    if (set.mod === 'awal') { const h = hafalPenuh().map(r => r[0]); return (h.length ? I.filter(x => h.includes(x.n)) : I).map(x => [x.n, 1, 1]); }
    return [];
  }
  const dueNota = d => Object.keys(d.nota).filter(k => !d.nota[k].ark && d.nota[k].due <= today());
  const rand = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  async function mula() {
    if (M.busy) return; M.busy = 1;
    try {
      await loadIdx();
      const d = doc(), set = d.set, n = set.n || 5;
      const sp = set.mod === 'hafal' || set.mod === 'nota' ? hafalRanges().filter(r => r[1] > 1) : [];   // julat separa yang dihafal
      let qs = [];
      if (set.mod === 'nota') {
        const all = Object.keys(d.nota).filter(k => !d.nota[k].ark), due = dueNota(d);
        const pool = shuffle(due.length ? due : all).slice(0, n);
        qs = pool.map(k => { const [s, a] = k.split(':').map(Number); return soal(s, a, sp); });   // soalan = ayat sebelum ayat lemah (a-1 = 0: awal surah)
      } else {
        const rs = ranges(set);
        if (!rs.length) { toast(set.mod === 'hafal' ? 'Tanda dulu surah yang kau hafal dalam tab Hafalan' : 'Tiada ayat dalam pilihan ni'); return; }
        // soalan = ayat q.a, jawapan = q.a + 1 dalam skop [a0, a1]; q.a = 0 = "awal surah" (baca ayat pertama)
        const pool = [], pg = set.mod === 'ms';
        if (pg) await Promise.all([...new Set(rs.map(r => r[0]))].map(loadS));
        rs.forEach(([s, a0, a1, p0, p1]) => {
          if (set.mod === 'awal') { pool.push({ s, a: 0 }); return; }
          for (let t = a0; t <= a1; t++) {                       // t = ayat jawapan
            if (pg && (ay(s, t)[1] < p0 || ay(s, t)[1] > p1)) continue;
            pool.push(soal(s, t, sp));
          }
        });
        if (!pool.length) { toast('Tiada ayat dalam pilihan ni'); return; }
        // ayat lemah yang dah sampai masa diselit dulu (dalam skop)
        const due = dueNota(d).map(k => k.split(':').map(Number)).map(([s, a]) => pool.find(q => q.s === s && q.a === a - 1)).filter(Boolean);
        qs = due.concat(shuffle(pool.filter(q => !due.includes(q)))).slice(0, Math.min(n, pool.length));
      }
      if (!qs.length) { toast('Catatan kosong. Ayat yang tersangkut akan masuk sini sendiri.'); return; }
      await Promise.all([...new Set(qs.map(q => q.s))].map(loadS));
      const single = set.mod === 'surah' || (set.mod === 'ms' && new Set(qs.map(q => q.s)).size === 1);
      S.mj = { qs, i: 0, step: 'q', sh: {}, res: [], ts: set.ts && !single, kd: set.kd, mod: set.mod };
      openSheet('mj');
    } catch (e) { console.error(e); toast('Data mushaf tak dapat dimuatkan. Semak internet.'); }
    finally { M.busy = 0; }
  }

  /* ---------- paparan ---------- */
  const ayatHtml = (s, a, cls) => { const v = ay(s, a); return v ? `<div class="mq ${cls || ''}">${esc(v[0])} <span class="mq-n">${ARD(a)}</span></div>` : ''; };
  const pos = (p, l) => (p % 2 ? 'kanan' : 'kiri') + ', ' + (l <= 7 ? 'atas' : 'bawah');
  function streak(log) { let n = 0, t = today(); if (!log[t]) t = tambah(t, -1); while (log[t]) { n++; t = tambah(t, -1); } return n; }

  function tab() {               // isi segmen Murajaah dalam tab Hafalan
    if (!M.idx) { loadIdx().catch(() => {}); return '<p class="empty">Memuatkan mushaf… <button class="btn ghost mini" data-act="mjCuba">Cuba lagi</button></p>'; }
    const d = doc(), set = d.set, hr = hafalRanges(), hp = hafalPenuh(), due = dueNota(d).length, aktif = Object.keys(d.nota).filter(k => !d.nota[k].ark).length;
    const ket = { hafal: hr.length ? hr.length + ' surah / ayat bertanda Hafal' : 'Belum ada. Tanda dalam Surah lazim / sunat', juz: 'Juzuk ' + set.j, surah: sname(set.s), ms: 'ms ' + set.p0 + ' hingga ' + set.p1, awal: 'ayat pertama setiap surah' + (hp.length ? ' yang kau hafal' : ''), nota: aktif + ' ayat lemah' };
    return `<div class="box mj-top"><div class="row" style="min-height:0"><span class="grow"><span class="lbl">Murajaah</span><br><span class="sm">Ulang kaji hafazan supaya tak lupa</span></span><span class="tag a">🔥 ${streak(d.log)} hari</span></div>
        <button class="btn wide" data-act="mjMula">Mula · ${set.n} soalan</button>
        <button class="row" data-act="mjNota"><span class="grow"><span class="ttl">Catatan ayat lemah</span><br><span class="sm">${aktif} aktif${due ? ' · ' + due + ' sampai masa ulang' : ''}</span></span><span class="go">›</span></button></div>
      <div class="box"><span class="lbl">Soalan dari</span>${MOD.map(([k, t]) => `<button class="row kp ${set.mod === k ? 'on' : ''}" data-act="mjMod" data-m="${k}"><span class="grow"><span class="ttl">${t}</span><br><span class="sm">${esc(ket[k])}</span></span><span class="ck ${set.mod === k ? 'on' : ''}">${set.mod === k ? '✓' : ''}</span></button>`).join('')}
        ${set.mod === 'surah' ? `<select class="in-sel" id="mj-s" data-ch="mjS">${M.idx.s.map(x => `<option value="${x.n}" ${x.n === set.s ? 'selected' : ''}>${x.n}. ${esc(x.t)}</option>`).join('')}</select>` : ''}
        ${set.mod === 'juz' ? `<select class="in-sel" id="mj-j" data-ch="mjJ">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${i + 1 === set.j ? 'selected' : ''}>Juzuk ${i + 1}</option>`).join('')}</select>` : ''}
        ${set.mod === 'ms' ? `<div class="row" style="min-height:0"><span class="sm">Dari ms</span><input class="in-num" id="mj-p0" type="number" inputmode="numeric" min="1" max="604" value="${set.p0}" data-ch="mjP"><span class="sm">hingga</span><input class="in-num" id="mj-p1" type="number" inputmode="numeric" min="1" max="604" value="${set.p1}" data-ch="mjP"></div>` : ''}</div>
      <div class="box"><span class="lbl">Tetapan</span>
        <div class="row" style="min-height:0"><span class="grow ttl">Bilangan soalan</span>${[3, 5, 10].map(n => `<button class="btn ${set.n === n ? '' : 'ghost'} mini" data-act="mjN" data-n="${n}">${n}</button>`).join('')}</div>
        <button class="row" data-act="mjTog" data-k="ts"><span class="grow"><span class="ttl">Teka surah</span><br><span class="sm">4 pilihan selepas sambung ayat</span></span><span class="tog ${set.ts ? 'on' : ''}"></span></button>
        <button class="row" data-act="mjTog" data-k="kd"><span class="grow"><span class="ttl">Kenal pasti kedudukan</span><br><span class="sm">muka kiri / kanan, atas / bawah</span></span><span class="tog ${set.kd ? 'on' : ''}"></span></button></div>
      <p class="sm">Teks dan susun atur Mushaf Madinah: KFGQPC, melalui dataset quran-text (CC BY 4.0).</p>`;
  }

  function home() {              // kad di Home
    const d = DB.get('priv/' + S.uid + '/mj'); if (!d || !d.set) return '';
    const dd = doc(), siap = !!dd.log[today()], due = dueNota(dd).length;
    return `<div class="box"><div class="row" style="min-height:0"><span class="grow"><span class="lbl">Murajaah</span><br><span class="ttl">${siap ? 'Dah murajaah hari ni' : dd.set.n + ' soalan hari ni'}</span><br><span class="sm">${due ? due + ' ayat lemah menunggu · ' : ''}🔥 ${streak(dd.log)} hari berturut</span></span>
      <button class="btn ${siap ? 'ghost' : ''}" data-act="mjMula">${siap ? 'Lagi' : 'Mula'}</button></div></div>`;
  }

  /* helaian sesi */
  function shMj() {
    const m = S.mj; if (!m) return '';
    const q = m.qs[m.i], nx = q.a + 1, v = ay(q.s, nx), tot = m.qs.length;
    const top = C.head('Murajaah', 'Soalan ' + (m.i + 1) + ' daripada ' + tot, '<button class="btn ghost" data-act="mjTamat">Tamat</button>');
    const bar = `<div class="bar"><i style="width:${Math.round(m.i / tot * 100)}%"></i></div>`;
    if (m.step === 'hasil') return hasil(top);
    let body = '';
    if (m.step === 'q') {
      const nm = bernama(q), adaPrev = q.a > (q.lo || 1);   // ayat sebelum soalan mesti masih dalam julat yang dihafal
      const prompt = !nm ? ayatHtml(q.s, q.a) : `<div class="mq-awal">${q.a ? esc(sname(q.s)) + ', ayat ' + nx : 'Awal surah ' + esc(sname(q.s))}</div>`;
      body = `<div class="box mq-card"><span class="lbl">${!nm ? 'Sambung ayat ini' : q.a ? 'Baca ayat ini' + (q.nm ? ' · ' + esc(q.nm) : '') : 'Baca ayat pertama'}</span>
          ${m.sh.prev && adaPrev ? ayatHtml(q.s, q.a - 1, 'mq-dim') : ''}${prompt}
          ${m.sh.hint && !m.sh.ans && v ? `<div class="mq-hint"><span class="lbl">Petunjuk</span><div class="mq">${esc(kata1(v[0]))} …</div></div>` : ''}
          ${m.sh.ans && v ? `<div class="mq-ans"><span class="lbl">Jawapan</span>${ayatHtml(q.s, nx)}</div>` : ''}</div>` +
        (m.sh.ans ? `<p class="sm" style="text-align:center">Macam mana tadi?</p><div class="mj-rate"><button data-act="mjRate" data-r="l">Lancar</button><button data-act="mjRate" data-r="t">Tersangkut</button><button data-act="mjRate" data-r="x">Lupa</button></div>`
          : `<div class="btns">${adaPrev ? `<button class="btn ghost" data-act="mjSh" data-k="prev">${m.sh.prev ? 'Sorok' : 'Ayat sebelum'}</button>` : ''}<button class="btn ghost" data-act="mjSh" data-k="hint">💡 Petunjuk</button></div>
             <button class="btn wide" data-act="mjSh" data-k="ans">Tunjuk jawapan</button>`);
    } else if (m.step === 'surah') {
      const pick = m.pick, kb = kembar(q.s, nx), betul = pick === q.s || kb.includes(pick);
      body = `<div class="box mq-card"><span class="lbl">Ayat tadi dari surah apa?</span>${ayatHtml(q.s, nx || q.a)}</div>
        <div class="mj-opts">${m.opts.map(n => `<button class="${pick ? (n === q.s || (n === pick && betul) ? 'ok' : n === pick ? 'no' : '') : ''}" ${pick ? 'disabled' : ''} data-act="mjSurah" data-n="${n}"><span>${esc(sname(n))}</span><span class="mq-sm">${esc(sinfo(n).ar)}</span></button>`).join('')}</div>
        ${pick ? `<p class="mj-fb ${betul ? 'ok' : 'no'}">${betul ? 'MasyaAllah, betul.' : 'Surah ' + esc(sname(q.s)) + ' ' + q.s + ':' + nx}${kb.length ? ' Ayat yang sama ada juga dalam ' + esc(kb.map(sname).join(', ')) + '.' : ''}</p><button class="btn wide" data-act="mjNext">${m.kd ? 'Kenal pasti kedudukan' : 'Soalan seterusnya'}</button>` : ''}`;
    } else if (m.step === 'pos') {
      const t = ay(q.s, nx), betul = pos(t[1], t[2]), pick = m.pp;
      const cell = (side, row) => { const k = side + ', ' + row; return `<button class="${pick ? (k === betul ? 'ok' : k === pick ? 'no' : '') : ''}" ${pick ? 'disabled' : ''} data-act="mjPos" data-p="${k}">${row === 'atas' ? 'Atas' : 'Bawah'}</button>`; };
      body = `<div class="box mq-card"><span class="lbl">Ayat ini di mana dalam mushaf?</span>${ayatHtml(q.s, nx)}</div>
        <div class="mj-book"><div><b>Muka kiri</b>${cell('kiri', 'atas')}${cell('kiri', 'bawah')}</div><div><b>Muka kanan</b>${cell('kanan', 'atas')}${cell('kanan', 'bawah')}</div></div>
        <p class="sm">Ikut baris perkataan pertama ayat: baris 1–7 atas, 8–15 bawah.</p>
        ${pick ? `<p class="mj-fb ${pick === betul ? 'ok' : 'no'}">${pick === betul ? 'Tepat!' : 'Belum tepat.'} ${esc(sname(q.s))} ${q.s}:${nx} · ms ${t[1]} · ${betul} (baris ${t[2]})</p>
          <div class="btns"><button class="btn ghost" data-act="mjPage" data-p="${t[1]}" data-s="${q.s}" data-a="${nx}">Lihat muka surat ${t[1]}</button></div><button class="btn wide" data-act="mjNext">${m.i + 1 < tot ? 'Soalan seterusnya' : 'Lihat keputusan'}</button>` : ''}`;
    }
    return `<div class="in full mj">${top}${bar}${body}</div>`;
  }
  function hasil(top) {
    const r = S.mj.res, c = k => r.filter(x => x.r === k).length, sv = r.filter(x => x.sv != null), pv = r.filter(x => x.pv != null);
    return `<div class="in full mj">${top}<div class="box mj-done"><span class="mj-big">${c('l')}/${r.length}</span><span class="ttl">lancar</span>
        <div class="btns" style="justify-content:center"><span class="tag q">Lancar ${c('l')}</span><span class="tag a">Tersangkut ${c('t')}</span><span class="tag r">Lupa ${c('x')}</span></div>
        ${sv.length ? `<span class="sm">Teka surah: ${sv.filter(x => x.sv).length} / ${sv.length} betul</span>` : ''}${pv.length ? `<span class="sm">Kedudukan: ${pv.filter(x => x.pv).length} / ${pv.length} tepat</span>` : ''}
        ${c('t') + c('x') ? `<span class="sm">${c('t') + c('x')} ayat masuk catatan ayat lemah. Ia akan ditanya semula esok.</span>` : ''}</div>
      <button class="btn wide" data-act="mjNota">Catatan ayat lemah</button><button class="btn ghost wide" data-act="mjTamat">Selesai</button></div>`;
  }

  /* catatan ayat lemah */
  function shNota() {
    if (!M.idx) { loadIdx(); return '<div class="in full"><p class="empty">Memuatkan…</p></div>'; }
    const d = doc(), ark = !!S.mjArk, ks = Object.keys(d.nota).filter(k => !!d.nota[k].ark === ark)
      .sort((a, b) => { const x = a.split(':').map(Number), y = b.split(':').map(Number); return x[0] - y[0] || x[1] - y[1]; });
    ks.forEach(k => { const s = +k.split(':')[0]; if (!M.s[s] && !M.ls) { M.ls = 1; Promise.all(ks.map(x => loadS(+x.split(':')[0]))).then(() => { M.ls = 0; render(); }).catch(() => { M.ls = 0; }); } });
    const juz = (s, a) => { let j = 1; M.idx.juz.forEach((x, i) => { if (s > x[0] || (s === x[0] && a >= x[1])) j = i + 1; }); return j; };
    const n0 = Object.keys(d.nota).filter(k => !d.nota[k].ark).length, n1 = Object.keys(d.nota).length - n0;
    return `<div class="in full">${C.head('Catatan', 'Ayat lemah, ikut turutan mushaf', '<button class="btn ghost" data-act="tutup">Tutup</button>')}
      <div class="seg"><button class="${ark ? '' : 'on'}" data-act="mjArk" data-v="">Aktif ${n0}</button><button class="${ark ? 'on' : ''}" data-act="mjArk" data-v="1">Arkib ${n1}</button></div>
      ${ark ? '' : `<div class="box"><span class="lbl">Catat sendiri</span><div class="row" style="min-height:0"><select class="in-sel grow" id="mjn-s">${M.idx.s.map(x => `<option value="${x.n}">${x.n}. ${esc(x.t)}</option>`).join('')}</select><input class="in-num" id="mjn-a" type="number" inputmode="numeric" min="1" placeholder="Ayat"></div>
        <div class="btns"><button class="btn ghost" data-act="mjAdd" data-j="k">+ Perkataan</button><button class="btn ghost" data-act="mjAdd" data-j="a">+ Ayat</button></div></div>`}
      ${ks.length ? ks.map(k => { const [s, a] = k.split(':').map(Number), o = d.nota[k], v = ay(s, a);
        return `<div class="box mj-n"><div class="row" style="min-height:0"><span class="tag h">Juz ${juz(s, a)}</span><span class="grow ttl">${esc(sname(s))} : ${a}</span><span class="sm num">${o.c || 0}/5</span></div>
          ${v ? `<div class="mq mq-line">${esc(v[0].split(' ').slice(0, 5).join(' '))}${v[0].split(' ').length > 5 ? '…' : ''}</div>` : ''}
          <div class="row" style="min-height:0"><button class="tag ${o.j === 'k' ? 'a' : 'r'}" data-act="mjJenis" data-k="${k}">${o.j === 'k' ? 'Perkataan' : 'Ayat'}</button><span class="grow sm">${ark ? 'Lancar 5 kali' : o.due <= today() ? 'Sampai masa ulang' : 'Ulang ' + o.due.split('-').reverse().slice(0, 2).join('/')}</span>
          ${ark ? '' : `<button class="btn ghost mini" data-act="mjUlang" data-k="${k}">✓ Ulang</button>`}<button class="btn ghost mini" data-act="mjPadam" data-k="${k}" aria-label="Padam">✕</button></div></div>`; }).join('')
        : `<p class="empty">${ark ? 'Arkib kosong.' : 'Belum ada ayat lemah. Ayat yang tersangkut masa murajaah masuk sini sendiri.'}</p>`}</div>`;
  }

  /* muka surat mushaf penuh dengan ayat ditanda */
  function shPage(o) {
    const L = M.p[o.p];
    const top = C.head('Muka surat ' + o.p, (o.p % 2 ? 'Muka kanan' : 'Muka kiri'), '<button class="btn ghost" data-act="mjPageTutup">‹ Kembali</button>');
    if (!L) return `<div class="in full">${top}<p class="empty">Memuatkan…</p></div>`;
    const bis = M.s[1] ? M.s[1][0][0] : '';
    const rows = L.map((ln, i) => {
      if (ln[0] === 'h') return `<div class="mp-h"><span>سُورَةُ ${esc(sinfo(ln[1]).ar)}</span></div>`;
      if (ln[0] === 'b') return `<div class="mp-l mp-b">${esc(bis)}</div>`;
      const pendek = L[i + 1] && !Array.isArray(L[i + 1][0]);   // baris terakhir surah sebelum tajuk
      return `<div class="mp-l ${pendek || i === L.length - 1 && o.p >= 600 ? 'mp-c' : ''}">${ln.map(sg => `<span class="${sg[0] === o.s && sg[1] === o.a ? 'mp-on' : ''}">${esc(sg[2])}</span>`).join(' ')}</div>`;
    }).join('');
    return `<div class="in full">${top}<div class="mp ${o.p <= 2 ? 'mp-12' : ''}">${rows}<div class="mp-no">${ARD(o.p)}</div></div></div>`;
  }

  /* ---------- tindakan ---------- */
  function nota(d, s, a, r) {
    if (a > ((M.s[s] || []).length || 999)) return;
    const k = key(s, a), o = d.nota[k];
    if (r === 'l') { if (o && !o.ark) { o.c = (o.c || 0) + 1; if (o.c >= 5) o.ark = 1; else o.due = tambah(today(), JARAK[o.c]); } return; }
    d.nota[k] = { j: r === 't' ? 'k' : 'a', c: 0, due: tambah(today(), 1), at: Date.now() };
  }
  function opsyenSurah(q) {
    const set = doc().set, rs = set.mod === 'hafal' || set.mod === 'awal' ? [...new Set(ranges(set).map(r => r[0]))] : [];
    const kb = kembar(q.s, q.a + 1), lain = n => n !== q.s && !kb.includes(n);   // surah kembar tak boleh jadi pilihan "salah"
    let pool = rs.filter(lain);
    if (pool.length < 3) { pool = []; for (let d = 1; pool.length < 6 && d < 114; d++) [q.s - d, q.s + d].forEach(n => { if (n >= 1 && n <= 114 && lain(n)) pool.push(n); }); }
    return shuffle([q.s].concat(shuffle(pool).slice(0, 3)));
  }
  function seterusnya() {
    const m = S.mj;
    if (m.i + 1 < m.qs.length) { m.i++; m.step = 'q'; m.sh = {}; m.pick = 0; m.pp = ''; }
    else {
      m.step = 'hasil';
      const d = doc(); d.log[today()] = (d.log[today()] || 0) + 1;
      Object.keys(d.log).sort().slice(0, -120).forEach(k => delete d.log[k]);   // simpan 120 hari sahaja
      simpan(d);
    }
    render(); const sh = document.getElementById('sheet'); if (sh) sh.scrollTop = 0;
  }
  const actions = {
    mjMula() { return mula(); },
    mjCuba() { loadIdx().catch(() => toast('Masih tiada internet')); },
    mjMod(el) { const d = doc(); d.set.mod = el.dataset.m; simpan(d); },
    mjN(el) { const d = doc(); d.set.n = +el.dataset.n; simpan(d); },
    mjTog(el) { const d = doc(); d.set[el.dataset.k] = d.set[el.dataset.k] ? 0 : 1; simpan(d); },
    mjSh(el) { S.mj.sh[el.dataset.k] = !S.mj.sh[el.dataset.k]; render(); },
    mjRate(el) {
      const m = S.mj, q = m.qs[m.i], d = doc();
      nota(d, q.s, q.a + 1, el.dataset.r); simpan(d);
      m.res.push({ r: el.dataset.r });
      if (m.ts && !bernama(q)) { m.step = 'surah'; m.opts = opsyenSurah(q); m.pick = 0; render(); }   // soalan dah sebut nama surah: tak perlu teka
      else if (m.kd) { m.step = 'pos'; m.pp = ''; render(); }
      else seterusnya();
    },
    mjSurah(el) { const m = S.mj, q = m.qs[m.i]; m.pick = +el.dataset.n; m.res[m.res.length - 1].sv = m.pick === q.s || kembar(q.s, q.a + 1).includes(m.pick); render(); },
    mjPos(el) { const m = S.mj, q = m.qs[m.i], t = ay(q.s, q.a + 1); m.pp = el.dataset.p; m.res[m.res.length - 1].pv = m.pp === pos(t[1], t[2]); render(); },
    mjNext() { const m = S.mj; if (m.step === 'surah' && m.kd) { m.step = 'pos'; m.pp = ''; render(); } else seterusnya(); },
    mjTamat() { if (S.mj && S.mj.step !== 'hasil' && S.mj.res.length) { const d = doc(); d.log[today()] = (d.log[today()] || 0) + 1; simpan(d); } S.mj = null; closeSheet(); },
    mjNota() { S.mjArk = ''; loadIdx(); openSheet('mjNota'); },
    mjArk(el) { S.mjArk = el.dataset.v; render(); },
    mjAdd(el) {
      const s = +document.getElementById('mjn-s').value, a = +document.getElementById('mjn-a').value, c = (sinfo(s) || {}).c;
      if (!Number.isInteger(a) || a < 1 || a > c) { toast('Ayat ' + sname(s) + ' ialah 1 hingga ' + c); return; }
      const d = doc(); d.nota[key(s, a)] = { j: el.dataset.j, c: 0, due: today(), at: Date.now() }; simpan(d); loadS(s).then(render); toast('Dicatat: ' + sname(s) + ' ' + a);
    },
    mjJenis(el) { const d = doc(), o = d.nota[el.dataset.k]; if (o) { o.j = o.j === 'k' ? 'a' : 'k'; simpan(d); } },
    mjUlang(el) { const d = doc(), [s, a] = el.dataset.k.split(':').map(Number); nota(d, s, a, 'l'); simpan(d); toast(d.nota[el.dataset.k].ark ? 'MasyaAllah, masuk arkib' : 'Ulang ' + d.nota[el.dataset.k].c + '/5'); },
    mjPadam(el) { const d = doc(); delete d.nota[el.dataset.k]; simpan(d); },
    mjPage(el) { const o = { p: +el.dataset.p, s: +el.dataset.s, a: +el.dataset.a }; S.mjBack = S.sheet; Promise.all([loadP(o.p), loadS(1)]).then(render).catch(() => toast('Muka surat tak dapat dimuatkan')); openSheet('mjPage', o); },
    mjPageTutup() { if (S.mjBack) { S.sheet = S.mjBack; S.mjBack = null; S.sheetDirty = true; render(); } else closeSheet(); }
  };
  const change = {               // <select> / <input> tetapan (dipanggil dari app.js 'change')
    mjS(t) { const d = doc(); d.set.s = +t.value; simpan(d); },
    mjJ(t) { const d = doc(); d.set.j = +t.value; simpan(d); },
    mjP() { const d = doc(); let a = Math.max(1, Math.min(604, +document.getElementById('mj-p0').value || 1)), b = Math.max(1, Math.min(604, +document.getElementById('mj-p1').value || 604)); if (a > b) [a, b] = [b, a]; d.set.p0 = a; d.set.p1 = b; simpan(d); }
  };
  function fit() {               // baris mushaf terlalu panjang untuk skrin kecil: kecilkan fon baris itu sahaja
    document.querySelectorAll('.mp-l').forEach(e => {
      e.style.fontSize = ''; const w = e.clientWidth; if (!w) return;
      const sw = e.scrollWidth; if (sw > w) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * w / sw * 0.98).toFixed(2) + 'px';
    });
  }
  return { fit, tab, home, sheets: { mj: shMj, mjNota: shNota, mjPage: shPage }, actions, change, loadIdx, loadS, ay, sname, sinfo, ayatHtml, kembar, kata1, M };
};
