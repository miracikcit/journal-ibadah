/* Butang "Pasang App" (5 Dis 2026): Android/Chrome = satu tekan (beforeinstallprompt); iPhone Safari = arahan Kongsi > Add to Home Screen.
   Tak keluar bila dibuka dari ikon (standalone). "Nanti" = sorok 3 hari. */
(function () {
  const solo = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (solo()) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const KEY = 'ji2:pasangNanti';
  const tidur = () => { try { return Date.now() < +(localStorage.getItem(KEY) || 0); } catch (e) { return false; } };
  let ev = null, el = null;
  function tunjuk() {
    if (el || tidur() || solo()) return;
    el = document.createElement('div');
    el.className = 'pasang'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pasang app');
    el.innerHTML = `<img src="icons/icon-192.png" alt=""><div class="pt"><b>Pasang Journal Ibadah</b><span>${ev ? 'Satu tekan, ikon masuk skrin utama.' : 'Tekan <b>Kongsi</b> <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg> kemudian <b>Add to Home Screen</b>.'}</span></div>` +
      (ev ? '<button class="pb" data-p="ya">Pasang App</button>' : '') + '<button class="px" data-p="nanti" aria-label="Nanti">✕</button>';
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      if (b.dataset.p === 'ya' && ev) { ev.prompt(); await ev.userChoice.catch(() => null); ev = null; return tutup(); }
      try { localStorage.setItem(KEY, String(Date.now() + 3 * 864e5)); } catch (x) {}
      tutup();
    });
    document.body.appendChild(el);
  }
  function tutup() { if (el) { el.remove(); el = null; } }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; tutup(); tunjuk(); });
  addEventListener('appinstalled', () => { ev = null; tutup(); });
  if (ios) addEventListener('load', () => setTimeout(tunjuk, 800));
})();
