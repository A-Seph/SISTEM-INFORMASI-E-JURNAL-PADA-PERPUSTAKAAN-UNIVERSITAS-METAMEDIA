import { KATEGORI_PUBLIK } from '../utils/constants';

export const DUMMY_JOURNALS = [
  {
    id: 1,
    judul: 'Implementasi Arsitektur Transformer untuk Deteksi Anomali Lalu Lintas Jaringan Kampus',
    penulis: 'Dr. Hendra Wijaya, S.Kom., M.Kom.',
    volume: 'Vol. 12',
    nomor: 'No. 2',
    tahun_terbit: 2026,
    penerbit: 'Jurnal Teknologi Informasi Metamedia',
    issn: '2654-8912',
    kategori: { id: 1, nama_kategori: 'Teknologi Informasi' },
    kata_kunci: 'Deep Learning, Transformer, Keamanan Jaringan, Deteksi Anomali',
    abstrak:
      'Pertumbuhan lalu lintas data pada jaringan akademik menuntut sistem deteksi intrusi yang adaptif terhadap pola serangan siber modern. Penelitian ini mengusulkan model klasifikasi berbasis arsitektur Transformer untuk menganalisis aliran paket jaringan secara real-time dengan tingkat akurasi mencapai 97,4% pada dataset uji lingkungan kampus.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 101,
        nama_file: 'JTIM-Vol12-No2-2026-Wijaya.pdf',
        format_file: 'PDF',
        ukuran_file: 1480200,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Tinjauan Pustaka & Arsitektur' },
      { halaman: 4, judul: '3. Metodologi Penelitian' },
      { halaman: 5, judul: '4. Hasil & Pembahasan' },
      { halaman: 6, judul: '5. Kesimpulan & Daftar Pustaka' },
    ],
  },
  {
    id: 2,
    judul: 'Analisis Pengaruh Transformasi Digital Terhadap Kinerja UMKM Sektor Kuliner di Sumatera Barat',
    penulis: 'Dr. Rina Marlina, S.E., M.M.',
    volume: 'Vol. 9',
    nomor: 'No. 1',
    tahun_terbit: 2026,
    penerbit: 'Jurnal Manajemen & Bisnis Metamedia',
    issn: '2715-3341',
    kategori: { id: 2, nama_kategori: 'Manajemen' },
    kata_kunci: 'Transformasi Digital, UMKM, Pemasaran Digital, Kinerja Bisnis',
    abstrak:
      'Adopsi teknologi pembayaran nontunai, pemasaran media sosial, dan sistem pencatatan kasir berbasis cloud menjadi faktor penentu daya saing UMKM pascapandemi. Melalui pendekatan kuantitatif terhadap 180 pelaku usaha kuliner, studi ini membuktikan korelasi positif signifikan antara literasi digital dan pertumbuhan omzet tahunan.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 102,
        nama_file: 'JMBM-Vol9-No1-2026-Marlina.pdf',
        format_file: 'PDF',
        ukuran_file: 1124000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Kerangka Pemikiran' },
      { halaman: 4, judul: '3. Metode Analisis Kuantitatif' },
      { halaman: 5, judul: '4. Temuan Empiris & Implikasi' },
      { halaman: 6, judul: '5. Penutup & Referensi' },
    ],
  },
  {
    id: 3,
    judul: 'Efektivitas Pembelajaran Berbasis Proyek dengan Dukungan Laboratorium Virtual pada Mahasiswa Teknik',
    penulis: 'Prof. Dr. Ahmad Fauzi, M.Pd.',
    volume: 'Vol. 8',
    nomor: 'No. 3',
    tahun_terbit: 2025,
    penerbit: 'Jurnal Inovasi Pendidikan Tinggi',
    issn: '2580-4410',
    kategori: { id: 3, nama_kategori: 'Pendidikan' },
    kata_kunci: 'Project-Based Learning, Laboratorium Virtual, Evaluasi Pembelajaran',
    abstrak:
      'Keterbatasan perangkat praktikum fisik sering menghambat pemahaman konseptual mahasiswa pada mata kuliah rekayasa. Penelitian kuasi-eksperimental ini menguji integrasi model Project-Based Learning bersama laboratorium virtual interaktif, menghasilkan peningkatan skor pemahaman konsep sebesar 24,6% dibandingkan kelas kontrol.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 103,
        nama_file: 'JIPT-Vol8-No3-2025-Fauzi.pdf',
        format_file: 'PDF',
        ukuran_file: 985600,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Latar Belakang' },
      { halaman: 3, judul: '2. Desain Eksperimen' },
      { halaman: 4, judul: '3. Analisis Statistik Hasil Belajar' },
      { halaman: 5, judul: '4. Simpulan & Saran' },
    ],
  },
  {
    id: 4,
    judul: 'Evaluasi Sistem Informasi Rekam Medis Elektronik Berbasis Standar HL7 FHIR di Klinik Pratama',
    penulis: 'Ns. Dewi Kartika, S.Kep., M.Kes.',
    volume: 'Vol. 7',
    nomor: 'No. 2',
    tahun_terbit: 2025,
    penerbit: 'Jurnal Informatika Kesehatan Nusantara',
    issn: '2621-7789',
    kategori: { id: 4, nama_kategori: 'Kesehatan' },
    kata_kunci: 'Rekam Medis Elektronik, HL7 FHIR, Interoperabilitas, Kesehatan',
    abstrak:
      'Interoperabilitas data pasien antarfasilitas pelayanan kesehatan merupakan tantangan krusial dalam integrasi layanan primer nasional. Artikel ini mengevaluasi kesiapan infrastruktur dan kepuasan tenaga medis terhadap penerapan antarmuka pertukaran data berbasis standar HL7 FHIR pada tiga klinik pratama.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 104,
        nama_file: 'JIKN-Vol7-No2-2025-Kartika.pdf',
        format_file: 'PDF',
        ukuran_file: 1340500,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Standar Interoperabilitas FHIR' },
      { halaman: 4, judul: '3. Hasil Evaluasi Usability' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 5,
    judul: 'Optimasi Panel Surya Bifacial Menggunakan Algoritma Pelacakan Titik Daya Maksimum Adaptif',
    penulis: 'Ir. Budi Santoso, M.T.',
    volume: 'Vol. 11',
    nomor: 'No. 1',
    tahun_terbit: 2025,
    penerbit: 'Jurnal Sains dan Rekayasa Terapan',
    issn: '2477-9012',
    kategori: { id: 5, nama_kategori: 'Sains dan Teknologi' },
    kata_kunci: 'Energi Terbarukan, Panel Surya, MPPT, Efisiensi Daya',
    abstrak:
      'Fluktuasi iradiasi matahari di wilayah tropis menurunkan efisiensi konversi energi pada sistem fotovoltaik konvensional. Studi ini merancang pengendali Maximum Power Point Tracking (MPPT) adaptif berbasis logika fuzzy yang mampu meningkatkan perolehan energi harian hingga 16,8% pada modul surya bifacial.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 105,
        nama_file: 'JSRT-Vol11-No1-2025-Santoso.pdf',
        format_file: 'PDF',
        ukuran_file: 1750000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Pemodelan Modul Bifacial' },
      { halaman: 4, judul: '3. Pengujian Lapangan' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 6,
    judul: 'Perlindungan Hak Cipta Karya Ilmiah pada Repositori Terbuka Perguruan Tinggi di Era AI Generatif',
    penulis: 'Maya Putri Lestari, S.H., M.H.',
    volume: 'Vol. 6',
    nomor: 'No. 2',
    tahun_terbit: 2025,
    penerbit: 'Jurnal Kajian Hukum & Humaniora Digital',
    issn: '2686-1120',
    kategori: { id: 6, nama_kategori: 'Lainnya' },
    kata_kunci: 'Hak Cipta, Repositori Ilmiah, Etika Akademik, AI Generatif',
    abstrak:
      'Maraknya pelatihan model kecerdasan buatan menggunakan korpus teks publik memicu perdebatan hukum mengenai batasan penggunaan wajar atas karya ilmiah di repositori perguruan tinggi. Penelitian normatif ini merumuskan rekomendasi kebijakan akses baca online tanpa unduh sebagai upaya perlindungan hak moral dan ekonomi penulis.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 106,
        nama_file: 'JKHHD-Vol6-No2-2025-Lestari.pdf',
        format_file: 'PDF',
        ukuran_file: 890400,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Tinjauan Yuridis Hak Cipta' },
      { halaman: 4, judul: '3. Kebijakan Akses Terkendali' },
      { halaman: 5, judul: '4. Penutup' },
    ],
  },
  {
    id: 7,
    judul: 'Perancangan Sistem Rekomendasi Literatur Akademik Menggunakan Hybrid Collaborative Filtering',
    penulis: 'Rizky Ramadhan, S.Kom., M.Cs.',
    volume: 'Vol. 11',
    nomor: 'No. 4',
    tahun_terbit: 2024,
    penerbit: 'Jurnal Teknologi Informasi Metamedia',
    issn: '2654-8912',
    kategori: { id: 1, nama_kategori: 'Teknologi Informasi' },
    kata_kunci: 'Sistem Rekomendasi, Perpustakaan Digital, Collaborative Filtering, NLP',
    abstrak:
      'Mahasiswa sering mengalami kesulitan menemukan referensi jurnal yang relevan dengan topik tugas akhir dari ribuan koleksi perpustakaan digital. Penelitian ini menggabungkan TF-IDF berbasis konten abstrak dengan collaborative filtering untuk menghasilkan rekomendasi literatur yang presisi.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 107,
        nama_file: 'JTIM-Vol11-No4-2024-Ramadhan.pdf',
        format_file: 'PDF',
        ukuran_file: 1210000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Arsitektur Hybrid Filtering' },
      { halaman: 4, judul: '3. Evaluasi Precision & Recall' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 8,
    judul: 'Strategi Manajemen Risiko Rantai Pasok pada Industri Logistik Maritim Berbasis Data Real-Time',
    penulis: 'Dr. Rina Marlina, S.E., M.M.',
    volume: 'Vol. 8',
    nomor: 'No. 2',
    tahun_terbit: 2024,
    penerbit: 'Jurnal Manajemen & Bisnis Metamedia',
    issn: '2715-3341',
    kategori: { id: 2, nama_kategori: 'Manajemen' },
    kata_kunci: 'Manajemen Risiko, Rantai Pasok, Logistik Maritim, Analitik Data',
    abstrak:
      'Keterlambatan pengiriman dan fluktuasi kapasitas pelabuhan memengaruhi stabilitas rantai pasok nasional. Kajian ini memetakan indikator risiko operasional utama serta merancang kerangka mitigasi berbasis pemantauan telemetri kargo secara waktu nyata.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 108,
        nama_file: 'JMBM-Vol8-No2-2024-Marlina.pdf',
        format_file: 'PDF',
        ukuran_file: 1050000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Identifikasi Risiko Rantai Pasok' },
      { halaman: 4, judul: '3. Model Mitigasi & Hasil' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 9,
    judul: 'Penerapan Gamifikasi pada Platform E-Learning untuk Meningkatkan Keterlibatan Belajar Mahasiswa',
    penulis: 'Siti Nurhaliza, S.Pd., M.Pd.',
    volume: 'Vol. 7',
    nomor: 'No. 1',
    tahun_terbit: 2024,
    penerbit: 'Jurnal Inovasi Pendidikan Tinggi',
    issn: '2580-4410',
    kategori: { id: 3, nama_kategori: 'Pendidikan' },
    kata_kunci: 'Gamifikasi, E-Learning, Motivasi Belajar, Pendidikan Tinggi',
    abstrak:
      'Tingkat penyelesaian modul pembelajaran daring sering mengalami penurunan pada pertengahan semester. Studi ini mengevaluasi integrasi elemen lencana capaian, papan peringkat sehat, dan umpan balik instan terhadap 240 mahasiswa sarjana.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 109,
        nama_file: 'JIPT-Vol7-No1-2024-Nurhaliza.pdf',
        format_file: 'PDF',
        ukuran_file: 940200,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Mekanisme Gamifikasi' },
      { halaman: 4, judul: '3. Analisis Keterlibatan Mahasiswa' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 10,
    judul: 'Analisis Pola Konsumsi Gizi Seimbang dan Hubungannya dengan Produktivitas Akademik Mahasiswa',
    penulis: 'dr. Fajar Pratama, M.Gizi.',
    volume: 'Vol. 6',
    nomor: 'No. 1',
    tahun_terbit: 2023,
    penerbit: 'Jurnal Informatika Kesehatan Nusantara',
    issn: '2621-7789',
    kategori: { id: 4, nama_kategori: 'Kesehatan' },
    kata_kunci: 'Gizi Seimbang, Kesehatan Mahasiswa, Produktivitas Akademik',
    abstrak:
      'Kebiasaan melewatkan sarapan dan tingginya konsumsi pangan olahan di kalangan mahasiswa berpotensi menurunkan konsentrasi belajar. Penelitian potong-lintang ini menganalisis korelasi asupan mikronutrien harian dengan indeks fokus dan capaian akademik semester.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 110,
        nama_file: 'JIKN-Vol6-No1-2023-Pratama.pdf',
        format_file: 'PDF',
        ukuran_file: 870000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Metode Survei Gizi' },
      { halaman: 4, judul: '3. Pembahasan' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 11,
    judul: 'Sintesis Material Komposit Ramah Lingkungan Berbasis Serat Alam untuk Aplikasi Kemasan Industri',
    penulis: 'Dr. Eng. Arif Rahman, M.Sc.',
    volume: 'Vol. 10',
    nomor: 'No. 2',
    tahun_terbit: 2023,
    penerbit: 'Jurnal Sains dan Rekayasa Terapan',
    issn: '2477-9012',
    kategori: { id: 5, nama_kategori: 'Sains dan Teknologi' },
    kata_kunci: 'Biokomposit, Serat Alam, Material Ramah Lingkungan, Uji Mekanik',
    abstrak:
      'Penggantian plastik sekali pakai dengan biokomposit berbasis serat selulosa lokal menawarkan solusi berkelanjutan bagi industri pengemasan. Pengujian kekuatan tarik dan laju biodegradasi menunjukkan performa optimal pada komposisi matriks pati termoplastis 70:30.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 111,
        nama_file: 'JSRT-Vol10-No2-2023-Rahman.pdf',
        format_file: 'PDF',
        ukuran_file: 1590000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Fabrikasi Biokomposit' },
      { halaman: 4, judul: '3. Karakterisasi Mekanik' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
  {
    id: 12,
    judul: 'Peran Literasi Informasi Digital dalam Menangkal Disinformasi Akademik di Lingkungan Kampus',
    penulis: 'Maya Putri Lestari, S.H., M.H.',
    volume: 'Vol. 5',
    nomor: 'No. 1',
    tahun_terbit: 2022,
    penerbit: 'Jurnal Kajian Hukum & Humaniora Digital',
    issn: '2686-1120',
    kategori: { id: 6, nama_kategori: 'Lainnya' },
    kata_kunci: 'Literasi Informasi, Verifikasi Sumber, Perpustakaan Akademik',
    abstrak:
      'Kemudahan akses informasi daring menuntut sivitas akademika memiliki kemampuan verifikasi sumber ilmiah yang kuat. Artikel ini mengkaji program pelatihan literasi informasi yang diselenggarakan perpustakaan perguruan tinggi serta dampaknya terhadap kualitas sitasi tugas akhir.',
    jumlah_dokumen: 1,
    daftar_dokumen: [
      {
        id: 112,
        nama_file: 'JKHHD-Vol5-No1-2022-Lestari.pdf',
        format_file: 'PDF',
        ukuran_file: 810000,
      },
    ],
    daftar_isi: [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Kerangka Literasi Informasi' },
      { halaman: 4, judul: '3. Studi Kasus Perpustakaan' },
      { halaman: 5, judul: '4. Kesimpulan' },
    ],
  },
];

export const DUMMY_CATEGORIES = KATEGORI_PUBLIK.map((kat) => ({
  ...kat,
  jumlah_jurnal: DUMMY_JOURNALS.filter((j) => j.kategori?.nama_kategori === kat.nama_kategori).length,
}));

/**
 * Bungkus teks menjadi baris-baris dengan panjang maksimal karakter tertentu
 * untuk dirender di dalam PDF dummy.
 */
function bungkusTeks(teks, maksKarakter = 78) {
  const kata = String(teks || '').replace(/\s+/g, ' ').trim().split(' ');
  const baris = [];
  let saatIni = '';

  kata.forEach((k) => {
    if ((saatIni + ' ' + k).trim().length > maksKarakter) {
      if (saatIni) baris.push(saatIni);
      saatIni = k;
    } else {
      saatIni = (saatIni + ' ' + k).trim();
    }
  });
  if (saatIni) baris.push(saatIni);
  return baris;
}

function escapePdfString(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Menghasilkan file PDF multi-halaman yang valid (Uint8Array) secara lokal
 * agar PdfViewer berbasis PDF.js tetap dapat menampilkan dokumen asli
 * ketika backend belum terhubung atau saat menampilkan data dummy.
 */
export function buatPdfDummy(jurnal) {
  const toc = jurnal?.daftar_isi?.length
    ? jurnal.daftar_isi
    : [
        { halaman: 1, judul: 'Halaman Judul & Abstrak' },
        { halaman: 2, judul: '1. Pendahuluan' },
        { halaman: 3, judul: '2. Metodologi Penelitian' },
        { halaman: 4, judul: '3. Hasil & Pembahasan' },
        { halaman: 5, judul: '4. Kesimpulan & Referensi' },
      ];

  const halamanKonten = toc.map((bab, idx) => {
    const nomorHal = idx + 1;
    const lines = [];

    // Header banner bar
    lines.push('0.063 0.176 0.349 rg');
    lines.push('48 770 499 36 re f');
    lines.push('BT /F2 10 Tf 1 1 1 rg 60 784 Td (PERPUSTAKAAN UNIVERSITAS METAMEDIA - E-JURNAL) Tj ET');

    if (nomorHal === 1) {
      lines.push('BT /F2 9 Tf 0.031 0.400 0.847 rg 48 742 Td (' + escapePdfString(`${jurnal.kategori?.nama_kategori || 'Jurnal Ilmiah'} | ${jurnal.volume || 'Vol. 1'}, ${jurnal.nomor || 'No. 1'} (${jurnal.tahun_terbit})`) + ') Tj ET');

      const judulBaris = bungkusTeks(jurnal.judul, 56);
      let y = 716;
      judulBaris.forEach((b) => {
        lines.push(`BT /F2 15 Tf 0.063 0.176 0.349 rg 48 ${y} Td (${escapePdfString(b)}) Tj ET`);
        y -= 20;
      });

      y -= 6;
      lines.push(`BT /F1 10.5 Tf 0.25 0.32 0.42 rg 48 ${y} Td (Penulis: ${escapePdfString(jurnal.penulis)}) Tj ET`);
      y -= 16;
      lines.push(`BT /F1 10 Tf 0.35 0.42 0.52 rg 48 ${y} Td (Penerbit: ${escapePdfString(jurnal.penerbit || 'Universitas Metamedia')}) Tj ET`);
      y -= 18;
      lines.push('0.85 0.89 0.94 RG 1 w 48 ' + y + ' m 547 ' + y + ' l S');
      y -= 24;

      lines.push(`BT /F2 11 Tf 0.063 0.176 0.349 rg 48 ${y} Td (ABSTRAK) Tj ET`);
      y -= 18;
      const abstrakBaris = bungkusTeks(jurnal.abstrak, 78);
      abstrakBaris.forEach((b) => {
        lines.push(`BT /F1 10.5 Tf 0.15 0.20 0.28 rg 48 ${y} Td (${escapePdfString(b)}) Tj ET`);
        y -= 16;
      });

      y -= 12;
      lines.push(`BT /F2 10 Tf 0.063 0.176 0.349 rg 48 ${y} Td (Kata Kunci: ${escapePdfString(jurnal.kata_kunci || '-')}) Tj ET`);
    } else {
      let y = 738;
      lines.push(`BT /F2 13 Tf 0.063 0.176 0.349 rg 48 ${y} Td (${escapePdfString(bab.judul)}) Tj ET`);
      y -= 12;
      lines.push('0.85 0.89 0.94 RG 1 w 48 ' + y + ' m 547 ' + y + ' l S');
      y -= 24;

      const paragrafContoh = [
        `Bagian ini membahas ${bab.judul.toLowerCase()} pada penelitian berjudul "${jurnal.judul}" yang ditulis oleh ${jurnal.penulis}.`,
        'Analisis dilakukan secara sistematis mengikuti kaidah metodologi ilmiah akademik untuk memastikan validitas temuan dan kontribusi terhadap pengembangan ilmu pengetahuan di Universitas Metamedia.',
        'Data penelitian dikumpulkan melalui observasi terstruktur, pengujian empiris, serta studi literatur mutakhir dari berbagai publikasi bereputasi dalam kurun waktu lima tahun terakhir.',
        'Seluruh dokumen jurnal pada Sistem Informasi E-Jurnal Perpustakaan Universitas Metamedia disediakan secara daring hanya untuk keperluan pembacaan sivitas akademika dan tidak diperkenankan untuk diunduh atau disebarluaskan tanpa izin.',
      ];

      paragrafContoh.forEach((p) => {
        const baris = bungkusTeks(p, 78);
        baris.forEach((b) => {
          if (y < 90) return;
          lines.push(`BT /F1 10.5 Tf 0.15 0.20 0.28 rg 48 ${y} Td (${escapePdfString(b)}) Tj ET`);
          y -= 16;
        });
        y -= 10;
      });
    }

    // Footer
    lines.push('0.88 0.91 0.95 RG 0.5 w 48 56 m 547 56 l S');
    lines.push(`BT /F1 8.5 Tf 0.45 0.52 0.60 rg 48 40 Td (Dokumen Baca Online - Perpustakaan Universitas Metamedia) Tj ET`);
    lines.push(`BT /F1 8.5 Tf 0.45 0.52 0.60 rg 495 40 Td (Halaman ${nomorHal} / ${toc.length}) Tj ET`);

    return lines.join('\n');
  });

  // Build minimal valid PDF structure
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(''); // placeholder 1
  const pagesId = addObj('');   // placeholder 2
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds = [];
  halamanKonten.forEach((stream) => {
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  });

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, idx) => {
    offsets.push(pdf.length);
    pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const encoder = new TextEncoder();
  return encoder.encode(pdf);
}
