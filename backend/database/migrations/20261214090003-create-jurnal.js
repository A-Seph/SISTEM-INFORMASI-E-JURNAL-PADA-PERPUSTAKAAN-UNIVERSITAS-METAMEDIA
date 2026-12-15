'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'jurnal',
      {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        judul: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        penulis: {
          type: Sequelize.STRING(200),
          allowNull: false,
        },
        abstrak: {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        tahun_terbit: {
          type: Sequelize.INTEGER,
          allowNull: false,
        },
        kata_kunci: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        kategori_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
        },
        penerbit: {
          type: Sequelize.STRING(150),
          allowNull: false,
        },
        status_publikasi: {
          type: Sequelize.ENUM('published', 'draft'),
          allowNull: false,
          defaultValue: 'published',
        },
      },
      {
        engine: 'InnoDB',
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
      }
    );

    await queryInterface.addIndex('jurnal', ['kategori_id'], {
      name: 'jurnal_kategori_id_idx',
    });
    await queryInterface.addIndex('jurnal', ['status_publikasi'], {
      name: 'jurnal_status_publikasi_idx',
    });
    await queryInterface.addIndex('jurnal', ['tahun_terbit'], {
      name: 'jurnal_tahun_terbit_idx',
    });
    await queryInterface.addConstraint('jurnal', {
      fields: ['kategori_id'],
      type: 'foreign key',
      name: 'jurnal_kategori_id_fk',
      references: {
        table: 'kategori',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('jurnal', 'jurnal_kategori_id_fk');
    await queryInterface.dropTable('jurnal');
  },
};
