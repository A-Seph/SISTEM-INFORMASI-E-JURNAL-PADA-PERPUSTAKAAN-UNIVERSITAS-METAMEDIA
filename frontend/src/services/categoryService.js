/**
 * categoryService.js
 * ------------------
 * Pemanggil endpoint kategori untuk halaman publik.
 * Endpoint publik: GET /api/categories
 * Response yang diharapkan: { data: [ { id, nama_kategori, jumlah_jurnal } ] }
 */

import api from './api';

/**
 * Ambil seluruh daftar kategori (termasuk jumlah jurnal yang dipublikasikan).
 * @returns {Promise<Array>}
 */
export async function ambilKategori(signal) {
  const { data } = await api.get('/categories', { signal });
  // Toleransi dua bentuk response: { data: [...] } atau array langsung
  return Array.isArray(data) ? data : (data?.data ?? []);
}
