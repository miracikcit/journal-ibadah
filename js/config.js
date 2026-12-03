/* Journal Ibadah. api = alamat Apps Script (Sheet JOURNAL IBADAH DATA). Selamat didedahkan: semua permintaan perlu kod keluarga.
   Di localhost, /api ialah Sheet tiruan (tools/dev-server.js), jadi ujian tak sentuh data sebenar.
   api kosong = mod tempatan (data dalam phone tu sahaja). */
window.JI_CONFIG = {
  api: /^(localhost|127\.)/.test(location.hostname) ? '/api' : '',
  version: '2026.12.03-1'
};
