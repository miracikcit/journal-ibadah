/* Journal Ibadah.
   api    = alamat Apps Script (Sheet JOURNAL IBADAH DATA). Repo awam: alamat TIDAK ditulis terang di sini.
   apiEnc = alamat yang dikunci dengan kod keluarga (PBKDF2 + AES-GCM, dibina oleh tools/kunci_api.mjs).
            Phone yang taip kod keluarga yang betul membuka kunci dan simpan alamat dalam phone tu sahaja.
   Di localhost, /api ialah Sheet tiruan (tools/dev-server.js), jadi ujian tak sentuh data sebenar.
   api kosong dan apiEnc kosong = mod cuba (data dalam phone tu sahaja). */
(function () {
  const ENC = 'npmfrM0skeLVRhdtt8x5rtNWygwngSWntO3x3zaQSOJCR4tRfxKB+a2vZvBDOwFvdT4F08ohkZV/eLusqHCtcGEUrwu8v58XU2arOALW+TGE+bwOmsFimfiszwdnyigJvfcmVmLHqkXiovvUos0EGlWqhltWAntG4A2fvaKH6LjdHAWRBTKYY6lKr6Iah4uXOv/wtxeRJ98J9N+0';
  const LOCAL = /^(localhost|127\.)/.test(location.hostname);
  let saved = '';
  try { if (ENC && localStorage.getItem('ji-api-e') === ENC) saved = localStorage.getItem('ji-api') || ''; } catch (e) {}
  window.JI_CONFIG = {
    api: LOCAL ? '/api' : saved,
    apiEnc: LOCAL ? '' : ENC,
    version: '2026.12.03-13'
  };
})();
