/* Simpanan data Journal Ibadah. Bentuk: path -> dokumen JSON (lib/<id>, prof/<uid>, cad/<id>, priv/<uid>/...).
   JI_CONFIG.api kosong  = mod tempatan (localStorage phone ni sahaja).
   JI_CONFIG.api diisi   = sync dengan Sheet melalui Apps Script: cache dalam phone, outbox dihantar bila online. */
(function () {
  const API = (window.JI_CONFIG || {}).api || '', REMOTE = !!API, NS = REMOTE ? 'ji2:' : 'ji:';
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  const cache = ls.get('cache', {});
  let since = ls.get('since', 0), outbox = ls.get('outbox', []), cred = ls.get('cred', { kod: '', uid: '', pin: '' });
  const subs = [];
  const clone = o => JSON.parse(JSON.stringify(o));
  const sha = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ji|' + s)))).map(b => b.toString(16).padStart(2, '0')).join('');
  let timer = 0, ftimer = 0, busy = false, flushing = false;
  function emit() { clearTimeout(timer); timer = setTimeout(() => subs.forEach(f => { try { f(); } catch (e) { console.error(e); } }), 0); }
  function save() { const ok = ls.set('cache', cache); if (REMOTE) { ls.set('since', since); ls.set('outbox', outbox); } if (!ok) window.dispatchEvent(new CustomEvent('ji-penuh')); }
  const note = m => window.dispatchEvent(new CustomEvent('ji-nota', { detail: m }));

  async function call(action, body) {
    if (!navigator.onLine) throw Object.assign(new Error('Tiada internet'), { offline: true });
    let j;
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: AbortSignal.timeout(30000),
        body: JSON.stringify(Object.assign({ action, kod: cred.kod, uid: cred.uid, pin: cred.pin }, body || {})) });
      j = await r.json();
    } catch (e) { throw Object.assign(new Error('Tak dapat sambung'), { offline: true }); }
    if (!j.ok) throw Object.assign(new Error(j.error || 'Ralat'), { res: j });
    return j;
  }
  function wipe() { Object.keys(cache).forEach(k => delete cache[k]); since = 0; outbox = []; }
  async function flush() {
    if (!REMOTE || flushing || !outbox.length || !cred.uid) return;
    flushing = true;
    try {
      while (outbox.length) {
        const batch = outbox.slice(0, 20), j = await call('put', { writes: batch });
        outbox = outbox.filter(w => !batch.includes(w));
        const bad = (j.res || []).filter(r => !r.ok);
        if (bad.length) { bad.forEach(r => delete cache[r.p]); since = 0; save(); emit(); note('Ada perubahan yang tak dibenarkan dan tak disimpan'); }
        ls.set('outbox', outbox);
      }
    } finally { flushing = false; }
  }
  async function pull() {
    if (!REMOTE || !cred.kod || busy) return;
    busy = true;
    try {
      await flush();
      const j = await call('pull', { since }), pend = new Set(outbox.map(w => w.p));
      j.docs.forEach(x => { if (!pend.has(x.p)) { if (x.d == null) delete cache[x.p]; else cache[x.p] = x.d; } since = Math.max(since, x.u); });
      if (j.docs.length) { save(); emit(); }
    } catch (e) {
      // 'Belum ada keluarga' = Sheet baru, orang pertama sedang isi borang daftar: jangan buang kod
      if (e.res && (e.res.auth || e.res.pinSalah) && e.res.error !== 'Belum ada keluarga') { cred = { kod: e.res.auth ? '' : cred.kod, uid: '', pin: '' }; ls.set('cred', cred); wipe(); save(); emit(); }
    } finally { busy = false; }
  }
  function queue(p, d) {
    if (!REMOTE) return;
    outbox = outbox.filter(w => w.p !== p); outbox.push({ p, d });
    clearTimeout(ftimer); ftimer = setTimeout(() => flush().catch(() => {}), 500);
  }

  /* gambar ayat: IndexedDB dalam phone, salinan di Sheet bila sync */
  let idb = null;
  const openIdb = () => idb || (idb = new Promise((ok, no) => { const r = indexedDB.open('ji-img', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const idbDo = (mode, fn) => openIdb().then(db => new Promise((ok, no) => { const rq = fn(db.transaction('img', mode).objectStore('img')); rq.onsuccess = () => ok(rq.result); rq.onerror = () => no(rq.error); }));

  const DB = window.JIDB = {
    ls, remote: REMOTE,
    get: p => (cache[p] != null ? clone(cache[p]) : null),
    list: prefix => Object.keys(cache).filter(p => p.startsWith(prefix) && cache[p] != null).sort()
      .map(p => Object.assign(clone(cache[p]), { _p: p, _id: p.slice(prefix.length) })),
    put(p, d) { cache[p] = clone(d); queue(p, cache[p]); save(); emit(); },
    merge(p, d) { this.put(p, Object.assign(this.get(p) || {}, d)); },
    del(p) { delete cache[p]; queue(p, null); save(); emit(); },
    on: f => subs.push(f),
    pull,
    flush: () => flush(),
    pending: () => outbox.length,
    async imgPut(id, data) { await idbDo('readwrite', s => s.put(data, id)); if (REMOTE) await call('imgput', { id, data }); },
    /* doa yang ditambah dalam mod cuba (sebelum sync hidup) masih dalam localStorage 'ji:' phone ni.
       Pulangkan item lib/ ciptaan sendiri (bukan set permulaan) yang belum ada dalam Sheet. */
    lama() {
      if (!REMOTE) return [];
      let c = {}; try { c = JSON.parse(localStorage.getItem('ji:cache') || '{}') || {}; } catch (e) {}
      // tolak: item set permulaan, yang dah ada dalam Sheet, dan yang pernah dibawa masuk (walaupun kemudian dipadam)
      const seed = new Set((window.JI_SEED || []).map(x => x.id)), siap = new Set(ls.get('lamaSiap', []));
      return Object.keys(c).filter(p => p.startsWith('lib/') && c[p] && typeof c[p] === 'object' && !seed.has(p.slice(4)) && !cache[p] && !siap.has(p.slice(4)))
        .map(p => Object.assign(clone(c[p]), { _id: p.slice(4) }));
    },
    async imgGet(id) {
      let d = await idbDo('readonly', s => s.get(id)).catch(() => null);
      if (!d && REMOTE) { d = (await call('imgget', { id })).data; idbDo('readwrite', s => s.put(d, id)).catch(() => {}); }
      return d || '';
    },
    auth: {
      uid: () => (REMOTE ? cred.uid : ls.get('uid', '')),
      hasKod: () => (REMOTE ? !!cred.kod : !!(cache['meta/kod'] && ls.get('kodok', 0))),
      async kod(k) {
        const h = await sha('kod|' + k);
        if (!REMOTE) {
          const m = cache['meta/kod'];
          if (!m) DB.put('meta/kod', { h }); else if (m.h !== h) throw new Error('Kod salah');
          ls.set('kodok', 1); return { baru: !m };
        }
        const old = cred; cred = { kod: h, uid: '', pin: '' };
        let j; try { j = await call('hello'); } catch (e) { cred = old; throw e; }
        ls.set('cred', cred); wipe(); if (!j.baru) await pull(); save();
        return { baru: j.baru };
      },
      async masuk(uid, pin) {
        const h = await sha('pin|' + pin);
        if (!REMOTE) { if ((cache['priv/' + uid + '/auth'] || {}).pin !== h) throw new Error('PIN salah'); ls.set('uid', uid); return; }
        const old = cred; cred = { kod: cred.kod, uid, pin: h };
        try { await call('masuk'); } catch (e) { cred = old; throw e; }
        ls.set('cred', cred); wipe(); await pull(); save();
      },
      async daftar(uid, pin, prof) {
        const h = await sha('pin|' + pin);
        if (!REMOTE) {
          const first = !DB.list('prof/').length;
          DB.put('priv/' + uid + '/auth', { pin: h }); DB.put('prof/' + uid, Object.assign({}, prof, { admin: first, tl: [], at: Date.now() }));
          ls.set('uid', uid); return { admin: first };
        }
        const j = await call('daftar', { uid, pin: h, prof });
        cred = { kod: cred.kod, uid, pin: h }; ls.set('cred', cred); wipe(); await pull(); save();
        return { admin: j.admin };
      },
      async pinReset(target, pin) {
        const h = await sha('pin|' + pin);
        if (!REMOTE) { DB.put('priv/' + target + '/auth', { pin: h }); return; }
        await call('pinreset', { target, pinBaru: h });
      },
      keluar() {
        if (!REMOTE) { ls.set('uid', ''); return; }
        cred = { kod: cred.kod, uid: '', pin: '' }; ls.set('cred', cred);
        Object.keys(cache).forEach(k => { if (/^(priv|cad)\//.test(k)) delete cache[k]; }); since = 0; outbox = []; save(); pull();
      }
    }
  };
  if (REMOTE) {
    pull();
    setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
    window.addEventListener('online', () => pull());
  }
})();
