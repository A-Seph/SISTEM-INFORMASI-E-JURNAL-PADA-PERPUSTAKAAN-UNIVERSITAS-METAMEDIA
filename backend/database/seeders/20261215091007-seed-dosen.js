'use strict';

const bcrypt = require('bcryptjs');

const DOSEN_AWAL = [
  {
    nidn: '1012048801',
    username: 'hendra.wijaya',
    email: 'hendra.wijaya@metamedia.ac.id',
    nama: 'Dr. Hendra Wijaya, S.Kom., M.Kom.',
    prodi: 'Teknik Informatika',
    password: 'Password123',
    status: 'aktif',
  },
  {
    nidn: '1025068902',
    username: 'rina.marlina',
    email: 'rina.marlina@metamedia.ac.id',
    nama: 'Dr. Rina Marlina, S.E., M.M.',
    prodi: 'Manajemen',
    password: 'Password123',
    status: 'aktif',
  },
  {
    nidn: '1008098503',
    username: 'ahmad.fauzi',
    email: 'ahmad.fauzi@metamedia.ac.id',
    nama: 'Prof. Dr. Ahmad Fauzi, M.Pd.',
    prodi: 'Pendidikan',
    password: 'Password123',
    status: 'aktif',
  },
];

module.exports = {
  async up(queryInterface) {
    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

    for (const dsn of DOSEN_AWAL) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM dosen WHERE email = ? OR username = ? LIMIT 1',
        {
          replacements: [dsn.email, dsn.username],
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );

      if (existing.length > 0) continue;

      await queryInterface.bulkInsert('dosen', [
        {
          nidn: dsn.nidn,
          username: dsn.username,
          email: dsn.email,
          nama: dsn.nama,
          prodi: dsn.prodi,
          password_hash: bcrypt.hashSync(dsn.password, saltRounds),
          status: dsn.status,
          created_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('dosen', {
      email: DOSEN_AWAL.map((d) => d.email),
    });
  },
};
