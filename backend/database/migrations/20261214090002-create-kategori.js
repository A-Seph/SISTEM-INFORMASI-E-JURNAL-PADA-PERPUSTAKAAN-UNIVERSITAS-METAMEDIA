'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'kategori',
      {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        nama_kategori: {
          type: Sequelize.STRING(100),
          allowNull: false,
        },
        deskripsi: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
      },
      {
        engine: 'InnoDB',
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
      }
    );

    await queryInterface.addIndex('kategori', ['nama_kategori'], {
      name: 'kategori_nama_kategori_unique',
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('kategori');
  },
};
