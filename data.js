/* ============================================================
   DATA.JS
   Definisi himpunan fuzzy, basis aturan, dan daftar gejala/diagnosa.
   ============================================================ */

/* ---------- Modul 1: Status Gizi Dewasa (IMT) ---------- */
const IMT_SETS = [
  { key: 'KB', label: 'Kurus Berat',  color: '#B84B36', mf: x => trapmf(x, 10, 10, 15, 17) },
  { key: 'KR', label: 'Kurus Ringan', color: '#C79A4B', mf: x => trimf(x, 15, 17, 19) },
  { key: 'N',  label: 'Normal',       color: '#5E7F55', mf: x => trimf(x, 17, 21.5, 26) },
  { key: 'GR', label: 'Gemuk Ringan', color: '#3F7286', mf: x => trimf(x, 24, 26.5, 29) },
  { key: 'GB', label: 'Gemuk Berat',  color: '#7A3B4A', mf: x => trapmf(x, 27, 30, 45, 45) },
];
const IMT_DOMAIN = [10, 45];
const IMT_RULES = [
  { input: 'KB', output: 'Buruk' },
  { input: 'KR', output: 'Kurang' },
  { input: 'N',  output: 'Normal' },
  { input: 'GR', output: 'Lebih' },
  { input: 'GB', output: 'Obesitas' },
];

/* Output linguistik Modul 1 (skor status gizi 0-100) */
const NUTRI_OUT_SETS = {
  Buruk:    { label: 'Buruk',    color: '#B84B36', mf: x => trapmf(x, 0, 0, 10, 25) },
  Kurang:   { label: 'Kurang',   color: '#C79A4B', mf: x => trimf(x, 15, 30, 45) },
  Normal:   { label: 'Normal',   color: '#5E7F55', mf: x => trimf(x, 35, 50, 65) },
  Lebih:    { label: 'Lebih',    color: '#3F7286', mf: x => trimf(x, 55, 70, 85) },
  Obesitas: { label: 'Obesitas', color: '#7A3B4A', mf: x => trapmf(x, 75, 90, 100, 100) },
};
const NUTRI_DOMAIN = [0, 100];
const NUTRI_ZONES = [
  { key: 'Buruk', from: 0, to: 25 },
  { key: 'Kurang', from: 20, to: 45 },
  { key: 'Normal', from: 35, to: 65 },
  { key: 'Lebih', from: 55, to: 85 },
  { key: 'Obesitas', from: 75, to: 100 },
];

/* ---------- Modul 2: Gejala Klinis & Defisiensi Nutrisi ---------- */

const GEJALA_FISIK = [
  ['G01', 'Mata Rabun Senja'], ['G02', 'Kulit Tidak Sehat'], ['G03', 'Gangguan Pernafasan'],
  ['G04', 'Nafsu Makan Berkurang'], ['G05', 'Kerusakan Gigi'], ['G06', 'Kurang Darah (Anemia)'],
  ['G07', 'Gangguan Pertumbuhan'], ['G08', 'Mudah Cape/Lelah'], ['G09', 'Beri-beri'],
  ['G10', 'Depresi'], ['G11', 'Irama Jantung Tidak Normal'], ['G12', 'Tidak Tahan Terhadap Cahaya'],
  ['G13', 'Bibir Pecah-pecah'], ['G14', 'Gangguan Pencernaan'], ['G15', 'Diare'],
  ['G16', 'Sariawan'], ['G17', 'Otot Mudah Keram'], ['G18', 'Muntah'],
  ['G19', 'Otot Kejang-kejang'], ['G20', 'Rambut Cepat Beruban'], ['G21', 'Susah Tidur'],
  ['G22', 'Kesemutan'], ['G23', 'Badan Lemah/Letih'], ['G24', 'Daya Tahan Tubuh Lemah'],
  ['G25', 'Gangguan Sistem Syaraf'], ['G26', 'Kulit Kering'], ['G27', 'Nyeri Pada Persendian'],
  ['G28', 'Gusi Berdarah'], ['G29', 'Nafas Pendek'], ['G30', 'Rambut Rontok'],
  ['G31', 'Pertumbuhan Tulang Tidak Normal'], ['G32', 'Kemandulan'], ['G33', 'Pendarahan Dalam Tubuh'],
];

const GEJALA_ANTRO = [
  ['G34', 'TB/U < -3 SD (Sangat Pendek)'],
  ['G35', 'TB/U -3 SD s/d < -2 SD (Pendek)'],
  ['G36', 'BB/U < -3 SD (Gizi Buruk)'],
  ['G37', 'Wajah Tampak Keriput dan Cekung (Old Man Face)'],
  ['G38', 'Pembengkakan (Edema) pada Perut/Kaki'],
  ['G39', 'Menurunnya Kemampuan Kognitif'],
];

// G40-G44 (kategori IMT) dihitung otomatis & kontinu di Modul 1, tidak dicentang manual di sini.
const GEJALA_IMT_INFO = [
  ['G40', 'IMT < 17,0 (Kurus Berat)'],
  ['G41', 'IMT 17,0 – 18,5 (Kurus Ringan)'],
  ['G42', 'IMT 18,5 – 25,0 (Normal)'],
  ['G43', 'IMT 25,0 – 27,0 (Gemuk Ringan)'],
  ['G44', 'IMT > 27,0 (Gemuk Berat)'],
];

// Basis aturan diagnosa (Rule 1-14): daftar gejala wajib per diagnosa (relasi AND pada rule asli).
const DIAG_RULES = [
  { id: 'P01', label: 'Defisiensi Vitamin A',  gejala: ['G01','G02','G03','G04','G05','G06','G07'] },
  { id: 'P02', label: 'Defisiensi Vitamin B1', gejala: ['G04','G08','G09','G10','G11'] },
  { id: 'P03', label: 'Defisiensi Vitamin B2', gejala: ['G10','G12','G13'] },
  { id: 'P04', label: 'Defisiensi Vitamin B3', gejala: ['G02','G10','G14','G15','G16','G17','G18','G23'] },
  { id: 'P05', label: 'Defisiensi Vitamin B5', gejala: ['G02','G03','G18','G19','G20','G21','G22','G23'] },
  { id: 'P06', label: 'Defisiensi Vitamin B6', gejala: ['G02','G06','G07','G19','G21','G23','G24'] },
  { id: 'P07', label: 'Defisiensi Vitamin B12', gejala: ['G06','G08','G14','G25'] },
  { id: 'P08', label: 'Defisiensi Vitamin C',  gejala: ['G04','G08','G16','G17','G26','G27','G28','G29','G30'] },
  { id: 'P09', label: 'Defisiensi Vitamin D',  gejala: ['G05','G19','G31'] },
  { id: 'P10', label: 'Defisiensi Vitamin E',  gejala: ['G06','G25','G32'] },
  { id: 'P11', label: 'Defisiensi Vitamin K',  gejala: ['G33'] },
  { id: 'P12', label: 'Stunting (Gagal Tumbuh)', gejala: ['G34','G35','G39','G07'] },
  { id: 'P13', label: 'Marasmus (Gizi Buruk Kronis)', gejala: ['G36','G37','G23'] },
  { id: 'P14', label: 'Kwashiorkor (Gizi Buruk Akut)', gejala: ['G36','G38','G16','G28'] },
];

/* Variabel fuzzy "Tingkat Kecocokan Gejala" (0-100%) & output "Tingkat Kemungkinan" (identity Mamdani) */
const LEVEL_IN_SETS = [
  { key: 'Rendah', label: 'Rendah', color: '#B84B36', mf: x => trapmf(x, 0, 0, 25, 50) },
  { key: 'Sedang', label: 'Sedang', color: '#C79A4B', mf: x => trimf(x, 25, 50, 75) },
  { key: 'Tinggi', label: 'Tinggi', color: '#5E7F55', mf: x => trapmf(x, 50, 75, 100, 100) },
];
const LEVEL_DOMAIN = [0, 100];
const LEVEL_RULES = [
  { input: 'Rendah', output: 'Rendah' },
  { input: 'Sedang', output: 'Sedang' },
  { input: 'Tinggi', output: 'Tinggi' },
];
const LEVEL_OUT_SETS = {
  Rendah: { label: 'Kemungkinan Rendah', color: '#B84B36', mf: x => trapmf(x, 0, 0, 25, 50) },
  Sedang: { label: 'Kemungkinan Sedang', color: '#C79A4B', mf: x => trimf(x, 25, 50, 75) },
  Tinggi: { label: 'Kemungkinan Tinggi', color: '#5E7F55', mf: x => trapmf(x, 50, 75, 100, 100) },
};
const LEVEL_ZONES = [
  { key: 'Rendah', from: 0, to: 50 },
  { key: 'Sedang', from: 25, to: 75 },
  { key: 'Tinggi', from: 50, to: 100 },
];

/* ============================================================
   MODUL C — Basis pengetahuan untuk REKOMENDASI GABUNGAN
   (menggabungkan skor Status Gizi/IMT dari Modul A dengan
   diagnosa gejala dominan dari Modul B menjadi satu saran).
   Sumber: tabel fungsi/solusi/anjuran vitamin (jurnal sistem
   pakar defisiensi vitamin) & temuan pola makan-aktivitas fisik
   terhadap status gizi (Journal of Nutrition College, 2022).
   ============================================================ */
const VITAMIN_INFO = {
  P01: {
    vitamin: 'Vitamin A',
    sumber: 'Sayuran hijau tua (daun singkong, pepaya, kemangi, bayam), wortel, pepaya, melon, pisang, mangga, susu, keju, mentega, ikan, dan hati.',
    anjuran: '± 1998 IU per hari (dewasa).',
    pengolahan: 'Masak secukupnya, jangan terlalu lama — cukup setengah matang; perbanyak konsumsi buah segar sebagai sumber tambahan.',
  },
  P02: {
    vitamin: 'Vitamin B1 (Thiamin)',
    sumber: 'Biji-bijian utuh (gandum, beras merah), kacang-kacangan, kedelai, telur, daging sapi, daging ayam, hati, susu, dan keju.',
    anjuran: '± 1,0 mg per hari.',
    pengolahan: 'Masak dengan suhu tidak terlalu panas dan tidak terlalu lama; hindari merendam bahan dalam air dan paparan udara terbuka terlalu lama.',
  },
  P03: {
    vitamin: 'Vitamin B2 (Riboflavin)',
    sumber: 'Susu, hati, keju, ikan, kuning telur, brokoli, jamur, bayam, anggur, dan produk serealia.',
    anjuran: '± 1,2 mg per hari.',
    pengolahan: 'Hindari merendam bahan pangan sumber vitamin B2 dalam air dan jauhkan dari paparan cahaya langsung.',
  },
  P04: {
    vitamin: 'Vitamin B3 (Niacin)',
    sumber: 'Hati, daging ayam/itik, susu, telur, kacang tanah, serta serealia seperti beras dan jagung.',
    anjuran: '± 15 mg per hari.',
    pengolahan: 'Hindari perendaman lama dalam air dan masak dengan jumlah air secukupnya (tidak berlebihan).',
  },
  P05: {
    vitamin: 'Vitamin B5 (Asam Pantotenat)',
    sumber: 'Umumnya terkandung pada daging, hati, telur, sayuran hijau, dan biji-bijian utuh (sumber spesifik pada dokumen rujukan tidak lengkap).',
    anjuran: 'Belum ada angka kecukupan baku pada sumber rujukan — konsultasikan pada tenaga gizi.',
    pengolahan: 'Hindari perendaman lama dalam air; masak dengan air secukupnya dan suhu tidak terlalu tinggi.',
  },
  P06: {
    vitamin: 'Vitamin B6 (Piridoksin)',
    sumber: 'Telur, daging, ikan, unggas, kentang, kubis, sayuran hijau, pisang, dan buah berwarna ungu.',
    anjuran: '± 1,3 mg per hari.',
    pengolahan: 'Hindari perendaman lama dalam air dan masak dengan jumlah air secukupnya.',
  },
  P07: {
    vitamin: 'Vitamin B12 (Kobalamin)',
    sumber: 'Telur, hati, daging ayam/sapi, susu, yoghurt, dan produk fermentasi susu lainnya.',
    anjuran: '± 2,4 mg per hari.',
    pengolahan: 'Hindari perendaman dalam air saat memasak; gunakan air secukupnya.',
  },
  P08: {
    vitamin: 'Vitamin C (Asam Askorbat)',
    sumber: 'Jeruk, kiwi, stroberi, melon, jambu biji, pepaya, semangka, nanas, brokoli, daun katuk, kelor, singkong, kubis, dan tomat.',
    anjuran: 'Belum ada angka baku pada sumber rujukan — utamakan konsumsi buah/sayur segar setiap hari.',
    pengolahan: 'Hindari perendaman dalam air saat memasak; simpan pada suhu dingin dan jauhkan dari udara terbuka serta cahaya langsung.',
  },
  P09: {
    vitamin: 'Vitamin D (Kalsiferol)',
    sumber: 'Paparan sinar matahari pagi (± jam 7–9), ikan salmon, ikan sarden, kuning telur, susu, minyak jagung, dan margarin.',
    anjuran: '± 400 IU per hari.',
    pengolahan: 'Hindari suhu memasak yang terlalu tinggi dan waktu memasak yang terlalu lama; simpan tertutup dari cahaya.',
  },
  P10: {
    vitamin: 'Vitamin E (Tokoferol)',
    sumber: 'Sayuran, minyak kacang, minyak kulit gandum, minyak jagung, minyak biji bunga matahari, ikan, kecambah, ragi, mentega, dan telur.',
    anjuran: '± 15 IU per hari.',
    pengolahan: 'Jauhkan bahan pangan dari udara terbuka dan cahaya matahari langsung saat mengolah.',
  },
  P11: {
    vitamin: 'Vitamin K (Filokuinona)',
    sumber: 'Hati serta sayuran hijau berdaun seperti bayam, katuk, kol, selada, brokoli, dan kubis, ditambah kuning telur dan susu.',
    anjuran: 'Belum ada angka baku pada sumber rujukan — utamakan sayuran hijau setiap hari.',
    pengolahan: 'Jauhkan dari cahaya, zat asam, alkali, dan agen oksidasi lain saat pengolahan agar kandungannya tidak rusak.',
  },
  // P12–P14: kondisi gizi buruk berat, bukan sekadar defisiensi vitamin tunggal — perlu rujukan tenaga kesehatan.
  P12: { rujukan: true, catatan: 'Indikasi stunting (gagal tumbuh) — memerlukan evaluasi tenaga kesehatan/ahli gizi untuk konfirmasi dan tata laksana, bukan sekadar perubahan pola makan mandiri.' },
  P13: { rujukan: true, catatan: 'Indikasi marasmus (gizi buruk kronis) — kondisi serius, segera rujuk ke tenaga kesehatan/ahli gizi untuk pemeriksaan dan penanganan lebih lanjut.' },
  P14: { rujukan: true, catatan: 'Indikasi kwashiorkor (gizi buruk akut) — kondisi serius, segera rujuk ke tenaga kesehatan/ahli gizi untuk pemeriksaan dan penanganan lebih lanjut.' },
};

/* Saran gaya hidup per kategori status gizi (IMT), merujuk temuan
   Halawa, Sudargo & Siswati (2022) J. Nutrition College mengenai
   sarapan, aktivitas fisik, dan makan malam terhadap status gizi remaja. */
const LIFESTYLE_ADVICE = {
  Buruk: [
    'Status gizi tergolong sangat kurang — sebaiknya diperiksakan ke tenaga gizi/dokter untuk evaluasi lebih lanjut, termasuk kemungkinan penyakit penyerta.',
    'Tetap usahakan makan teratur termasuk sarapan, dengan porsi dan densitas energi yang cukup untuk mendukung kenaikan berat badan secara sehat.',
  ],
  Kurang: [
    'Status gizi tergolong kurang — biasakan sarapan secara rutin dan lengkapi asupan harian agar kebutuhan energi dan gizi tercukupi.',
    'Bila kondisi tidak membaik, konsultasikan ke tenaga gizi untuk menyusun pola makan penambah berat badan yang sehat.',
  ],
  Normal: [
    'Status gizi tergolong normal — pertahankan kebiasaan ini. Sebuah studi pada remaja menunjukkan bahwa yang jarang sarapan berisiko 2,1 kali lebih tinggi mengalami obesitas dibanding yang rutin sarapan, sehingga membiasakan sarapan tetap penting untuk menjaga status gizi.',
    'Jaga keseimbangan aktivitas fisik dan pola makan malam yang wajar; studi yang sama tidak menemukan hubungan bermakna antara jumlah/waktu makan malam maupun aktivitas fisik semata dengan risiko obesitas, namun keduanya tetap berkontribusi pada kesehatan secara umum.',
  ],
  Lebih: [
    'Status gizi tergolong lebih (menuju gemuk) — biasakan sarapan secara rutin, karena kebiasaan jarang sarapan dikaitkan dengan risiko obesitas yang 2,1 kali lebih tinggi pada remaja.',
    'Perhatikan juga porsi makan malam agar tidak berlebihan dan tingkatkan aktivitas fisik harian sebagai langkah pencegahan, meskipun satu studi tidak menemukan hubungan tunggal yang bermakna — kombinasi kebiasaan makan yang baik secara keseluruhan tetap disarankan.',
  ],
  Obesitas: [
    'Status gizi tergolong obesitas — biasakan sarapan secara rutin (melewatkan sarapan berkaitan dengan risiko obesitas 2,1 kali lebih tinggi pada remaja) dan jaga porsi makan malam tetap wajar.',
    'Tingkatkan aktivitas fisik secara bertahap dan konsisten, serta sebaiknya berkonsultasi dengan tenaga gizi/dokter untuk program penurunan berat badan yang aman dan terpantau.',
  ],
};
