/** @OnlyCurrentDoc */  // skrip hanya boleh buka Sheet ini, bukan Sheet lain dalam akaun Mira
/* Journal Ibadah: backend dalam Google Sheet "JOURNAL IBADAH DATA".
   Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
   Tab DATA: p | u | del | j1..jN (JSON dipecah 45,000 aksara satu sel). Tab AUTH: uid | pin | admin. Tab IMG: id | u | b1..bN.
   Setiap permintaan bawa kod keluarga (hash). Tulis dan data peribadi perlukan uid + PIN (hash). */
const CH = 45000;
const HEX = /^[0-9a-f]{64}$/, IDR = /^[a-z0-9]{6,24}$/;

function doGet() { return out({ ok: true, msg: 'Journal Ibadah aktif', sheet: !!SpreadsheetApp.getActiveSpreadsheet() }); }   // sheet: true = Sheet boleh dibuka dari web app
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: 'format' }); }
  try { return out(handle(b)); } catch (x) { return out({ ok: false, error: String(x && x.message || x) }); }
}
function handle(b) {
  const P = PropertiesService.getScriptProperties(), fam = P.getProperty('FAMILY') || '';
  const kod = String(b.kod || ''), uid = String(b.uid || ''), pin = String(b.pin || '');
  if (!HEX.test(kod)) return { ok: false, auth: true, error: 'Kod salah' };
  if (b.action === 'hello') return !fam ? { ok: true, baru: true } : kod === fam ? { ok: true, baru: false } : { ok: false, auth: true, error: 'Kod salah' };
  if (fam && kod !== fam) return { ok: false, auth: true, error: 'Kod salah' };
  if (b.action === 'daftar') return withLock(() => daftar(b, P, kod));
  if (!fam) return { ok: false, auth: true, error: 'Belum ada keluarga' };
  let user = null;
  if (uid) {
    const a = authGet(uid);
    if (!a || a.pin !== pin) return { ok: false, pinSalah: true, error: 'PIN salah' };
    user = { uid: uid, admin: a.admin };
  }
  switch (b.action) {
    case 'masuk': return user ? { ok: true, admin: user.admin } : { ok: false, pinSalah: true, error: 'PIN salah' };
    case 'pull': return pull(user, Number(b.since) || 0);
    case 'put': return user ? withLock(() => put(user, b.writes || [])) : { ok: false, auth: true, error: 'Belum masuk' };
    case 'imgput': return user ? withLock(() => imgPut(String(b.id || ''), String(b.data || ''))) : { ok: false, auth: true, error: 'Belum masuk' };
    case 'imgget': return imgGet(String(b.id || ''));
    case 'pinreset': {
      if (!user || !user.admin) return { ok: false, error: 'Admin sahaja' };
      if (!HEX.test(String(b.pinBaru || ''))) return { ok: false, error: 'PIN tak sah' };
      return withLock(() => { const s = sh('AUTH', ['uid', 'pin', 'admin']), v = s.getDataRange().getValues();
        for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(b.target)) { s.getRange(i + 1, 2).setValue(String(b.pinBaru)); return { ok: true }; }
        return { ok: false, error: 'Profil tiada' }; });
    }
  }
  return { ok: false, error: 'Tindakan tak dikenali' };
}

/* ---------- akaun ---------- */
function authGet(uid) {
  const v = sh('AUTH', ['uid', 'pin', 'admin']).getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === uid) return { pin: String(v[i][1]), admin: !!v[i][2] };
  return null;
}
function daftar(b, P, kod) {
  const uid = String(b.uid || ''), pin = String(b.pin || ''), s = sh('AUTH', ['uid', 'pin', 'admin']);
  if (!IDR.test(uid) || !HEX.test(pin)) return { ok: false, error: 'Data daftar tak sah' };
  if (authGet(uid)) return { ok: false, error: 'Profil dah wujud' };
  if (s.getLastRow() > 40) return { ok: false, error: 'Had ahli dicapai' };
  const first = s.getLastRow() < 2;
  if (first) P.setProperty('FAMILY', kod);
  s.appendRow([uid, pin, first ? 1 : '']);
  const f = b.prof || {}, cut = (x, n) => String(x == null ? '' : x).slice(0, n);
  const prof = { name: cut(f.name, 40), jawi: cut(f.jawi, 60), rel: cut(f.rel, 60), bio: cut(f.bio, 300), photo: cut(f.photo, 40000), admin: first, tl: [], at: Date.now() };
  const d = sh('DATA', ['p', 'u', 'del', 'j']);
  write(d, rows(d), 'prof/' + uid, prof, Date.now());
  return { ok: true, admin: first };
}

/* ---------- data ---------- */
function canRead(p, user) {
  if (/^(lib|prof)\//.test(p)) return true;
  if (/^priv\//.test(p)) return !!user && p.indexOf('priv/' + user.uid + '/') === 0;
  return false;                                     // cad/ disemak berasingan (perlu isi dokumen)
}
function pull(user, since) {
  const docs = [];
  rows(sh('DATA', ['p', 'u', 'del', 'j'])).forEach(r => {
    if (r.u <= since) return;
    let d = null;
    if (!r.del) { try { d = JSON.parse(r.j); } catch (x) { return; } }
    if (/^cad\//.test(r.p)) { if (!user) return; if (!user.admin && d && d.by !== user.uid) return; if (!user.admin && !d) { /* padam: semua boleh tahu */ } }
    else if (!canRead(r.p, user)) return;
    docs.push({ p: r.p, u: r.u, d: d });
  });
  return { ok: true, docs: docs, now: Date.now(), admin: !!(user && user.admin) };
}
function put(user, writes) {
  const s = sh('DATA', ['p', 'u', 'del', 'j']), all = rows(s), res = [];
  let now = Date.now();
  writes.slice(0, 40).forEach(w => {
    const p = String(w.p || ''), ex = all.find(x => x.p === p);
    let d = w.d == null ? null : w.d, old = null;
    if (ex && !ex.del) { try { old = JSON.parse(ex.j); } catch (x) {} }
    let ok = false;
    if (p === 'prof/' + user.uid) { ok = d != null && typeof d === 'object'; if (ok) d.admin = user.admin; }
    else if (p.indexOf('priv/' + user.uid + '/') === 0 && /^priv\/[a-z0-9]+\/[a-z0-9-]{1,40}$/.test(p)) ok = true;
    else if (/^lib\/[a-z0-9-]{1,40}$/.test(p)) ok = user.admin;
    else if (/^cad\/[a-z0-9-]{1,40}$/.test(p)) {
      if (old) ok = user.admin || old.by === user.uid; else ok = d != null;
      if (ok && d != null && !user.admin) d.by = user.uid;
    }
    if (ok && d != null && JSON.stringify(d).length > 200000) ok = false;
    if (ok) { write(s, all, p, d, ++now); res.push({ p: p, ok: true, u: now }); } else res.push({ p: p, ok: false });
  });
  return { ok: true, res: res, now: now };
}
function rows(s) {
  const v = s.getDataRange().getValues(), o = [];
  for (let i = 1; i < v.length; i++) { if (!v[i][0]) continue; o.push({ r: i + 1, p: String(v[i][0]), u: Number(v[i][1]) || 0, del: !!v[i][2], j: v[i].slice(3).join('') }); }
  return o;
}
function chunks(str) { const a = []; for (let i = 0; i < str.length; i += CH) a.push(str.slice(i, i + CH)); return a.length ? a : ['']; }
function write(s, all, p, d, now) {
  const row = [p, String(now), d == null ? '1' : ''].concat(chunks(d == null ? '' : JSON.stringify(d)));
  const ex = all.find(x => x.p === p), r = ex ? ex.r : Math.max(s.getLastRow(), 1) + 1;
  const w = Math.max(row.length, ex ? s.getLastColumn() : 0);
  while (row.length < w) row.push('');
  if (s.getMaxColumns() < w) s.insertColumnsAfter(s.getMaxColumns(), w - s.getMaxColumns());
  const rg = s.getRange(r, 1, 1, w);
  rg.setNumberFormat('@'); rg.setValues([row]);                 // format teks: sel tak ditafsir sebagai formula
  if (ex) { ex.u = now; ex.del = d == null; ex.j = d == null ? '' : JSON.stringify(d); } else all.push({ r: r, p: p, u: now, del: d == null, j: d == null ? '' : JSON.stringify(d) });
}

/* ---------- gambar ayat (screenshot dipotong) ---------- */
function imgPut(id, data) {
  if (!IDR.test(id) || !/^data:image\/(jpeg|png|webp);base64,/.test(data) || data.length > 400000) return { ok: false, error: 'Gambar tak sah atau terlalu besar' };
  const s = sh('IMG', ['id', 'u', 'b']), v = s.getDataRange().getValues();
  let r = Math.max(s.getLastRow(), 1) + 1;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) r = i + 1;
  const row = [id, String(Date.now())].concat(chunks(data)), w = Math.max(row.length, s.getLastColumn());
  while (row.length < w) row.push('');
  if (s.getMaxColumns() < w) s.insertColumnsAfter(s.getMaxColumns(), w - s.getMaxColumns());
  const rg = s.getRange(r, 1, 1, w); rg.setNumberFormat('@'); rg.setValues([row]);
  return { ok: true };
}
function imgGet(id) {
  const v = sh('IMG', ['id', 'u', 'b']).getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) return { ok: true, data: v[i].slice(2).join('') };
  return { ok: false, error: 'Gambar tiada' };
}

/* ---------- am ---------- */
function sh(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.getRange(1, 1, 1, head.length).setValues([head]); }
  return s;
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function withLock(fn) { const l = LockService.getScriptLock(); l.waitLock(25000); try { return fn(); } finally { l.releaseLock(); } }
function izinkan() { sh('DATA', ['p', 'u', 'del', 'j']); sh('AUTH', ['uid', 'pin', 'admin']); sh('IMG', ['id', 'u', 'b']); return 'OK'; }   // jalankan sekali untuk minta kebenaran Google
