'use strict';

const bcrypt = require('bcryptjs');

const MAHASISWA_AWAL = [
  {
    nim: '2211500001',
    nama: 'Andi Pratama',
    prodi: 'Sistem Informasi',
    angkatan: 2022,
    password: 'Password123',
    status: 'aktif',
  },
  {
    nim: '2211500002',
    nama: 'Siti Rahmawati',
    prodi: 'Teknik Informatika',
    angkatan: 2022,
    password: 'Password123',
    status: 'aktif',
  },
  {
    nim: '2311500010',
    nama: 'Budi Hermawan',
    prodi: 'Manajemen Informatika',
    angkatan: 2023,
    password: 'Password123',
    status: 'aktif',
  },
];

module.exports = {
  async up(queryInterface) {
    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

    for (const mhs of MAHASISWA_AWAL) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM mahasiswa WHERE nim = ? LIMIT 1',
        {
          replacements: [mhs.nim],
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );

      if (existing.length > 0) continue;

      await queryInterface.bulkInsert('mahasiswa', [
        {
          nim: mhs.nim,
          nama: mhs.nama,
          prodi: mhs.prodi,
          angkatan: mhs.angkatan,
          password_hash: bcrypt.hashSync(mhs.password, saltRounds),
          status: mhs.status,
          created_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('mahasiswa', {
      nim: MAHASISWA_AWAL.map((m) => m.nim),
    });
  },
};
