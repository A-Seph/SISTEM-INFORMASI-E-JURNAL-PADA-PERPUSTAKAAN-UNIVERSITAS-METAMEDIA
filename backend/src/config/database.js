const { Sequelize } = require('sequelize');
const configs = require('../../database/config/database');

const env = process.env.NODE_ENV || 'development';
const config = configs[env];

if (!config) {
  throw new Error(`Konfigurasi database untuk NODE_ENV "${env}" tidak ditemukan.`);
}

const sequelize = new Sequelize(config.database, config.username, config.password, config);

async function testConnection() {
  await sequelize.authenticate();
  return true;
}

module.exports = { sequelize, Sequelize, testConnection, env };
