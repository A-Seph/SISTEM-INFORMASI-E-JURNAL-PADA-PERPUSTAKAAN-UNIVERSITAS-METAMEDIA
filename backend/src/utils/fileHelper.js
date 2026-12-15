const fs = require('fs/promises');
const path = require('path');
const { rootDir, storageDir } = require('../config/storage');

function resolveStoredPath(lokasiFile) {
  if (!lokasiFile) return null;
  const absolute = path.resolve(rootDir, lokasiFile);
  const root = path.resolve(storageDir);
  if (absolute !== root && !absolute.startsWith(root + path.sep)) {
    return null;
  }
  return absolute;
}

async function fileExists(absolutePath) {
  if (!absolutePath) return false;
  try {
    await fs.access(absolutePath);
    return true;
  } catch {
    return false;
  }
}

async function removeStoredFile(lokasiFile) {
  const absolute = resolveStoredPath(lokasiFile);
  if (!absolute) return false;
  try {
    await fs.unlink(absolute);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function moveFile(source, destination) {
  try {
    await fs.rename(source, destination);
  } catch (error) {
    if (error.code !== 'EXDEV') throw error;
    await fs.copyFile(source, destination);
    await fs.unlink(source);
  }
}

function sanitizeFilename(filename) {
  const base = path.basename(String(filename || 'dokumen.pdf')).replace(/[\u0000-\u001F\u007F"]/g, '').trim();
  const safe = base.replace(/[^a-zA-Z0-9._\- ()]/g, '_');
  return (safe || 'dokumen.pdf').slice(0, 200);
}

async function removeTempFile(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    /* diabaikan */
  }
}

module.exports = {
  resolveStoredPath,
  fileExists,
  removeStoredFile,
  moveFile,
  sanitizeFilename,
  removeTempFile,
};
