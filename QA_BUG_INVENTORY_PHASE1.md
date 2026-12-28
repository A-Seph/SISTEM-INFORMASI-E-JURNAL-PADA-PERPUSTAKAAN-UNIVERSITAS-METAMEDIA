# QA Bug Inventory — Phase 1 (E-Jurnal Metamedia)

> **Branch:** `testing` (`main` READ-ONLY)
> **Sumber:** Hasil Audit Phase 1 (`QA_REPORT_PHASE1.md`)
> **Status Perbaikan:** Belum ada perbaikan kode (Strict Audit Policy)

---

## Daftar Lengkap 13 Bug

| Bug ID | Severity | Modul | Nama Bug | Deskripsi Singkat | Status |
|--------|----------|-------|----------|-------------------|--------|
| BUG-001 | P0 | Auth | Cross-Role Privilege Escalation (Mahasiswa/Dosen → Admin) | Mahasiswa/Dosen yang login dapat mengirim JWT `ejurnal_user_token` melalui header `Authorization: Bearer <token>` untuk mengakses endpoint Admin karena `authenticate.js` tidak memverifikasi `payload.role` dan memakai `JWT_SECRET` yang sama. | Open |
| BUG-002 | P1 | Admin Accounts | Sensitive Data Exposure (`password_hash` Leak) | `POST /api/admin/users` mengembalikan instance Sequelize `baru` secara langsung tanpa filter atribut dan model `AkunAdministrator` tidak mengecualikan `password_hash`, sehingga hash password terekspos di response. | Open |
| BUG-003 | P1 | Document Upload | Non-Transactional Document Replacement (`mode=ganti`) | Saat mengganti dokumen, berkas lama di disk dan baris database dihapus sebelum `DokumenJurnal.create()` selesai tanpa transaksi DB; jika insert gagal, dokumen lama hilang permanen dan berkas baru menjadi yatim (*orphan*). | Open |
| BUG-004 | P1 | Auth / Routing | Auth Policy Mismatch (README vs Frontend vs Backend API) | `README.md` menyatakan jurnal dapat dibaca tanpa login dan backend `/api/journals*` tidak memiliki middleware auth, sedangkan frontend `AppRoutes.jsx` membungkus rute publik dengan `ProtectedPublicRoute` (memaksa login). | Open |
| BUG-005 | P2 | Backend Routes | Duplicate Route Registration (`POST /api/journals/:id/cover`) | Route `POST /:id/cover` didaftarkan dua kali di `backend/src/routes/adminJournalRoutes.js` (baris 30–35 dan 47–52). | Open |
| BUG-006 | P2 | File Upload | Permissive PDF Upload Validation | `fileFilter` di `backend/src/middlewares/upload.js` mengizinkan MIME `application/octet-stream` sebagai PDF dan tidak melakukan validasi *magic bytes* (`%PDF-`). | Open |
| BUG-007 | P2 | File Upload / Error Handler | Cover Upload Limit Hardcoded & Misleading Error Messages | `coverUploader` melakukan hardcode batas `5 MB` (mengabaikan `MAX_COVER_SIZE_MB=2` di `.env.example`), dan `errorHandler.js` selalu menampilkan pesan batas `maxFileSizeMb` (25 MB) serta `"Gunakan field \"dokumen\""` meskipun yang gagal adalah unggah `cover`. | Open |
| BUG-008 | P2 | Categories | Public `GET /api/categories` Counts Draft Journals | Agregasi jumlah jurnal pada `categoryService.js` tidak memfilter `status_publikasi: 'published'`, sehingga jumlah jurnal *draft* ikut terhitung dan terekspos ke publik. | Open |
| BUG-009 | P2 | Frontend Routing | Wrong Admin Redirect on `ProtectedRoute` | Pengguna yang belum login saat mengakses `/admin/*` diarahkan ke `/login` (halaman login Mahasiswa/Dosen) alih-alih `/login-admin` (`frontend/src/routes/AppRoutes.jsx` baris 95). | Open |
| BUG-010 | P3 | Configuration | Weak Hardcoded Fallback JWT Secret | `backend/src/config/app.js` menggunakan secret statis `'rahasia-development-jangan-dipakai-di-produksi'` saat `JWT_SECRET` tidak diisi di non-production. | Open |
| BUG-011 | P3 | File Storage | Orphan Cover Files on Delete/Replace | `journalService.remove()` tidak menghapus berkas `cover_path` dari disk saat jurnal dihapus, dan `journalController.uploadCover()` tidak menghapus berkas sampul lama saat sampul diganti. | Open |
| BUG-012 | P3 | Audit Logging | Missing Activity Log on Cover Upload & User Logout | `journalController.uploadCover()` dan `authController.logoutUser()` tidak mencatat aktivitas ke tabel `riwayat_aktivitas`. | Open |
| BUG-013 | P4 | Frontend Cleanup | Orphaned/Unused Admin Page Files | Berkas `KelolaAkunPage.jsx` dan `KelolaDokumenPage.jsx` masih ada di repository meskipun route `/admin/akun` dan `/admin/dokumen` langsung di-redirect ke `/admin/pengguna` dan `/admin/jurnal`. | Open |

---

## A. BUG SUMMARY

| Severity | Jumlah Bug | Persentase |
|----------|------------|------------|
| P0 - Critical | 1 | 7.7% |
| P1 - High | 3 | 23.1% |
| P2 - Medium | 5 | 38.5% |
| P3 - Low | 3 | 23.1% |
| P4 - Informational | 1 | 7.7% |
| **Total** | **13** | **100%** |

---

## B. TESTING STATUS

| Status | Jumlah | Keterangan |
|--------|--------|------------|
| PASS | 2 | Backend Express app load check (`BACKEND_APP_LOADED_OK`) dan Frontend production build (`vite build`, exit code 0). |
| FAIL | 13 | 13 bug unik terkonfirmasi pada analisis kode statis & struktur aplikasi. |
| BLOCKED | 11 | Pengujian live DB migrations/seeders, live REST API, concurrency/rate-limit, security exploit live, performance benchmark, dan E2E browser (terblokir karena `.env` dan instance MySQL belum tersedia). |

---

## C. PRIORITY LIST (Phase 2 Remediation Order)

| Urutan | Bug ID | Severity | Alasan Prioritas |
|--------|--------|----------|------------------|
| 1 | BUG-001 | P0 | Celah keamanan kritis (eskalasi hak akses Mahasiswa/Dosen menjadi Admin). |
| 2 | BUG-002 | P1 | Kebocoran data sensitif (`password_hash`) pada API pembuatan akun admin. |
| 3 | BUG-003 | P1 | Risiko kehilangan data dokumen secara permanen saat penggantian berkas. |
| 4 | BUG-004 | P1 | Ketidaksinkronan kebijakan autentikasi antara UI, API publik, dan dokumentasi. |
| 5 | BUG-006 | P2 | Memperketat validasi file upload PDF (hapus `octet-stream` + cek *magic bytes*). |
| 6 | BUG-008 | P2 | Mencegah kebocoran hitungan jurnal *draft* pada endpoint kategori publik. |
| 7 | BUG-007 | P2 | Sinkronisasi batas ukuran cover dari `.env` dan perbaiki pesan error Multer. |
| 8 | BUG-005 | P2 | Hapus definisi route duplikat `POST /:id/cover`. |
| 9 | BUG-009 | P2 | Perbaiki redirect `ProtectedRoute` admin ke `/login-admin`. |
| 10 | BUG-010 | P3 | Hilangkan fallback secret JWT yang lemah. |
| 11 | BUG-011 | P3 | Bersihkan file cover lama/yatim saat hapus atau ganti sampul. |
| 12 | BUG-012 | P3 | Tambahkan audit logging untuk `uploadCover` dan `logoutUser`. |
| 13 | BUG-013 | P4 | Bersihkan file halaman admin yang tidak lagi terpakai. |

---

## D. VERIFICATION STATUS

| Metode Verifikasi | Jumlah Bug | Daftar Bug ID |
|-------------------|------------|---------------|
| Eksekusi Nyata (Runtime/Build) | 0 | — (Backend load check & `vite build` keduanya lulus; uji live API/DB berstatus `BLOCKED`) |
| Static Code Analysis | 13 | BUG-001, BUG-002, BUG-003, BUG-004, BUG-005, BUG-006, BUG-007, BUG-008, BUG-009, BUG-010, BUG-011, BUG-012, BUG-013 |


---

## E. PHASE 2 REMEDIATION STATUS

| Bug ID | Severity | Fix Description | Test Result | Status |
|--------|----------|-----------------|-------------|--------|
| BUG-001 | P0 | Added `role: 'admin'` to admin JWT payload (`authService.js`) and enforced `payload.role === 'admin'` in `authenticate.js` + `authController.logout()`. | Automated check: `mahasiswa` JWT rejected with HTTP `403` (`REGRESSION_TESTS_PASSED=3`). | Verified |
| BUG-002 | P1 | Added `AkunAdministrator.prototype.toJSON()` to strip `password_hash` and updated `accountService.create()` to return `SAFE_ATTRIBUTES`. | Automated check: `password_hash` absent from `toJSON()`. | Verified |
| BUG-003 | P1 | Wrapped `documentService.upload()` in `sequelize.transaction()`, inserted new row before destroying old rows, cleaned up old files post-commit, and removed moved file on rollback. | Live DB transaction rollback test `BLOCKED` (no MySQL/`.env`). | Fixed |
| BUG-004 | P1 | Removed `ProtectedPublicRoute` wrapper from public routes in `AppRoutes.jsx` to match `README.md` and backend public API policy. | Verified via code & Vite build check. | Verified |
| BUG-005 | P2 | Removed duplicate `POST /:id/cover` registration in `adminJournalRoutes.js`. | Automated check: route count = `1`. | Verified |
| BUG-006 | P2 | Removed `application/octet-stream` from `upload.js` and added `%PDF-` magic-byte check (`assertPdfMagicBytes`) in `documentService.js`. | Live upload test `BLOCKED` (no MySQL/`.env`). | Fixed |
| BUG-007 | P2 | Exported `maxCoverSizeMb` / `maxCoverSizeBytes` from `config/storage.js`, applied in `upload.js`, and fixed Multer error messages in `errorHandler.js` per upload field. | Static & backend load check passed; live upload `BLOCKED`. | Fixed |
| BUG-008 | P2 | Added `where: { status_publikasi: 'published' }` to `Jurnal.findAll` aggregation in `categoryService.js`. | Live DB query test `BLOCKED` (no MySQL/`.env`). | Fixed |
| BUG-009 | P2 | Updated `ProtectedRoute` redirect in `AppRoutes.jsx` from `/login` to `/login-admin`. | Verified in code & Vite build. | Verified |
| BUG-010 | P3 | Removed weak hardcoded fallback JWT secret in `config/app.js`; production fails safely, non-production generates ephemeral `crypto.randomBytes(32)` with warning. | Backend startup printed `[SECURITY WARN]` and loaded cleanly. | Verified |
| BUG-011 | P3 | Added safe orphan cover file cleanup (only when not referenced by another journal) in `journalController.uploadCover()` and `journalService.remove()`. | Live filesystem/DB test `BLOCKED`. | Fixed |
| BUG-012 | P3 | Added `logActivity` for `unggah_cover` in `journalController.uploadCover()` and audit console log for `logoutUser()` in `authController.js`. | Live DB audit log test `BLOCKED`. | Fixed |
| BUG-013 | P4 | Confirmed zero imports and deleted unused `KelolaAkunPage.jsx` and `KelolaDokumenPage.jsx`. | Verified deleted (`Test-Path` = `False`). | Verified |


---

## F. PHASE 2.1 — POST-FIX VERIFICATION RESULTS

- **Verification Script:** `verify_phase21.js` (8/8 PASSED)
- **Active Branch:** `testing` (`main` READ-ONLY)
- **Git Lock Check:** `.git/index.lock` = `False`, no running `git` process. Sandbox protects `.git/` as read-only, so commit checkpoint must be executed outside the sandbox.

| Bug ID | Phase 2.1 Verification | Updated Status |
|--------|------------------------|----------------|
| BUG-001 | `PASS BUG-001: mahasiswa JWT rejected with 403` | Verified |
| BUG-002 | `PASS BUG-002: password_hash stripped in toJSON` | Verified |
| BUG-003 | `PASS BUG-003: transaction failure preserves old document` | Verified |
| BUG-004 | Verified via `AppRoutes.jsx` & `vite build` (exit 0) | Verified |
| BUG-005 | `PASS BUG-005: single POST /:id/cover route` | Verified |
| BUG-006 | `PASS BUG-006: fake PDF rejected with 422 and temp file cleaned` | Verified |
| BUG-007 | `PASS BUG-007: cover size limit and field-specific Multer errors` | Verified |
| BUG-008 | `PASS BUG-008: categoryService filters status_publikasi=published` | Verified |
| BUG-009 | Verified via `AppRoutes.jsx` redirect to `/login-admin` | Verified |
| BUG-010 | Startup `[SECURITY WARN]` confirmed; ephemeral secret generated | Verified |
| BUG-011 | Code implemented; live DB/FS cover ref-count test awaiting MySQL `.env` | Fixed |
| BUG-012 | `PASS BUG-012: logoutUser logs audit entry and clears cookie` | Verified |
| BUG-013 | Unused files deleted (`Test-Path` = `False`) | Verified |


---

## G. PHASE 2.2 — FINAL REMEDIATION VERIFICATION

- **Verification Script:** `verify_phase22.js` (**4/4 PASSED**, real filesystem cover tests + 5/5 JWT matrix)
- **Active Branch:** `testing` (`main` READ-ONLY)

| Check | Result |
|-------|--------|
| BUG-001 (5/5 token matrix) | `PASS`: mahasiswa=`403`, dosen=`403`, admin=`OK`, invalid=`401`, expired=`401` |
| BUG-011 (cover replace/delete ref-count & missing file) | `PASS`: unreferenced old cover deleted, shared cover preserved, missing cover handled safely, deleted journal cover removed |
| BUG-012 (`uploadCover` + `logoutUser` audit logs) | `PASS`: `unggah_cover` recorded via `RiwayatAktivitas.create`, `logoutUser` logs `role`+`id` without raw JWT/sensitive data |
| **Final Verified Count** | **13 / 13 Bugs Verified** (0 Open, 0 Pending) |
| Remaining Environment Limitation | Live MySQL database instance & `.env` files are not provisioned in the sandbox; full live DB/API E2E tests should be executed after configuring `.env` and MySQL locally. |
