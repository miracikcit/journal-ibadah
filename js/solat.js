/* Panduan ringkas mazhab Syafie. Niat di bawah ialah maksud dalam Bahasa Melayu. */
window.JI_SOLAT = (() => {
  const alKafi = slug => 'https://muftiwp.gov.my/ms/artikel/al-kafi-li-al-fatawi/' + slug;
  const isyraq = alKafi('3384-al-kafi-1255-waktu-sebenar-solat-sunat-isyraq-edisi-kemaskini');
  const qiam = 'https://www.islam.gov.my/images/ePenerbitan/Panduan_Qiamullail_JAKIM.pdf';
  const raya = 'https://muftiwp.gov.my/ms/artikel/irsyad-hukum/umum/4663-irsyad-al-fatwa-siri-ke-547-hukum-tertambah-takbir-dalam-solat-sunat-hari-raya';
  const kumpulan = ['Harian', 'Malam', 'Hajat & Keperluan', 'Bermusim'];
  const mula = 'Berdiri jika mampu dan niat dalam hati ketika takbiratul ihram.';
  const baca = 'Baca Al-Fatihah, kemudian surah pilihan.';
  const gerak = 'Rukuk, iktidal, sujud, duduk antara dua sujud dan sujud kedua. Jaga tumakninah.';
  const akhir = 'Duduk untuk tahiyat akhir, baca tahiyat dan selawat, kemudian beri salam.';
  const biasa = [mula, baca, gerak, 'Bangun untuk rakaat kedua dan ulang bacaan serta gerakan rakaat pertama.', akhir];
  const ulangan = 'Jika membuat rakaat tambahan, ulang dua rakaat dengan satu salam bagi setiap pasangan.';
  const langkahRaya = [
    mula,
    'Pada rakaat pertama, selepas doa iftitah, sunat bertakbir tujuh kali tambahan sebelum membaca Al-Fatihah dan surah.',
    gerak,
    'Bangun untuk rakaat kedua. Selepas takbir bangun, sunat bertakbir lima kali tambahan sebelum membaca Al-Fatihah dan surah. Sempurnakan rukuk dan dua sujud.',
    akhir
  ];
  function panduan(id, nama, kump, waktu, rakaat, nota, ref, tambahan) {
    return {
      id, nama, kumpulan: kumpulan[kump], waktu, rakaat, nota, ref,
      niat: 'Sahaja aku menunaikan solat sunat ' + nama + ' kerana Allah Taala.',
      langkah: biasa,
      surah: 'Al-Fatihah, Al-Ikhlas (contoh surah pilihan).',
      ...tambahan
    };
  }
  const items = [
    panduan('rawatib', "Rawatib (Qabliyah / Ba'diyah)", 0,
      "Qabliyah dibuat selepas masuk waktu dan sebelum fardu. Ba'diyah dibuat selepas fardu dalam waktunya.",
      'Dua rakaat bagi setiap solat yang disenaraikan dalam nota.',
      "Antara yang sangat dituntut ialah sebelum Subuh, sebelum dan selepas Zohor, serta selepas Maghrib dan Isyak.",
      alKafi('2993-al-kafi-1029-solat-sunat-rawatib-yang-mu-akkad-dan-tidak-mu-akkad'), {
        niat: "Niat menunaikan solat sunat sebelum atau selepas solat fardu tertentu kerana Allah Taala. Contohnya, sahaja aku solat sunat sebelum Subuh dua rakaat kerana Allah Taala."
      }),
    panduan('dhuha', 'Dhuha', 0, 'Selepas matahari naik pada waktu Dhuha hingga sebelum matahari gelincir.',
      'Bermula dengan dua rakaat.', 'Waktu yang lebih afdal ialah apabila matahari mulai terasa terik.', isyraq,
      { langkah: [...biasa, ulangan] }),
    panduan('isyraq', 'Isyraq', 0, 'Pada permulaan waktu Dhuha, selepas matahari naik pada kadar yang dibenarkan.',
      'Dua rakaat.', 'Antara amalan yang dianjurkan ialah duduk berzikir selepas Subuh sehingga masuk waktu Isyraq.', isyraq),
    panduan('masjid', 'Tahiyyatul Masjid', 0, 'Apabila masuk masjid, sebelum duduk.',
      'Dua rakaat.', 'Jika imam sudah memulakan solat fardu, sertai jemaah.',
      alKafi('2655-al-kafi-840-solat-sunat-tahiyatul-masjid-ketika-imam-mula-solat-fardhu')),
    panduan('wuduk', 'Wudhu', 0, 'Selepas mengambil wuduk.',
      'Dua rakaat.', 'Dirikan selepas selesai berwuduk.',
      alKafi('4058-al-kafi-1560-hukum-mengerjakan-solat-sunat-wuduk')),
    panduan('awwabin', 'Awwabin', 1, 'Antara solat Maghrib dan waktu Isyak.',
      'Panduan JAKIM menyenaraikan dua, empat atau 20 rakaat.',
      'Panduan ini menggunakan nama Awwabin bagi solat antara Maghrib dan Isyak. Nama Awwabin juga digunakan bagi solat Dhuha ketika matahari terik.',
      qiam + '#page=12', { langkah: [...biasa, ulangan], surah: 'Al-Fatihah, Al-Ikhlas, Al-Falaq dan An-Nas.' }),
    panduan('tahajjud', 'Tahajjud', 1, 'Selepas solat Isyak dan bangun daripada tidur, sebelum masuk Subuh.',
      'Bermula dengan dua rakaat.', 'Boleh dibuat pada akhir malam selepas bangun tidur.',
      alKafi('2543-al-kafi-793-maksud-tahajjud-dan-cara-melakukannya'), { langkah: [...biasa, ulangan] }),
    panduan('witir', 'Witir', 1, 'Selepas Isyak hingga sebelum Subuh.',
      'Bilangan ganjil. Contohnya satu atau tiga rakaat.', 'Cukup satu Witir pada satu malam.',
      'https://www.muftiwp.gov.my/images/pdf/penerbitan/ebook/buku_igraph/marhaban_ya_ramadan.pdf#page=72', {
        langkah: ['Untuk satu rakaat, niat Witir satu rakaat ketika takbiratul ihram.', baca, gerak, akhir,
          'Untuk tiga rakaat dengan dua salam, dahulukan dua rakaat Witir dengan satu salam, kemudian buat satu rakaat seperti di atas.']
      }),
    panduan('hajat', 'Hajat', 2, 'Apabila ada hajat, pilih waktu yang dibenarkan untuk solat sunat.',
      'Dua rakaat.', 'Selepas salam, berdoa dan mohon hajat kepada Allah.',
      'https://muftiwp.gov.my/en/artikel/al-kafi-li-al-fatawi/681-al-kafi-656-solat-hajat-secara-berjamaah?templateStyle=16'),
    panduan('taubat', 'Taubat', 2, 'Apabila hendak bertaubat selepas melakukan dosa.',
      'Dua rakaat.', 'Mohon ampun, sesali perbuatan itu dan berazam untuk meninggalkannya.',
      'https://www.muftiwp.gov.my/en/artikel/al-kafi-li-al-fatawi/725-al-kafi-651-tatacara-solat-sunat-taubat?templateStyle=15'),
    panduan('istikharah', 'Istikharah', 2, 'Apabila memohon petunjuk sebelum memilih suatu urusan yang harus, pada waktu yang dibenarkan.',
      'Dua rakaat.', 'Selepas salam, baca doa istikharah dan nyatakan urusan yang sedang dipertimbangkan.',
      alKafi('2638-al-kafi-829-apa-itu-istikharah'), { surah: 'Al-Fatihah, Al-Kafirun dan Al-Ikhlas.' }),
    panduan('tasbih', 'Tasbih', 2, 'Pada waktu yang dibenarkan untuk solat sunat.',
      'Empat rakaat, dengan 75 tasbih setiap rakaat.', 'Rujuk sumber untuk bacaan tasbih.',
      'https://www.muftiwp.gov.my/ms/artikel/al-kafi-li-al-fatawi/4841-al-kafi-1808', {
        langkah: [mula, 'Baca Al-Fatihah dan surah, kemudian baca tasbih 15 kali sebelum rukuk.',
          'Baca tasbih 10 kali pada setiap kedudukan ini: rukuk, iktidal, sujud pertama, duduk antara dua sujud, sujud kedua dan duduk selepas sujud kedua.',
          'Ulang susunan yang sama pada setiap rakaat. Jika dibuat dua rakaat satu salam, akhirkan setiap pasangan dengan tahiyat akhir dan salam.']
      }),
    panduan('tarawih', 'Tarawih', 3, 'Pada malam Ramadan, selepas solat Isyak hingga sebelum Subuh.',
      '20 rakaat dalam mazhab Syafie, dengan salam setiap dua rakaat.',
      'Jika mampu menunaikan sebahagian, teruskan mengikut kemampuan.',
      'https://muftiwp.gov.my/ms/artikel/irsyad-hukum/edisi-ramadhan/5579-irsyad-fatwa-edisi-khas-ramadhan-siri-ke-219-benarkah-luput-pahala-tarawih-bagi-sesiapa-yang-tidak-melengkapkan-solat-tarawih-sebanyak-dua-puluh-rakaat',
      { langkah: [...biasa, ulangan] }),
    panduan('aidilfitri', 'Aidilfitri', 3, 'Pagi 1 Syawal, selepas terbit matahari hingga sebelum gelincir.',
      'Dua rakaat.', 'Sunat dilakukan berjemaah. Takbir tambahan ialah sunat.', raya,
      { langkah: langkahRaya, surah: 'Al-Fatihah, Al-A’la dan Al-Ghasyiyah.' }),
    panduan('aidiladha', 'Aidiladha', 3, 'Pagi 10 Zulhijjah, selepas terbit matahari hingga sebelum gelincir.',
      'Dua rakaat.', 'Sunat dilakukan berjemaah. Takbir tambahan ialah sunat.', raya,
      { langkah: langkahRaya, surah: 'Al-Fatihah, Al-A’la dan Al-Ghasyiyah.' }),
    panduan('gerhana', 'Gerhana', 3, 'Ketika gerhana matahari atau bulan sedang berlaku.',
      'Dua rakaat. Cara yang lebih sempurna mempunyai dua bacaan Al-Fatihah dan dua rukuk setiap rakaat.',
      'Sunat dilakukan berjemaah.',
      'https://muftiwp.gov.my/en/artikel/bayan-linnas/1833-bayan-linnas-siri-ke-52-fenomena-gerhana-matahari?templateStyle=15', {
        niat: 'Sahaja aku menunaikan solat sunat gerhana matahari atau bulan, mengikut gerhana yang berlaku, kerana Allah Taala.',
        langkah: [mula, 'Baca Al-Fatihah dan surah, kemudian rukuk.',
          'Bangun dari rukuk. Baca Al-Fatihah dan surah sekali lagi, kemudian rukuk buat kali kedua.',
          'Iktidal, sujud, duduk antara dua sujud dan sujud kedua.',
          'Bangun untuk rakaat kedua dan ulang susunan yang sama.', akhir],
        surah: 'Al-Fatihah, Al-Baqarah, Ali Imran, An-Nisa’ dan Al-Maidah.'
      }),
    panduan('istisqa', "Istisqa'", 3, 'Ketika kemarau dan hujan diperlukan.',
      'Dua rakaat.', 'Selepas solat berjemaah, khatib menyampaikan khutbah dan berdoa memohon hujan.',
      'https://emasjid.sarawak.gov.my/emasjid/emasjid/khutbah/attachment_dl/MFVHVmEwSStTRnZ1Y2RHaVZ1dnEyZz09Ojr6g5CGWg1tcMiqskgwLmAV', {
        niat: 'Sahaja aku menunaikan solat sunat memohon hujan dua rakaat kerana Allah Taala.',
        langkah: langkahRaya
      })
  ];
  return { kumpulan, items };
})();
