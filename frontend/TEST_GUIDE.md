# Panduan Verifikasi & Skrip Uji — TAHAP 6

Dokumen ini berisi skrip uji untuk memverifikasi seluruh Acceptance Criteria (AC-01 s/d AC-08) berdasarkan Bab 13 dan Bab 19. Uji dilakukan terhadap sistem E-Jurnal Perpustakaan Universitas Metamedia (frontend React + Tailwind, backend Express/Sequelize/MySQL).

---

## 0. Persiapan Sebelum Uji

### 0.1 Prasyarat
- Node.js >= 20.19.0 dan npm >= 10.0.0 terpasang
- MySQL server berjalan di `127.0.0.1:3306`
- Database `ejurnal_perpustakaan` telah dibuat dan di-migrasi
- Seeders telah dijalankan (termasuk akun admin awal)

### 0.2 Akun Administrator Awal (dari seeder)

| Email | Password | Status | Keterangan |
|-------|----------|--------|------------|
| admin@metamedia.ac.id | Admin@12345 | aktif | Akun utama untuk uji |
| pustakawan@metamedia.ac.id | Pustakawan@12345 | nonaktif | Akun nonaktif untuk uji AC-04/AC-07 |

### 0.3 Menjalankan Aplikasi

**Backend (terminal 1):**
```bash
cd backend
npm run dev
# Server berjalan di http://localhost:5000
```

**Frontend (terminal 2):**
```bash
cd frontend
cp .env.example .env   # jika .env belum ada
npm run dev
# Aplikasi berjalan di http://localhost:5173
```

### 0.4 File `.env` Frontend
Pastikan file `.env` ada di `frontend/` dengan isi minimal:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_PROXY_TARGET=http://localhost:5000
VITE_APP_ENV=development
VITE_API_TIMEOUT=15000
VITE_MAX_PDF_SIZE_MB=25
```

---

## 1. AC-01 — Pencarian Jurnal

**Tujuan:** Memverifikasi kata kunci sesuai mengembalikan jurnal relevan; kata kunci tidak cocok menampilkan pesan tidak ditemukan.

### 1.1 Langkah Uji (Publik — Katalog)
1. Buka `http://localhost:5173/katalog`
2. Masukkan kata kunci yang sesuai judul jurnal yang ada (contoh: `"Waterfall"` atau `"literasi"`) di kolom pencarian
3. Tekan Enter atau tunggu debounce otomatis
4. **Hasil yang diharapkan:** Tabel/kartu menampilkan jurnal yang judul, penulis, kata kunci, abstrak, atau penerbit mengandung kata kunci tersebut
5. Masukkan kata kunci yang tidak ada (contoh: `"xyzzzz123"`)
6. **Hasil yang diharapkan:** Tampilkan `EmptyState` dengan judul "Tidak ada jurnal yang cocok" dan deskripsi saran untuk mencoba kata kunci lain

### 1.2 Langkah Uji (Admin — Kelola Jurnal)
1. Login sebagai admin, buka `http://localhost:5173/admin/jurnal`
2. Masukkan kata kunci di kolom pencarian di halaman admin
3. **Hasil yang diharapkan:** Daftar jurnal difilter sesuai kata kunci (judul, penulis, atau kata kunci)
4. Kosongkan pencarian, **hasil yang diharapkan:** Semua jurnal kembali ditampilkan

### 1.3 Kriteria Lulus
- [ ] Kata kunci sesuai → jurnal relevan ditampilkan
- [ ] Kata kunci tidak cocok → pesan "Tidak ada jurnal yang cocok" ditampilkan
- [ ] Pencarian mencakup judul, penulis, kata kunci, abstrak, dan penerbit

---

## 2. AC-02 — Membaca Jurnal

**Tujuan:** Jurnal yang memiliki dokumen berstatus `diizinkan` dapat dibaca langsung di browser.

### 2.1 Langkah Uji
1. Buka `http://localhost:5173/katalog`
2. Pilih jurnal yang memiliki badge "Tersedia untuk dibaca" (contoh: jurnal seeded pertama)
3. Klik tombol **"Baca Online"**
4. **Hasil yang diharapkan:** Halaman `/jurnal/:id/baca` dimuat, PDF ditampilkan dalam canvas pembaca internal (pdf.js), tanpa jendela unduhan muncul
5. Coba klik kanan pada area dokumen → **Hasil yang diharapkan:** Konteks menu tidak muncul (diblokir)
6. Coba tombol navigasi halaman (← →) → **Hasil yang diharapkan:** Halaman PDF berpindah

### 2.2 Uji Jurnal Draft / Tanpa Dokumen
1. Pilih jurnal berstatus draft (contoh: "Tingkat Stres Akademik Mahasiswa")
2. **Hasil yang diharapkan:** Halaman detail menunjukkan "Dokumen belum tersedia" dan tombol "Baca Online" dalam keadaan disabled
3. Jurnal draft tidak muncul di katalog publik (hanya published)

### 2.3 Kriteria Lulus
- [ ] Jurnal published dengan dokumen `diizinkan` → bisa dibaca di browser
- [ ] Tidak ada tombol unduh di halaman baca
- [ ] Klik kanan diblokir pada canvas PDF
- [ ] Jurnal draft tidak dapat dibaca publik

---

## 3. AC-03 — Pembatasan Unduh

**Tujuan:** Dosen/Mahasiswa tidak menemukan tombol unduh di UI dan akses URL file langsung di server ditolak/tidak tersedia.

### 3.1 Langkah Uji (UI)
1. Buka halaman mana pun di publik (Beranda, Katalog, Detail, Baca)
2. Cari apakah ada tombol, tautan, atau ikon unduh/download
3. **Hasil yang diharapkan:** Tidak ada tombol unduh pada seluruh halaman publik. Teks di halaman detail menyatakan "Dokumen hanya dapat dibaca di dalam aplikasi. Tidak tersedia unduhan."

### 3.2 Langkah Uji (URL Langsung)
1. Buka browser incognito/private
2. Coba akses URL file langsung, contoh: `http://localhost:5000/storage/journals/nama-file.pdf`
3. **Hasil yang diharapkan:** Server mengembalikan 404 atau tidak ada file yang disajikan (karena tidak ada middleware static file serving untuk `storage/journals`)
4. Coba akses endpoint `/journals/:id/read` tanpa autentikasi → **Hasil yang diharapkan:** Jika jurnal published dan dokumen `diizinkan`, file akan ditampilkan inline (ini adalah endpoint resmi untuk baca, bukan unduhan)

### 3.3 Kriteria Lulus
- [ ] Tidak ada tombol unduh di semua halaman publik
- [ ] Tidak ada static file serving untuk direktori `storage/journals`
- [ ] PDF disajikan dengan `Content-Disposition: inline` (baca saja, tidak paksa unduhan)

---

## 4. AC-04 — Login Administrator

**Tujuan:** Kredensial valid masuk ke dashboard; kredensial salah/akun nonaktif ditolak dengan pesan error.

### 4.1 Langkah Uji — Kredensial Valid
1. Buka `http://localhost:5173/login`
2. Masukkan email: `admin@metamedia.ac.id`, password: `Admin@12345`
3. Klik "Masuk ke Panel Admin"
4. **Hasil yang diharapkan:** Redirect ke `/admin/dashboard`, menampilkan ringkasan statistik dan aktivitas terbaru

### 4.2 Langkah Uji — Kredensial Salah
1. Di halaman login, masukkan email yang valid tapi password salah
2. Klik login
3. **Hasil yang diharapkan:** Tampilkan banner error merah: "Email atau kata sandi salah. Coba lagi." (atau pesan serupa dari backend 401)

### 4.3 Langkah Uji — Akun Nonaktif
1. Masukkan email: `pustakawan@metamedia.ac.id`, password: `Pustakawan@12345`
2. Klik login
3. **Hasil yang diharapkan:** Tampilkan error: "Akun administrator tidak aktif. Hubungi administrator lain." (backend mengembalikan 403)

### 4.4 Langkah Uji — Logout
1. Setelah login, buka sidebar admin (desktop) atau header mobile
2. Klik tombol "Keluar" (ikon LogOut)
3. **Hasil yang diharapkan:** Sesi dihapus, redirect ke `/login`, tidak dapat mengakses halaman admin tanpa login ulang

### 4.5 Kriteria Lulus
- [ ] Kredensial valid → dashboard admin
- [ ] Kredensial salah → pesan error ditampilkan, tidak masuk
- [ ] Akun nonaktif → ditolak dengan pesan error (403)
- [ ] Tombol logout menghapus sesi dan mengarahkan ke login

---

## 5. AC-05 — Tambah Jurnal

**Tujuan:** Admin yang login dapat menambah jurnal valid dan langsung muncul di daftar.

### 5.1 Langkah Uji
1. Login sebagai admin, buka `/admin/jurnal`
2. Klik tombol **"Tambah Jurnal"**
3. Isi formulir lengkap:
   - Judul: "Jurnal Uji Coba AC-05"
   - Penulis: "Penulis Uji"
   - Abstrak: minimal 20 karakter
   - Tahun terbit: 2024
   - Kata kunci: "uji, coba, jurnal"
   - Kategori: pilih salah satu (contoh: Teknologi Informasi)
   - Penerbit: "Penerbit Uji"
   - Status publikasi: Published
4. Klik "Tambah Jurnal"
5. **Hasil yang diharapkan:** Notifikasi sukses "Jurnal berhasil ditambahkan.", modal tertutup, jurnal baru muncul di daftar tabel

### 5.2 Kriteria Lulus
- [ ] Formulir metadata lengkap tersedia (8 field)
- [ ] Jurnal baru disimpan ke database
- [ ] Jurnal baru muncul di daftar setelah ditambahkan
- [ ] Notifikasi sukses ditampilkan

---

## 6. AC-06 — Validasi Data

**Tujuan:** Input wajib kosong atau format file salah ditolak dengan pesan yang jelas dan tidak tersimpan ke database.

### 6.1 Uji Validasi Form Jurnal (Wajib Kosong)
1. Di `/admin/jurnal`, klik "Tambah Jurnal"
2. Biarkan semua field kosong, klik "Tambah Jurnal"
3. **Hasil yang diharapkan:** Setiap field wajib menampilkan pesan error di bawah field tersebut (contoh: "Judul wajib diisi.", "Abstrak minimal 20 karakter.")
4. Data **tidak** tersimpan (modal tidak tertutup, tidak ada notifikasi sukses)

### 6.2 Uji Validasi Format File Dokumen
1. Di `/admin/dokumen`, pilih jurnal, klik "Upload"/"Kelola"
2. Pilih berkas non-PDF (contoh: .jpg, .docx, .txt)
3. **Hasil yang diharapkan:** Pesan error "Hanya berkas PDF yang diizinkan." ditampilkan sebelum pengiriman

### 6.3 Uji Validasi Ukuran File
1. Pilih berkas PDF yang lebih besar dari 25 MB
2. **Hasil yang diharapkan:** Pesan error ukuran berkas melebihi batas, tidak terunggah

### 6.4 Uji Validasi Backend
1. Kirim request kosong ke `POST /api/journals` tanpa autentikasi → **Hasil:** 401
2. Kirim request dengan data tidak valid (judul kurang dari 3 karakter) → **Hasil:** 422 dengan daftar error field

### 6.5 Kriteria Lulus
- [ ] Field wajib kosong → pesan error per-field, tidak tersimpan
- [ ] Format file non-PDF → ditolak sebelum kirim
- [ ] Ukuran file > 25 MB → ditolak
- [ ] Backend mengembalikan 422 dengan detail error field

---

## 7. AC-07 — Hak Akses (Autentikasi & Otorisasi)

**Tujuan:** Request ke endpoint admin tanpa autentikasi/otorisasi ditolak (401/403).

### 7.1 Langkah Uji — Tanpa Autentikasi
1. Pastikan belum login (buka `/login` atau hapus cookie)
2. Coba akses `http://localhost:5173/admin/dashboard` langsung
3. **Hasil yang diharapkan:** Redirect otomatis ke `/login`
4. Coba panggil endpoint API admin tanpa cookie:
   ```bash
   curl http://localhost:5000/api/admin/dashboard
   ```
   **Hasil yang diharapkan:** 401 dengan pesan "Silakan login terlebih dahulu."

### 7.2 Langkah Uji — Akun Nonaktif
1. Login dengan akun nonaktif (`pustakawan@metamedia.ac.id`) → gagal login (403)
2. Jika ada token lama untuk akun yang kemudian dinonaktifkan:
   ```bash
   curl -H "Cookie: ejurnal_admin_token=<token>" http://localhost:5000/api/admin/dashboard
   ```
   **Hasil yang diharapkan:** 403 "Akun administrator tidak aktif."

### 7.3 Langkah Uji — Endpoint Admin Lainnya
Coba semua endpoint admin tanpa autentikasi, masing-masing harus 401:
- `GET /api/admin/journals`
- `GET /api/admin/kategori` (via `/api/categories` publik tidak perlu auth, tapi `POST /api/categories` perlu)
- `POST /api/admin/users`
- `GET /api/admin/reports/journals`

### 7.4 Kriteria Lulus
- [ ] Tidak login → redirect ke /login di frontend
- [ ] Endpoint admin tanpa token → 401
- [ ] Akun nonaktif → 403
- [ ] Middleware `authenticate` dan `authorizeAdmin` diterapkan pada semua route admin

---

## 8. AC-08 — Laporan Koleksi Jurnal

**Tujuan:** Halaman laporan menampilkan data sesuai database, filter bekerja, dan tampilan cetak rapi.

### 8.1 Langkah Uji — Tampilan Data
1. Login sebagai admin, buka `/admin/laporan`
2. **Hasil yang diharapkan:** Halaman menampilkan seluruh koleksi jurnal, ringkasan (total, dipublikasikan, draft), dan tabel data

### 8.2 Langkah Uji — Filter Kategori
1. Pilih kategori dari dropdown (contoh: "Teknologi Informasi")
2. Klik "Tampilkan Data"
3. **Hasil yang diharapkan:** Tabel hanya menampilkan jurnal dari kategori yang dipilih, header laporan menunjukkan "Kategori: Teknologi Informasi"

### 8.3 Langkah Uji — Filter Tahun
1. Pilih tahun terbit (contoh: "2024")
2. Klik "Tampilkan Data"
3. **Hasil yang diharapkan:** Tabel hanya menampilkan jurnal tahun 2024

### 8.4 Langkah Uji — Filter Kombinasi
1. Pilih kategori dan tahun secara bersamaan
2. **Hasil yang diharapkan:** Tabel menampilkan jurnal yang cocok dengan keduanya

### 8.5 Langkah Uji — Cetak Laporan
1. Pastikan ada data yang ditampilkan
2. Klik tombol **"Cetak Laporan"** (ikon printer)
3. **Hasil yang diharapkan:** Dialog cetak browser muncul, tampilan cetak menunjukkan header laporan (universitas, perpustakaan, tanggal, total), tabel data dengan border, dan footer cetak. Sidebar dan tombol cetak disembunyikan (`print:hidden` / `.no-print`).

### 8.6 Kriteria Lulus
- [ ] Data laporan sesuai database
- [ ] Filter kategori bekerja
- [ ] Filter tahun bekerja
- [ ] Filter kombinasi bekerja
- [ ] Tombol cetak memicu `window.print()`
- [ ] Tampilan cetak rapi (CSS `@media print`), sidebar/header disembunyikan

---

## 9. Pengecekan Bug Integrasi

### 9.1 CORS
**Lokasi:** `backend/src/app.js` (baris 24-34)
**Konfigurasi:** `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173`
**Status:** ✅ OK — Origin dikonfigurasi untuk frontend development, `credentials: true` untuk cookie JWT.

### 9.2 Error Handling Frontend
**Lokasi:** `frontend/src/services/api.js` (fungsi `ambilPesanError`)
**Format backend:** `{ success: false, message, errors: [{field, message}] }`
**Ekstraksi frontend:** `error.response.data?.errors?.[0]?.message`
**Status:** ✅ OK — Pesan validasi pertama ditampilkan ke admin.

### 9.3 Relasi Database Saat Hapus
| Relasi | On Delete | Penanganan Backend | Status |
|--------|-----------|-------------------|--------|
| Kategori → Jurnal | `RESTRICT` | `categoryService.remove` memeriksa jumlah_jurnal > 0 → 409 | ✅ OK |
| Jurnal → Dokumen | `CASCADE` | `journalService.remove` menghapus file fisik sebelum `jurnal.destroy()` | ✅ OK |
| Akun → RiwayatAktivitas | `SET NULL` | Tidak ada endpoint hapus akun, hanya nonaktifkan | ✅ OK |

### 9.4 Bug yang Ditemukan & Diremati (TAHAP 6)
| # | Lokasi | Masalah | Perbaikan |
|---|--------|---------|-----------|
| 1 | `frontend/src/services/adminService.js` `unggahDokumen` | Field dikirim sebagai `'file'`, backend mengharapkan `'dokumen'` (`multer.single('dokumen')`) | Diubah ke `form.append('dokumen', berkas)` |
| 2 | `frontend/src/services/adminService.js` `unggahDokumen` | `mode` dan `status_akses` tidak dikirim ke backend (tanda tangan hanya 3 parameter) | Ditambahkan parameter `metadata = {}`, appended ke FormData |
| 3 | `frontend/src/pages/admin/KelolaDokumenPage.jsx` | Pemanggilan `unggahDokumen` dengan 4 argumen tidak cocok dengan tanda tangan lama | Sudah cocok dengan tanda tangan baru `(jurnalId, berkas, metadata, onProgress)` — tidak perlu perubahan tambahan |

---

## 10. Checklist Verifikasi Akhir

| AC | Judul | Status | Keterangan |
|----|-------|--------|------------|
| AC-01 | Pencarian Jurnal | ☐ | Kata kunci sesuai/tidak cocok |
| AC-02 | Membaca Jurnal | ☐ | Dokumen diizinkan bisa dibaca di browser |
| AC-03 | Pembatasan Unduh | ☐ | Tidak ada tombol unduh, URL langsung ditolak |
| AC-04 | Login Administrator | ☐ | Valid masuk, salah/nonaktif ditolak |
| AC-05 | Tambah Jurnal | ☐ | Jurnal baru muncul di daftar |
| AC-06 | Validasi Data | ☐ | Input kosong/format salah ditolak |
| AC-07 | Hak Akses | ☐ | Endpoint admin 401/403 tanpa auth |
| AC-08 | Laporan | ☐ | Filter bekerja, cetak rapi |

---

## 11. Cara Melaporkan Hasil Uji

Setiap item AC dicentang (☑) jika lulus, atau dicatati catatan jika gagal. Laporkan:
1. AC mana yang lulus / gagal
2. Screenshot bukti uji (opsional)
3. Pesan error yang muncul (jika gagal)
4. Rekomendasi perbaikan

Tunggu konfirmasi setelah seluruh AC-01 s/d AC-08 diverifikasi sebelum tahapan selanjutnya.
