'use strict';

const AKTIVITAS = [
  {
    tindakan: 'login',
    keterangan: 'Administrator berhasil masuk ke sistem.',
  },
  {
    tindakan: 'tambah_jurnal',
    keterangan: 'Menambahkan jurnal "Sistem Rekomendasi Koleksi Buku Menggunakan Algoritma Collaborative Filtering".',
  },
  {
    tindakan: 'unggah_dokumen',
    keterangan: 'Mengunggah dokumen PDF untuk jurnal "Analisis Kepuasan Pengguna terhadap Layanan Perpustakaan Digital".',
  },
  {
    tindakan: 'ubah_status',
    keterangan: 'Mengubah status publikasi jurnal "Tingkat Stres Akademik Mahasiswa pada Pembelajaran Daring" menjadi draft.',
  },
];

module.exports = {
  async up(queryInterface) {
    const akunRows = await queryInterface.sequelize.query(
      "SELECT id FROM akun_administrator WHERE email = 'admin@metamedia.ac.id' LIMIT 1",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (akunRows.length === 0) {
      return;
    }

    const akunId = akunRows[0].id;
    const existing = await queryInterface.sequelize.query(
      'SELECT tindakan FROM riwayat_aktivitas WHERE akun_id = ?',
      { replacements: [akunId], type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const tindakanTersedia = new Set(existing.map((row) => row.tindakan));

    const now = Date.now();
    const dataBaru = AKTIVITAS.filter((item) => !tindakanTersedia.has(item.tindakan)).map(
      (item, index) => ({
        akun_id: akunId,
        tindakan: item.tindakan,
        keterangan: item.keterangan,
        waktu: new Date(now - index * 3600 * 1000),
      })
    );

    if (dataBaru.length > 0) {
      await queryInterface.bulkInsert('riwayat_aktivitas', dataBaru);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('riwayat_aktivitas', {
      tindakan: AKTIVITAS.map((item) => item.tindakan),
    });
  },
};
