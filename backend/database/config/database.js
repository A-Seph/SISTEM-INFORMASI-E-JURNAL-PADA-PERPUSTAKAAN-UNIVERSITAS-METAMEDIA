const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const base = {
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || null,
  database: process.env.DB_NAME || 'ejurnal_perpustakaan',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  dialect: 'mysql',
  logging: process.env.DB_LOGGING === 'true' ? (msg) => console.log(msg) : false,
  timezone: '+07:00',
  define: {
    underscored: true,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    freezeTableName: true,
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};

module.exports = {
  development: {
    ...base,
    database: process.env.DB_NAME || 'ejurnal_perpustakaan',
  },
  test: {
    ...base,
    database: process.env.DB_NAME_TEST || 'ejurnal_perpustakaan_test',
  },
  production: {
    ...base,
    logging: false,
  },
};
