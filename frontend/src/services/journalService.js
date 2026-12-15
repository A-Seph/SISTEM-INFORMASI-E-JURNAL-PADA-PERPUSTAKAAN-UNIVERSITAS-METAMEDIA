/**
 * journalService.js
 * -----------------
 * Pemanggil endpoint jurnal untuk halaman publik.
 *
 * Endpoint backend yang dipakai:
 *  GET /api/journals              → daftar jurnal (dengan pagination & filter)
 *  GET /api/journals/search       → pencarian full-text jurnal
 *  GET /api/journals/:id          → detail jurnal (termasuk daftar_dokumen)
 *  GET /api/journals/:id/read     → streaming berkas PDF (ArrayBuffer)
 *
 * CATATAN PENTING:
 *  Tidak ada endpoint /download. Berkas PDF hanya dapat diakses via /read
 *  yang dikendalikan server dan hanya mengembalikan PDF inline.
 */

import api from './api';

/**
 * Ambil daftar jurnal yang telah dipublikasikan.
 * @param {object} params — { page, limit, kategori, tahun, sort }
 * @param {AbortSignal} [signal]
 * @returns {Promise<{ data: Array, meta: object }>}
 */
export async function ambilDaftarJurnal(params = {}, signal) {
  const { data } = await api.get('/journals', { params, signal });
  return { data: data.data ?? [], meta: data.meta ?? null };
}

/**
 * Cari jurnal berdasarkan kata kunci (judul, penulis, abstrak, kata_kunci, penerbit).
 * @param {object} params — { q, page, limit, kategori, tahun }
 * @param {AbortSignal} [signal]
 * @returns {Promise<{ data: Array, meta: object }>}
 */
export async function cariJurnal(params = {}, signal) {
  const { data } = await api.get('/journals/search', { params, signal });
  return { data: data.data ?? [], meta: data.meta ?? null };
}

/**
 * Ambil detail satu jurnal beserta daftar dokumennya.
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function ambilDetailJurnal(id) {
  const { data } = await api.get(`/journals/${id}`);
  return data.data;
}

/**
 * Ambil berkas PDF jurnal sebagai ArrayBuffer untuk dibaca di PdfViewer.
 * Endpoint mengembalikan Content-Disposition: inline — tidak ada unduhan.
 *
 * @param {number|string} jurnalId
 * @param {number|string|null} [dokumenId] — ID dokumen tertentu (opsional)
 * @param {AbortSignal} [signal]
 * @returns {Promise<ArrayBuffer>}
 */
export async function ambilBerkasJurnal(jurnalId, dokumenId, signal) {
  const { data } = await api.get(`/journals/${jurnalId}/read`, {
    params: dokumenId ? { dokumen: dokumenId } : undefined,
    responseType: 'arraybuffer',
    signal,
  });
  return data;
}
