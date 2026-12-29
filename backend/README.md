# Backend — REST API E-Jurnal Perpustakaan Universitas Metamedia

REST API berbasis **Node.js (20.19+) + Express 5 + Sequelize 6 + MySQL 8** untuk Sistem Informasi E-Jurnal Perpustakaan Universitas Metamedia.

Dokumentasi utama proyek: [../README.md](../README.md)

## Arsitektur & Struktur Folder

| Folder | Tanggung Jawab |
| --- | --- |
| `src/config/` | Loader `.env`, koneksi Sequelize, konfigurasi aplikasi (`app.js`), dan path penyimpanan (`storage.js`) |
| `src/models/` | Model Sequelize: `AkunAdministrator`, `Kategori`, `Jurnal`, `DokumenJurnal`, `RiwayatAktivitas`, `Mahasiswa`, `Dosen` |
| `src/routes/` | Router Express: `authRoutes`, `journalPublicRoutes`, `categoryPublicRoutes`, `adminRoutes`, `adminJournalRoutes`, `adminCategoryRoutes` |
| `src/controllers/` | Handler request/response yang memanggil service |
| `src/services/` | Logika bisnis, query parameterized, transaksi database, dan audit log |
| `src/middlewares/` | `authenticate`, `authorizeAdmin`, `upload`, `validate`, `rateLimiters`, `errorHandler`, `notFound` |
| `src/validators/` | Skema validasi input (`express-validator`) |
| `src/utils/` | Helper response, pagination, `AppError`, `asyncHandler`, `fileHelper` |
| `database/migrations/` | 8 file migration skema tabel MySQL |
| `database/seeders/` | 7 file seeder data awal (admin, mahasiswa, dosen, kategori, jurnal, dokumen, riwayat aktivitas) |
| `storage/` | `journals/` (privat, dialirkan via `/api/journals/:id/read`), `covers/` (statis di `/api/covers`), `temp/` (sementara unggahan) |

## Instalasi & Perintah

```bash
cd backend
npm install
copy .env.example .env      # sesuaikan DB_* dan JWT_SECRET

npm run db:create           # buat database
npm run db:migrate          # jalankan migration
npm run db:seed             # isi data awal
npm run dev                 # node --watch src/server.js (http://localhost:5000)
npm start                   # production
```

## Ringkasan Endpoint Utama

- **Health:** `GET /api/health`
- **Auth Admin:** `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Auth Mahasiswa & Dosen:** `POST /api/auth/mahasiswa/login`, `POST /api/auth/mahasiswa/register`, `POST /api/auth/dosen/login`, `POST /api/auth/dosen/register`, `POST /api/auth/google`, `POST /api/auth/user/logout`, `GET /api/auth/user/me`
- **Publik:** `GET /api/journals`, `GET /api/journals/search`, `GET /api/journals/:id`, `GET /api/journals/:id/read`, `GET /api/categories`
- **Admin (JWT `role: 'admin'`):** `/api/admin/dashboard`, `/api/admin/reports/journals`, `/api/admin/journals`, `/api/admin/users`, serta `POST/PUT/DELETE` pada `/api/journals` & `/api/categories`

## Konvensi Response API

```json
{ "success": true, "message": "...", "data": {}, "meta": { "page": 1, "total": 0 } }
```

## Keamanan & Penyimpanan

- JWT disimpan di cookie `httpOnly` (`ejurnal_admin_token` untuk admin, `ejurnal_user_token` untuk mahasiswa/dosen).
- Endpoint admin memvalidasi `payload.role === 'admin'`.
- Password di-hash menggunakan `bcryptjs` (tanpa build tools native di Windows).
- Konfigurasi S3 dummy tersedia di `.env.example` (`STORAGE_DRIVER`, `S3_*`); driver aktif default adalah `local`.
