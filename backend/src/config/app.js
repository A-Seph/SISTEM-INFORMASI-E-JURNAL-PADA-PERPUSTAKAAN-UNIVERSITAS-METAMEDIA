const crypto = require('crypto');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function parseDuration(value, fallbackMs) {
  const match = /^(\d+)([smhd])$/.exec(String(value || '').trim());
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[match[2]];
  return amount * unit;
}

const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '8h';

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (isProduction) {
    throw new Error('JWT_SECRET wajib diisi pada environment produksi.');
  }
  console.warn('[SECURITY WARN] JWT_SECRET belum diisi di .env; menggunakan secret acak sementara untuk sesi ini.');
}

const appConfig = {
  nodeEnv,
  isProduction,
  appName: process.env.APP_NAME || 'Sistem Informasi E-Jurnal Perpustakaan Universitas Metamedia',
  port: Number(process.env.PORT || 5000),
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwt: {
    secret: jwtSecret || crypto.randomBytes(32).toString('hex'),
    expiresIn: jwtExpiresIn,
  },
  cookie: {
    name: process.env.COOKIE_NAME || 'ejurnal_admin_token',
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAME_SITE || 'lax',
    maxAgeMs: parseDuration(jwtExpiresIn, 8 * 60 * 60 * 1000),
  },
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 100),
    loginMax: Number(process.env.LOGIN_RATE_LIMIT_MAX || 10),
  },
};

module.exports = appConfig;
