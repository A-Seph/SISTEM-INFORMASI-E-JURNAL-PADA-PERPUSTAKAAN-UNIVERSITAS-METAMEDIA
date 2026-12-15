'use strict';

const KATEGORI = [
  {
    nama_kategori: 'Teknologi Informasi',
    deskripsi: 'Jurnal tentang sistem informasi, rekayasa perangkat lunak, jaringan, dan data.',
  },
  {
    nama_kategori: 'Manajemen & Bisnis',
    deskripsi: 'Jurnal tentang manajemen organisasi, kewirausahaan, dan administrasi.',
  },
  {
    nama_kategori: 'Pendidikan',
    deskripsi: 'Jurnal tentang pembelajaran, kurikulum, literasi, dan teknologi pendidikan.',
  },
  {
    nama_kategori: 'Kesehatan',
    deskripsi: 'Jurnal tentang kesehatan masyarakat, keperawatan, dan psikologi kesehatan.',
  },
  {
    nama_kategori: 'Sosial Humaniora',
    deskripsi: 'Jurnal tentang budaya, sejarah, bahasa, dan kajian sosial.',
  },
];

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      'SELECT nama_kategori FROM kategori',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const namaTersedia = new Set(existing.map((row) => row.nama_kategori));

    const dataBaru = KATEGORI.filter((item) => !namaTersedia.has(item.nama_kategori));

    if (dataBaru.length > 0) {
      await queryInterface.bulkInsert('kategori', dataBaru);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('kategori', {
      nama_kategori: KATEGORI.map((item) => item.nama_kategori),
    });
  },
};
