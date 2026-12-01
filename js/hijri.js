/* Tarikh Hijri (kiraan Umm al-Qura, anggaran; tarikh rasmi ikut pengumuman Malaysia) dan hari penting. */
window.JIH = (function () {
  const HM = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah'];
  const MM = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const DD = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  let fmt = null;
  try { fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) {}
  function hij(d) {
    if (!fmt) return null;
    const o = {};
    fmt.formatToParts(d).forEach(p => { if (p.type !== 'literal') o[p.type] = parseInt(p.value, 10); });
    return o.day && o.month ? { d: o.day, m: o.month, y: o.year } : null;
  }
  /* bulan-hari -> [nama, amalan / ringkasan] */
  const EV = {
    '1-1': ['Awal Muharram', 'Tahun baru Hijri. Baca doa awal tahun.'],
    '1-9': ['Hari Tasu\'a', 'Sunat berpuasa, mengiringi puasa Asyura esok.'],
    '1-10': ['Hari Asyura', 'Sunat berpuasa. Puasa Asyura menghapuskan dosa setahun yang lalu (hadis riwayat Muslim).'],
    '3-12': ['Maulidur Rasul', 'Banyakkan selawat ke atas Nabi.'],
    '7-1': ['Awal Rejab', 'Rejab ialah salah satu daripada empat bulan haram.'],
    '7-27': ['Israk Mikraj', 'Hari kebesaran Islam.'],
    '8-15': ['Nisfu Syaaban', 'Banyakkan doa dan istighfar.'],
    '9-1': ['Awal Ramadan', 'Puasa wajib bermula.'],
    '9-17': ['Nuzul Quran', 'Banyakkan membaca Al-Quran.'],
    '10-1': ['Aidilfitri', 'Haram berpuasa. Solat sunat Aidilfitri dan takbir.'],
    '12-9': ['Hari Arafah', 'Sunat berpuasa bagi yang tidak mengerjakan haji. Menghapuskan dosa setahun yang lalu dan setahun akan datang (hadis riwayat Muslim).'],
    '12-10': ['Aidiladha', 'Haram berpuasa. Solat sunat Aidiladha dan ibadah korban.']
  };
  const ev = h => (h && EV[h.m + '-' + h.d]) || null;
  const haram = h => !!h && ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13));
  const putih = h => !!h && h.d >= 13 && h.d <= 15 && !haram(h);
  function sunat(d, h) {                      // sebab sunat puasa hari tu, atau ''
    if (!h || haram(h) || h.m === 9) return '';
    const e = ev(h);
    if (e && /berpuasa/.test(e[1]) && !/Haram/.test(e[1])) return e[0];
    if (putih(h)) return 'Hari putih';
    if (d.getDay() === 1) return 'Isnin';
    if (d.getDay() === 4) return 'Khamis';
    return '';
  }
  function akanDatang(from, n) {              // n hari penting seterusnya
    const out = [];
    for (let k = 1; k < 400 && out.length < n; k++) {
      const t = new Date(from.getFullYear(), from.getMonth(), from.getDate() + k), h = hij(t);
      if (!h) break;
      const e = ev(h) || (h.d === 13 ? ['Hari putih (13 hingga 15 ' + HM[h.m - 1] + ')', 'Sunat berpuasa tiga hari setiap bulan.'] : null);
      if (e) out.push({ date: t, h, nama: e[0], nota: e[1], lagi: k });
    }
    return out;
  }
  const fmtH = h => (h ? h.d + ' ' + HM[h.m - 1] + ' ' + h.y : '');
  const fmtM = d => DD[d.getDay()] + ', ' + d.getDate() + ' ' + MM[d.getMonth()] + ' ' + d.getFullYear();
  return { HM, MM, DD, hij, ev, haram, putih, sunat, akanDatang, fmtH, fmtM };
})();
