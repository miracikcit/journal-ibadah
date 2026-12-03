/* Set permulaan. Dimasukkan oleh pentadbir (Mira) sahaja: semua masa daftar pertama, atau yang baru (v > versi tersimpan) bila app dikemaskini.
   Teks Arab:
   - Doa / amalan Al-Quran: medan q = [[surah, ayat]] atau surah = nombor; Arab, rumi, BM dan EN diambil dari data mushaf (data/ayat.json, data/quran/<n>.json), bukan ditaip.
   - Doa hadis: gambar ayat Arab yang Mira bagi (img = 'data/img/...').
   - 8 zikir di bawah (src 'hadis', ar ditaip) MENUNGGU sumber dari Mira untuk disahkan.
   - Niat: lafaz BM + EN sahaja; Arab dan rumi menunggu sumber dari Mira.
   v = versi set permulaan bila item ditambah (tiada = 1). Naikkan JI_SEEDV bila tambah item atau medan baru. */
window.JI_SEEDV = 2;
window.JI_SEED = [
  /* zikir */
  { id: 'z-subhanallah', t: 'Subhanallah', cat: 'Harian', zikir: 'Lepas solat', n: 33, src: 'hadis', ar: 'سُبْحَانَ اللّٰهِ', rumi: 'Subhanallah', bm: 'Maha Suci Allah.', en: 'Glory be to Allah.', ord: 1 },
  { id: 'z-alhamdulillah', t: 'Alhamdulillah', cat: 'Harian', zikir: 'Lepas solat', n: 33, src: 'hadis', ar: 'اَلْحَمْدُ لِلّٰهِ', rumi: 'Alhamdulillah', bm: 'Segala puji bagi Allah.', en: 'All praise is for Allah.', ord: 2 },
  { id: 'z-allahuakbar', t: 'Allahu Akbar', cat: 'Harian', zikir: 'Lepas solat', n: 33, src: 'hadis', ar: 'اَللّٰهُ أَكْبَرُ', rumi: 'Allahu Akbar', bm: 'Allah Maha Besar.', en: 'Allah is the Greatest.', ord: 3 },
  { id: 'z-pagi', t: 'Zikir pagi: Subhanallahi wa bihamdih', cat: 'Harian', zikir: 'Pagi', slot: 'pagi', n: 100, src: 'hadis', ar: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ', rumi: 'Subhanallahi wa bihamdih.', bm: 'Maha Suci Allah dan segala puji bagi-Nya.', en: 'Glory be to Allah and praise be to Him.', ord: 1 },
  { id: 'z-petang', t: 'Zikir petang: Subhanallahi wa bihamdih', cat: 'Harian', zikir: 'Petang', slot: 'petang', n: 100, src: 'hadis', ar: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ', rumi: 'Subhanallahi wa bihamdih.', bm: 'Maha Suci Allah dan segala puji bagi-Nya.', en: 'Glory be to Allah and praise be to Him.', ord: 1 },
  { id: 'z-istighfar', t: 'Istighfar', cat: 'Diri', zikir: 'Bebas', slot: 'tmalam', n: 100, src: 'hadis', ar: 'أَسْتَغْفِرُ اللّٰهَ', rumi: 'Astaghfirullah.', bm: 'Aku memohon ampun kepada Allah.', en: 'I seek forgiveness from Allah.', ord: 1 },
  { id: 'z-tahlil', t: 'Tahlil', cat: 'Harian', zikir: 'Bebas', n: 100, src: 'hadis', ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ', rumi: 'La ilaha illallah.', bm: 'Tiada Tuhan melainkan Allah.', en: 'There is no god but Allah.', ord: 2 },
  { id: 'z-selawat', t: 'Selawat', cat: 'Harian', zikir: 'Bebas', slot: 'malam', n: 100, src: 'hadis', ar: 'اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ', rumi: 'Allahumma solli \'ala Muhammad.', bm: 'Ya Allah, limpahkanlah selawat ke atas Nabi Muhammad.', en: 'O Allah, send blessings upon Muhammad.', ord: 3 },

  /* doa Al-Quran (teks dari data mushaf) */
  { id: 'd-dunia-akhirat', v: 2, t: 'Doa kebaikan dunia dan akhirat', cat: 'Harian', slot: 'pagi', src: 'quran', ref: 'Al-Baqarah, ayat 201', q: [[2, 201]], ord: 1 },
  { id: 'd-ampun-rahmat', v: 2, t: 'Doa memohon ampun dan rahmat', cat: 'Harian', slot: 'malam', src: 'quran', ref: 'Al-Mu\'minun, ayat 118', q: [[23, 118]], ord: 2 },
  { id: 'd-penyejuk-mata', t: 'Doa agar anak menjadi penyejuk mata', cat: 'Anak', slot: 'pagi', src: 'quran', ref: 'Al-Furqan, ayat 74', q: [[25, 74]], ord: 1 },
  { id: 'd-anak-soleh', v: 2, t: 'Doa memohon anak yang soleh', cat: 'Anak', slot: 'pagi', src: 'quran', ref: 'As-Saffat, ayat 100', q: [[37, 100]], ord: 3 },
  { id: 'd-lapang-dada', v: 2, t: 'Doa lapang dada dan mudah urusan', cat: 'Diri', slot: 'pagi', src: 'quran', ref: 'Taha, ayat 25 hingga 28', q: [[20, 25], [20, 26], [20, 27], [20, 28]], ord: 1 },
  { id: 'd-tetap-hati', v: 2, t: 'Doa tetap hati dalam hidayah', cat: 'Diri', slot: 'petang', src: 'quran', ref: 'Ali \'Imran, ayat 8', q: [[3, 8]], ord: 2 },
  { id: 'd-taubat-adam', v: 2, t: 'Doa taubat Nabi Adam', cat: 'Diri', slot: 'tmalam', src: 'quran', ref: 'Al-A\'raf, ayat 23', q: [[7, 23]], ord: 3 },
  { id: 'd-lindung-syaitan', v: 2, t: 'Doa berlindung dari bisikan syaitan', cat: 'Diri', slot: 'malam', src: 'quran', ref: 'Al-Mu\'minun, ayat 97 hingga 98', q: [[23, 97], [23, 98]], ord: 4 },
  { id: 'd-ibu-bapa', v: 2, t: 'Doa untuk diri, ibu bapa dan seisi rumah', cat: 'Keluarga', slot: 'malam', src: 'quran', ref: 'Nuh, ayat 28', q: [[71, 28]], ord: 1 },
  { id: 'd-rajin-solat', t: 'Doa Rajin Solat', cat: 'Amalan', slot: 'pagi', src: 'quran', ref: 'Ibrahim, ayat 40 hingga 41', q: [[14, 40], [14, 41]], ord: 2,
    nota: 'Doa Nabi Ibrahim A.S untuk memohon Allah menjaga solat kita, untuk diri, keluarga dan keturunan. Doa ini juga memohon keampunan untuk diri, kedua ibu bapa dan orang-orang mukmin.' },

  /* dari Planner Mira (disalin sekali, 3 Dis 2026) */
  { id: 'd-hasan-husain', v: 2, t: 'Doa Rasulullah untuk cucu baginda', cat: 'Anak', slot: 'pagi', src: 'hadis', ref: 'Riwayat al-Bukhari', img: 'data/img/hasan-husain.jpg',
    rumi: 'A\'udzu bikalimatillahit-tammati min kulli syaitanin wa hammatin, wa min kulli \'aynin lammah.',
    bm: 'Aku berlindung dengan kalimah-kalimah Allah yang sempurna daripada setiap syaitan dan binatang berbisa, dan daripada setiap mata yang jahat.',
    en: 'I seek refuge in the perfect words of Allah from every devil and every poisonous creature, and from every evil eye.',
    nota: 'Doa yang Rasulullah bacakan untuk cucu baginda, Hasan dan Husain.', ord: 2 },
  { id: 'd-air-bacaan', v: 2, t: 'Air bacaan surah untuk anak', cat: 'Anak', slot: 'pagi', src: 'kongsi', ord: 4,
    nota: 'Biasakan buat sendiri air bacaan surah untuk anak-anak. Tidak perlu tunggu orang alim. Anak bawa air tu ke sekolah. Doa ibu bapa untuk anak, insya-Allah makbul.\n\n1. Bismillah 5\n2. Al-Fatihah\n3. Surah Ar-Rahman ayat 1-4\n4. Allahumma faqihu fiddin wa alimhuttakwil\n5. Robbihabliminas solihin\n6. Ya Hafiz Ya Muhaimin (minta Allah jagakan anak)' },
  { id: 'd-tenang-rumah', v: 2, t: 'Tenang Bahagia Rumah Tangga', cat: 'Keluarga', src: 'kongsi', ord: 2,
    nota: 'Amalan untuk ketenangan dan kebahagiaan rumah tangga: setahun sekali mandi dengan 7 biji limau purut sambil mengikut bacaan ruqyah dari YouTube. Tiada bukti saintifik bagi kesan amalan ini. Jika rumah tangga menghadapi masalah, dapatkan nasihat daripada pihak yang berkelayakan seperti kaunselor perkahwinan atau ustaz yang diiktiraf.' },

  /* amalan */
  { id: 'a-tahajud', t: 'Solat Tahajud', cat: 'Amalan', slot: 'tmalam', src: 'umum', ord: 1 },
  { id: 'a-dhuha', t: 'Solat Dhuha', cat: 'Amalan', slot: 'pagi', src: 'umum', ord: 3 },
  { id: 'a-mulk', t: 'Al-Mulk sebelum tidur', cat: 'Amalan', slot: 'malam', src: 'quran', ref: 'Surah Al-Mulk, 30 ayat', surah: 67, ord: 1 },
  { id: 'a-kursi', t: 'Ayat Kursi', cat: 'Amalan', slot: 'malam', src: 'quran', ref: 'Al-Baqarah, ayat 255', q: [[2, 255]], ord: 2 },

  /* niat: lafaz BM (niat sebenar dalam hati). Arab dan rumi menunggu sumber. */
  { id: 'n-dhuha', v: 2, t: 'Niat solat sunat Dhuha', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Dhuha dua rakaat kerana Allah Taala.', en: 'I intend to pray two rak\'ahs of the sunnah Dhuha prayer for the sake of Allah Ta\'ala.', ord: 1 },
  { id: 'n-tahajud', v: 2, t: 'Niat solat sunat Tahajud', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Tahajud dua rakaat kerana Allah Taala.', en: 'I intend to pray two rak\'ahs of the sunnah Tahajjud prayer for the sake of Allah Ta\'ala.', ord: 2 },
  { id: 'n-witir', v: 2, t: 'Niat solat sunat Witir', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Witir satu rakaat kerana Allah Taala.', en: 'I intend to pray one rak\'ah of the sunnah Witr prayer for the sake of Allah Ta\'ala.', ord: 3 },
  { id: 'n-hajat', v: 2, t: 'Niat solat sunat Hajat', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Hajat dua rakaat kerana Allah Taala.', en: 'I intend to pray two rak\'ahs of the sunnah Hajat prayer for the sake of Allah Ta\'ala.', ord: 4 },
  { id: 'n-taubat', v: 2, t: 'Niat solat sunat Taubat', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Taubat dua rakaat kerana Allah Taala.', en: 'I intend to pray two rak\'ahs of the sunnah prayer of repentance for the sake of Allah Ta\'ala.', ord: 5 },
  { id: 'n-istikharah', v: 2, t: 'Niat solat sunat Istikharah', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Istikharah dua rakaat kerana Allah Taala.', en: 'I intend to pray two rak\'ahs of the sunnah Istikharah prayer for the sake of Allah Ta\'ala.', ord: 6 },
  { id: 'n-qabliyah-subuh', v: 2, t: 'Niat solat sunat sebelum Subuh', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat sebelum Subuh dua rakaat kerana Allah Taala.', en: 'I intend to pray the two rak\'ahs of sunnah before Subuh for the sake of Allah Ta\'ala.', ord: 7 },
  { id: 'n-tahiyatul-masjid', v: 2, t: 'Niat solat sunat Tahiyatul Masjid', cat: 'Niat', sub: 'Solat sunat', src: 'umum', bm: 'Sahaja aku solat sunat Tahiyatul Masjid dua rakaat kerana Allah Taala.', en: 'I intend to pray two rak\'ahs of the sunnah prayer greeting the mosque for the sake of Allah Ta\'ala.', ord: 8 },
  { id: 'n-ramadan', v: 2, t: 'Niat puasa Ramadan', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa esok hari menunaikan fardu Ramadan tahun ini kerana Allah Taala.', en: 'I intend to fast tomorrow to fulfil the obligatory Ramadan fast of this year for the sake of Allah Ta\'ala.', nota: 'Niat puasa wajib dibuat pada waktu malam, sebelum masuk waktu Subuh.', ord: 1 },
  { id: 'n-ganti', v: 2, t: 'Niat puasa ganti Ramadan', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa esok hari menggantikan fardu Ramadan kerana Allah Taala.', en: 'I intend to fast tomorrow to make up an obligatory Ramadan fast for the sake of Allah Ta\'ala.', nota: 'Niat puasa wajib dibuat pada waktu malam, sebelum masuk waktu Subuh.', ord: 2 },
  { id: 'n-isnin-khamis', v: 2, t: 'Niat puasa sunat Isnin / Khamis', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa sunat hari Isnin (atau Khamis) kerana Allah Taala.', en: 'I intend to observe the sunnah fast of Monday (or Thursday) for the sake of Allah Ta\'ala.', ord: 3 },
  { id: 'n-hari-putih', v: 2, t: 'Niat puasa sunat hari putih', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa sunat hari putih kerana Allah Taala.', en: 'I intend to observe the sunnah fast of the white days for the sake of Allah Ta\'ala.', ord: 4 },
  { id: 'n-syawal', v: 2, t: 'Niat puasa sunat enam Syawal', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa sunat enam hari dalam bulan Syawal kerana Allah Taala.', en: 'I intend to observe the sunnah fast of six days of Syawal for the sake of Allah Ta\'ala.', ord: 5 },
  { id: 'n-arafah', v: 2, t: 'Niat puasa sunat Arafah', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa sunat hari Arafah kerana Allah Taala.', en: 'I intend to observe the sunnah fast of the Day of Arafah for the sake of Allah Ta\'ala.', ord: 6 },
  { id: 'n-asyura', v: 2, t: 'Niat puasa sunat Tasu\'a / Asyura', cat: 'Niat', sub: 'Puasa', src: 'umum', bm: 'Sahaja aku berpuasa sunat hari Tasu\'a (atau Asyura) kerana Allah Taala.', en: 'I intend to observe the sunnah fast of Tasu\'a (or Ashura) for the sake of Allah Ta\'ala.', ord: 7 },
  { id: 'n-wuduk', v: 2, t: 'Niat wuduk', cat: 'Niat', sub: 'Lain-lain', src: 'umum', bm: 'Sahaja aku mengangkat hadas kecil kerana Allah Taala.', en: 'I intend to lift the minor state of impurity for the sake of Allah Ta\'ala.', ord: 1 },
  { id: 'n-mandi-wajib', v: 2, t: 'Niat mandi wajib', cat: 'Niat', sub: 'Lain-lain', src: 'umum', bm: 'Sahaja aku mengangkat hadas besar kerana Allah Taala.', en: 'I intend to lift the major state of impurity for the sake of Allah Ta\'ala.', ord: 2 },
  { id: 'n-mandi-jumaat', v: 2, t: 'Niat mandi sunat Jumaat', cat: 'Niat', sub: 'Lain-lain', src: 'umum', bm: 'Sahaja aku mandi sunat hari Jumaat kerana Allah Taala.', en: 'I intend to take the sunnah bath of Friday for the sake of Allah Ta\'ala.', ord: 3 },
  { id: 'n-tayammum', v: 2, t: 'Niat tayammum', cat: 'Niat', sub: 'Lain-lain', src: 'umum', bm: 'Sahaja aku bertayammum untuk mengharuskan solat fardu kerana Allah Taala.', en: 'I intend to perform tayammum to make the obligatory prayer permissible for the sake of Allah Ta\'ala.', ord: 4 }
];
