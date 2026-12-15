'use strict';

const JURNAL = [
  {
    judul: 'Penerapan Metode Waterfall dalam Pengembangan Sistem Informasi Perpustakaan',
    penulis: 'Rina Andriani, Budi Santoso',
    abstrak:
      'Penelitian ini membahas penerapan metode Waterfall pada pengembangan sistem informasi perpustakaan perguruan tinggi. Tahapan analisis kebutuhan hingga pemeliharaan dijelaskan beserta evaluasi hasil implementasi. Hasil penelitian menunjukkan peningkatan efisiensi pengelolaan koleksi dan layanan sirkulasi.',
    tahun_terbit: 2023,
    kata_kunci: 'waterfall, sistem informasi, perpustakaan, rekayasa perangkat lunak',
    kategori: 'Teknologi Informasi',
    penerbit: 'Jurnal Teknologi Informasi Metamedia',
    status_publikasi: 'published',
  },
  {
    judul: 'Analisis Kepuasan Pengguna terhadap Layanan Perpustakaan Digital',
    penulis: 'Dewi Lestari',
    abstrak:
      'Penelitian ini mengukur tingkat kepuasan dosen dan mahasiswa terhadap layanan perpustakaan digital menggunakan dimensi kualitas layanan. Data dikumpulkan melalui kuesioner dan dianalisis secara deskriptif kuantitatif. Temuan utama menunjukkan kemudahan akses koleksi menjadi faktor dominan kepuasan pengguna.',
    tahun_terbit: 2024,
    kata_kunci: 'kepuasan pengguna, perpustakaan digital, kualitas layanan',
    kategori: 'Manajemen & Bisnis',
    penerbit: 'Jurnal Manajemen dan Administrasi Publik',
    status_publikasi: 'published',
  },
  {
    judul: 'Pengaruh Literasi Digital terhadap Minat Baca Mahasiswa',
    penulis: 'Siti Nurhaliza, Ahmad Fauzi',
    abstrak:
      'Tujuan penelitian ini adalah menganalisis hubungan antara tingkat literasi digital dan minat baca mahasiswa. Metode survei digunakan dengan melibatkan responden dari tiga program studi. Hasil analisis regresi menunjukkan pengaruh positif dan signifikan antara literasi digital dan minat baca.',
    tahun_terbit: 2022,
    kata_kunci: 'literasi digital, minat baca, mahasiswa',
    kategori: 'Pendidikan',
    penerbit: 'Jurnal Pendidikan Indonesia',
    status_publikasi: 'published',
  },
  {
    judul: 'Sistem Rekomendasi Koleksi Buku Menggunakan Algoritma Collaborative Filtering',
    penulis: 'Fajar Ramadhan',
    abstrak:
      'Artikel ini mengusulkan sistem rekomendasi koleksi buku perpustakaan berbasis collaborative filtering. Evaluasi dilakukan menggunakan metrik precision dan recall pada data riwayat peminjaman. Sistem yang diusulkan mampu meningkatkan relevansi rekomendasi dibandingkan pendekatan populeritas.',
    tahun_terbit: 2025,
    kata_kunci: 'sistem rekomendasi, collaborative filtering, perpustakaan',
    kategori: 'Teknologi Informasi',
    penerbit: 'Jurnal Ilmu Komputer Nusantara',
    status_publikasi: 'published',
  },
  {
    judul: 'Tingkat Stres Akademik Mahasiswa pada Pembelajaran Daring',
    penulis: 'Nadia Puspita, Hendra Wijaya',
    abstrak:
      'Penelitian ini menggambarkan tingkat stres akademik mahasiswa selama pembelajaran daring. Instrumen yang digunakan adalah kuesioner stres akademik yang telah diuji validitas dan reliabilitasnya. Hasil penelitian merekomendasikan layanan konseling daring bagi mahasiswa dengan tingkat stres tinggi.',
    tahun_terbit: 2023,
    kata_kunci: 'stres akademik, pembelajaran daring, kesehatan mental',
    kategori: 'Kesehatan',
    penerbit: 'Jurnal Kesehatan Masyarakat',
    status_publikasi: 'draft',
  },
  {
    judul: 'Pelestarian Naskah Kuno sebagai Warisan Budaya di Perpustakaan Daerah',
    penulis: 'Yusuf Maulana',
    abstrak:
      'Kajian ini membahas strategi pelestarian naskah kuno di perpustakaan daerah. Pendekatan kualitatif digunakan melalui wawancara dan observasi kegiatan preservasi. Hasil kajian menekankan pentingnya digitalisasi untuk memperluas akses tanpa merusak fisik naskah.',
    tahun_terbit: 2020,
    kata_kunci: 'naskah kuno, pelestarian, digitalisasi, warisan budaya',
    kategori: 'Sosial Humaniora',
    penerbit: 'Jurnal Kajian Budaya',
    status_publikasi: 'published',
  },
];

module.exports = {
  async up(queryInterface) {
    const kategoriRows = await queryInterface.sequelize.query(
      'SELECT id, nama_kategori FROM kategori',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const kategoriMap = new Map(kategoriRows.map((row) => [row.nama_kategori, row.id]));

    const jurnalRows = await queryInterface.sequelize.query(
      'SELECT judul FROM jurnal',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const judulTersedia = new Set(jurnalRows.map((row) => row.judul));

    const dataBaru = JURNAL.filter((item) => !judulTersedia.has(item.judul)).map(
      ({ kategori, ...item }) => ({
        ...item,
        kategori_id: kategoriMap.get(kategori),
      })
    );

    if (dataBaru.length > 0) {
      await queryInterface.bulkInsert('jurnal', dataBaru);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('jurnal', {
      judul: JURNAL.map((item) => item.judul),
    });
  },
};
