/* Set permulaan yang kecil. Ayat Arab di sini hanya zikir pendek yang lazim.
   Doa dari Al-Quran: medan q = [[surah, ayat]]; teks Arab, rumi, BM dan EN diambil dari data/ayat.json (bukan ditaip). */
window.JI_SEED = [
  { id: 'z-subhanallah', t: 'Subhanallah', cat: 'Harian', zikir: 'Lepas solat', n: 33, src: 'hadis', ar: 'سُبْحَانَ اللّٰهِ', rumi: 'Subhanallah', bm: 'Maha Suci Allah.', en: 'Glory be to Allah.', ord: 1 },
  { id: 'z-alhamdulillah', t: 'Alhamdulillah', cat: 'Harian', zikir: 'Lepas solat', n: 33, src: 'hadis', ar: 'اَلْحَمْدُ لِلّٰهِ', rumi: 'Alhamdulillah', bm: 'Segala puji bagi Allah.', en: 'All praise is for Allah.', ord: 2 },
  { id: 'z-allahuakbar', t: 'Allahu Akbar', cat: 'Harian', zikir: 'Lepas solat', n: 33, src: 'hadis', ar: 'اَللّٰهُ أَكْبَرُ', rumi: 'Allahu Akbar', bm: 'Allah Maha Besar.', en: 'Allah is the Greatest.', ord: 3 },
  { id: 'z-pagi', t: 'Zikir pagi: Subhanallahi wa bihamdih', cat: 'Harian', zikir: 'Pagi', slot: 'pagi', n: 100, src: 'hadis', ar: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ', rumi: 'Subhanallahi wa bihamdih.', bm: 'Maha Suci Allah dan segala puji bagi-Nya.', en: 'Glory be to Allah and praise be to Him.', ord: 1 },
  { id: 'z-petang', t: 'Zikir petang: Subhanallahi wa bihamdih', cat: 'Harian', zikir: 'Petang', slot: 'petang', n: 100, src: 'hadis', ar: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ', rumi: 'Subhanallahi wa bihamdih.', bm: 'Maha Suci Allah dan segala puji bagi-Nya.', en: 'Glory be to Allah and praise be to Him.', ord: 1 },
  { id: 'z-istighfar', t: 'Istighfar', cat: 'Diri', zikir: 'Bebas', slot: 'tmalam', n: 100, src: 'hadis', ar: 'أَسْتَغْفِرُ اللّٰهَ', rumi: 'Astaghfirullah.', bm: 'Aku memohon ampun kepada Allah.', en: 'I seek forgiveness from Allah.', ord: 1 },
  { id: 'z-tahlil', t: 'Tahlil', cat: 'Harian', zikir: 'Bebas', n: 100, src: 'hadis', ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ', rumi: 'La ilaha illallah.', bm: 'Tiada Tuhan melainkan Allah.', en: 'There is no god but Allah.', ord: 2 },
  { id: 'z-selawat', t: 'Selawat', cat: 'Harian', zikir: 'Bebas', slot: 'malam', n: 100, src: 'hadis', ar: 'اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ', rumi: 'Allahumma solli \'ala Muhammad.', bm: 'Ya Allah, limpahkanlah selawat ke atas Nabi Muhammad.', en: 'O Allah, send blessings upon Muhammad.', ord: 3 },
  { id: 'd-penyejuk-mata', t: 'Doa agar anak menjadi penyejuk mata', cat: 'Anak', slot: 'pagi', src: 'quran', ref: 'Al-Furqan, ayat 74', q: [[25, 74]], ord: 1 },
  { id: 'd-rajin-solat', t: 'Doa Rajin Solat', cat: 'Amalan', slot: 'pagi', src: 'quran', ref: 'Ibrahim, ayat 40 hingga 41', q: [[14, 40], [14, 41]], ord: 2 },
  { id: 'a-tahajud', t: 'Solat Tahajud', cat: 'Amalan', slot: 'tmalam', src: 'umum', ord: 1 },
  { id: 'a-dhuha', t: 'Solat Dhuha', cat: 'Amalan', slot: 'pagi', src: 'umum', ord: 3 },
  { id: 'a-mulk', t: 'Al-Mulk sebelum tidur', cat: 'Amalan', slot: 'malam', src: 'umum', ord: 1 },
  { id: 'a-kursi', t: 'Ayat Kursi', cat: 'Amalan', slot: 'malam', src: 'quran', ref: 'Al-Baqarah, ayat 255', q: [[2, 255]], ord: 2 }
];
