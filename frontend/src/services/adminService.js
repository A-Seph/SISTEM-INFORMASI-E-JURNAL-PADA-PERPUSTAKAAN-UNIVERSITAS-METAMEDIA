/**
 * adminService.js
 * ---------------
 * Fungsi pemanggil REST API untuk semua resource admin.
 *
 * Pemetaan endpoint backend (dari routes/index.js):
 *
 *   Auth:
 *     POST  /auth/login          → login
 *     POST  /auth/logout         → logout
 *     GET   /auth/me             → profil sesi
 *
 *   Dashboard:
 *     GET   /admin/dashboard     → { statistik, aktivitas_terbaru, jurnal_terbaru }
 *
 *   Jurnal (admin list/detail dari adminRoutes):
 *     GET   /admin/journals      → daftar jurnal (semua status)
 *     GET   /admin/journals/:id  → detail jurnal
 *
 *   Jurnal CRUD (dari adminJournalRoutes, dipasang di /journals):
 *     POST  /journals            → tambah jurnal
 *     PUT   /journals/:id        → edit jurnal
 *     DELETE /journals/:id       → hapus jurnal
 *
 *   Dokumen (dari adminJournalRoutes):
 *     POST  /journals/:id/document       → upload dokumen
 *     DELETE /journals/:id/document/:docId → hapus dokumen
 *
 *   Kategori publik (read):
 *     GET   /categories          → daftar kategori
 *
 *   Kategori admin CRUD (dari adminCategoryRoutes, dipasang di /categories):
 *     POST  /categories          → tambah kategori
 *     PUT   /categories/:id      → edit kategori
 *     DELETE /categories/:id     → hapus kategori
 *
 *   Akun admin (dari adminRoutes, path /admin/users):
 *     GET   /admin/users         → daftar akun
 *     POST  /admin/users         → tambah akun
 *     PUT   /admin/users/:id     → edit akun
 *     PATCH /admin/users/:id/status → ubah status akun
 *
 *   Laporan:
 *     GET   /admin/reports/journals → laporan koleksi
 *
 * Semua endpoint admin dilindungi cookie JWT (withCredentials: true di api.js).
 */

import api from './api';

/* ================================================================== */
/*  DASHBOARD                                                          */
/* ================================================================== */

/**
 * Ambil ringkasan dashboard: statistik angka + aktivitas terbaru + jurnal terbaru.
 * Response: { statistik, aktivitas_terbaru, jurnal_terbaru }
 */
export async function ambilRingkasanDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
}

/* ================================================================== */
/*  JURNAL (Admin)                                                     */
/* ================================================================== */

/**
 * Ambil daftar semua jurnal (termasuk draft).
 * @param {object} params - { page, limit, q, kategori, status, tahun }
 * @param {AbortSignal} [signal]
 * @returns {Promise<{ data: Array, meta: object }>}
 */
export async function ambilDaftarJurnalAdmin(params = {}, signal) {
  const { data } = await api.get('/admin/journals', { params, signal });
  return { data: data.data?.rows ?? data.data ?? [], meta: data.data?.meta ?? data.meta ?? null };
}

/**
 * Ambil detail satu jurnal (admin, termasuk draft).
 * @param {number|string} id
 */
export async function ambilDetailJurnalAdmin(id) {
  const { data } = await api.get(`/admin/journals/${id}`);
  return data.data;
}

/**
 * Tambah jurnal baru.
 * @param {object} payload - { judul, penulis, abstrak, tahun_terbit, kata_kunci, kategori_id, penerbit, status_publikasi }
 */
export async function tambahJurnal(payload) {
  const { data } = await api.post('/journals', payload);
  return data.data;
}

/**
 * Perbarui metadata jurnal.
 * @param {number|string} id
 * @param {object} payload
 */
export async function perbaruiJurnal(id, payload) {
  const { data } = await api.put(`/journals/${id}`, payload);
  return data.data;
}

/**
 * Hapus jurnal beserta dokumen terkait.
 * @param {number|string} id
 */
export async function hapusJurnal(id) {
  await api.delete(`/journals/${id}`);
}

/* ================================================================== */
/*  DOKUMEN JURNAL                                                     */
/* ================================================================== */

/**
 * Unggah berkas dokumen (PDF) untuk sebuah jurnal.
 * Endpoint: POST /journals/:id/document (multipart/form-data, field: "dokumen")
 *
 * @param {number|string} jurnalId
 * @param {File} berkas
 * @param {object} [metadata] - { mode, status_akses }
 * @param {function} [onProgress] - callback(persentase: number)
 */
export async function unggahDokumen(jurnalId, berkas, metadata = {}, onProgress) {
  const form = new FormData();
  form.append('dokumen', berkas);
  if (metadata.mode) form.append('mode', metadata.mode);
  if (metadata.status_akses) form.append('status_akses', metadata.status_akses);

  const { data } = await api.post(`/journals/${jurnalId}/document`, form, {
    onUploadProgress: onProgress
      ? (evt) => {
          if (evt.total) onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      : undefined,
  });
  return data.data;
}

/**
 * Unggah gambar cover untuk sebuah jurnal.
 * Endpoint: POST /journals/:id/cover (multipart/form-data, field: "cover")
 *
 * @param {number|string} jurnalId
 * @param {File} berkas
 */
export async function unggahCover(jurnalId, berkas) {
  const form = new FormData();
  form.append('cover', berkas);

  const { data } = await api.post(`/journals/${jurnalId}/cover`, form);
  return data.data;
}

/**
 * Hapus sebuah dokumen jurnal.
 * Endpoint: DELETE /journals/:id/document/:docId
 *
 * @param {number|string} jurnalId
 * @param {number|string} dokumenId
 */
export async function hapusDokumen(jurnalId, dokumenId) {
  await api.delete(`/journals/${jurnalId}/document/${dokumenId}`);
}

/**
 * Ambil daftar dokumen milik sebuah jurnal melalui endpoint detail admin.
 * Backend tidak menyediakan endpoint list dokumen terpisah; ambil dari detail jurnal.
 *
 * @param {number|string} jurnalId
 * @returns {Promise<Array>}
 */
export async function ambilDokumenJurnal(jurnalId) {
  const jurnal = await ambilDetailJurnalAdmin(jurnalId);
  return jurnal?.daftar_dokumen ?? [];
}

/* ================================================================== */
/*  KATEGORI                                                           */
/* ================================================================== */

/**
 * Ambil semua kategori (endpoint publik, tersedia tanpa auth).
 * Response field: { id, nama_kategori, deskripsi, jumlah_jurnal }
 *
 * @returns {Promise<Array>}
 */
export async function ambilSemuaKategori() {
  const { data } = await api.get('/categories');
  return Array.isArray(data) ? data : (data?.data ?? []);
}

/**
 * Tambah kategori baru.
 * Endpoint: POST /categories (dilindungi auth admin)
 * @param {{ nama_kategori: string, deskripsi?: string }} payload
 */
export async function tambahKategori(payload) {
  const { data } = await api.post('/categories', payload);
  return data.data;
}

/**
 * Perbarui kategori.
 * Endpoint: PUT /categories/:id
 * @param {number|string} id
 * @param {{ nama_kategori: string, deskripsi?: string }} payload
 */
export async function perbaruiKategori(id, payload) {
  const { data } = await api.put(`/categories/${id}`, payload);
  return data.data;
}

/**
 * Hapus kategori.
 * Endpoint: DELETE /categories/:id
 * @param {number|string} id
 */
export async function hapusKategori(id) {
  await api.delete(`/categories/${id}`);
}

/* ================================================================== */
/*  AKUN ADMINISTRATOR                                                 */
/* ================================================================== */

/**
 * Ambil daftar semua akun admin.
 * Endpoint: GET /admin/users
 * Response field: { id, nama, email, status, created_at }
 *   status: 'aktif' | 'nonaktif'
 */
export async function ambilDaftarAkun() {
  const { data } = await api.get('/admin/users');
  // Toleransi response: { data: { rows, meta } } atau { data: [...] }
  return Array.isArray(data.data) ? data.data : (data.data?.rows ?? []);
}

/**
 * Tambah akun admin baru.
 * Endpoint: POST /admin/users
 * @param {{ nama: string, email: string, password: string, status?: string }} payload
 */
export async function tambahAkun(payload) {
  const { data } = await api.post('/admin/users', payload);
  return data.data;
}

/**
 * Perbarui data akun admin (nama, email, password).
 * Endpoint: PUT /admin/users/:id
 * @param {number|string} id
 * @param {{ nama?: string, email?: string, password?: string }} payload
 */
export async function perbaruiAkun(id, payload) {
  const { data } = await api.put(`/admin/users/${id}`, payload);
  return data.data;
}

/**
 * Ubah status akun: aktif ↔ nonaktif.
 * Endpoint: PATCH /admin/users/:id/status
 * @param {number|string} id
 * @param {'aktif'|'nonaktif'} status
 */
export async function ubahStatusAkun(id, status) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { status });
  return data.data;
}

/* ================================================================== */
/*  LAPORAN                                                            */
/* ================================================================== */

/**
 * Ambil data laporan koleksi jurnal.
 * Endpoint: GET /admin/reports/journals
 * Response: { rows, meta, ringkasan, filter, dibuat_pada }
 *
 * @param {{ kategori?: string|number, tahun?: string|number, status?: string }} params
 */
export async function ambilDataLaporan(params = {}) {
  const { data } = await api.get('/admin/reports/journals', { params });
  // Backend mengembalikan data.data = { rows, meta, ringkasan, ... }
  return data.data;
}
