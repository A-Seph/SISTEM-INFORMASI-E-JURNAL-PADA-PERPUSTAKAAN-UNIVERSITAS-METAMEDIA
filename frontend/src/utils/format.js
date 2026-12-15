/**
 * format.js
 * ---------
 * Fungsi pembantu untuk memformat data sebelum ditampilkan di UI.
 */

import { format, parseISO, isValid } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

/**
 * Format ukuran berkas dari bytes ke B/KB/MB yang mudah dibaca.
 * @param {number|string} bytes
 * @returns {string}
 */
export function formatUkuranBerkas(bytes) {
  const nilai = Number(bytes);
  if (!Number.isFinite(nilai) || nilai <= 0) return '—';
  if (nilai < 1024) return `${nilai} B`;
  if (nilai < 1024 * 1024) return `${(nilai / 1024).toFixed(1)} KB`;
  return `${(nilai / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Pecah string kata kunci menjadi array (pisah dengan koma atau titik koma).
 * @param {string} kataKunci
 * @returns {string[]}
 */
export function pecahKataKunci(kataKunci) {
  if (!kataKunci) return [];
  return String(kataKunci)
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

/**
 * Format nomor urut dengan padding nol di depan.
 * @param {number} nomor
 * @param {number} total — total digit
 * @returns {string}
 */
export function formatNomorUrut(nomor, total = 3) {
  return String(nomor).padStart(total, '0');
}

/**
 * Potong teks panjang dan tambahkan elipsis.
 * @param {string} teks
 * @param {number} maksimal
 * @returns {string}
 */
export function potongTeks(teks, maksimal = 180) {
  if (!teks) return '';
  const bersih = String(teks).replace(/\s+/g, ' ').trim();
  if (bersih.length <= maksimal) return bersih;
  return `${bersih.slice(0, maksimal).trimEnd()}…`;
}

/**
 * Format tanggal ISO ke format lokal Indonesia yang mudah dibaca.
 * Contoh: "15 Desember 2024"
 * @param {string|Date} tanggal — ISO string atau objek Date
 * @param {string} [polaMiring] — opsional pola format date-fns
 * @returns {string}
 */
export function formatTanggal(tanggal, polaMiring = 'd MMMM yyyy') {
  if (!tanggal) return '—';
  try {
    const tgl = tanggal instanceof Date ? tanggal : parseISO(String(tanggal));
    if (!isValid(tgl)) return String(tanggal);
    return format(tgl, polaMiring, { locale: localeId });
  } catch {
    return String(tanggal);
  }
}

/**
 * Format tanggal ISO ke format pendek, contoh: "Des 2024"
 * @param {string|Date} tanggal
 * @returns {string}
 */
export function formatTanggalPendek(tanggal) {
  return formatTanggal(tanggal, 'MMM yyyy');
}

/**
 * Ambil tahun dari string tanggal ISO atau tahun numerik.
 * @param {string|number} nilai
 * @returns {string}
 */
export function formatTahun(nilai) {
  if (!nilai) return '—';
  if (typeof nilai === 'number') return String(nilai);
  try {
    const tgl = parseISO(String(nilai));
    if (isValid(tgl)) return format(tgl, 'yyyy');
  } catch {
    /* diabaikan */
  }
  return String(nilai);
}
