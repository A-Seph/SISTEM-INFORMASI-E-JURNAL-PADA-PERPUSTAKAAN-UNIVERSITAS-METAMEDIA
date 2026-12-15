'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'riwayat_aktivitas',
      {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        akun_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
        },
        tindakan: {
          type: Sequelize.STRING(100),
          allowNull: false,
        },
        waktu: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        keterangan: {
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

    await queryInterface.addIndex('riwayat_aktivitas', ['akun_id'], {
      name: 'riwayat_aktivitas_akun_id_idx',
    });
    await queryInterface.addIndex('riwayat_aktivitas', ['waktu'], {
      name: 'riwayat_aktivitas_waktu_idx',
    });
    await queryInterface.addConstraint('riwayat_aktivitas', {
      fields: ['akun_id'],
      type: 'foreign key',
      name: 'riwayat_aktivitas_akun_id_fk',
      references: {
        table: 'akun_administrator',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('riwayat_aktivitas', 'riwayat_aktivitas_akun_id_fk');
    await queryInterface.dropTable('riwayat_aktivitas');
  },
};
