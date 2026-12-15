'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'dokumen_jurnal',
      {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        jurnal_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
        },
        nama_file: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        lokasi_file: {
          type: Sequelize.STRING(500),
          allowNull: false,
        },
        format_file: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'PDF',
        },
        ukuran_file: {
          type: Sequelize.BIGINT.UNSIGNED,
          allowNull: true,
        },
        status_akses: {
          type: Sequelize.ENUM('diizinkan', 'dibatasi'),
          allowNull: false,
          defaultValue: 'diizinkan',
        },
      },
      {
        engine: 'InnoDB',
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
      }
    );

    await queryInterface.addIndex('dokumen_jurnal', ['jurnal_id'], {
      name: 'dokumen_jurnal_jurnal_id_idx',
    });
    await queryInterface.addConstraint('dokumen_jurnal', {
      fields: ['jurnal_id'],
      type: 'foreign key',
      name: 'dokumen_jurnal_jurnal_id_fk',
      references: {
        table: 'jurnal',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('dokumen_jurnal', 'dokumen_jurnal_jurnal_id_fk');
    await queryInterface.dropTable('dokumen_jurnal');
  },
};
