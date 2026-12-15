'use strict';

const bcrypt = require('bcryptjs');

const AKUN_AWAL = [
  {
    nama: 'Administrator Perpustakaan',
    email: 'admin@metamedia.ac.id',
    password: 'Admin@12345',
    status: 'aktif',
  },
  {
    nama: 'Pustakawan Metamedia',
    email: 'pustakawan@metamedia.ac.id',
    password: 'Pustakawan@12345',
    status: 'nonaktif',
  },
];

module.exports = {
  async up(queryInterface) {
    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

    for (const akun of AKUN_AWAL) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM akun_administrator WHERE email = ? LIMIT 1',
        {
          replacements: [akun.email],
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );

      if (existing.length > 0) {
        continue;
      }

      await queryInterface.bulkInsert('akun_administrator', [
        {
          nama: akun.nama,
          email: akun.email,
          password_hash: bcrypt.hashSync(akun.password, saltRounds),
          status: akun.status,
          created_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('akun_administrator', {
      email: AKUN_AWAL.map((akun) => akun.email),
    });
  },
};
