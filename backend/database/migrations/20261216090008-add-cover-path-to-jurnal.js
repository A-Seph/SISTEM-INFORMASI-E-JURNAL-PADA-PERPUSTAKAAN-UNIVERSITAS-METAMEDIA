'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('jurnal');
    if (!table.cover_path) {
      await queryInterface.addColumn('jurnal', 'cover_path', {
        type: Sequelize.STRING(255),
        allowNull: true,
        after: 'status_publikasi',
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('jurnal');
    if (table.cover_path) {
      await queryInterface.removeColumn('jurnal', 'cover_path');
    }
  },
};
