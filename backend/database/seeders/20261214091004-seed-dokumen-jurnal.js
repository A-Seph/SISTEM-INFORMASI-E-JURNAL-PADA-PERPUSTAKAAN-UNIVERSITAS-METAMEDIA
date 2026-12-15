'use strict';

const DOKUMEN = [
  {
    judul: 'Penerapan Metode Waterfall dalam Pengembangan Sistem Informasi Perpustakaan',
    nama_file: 'waterfall-sistem-informasi-perpustakaan.pdf',
    status_akses: 'diizinkan',
    ukuran_file: 1048576,
  },
  {
    judul: 'Analisis Kepuasan Pengguna terhadap Layanan Perpustakaan Digital',
    nama_file: 'kepuasan-pengguna-perpustakaan-digital.pdf',
    status_akses: 'diizinkan',
    ukuran_file: 896512,
  },
  {
    judul: 'Pengaruh Literasi Digital terhadap Minat Baca Mahasiswa',
    nama_file: 'literasi-digital-minat-baca.pdf',
    status_akses: 'diizinkan',
    ukuran_file: 734003,
  },
  {
    judul: 'Sistem Rekomendasi Koleksi Buku Menggunakan Algoritma Collaborative Filtering',
    nama_file: 'sistem-rekomendasi-collaborative-filtering.pdf',
    status_akses: 'diizinkan',
    ukuran_file: 1258291,
  },
  {
    judul: 'Tingkat Stres Akademik Mahasiswa pada Pembelajaran Daring',
    nama_file: 'stres-akademik-pembelajaran-daring.pdf',
    status_akses: 'dibatasi',
    ukuran_file: 651264,
  },
  {
    judul: 'Pelestarian Naskah Kuno sebagai Warisan Budaya di Perpustakaan Daerah',
    nama_file: 'pelestarian-naskah-kuno.pdf',
    status_akses: 'diizinkan',
    ukuran_file: 978432,
  },
];

module.exports = {
  async up(queryInterface) {
    const jurnalRows = await queryInterface.sequelize.query(
      'SELECT id, judul FROM jurnal',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const jurnalMap = new Map(jurnalRows.map((row) => [row.judul, row.id]));

    const dokumenRows = await queryInterface.sequelize.query(
      'SELECT nama_file FROM dokumen_jurnal',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const fileTersedia = new Set(dokumenRows.map((row) => row.nama_file));

    const dataBaru = DOKUMEN.filter((item) => !fileTersedia.has(item.nama_file))
      .map((item) => {
        const jurnalId = jurnalMap.get(item.judul);
        if (!jurnalId) {
          return null;
        }
        return {
          jurnal_id: jurnalId,
          nama_file: item.nama_file,
          lokasi_file: `storage/journals/${item.nama_file}`,
          format_file: 'PDF',
          ukuran_file: item.ukuran_file,
          status_akses: item.status_akses,
        };
      })
      .filter(Boolean);

    if (dataBaru.length > 0) {
      await queryInterface.bulkInsert('dokumen_jurnal', dataBaru);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('dokumen_jurnal', {
      nama_file: DOKUMEN.map((item) => item.nama_file),
    });
  },
};
