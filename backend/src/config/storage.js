const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const rootDir = path.resolve(__dirname, '..', '..');

const resolveDir = (value, fallback) => path.resolve(rootDir, value || fallback);

const storageDir = resolveDir(process.env.STORAGE_DIR, 'storage/journals');
const coversDir = resolveDir(process.env.COVERS_DIR, 'storage/covers');
const tempDir = resolveDir(process.env.TMP_DIR, 'storage/temp');

const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 25);
const maxCoverSizeMb = Number(process.env.MAX_COVER_SIZE_MB || 2);
const allowedMime = (process.env.ALLOWED_FILE_MIME || 'application/pdf')
  .split(',')
  .map((item) => item.trim().toLowerCase())
  .filter(Boolean);
const allowedExtensions = ['.pdf'];

function ensureStorageDirs() {
  [storageDir, coversDir, tempDir].forEach((dir) => {
    fs.mkdirSync(dir, { recursive: true });
  });
}

module.exports = {
  rootDir,
  storageDir,
  coversDir,
  tempDir,
  maxFileSizeMb,
  maxFileSizeBytes: maxFileSizeMb * 1024 * 1024,
  maxCoverSizeMb,
  maxCoverSizeBytes: maxCoverSizeMb * 1024 * 1024,
  allowedMime,
  allowedExtensions,
  ensureStorageDirs,
};
