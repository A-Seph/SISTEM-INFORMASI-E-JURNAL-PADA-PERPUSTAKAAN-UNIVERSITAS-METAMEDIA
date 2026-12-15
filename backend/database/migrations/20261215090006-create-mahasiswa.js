'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'mahasiswa',
      {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        nim: {
          type: Sequelize.STRING(30),
          allowNull: false,
        },
        nama: {
          type: Sequelize.STRING(100),
          allowNull: false,
        },
        prodi: {
          type: Sequelize.STRING(100),
          allowNull: false,
          defaultValue: 'Sistem Informasi',
        },
        angkatan: {
          type: Sequelize.SMALLINT.UNSIGNED,
          allowNull: true,
        },
        password_hash: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        status: {
          type: Sequelize.ENUM('aktif', 'nonaktif'),
          allowNull: false,
          defaultValue: 'aktif',
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
      },
      {
        engine: 'InnoDB',
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
      }
    );

    await queryInterface.addIndex('mahasiswa', ['nim'], {
      name: 'mahasiswa_nim_unique',
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('mahasiswa');
  },
};
