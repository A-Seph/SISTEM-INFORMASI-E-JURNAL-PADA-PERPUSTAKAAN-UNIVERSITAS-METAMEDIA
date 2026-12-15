'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'dosen',
      {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        nidn: {
          type: Sequelize.STRING(30),
          allowNull: true,
        },
        username: {
          type: Sequelize.STRING(60),
          allowNull: false,
        },
        email: {
          type: Sequelize.STRING(150),
          allowNull: false,
        },
        nama: {
          type: Sequelize.STRING(100),
          allowNull: false,
        },
        prodi: {
          type: Sequelize.STRING(100),
          allowNull: false,
          defaultValue: 'Teknik Informatika',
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

    await queryInterface.addIndex('dosen', ['username'], {
      name: 'dosen_username_unique',
      unique: true,
    });
    await queryInterface.addIndex('dosen', ['email'], {
      name: 'dosen_email_unique',
      unique: true,
    });
    await queryInterface.addIndex('dosen', ['nidn'], {
      name: 'dosen_nidn_unique',
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('dosen');
  },
};
