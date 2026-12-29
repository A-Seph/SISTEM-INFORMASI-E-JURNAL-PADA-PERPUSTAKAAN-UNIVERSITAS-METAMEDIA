# Sistem Informasi E-Jurnal Perpustakaan Universitas Metamedia

Aplikasi web full stack untuk katalog dan pembacaan e-jurnal perpustakaan: dosen & mahasiswa dapat
mencari, memfilter, melihat detail, dan membaca jurnal secara online **tanpa login**; administrator
mengelola jurnal, kategori, dokumen, akun admin, serta laporan koleksi.

> **Status: TAHAP 4 — Antarmuka Publik.**
> Tahap 1 (kerangka proyek), Tahap 2 (database MySQL + Sequelize), dan Tahap 3 (REST API Express)
> sudah selesai. Tahap 4 menambahkan antarmuka publik untuk dosen & mahasiswa: beranda, katalog
> dengan pencarian/filter/pagination, detail jurnal, dan pembaca jurnal online berbasis canvas.
> Antarmuka administrator (login, dashboard, pengelolaan data, laporan) dikerjakan pada tahap berikutnya.

---

## 1. Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| Frontend | React 19 (JavaScript), Vite 8, Tailwind CSS v4, React Router 7, Axios |
| Backend | Node.js 20+, Express 5, Sequelize 6, mysql2, CORS |
| Database | MySQL 8 |
| Autentikasi | JWT di cookie `httpOnly` + `bcryptjs` untuk hashing password |
| Dokumen | Disimpan di disk server (`backend/storage`), dialirkan lewat endpoint backend yang memeriksa status publikasi jurnal |

---

## 2. Struktur Folder

```text
tugas_akhir PTL/
├─ backend/
│  ├─ src/
│  │  ├─ config/          # loader .env, koneksi Sequelize, konstanta aplikasi
│  │  ├─ controllers/     # menerima request, memanggil service, menyusun response
│  │  ├─ middlewares/     # auth JWT, guard admin, upload multer, validasi, error handler
│  │  ├─ models/          # definisi model Sequelize + asosiasi antar tabel
│  │  ├─ routes/          # pemetaan endpoint REST /api/...
│  │  ├─ services/        # logika bisnis, query, transaksi database
│  │  ├─ validators/      # skema validasi input (express-validator)
│  │  └─ utils/           # helper: response standar, pagination, slug, file storage
│  ├─ database/
│  │  ├─ migrations/      # skema tabel (Sequelize CLI)
│  │  └─ seeders/         # data awal: akun admin, kategori contoh
│  ├─ storage/            # PRIVATE — tidak di-serve sebagai static file
│  │  ├─ journals/        # berkas PDF jurnal
│  │  ├─ covers/          # gambar sampul jurnal
│  │  └─ temp/            # penampungan sementara saat upload
│  ├─ tests/              # pengujian API (Postman/manual, otomatis menyusul)
│  ├─ logs/               # log aplikasi (tidak di-commit)
│  ├─ docs/               # ERD, koleksi Postman, dokumentasi pendukung
│  ├─ .env.example
│  └─ package.json
│
├─ frontend/
│  ├─ public/             # aset statis publik (favicon, logo)
│  ├─ src/
│  │  ├─ assets/          # images/ dan icons/ yang diimpor komponen
│  │  ├─ components/
│  │  │  ├─ common/       # Navbar, Footer, Button, Input, Modal, Pagination, EmptyState
│  │  │  ├─ journal/      # JournalCard, JournalFilter, JournalMeta, PdfReader
│  │  │  └─ admin/        # Sidebar, StatCard, DataTable, FormJurnal
│  │  ├─ config/          # firebase.js (konfigurasi Firebase Auth / Google OAuth)
│  │  ├─ context/         # AuthContext (sesi admin & pengguna), ToastContext
│  │  ├─ hooks/           # useDebounce, useFetch, usePagination
│  │  ├─ layouts/         # PublicLayout, AdminLayout, AuthLayout
│  │  ├─ pages/
│  │  │  ├─ public/       # Home, Katalog, DetailJurnal, BacaJurnal
│  │  │  ├─ auth/         # LoginPage, RegisterPage, LoginAdminPage
│  │  │  └─ admin/        # Dashboard, KelolaJurnal, KelolaKategori, KelolaPengguna, KelolaPenulis, AktivitasPage, Laporan, Pengaturan
│  │  ├─ routes/          # definisi router + ProtectedRoute (guard admin)
│  │  ├─ services/        # instance Axios + modul pemanggil API per resource
│  │  ├─ styles/          # entry Tailwind (index.css)
│  │  └─ utils/           # formatter tanggal, helper query string, konstanta
│  ├─ vite.config.js      # plugin React + Tailwind v4 + proxy /api ke backend
│  ├─ .env.example
│  └─ package.json
│
├─ .gitignore
└─ README.md
```

Folder kosong diberi penanda `.gitkeep` agar strukturnya tetap tersimpan di Git.

---

## 3. Dependency

### Backend (`backend/package.json`)

| Paket | Fungsi |
| --- | --- |
| `express` | Framework HTTP dan routing REST API |
| `mysql2` | Driver MySQL untuk Sequelize (mendukung promise) |
| `sequelize` | ORM, relasi antar tabel, migration & seeder |
| `cors` | Mengizinkan akses dari origin frontend (Vite) |
| `dotenv` | Memuat konfigurasi dari `.env` |
| `bcryptjs` | Hashing password admin (tanpa kompilasi native, aman di Windows) |
| `jsonwebtoken` | Token sesi login administrator |
| `cookie-parser` | Membaca token dari cookie `httpOnly` |
| `express-validator` | Validasi dan sanitasi input request |
| `multer` | Unggah berkas PDF jurnal dan gambar sampul |
| `helmet` | Header keamanan HTTP |
| `compression` | Kompresi response (membantu target muat <= 3 detik) |
| `morgan` | Log request untuk pengembangan |
| `express-rate-limit` | Pembatasan request, terutama endpoint login |

Dev: `sequelize-cli` (migration/seeder). Reload server memakai `node --watch` bawaan Node.js,
sehingga tidak perlu `nodemon`.

### Frontend (`frontend/package.json`)

| Paket | Fungsi |
| --- | --- |
| `react`, `react-dom` | Library UI |
| `react-router-dom` | Routing halaman publik & admin |
| `axios` | Klien HTTP ke REST API |
| `lucide-react` | Ikon antarmuka |
| `react-hook-form` | Pengelolaan form admin (validasi & state) |
| `date-fns` | Format tanggal terbit/unggah |
| `recharts` | Grafik statistik pada dashboard admin |
| `pdfjs-dist` | Penampil PDF kustom (membaca online tanpa toolbar unduh bawaan browser) |
| `tailwindcss`, `@tailwindcss/vite` | Styling utility-first (Tailwind v4 via plugin Vite) |
| `vite`, `@vitejs/plugin-react` | Dev server, build, dan Fast Refresh |

---

## 4. Instalasi

```bash
# Backend
cd backend
npm install
copy .env.example .env      # Windows (Linux/macOS: cp .env.example .env)

# Frontend
cd frontend
npm install
copy .env.example .env
```

Dependency sudah terpasang (`node_modules` dan `package-lock.json` tersedia di masing-masing folder).

> Backend dan frontend sudah dapat dijalankan: `npm run dev` di masing-masing folder.
> Frontend memakai proxy Vite sehingga `/api` diteruskan ke `http://localhost:5000`.

---

## 5. Aturan Desain yang Dikunci Sejak Awal

1. **Tidak ada fitur unduh jurnal.** Tidak ada tombol, tautan, maupun endpoint `/download` untuk
   dosen/mahasiswa. PDF dialirkan inline (`Content-Disposition: inline`) dan dirender penampil
   kustom, bukan tautan berkas langsung.
2. **`backend/storage` bersifat privat.** Express tidak memakai `express.static` untuk folder ini.
   Setiap permintaan berkas melewati controller yang memeriksa hak akses dan status publikasi jurnal.
3. **Akses publik tanpa login** hanya untuk jurnal berstatus *dipublikasikan*.
4. **Seluruh endpoint pengelolaan** (`/api/admin/...`) dilindungi middleware JWT + peran administrator.
5. **Password tidak pernah disimpan/dikirim sebagai teks biasa**; hash `bcrypt` dan token `httpOnly`.
6. **Query melalui Sequelize** (parameterized) untuk mencegah SQL injection; input disaring validator.
7. **Pemisahan lapisan**: route → controller → service → model. Frontend hanya berkomunikasi lewat REST API.

---

## 6. Rencana Tahap

| Tahap | Cakupan |
| --- | --- |
| 1 ✅ | Struktur folder, dependency, `package.json`, `.env.example` |
| 2 ✅ | Perancangan database: ERD, migration, seeder admin awal |
| 3 ✅ | Backend: konfigurasi, model, REST API publik & admin, middleware keamanan, penyajian dokumen |
| 4 ✅ | Frontend publik: layout, beranda, katalog + filter, detail, pembaca jurnal |
| 5 | Frontend admin: login, dashboard, CRUD jurnal/kategori/dokumen/akun, laporan & cetak |
| 6 | Integrasi, pengujian (fungsional & NFR), dokumentasi |

---

## 7. Dokumentasi QA

- [QA_BUG_INVENTORY_PHASE1.md](./QA_BUG_INVENTORY_PHASE1.md) — Inventaris lengkap 13 bug hasil audit Phase 1 (branch `testing`).

---

## 8. Riwayat Pembaruan (Changelog)

### A. Audit QA & Perbaikan Keamanan / Bug (`testing` → Phase 1–2.2)
- **BUG-001 (P0):** Menutup celah *cross-role privilege escalation* dengan menambahkan klaim `role: 'admin'` pada JWT administrator dan memvalidasi `payload.role === 'admin'` di `authenticate.js`.
- **BUG-002 (P1):** Mencegah kebocoran `password_hash` pada API pembuatan akun admin (`AkunAdministrator.prototype.toJSON()` + `SAFE_ATTRIBUTES`).
- **BUG-003 (P1):** Mengubah penggantian dokumen (`mode=ganti`) menjadi transaksional (`sequelize.transaction()`) agar dokumen lama aman jika terjadi kegagalan insert.
- **BUG-004 (P1) & BUG-009 (P2):** Menyelaraskan akses rute publik tanpa login serta memperbaiki redirect `/admin/*` ke `/login-admin`.
- **BUG-005 (P2):** Menghapus duplikasi route `POST /api/journals/:id/cover`.
- **BUG-006 (P2):** Memperketat validasi PDF (menghapus `application/octet-stream` dan menambahkan pengecekan *magic bytes* `%PDF-`).
- **BUG-007 (P2):** Menyelaraskan batas ukuran cover dengan `MAX_COVER_SIZE_MB` dan memperbaiki pesan error Multer per field.
- **BUG-008 (P2):** Memfilter agregasi jumlah jurnal kategori publik hanya untuk status `published`.
- **BUG-010 (P3):** Menghapus *hardcoded fallback* `JWT_SECRET` di `config/app.js`.
- **BUG-011 (P3):** Membersihkan berkas cover lama/yatim saat ganti cover atau hapus jurnal (hanya jika tidak dipakai record lain).
- **BUG-012 (P3):** Menambahkan audit logging pada `uploadCover` dan `logoutUser`.
- **BUG-013 (P4):** Menghapus file halaman admin yang tidak terpakai (`KelolaAkunPage.jsx`, `KelolaDokumenPage.jsx`).

### B. Perbaikan & Fitur Admin ([`fix/admin` (PR #1)](https://github.com/A-Seph/SISTEM-INFORMASI-E-JURNAL-PADA-PERPUSTAKAAN-UNIVERSITAS-METAMEDIA/pull/1), [`feat/admin` (branch)](https://github.com/A-Seph/SISTEM-INFORMASI-E-JURNAL-PADA-PERPUSTAKAAN-UNIVERSITAS-METAMEDIA/tree/feat/admin))
- **Sidebar & Layout:** Memindahkan tombol ciutkan sidebar ke header (ikon `PanelLeft`), mengelompokkan menu per kategori (**Menu**, **Koleksi**, **Sistem**), memindahkan dropdown profil administrator ke footer sidebar, merapatkan spacing, dan menyembunyikan scrollbar putih bawaan.
- **Mobile Responsiveness:** Memperbaiki horizontal overflow di mobile dan menambahkan `min-w-0` + scroll horizontal pada tabel **Jurnal Baru Ditambahkan**.
- **Aktivitas Terbaru:** Menambahkan halaman dan menu `/admin/aktivitas` lengkap dengan pencarian aktivitas.
- **Kelola Penulis:** Menambahkan filter **Bidang Keilmuan**, **Sort By** (Jurnal Terbanyak/Tersedikit, Nama A–Z/Z–A), dan pagination (10 item/halaman).
- **Kelola Jurnal & Kelola Pengguna:** Menambahkan pagination (10 item/halaman).
- **Ikon Sidebar:** Mengganti ikon generik menjadi `History`, `Folder`, dan `BookUser`.
- **Pengaturan:** Menambahkan **drag & drop upload** untuk **Logo Perpustakaan**.
- **Laporan (`/admin/laporan`):** Menambahkan filter jenis laporan (**Semua Koleksi**, **Per Penulis / Dosen**, **Per Kategori**, **Per Status**), **Kop Surat resmi Universitas Metamedia**, format **A4 Landscape**, blok tanda tangan Kepala Perpustakaan, serta fitur **auto-download PDF** sekali klik (`jspdf` + `jspdf-autotable`).

### C. Autentikasi, Registrasi & Firebase OAuth ([`feat/register` (branch)](https://github.com/A-Seph/SISTEM-INFORMASI-E-JURNAL-PADA-PERPUSTAKAAN-UNIVERSITAS-METAMEDIA/tree/feat/register))
- **Setup Firebase Google OAuth:**
  1. Buka [Firebase Console](https://console.firebase.google.com/) → buat/buka proyek `ejurnal-metamedia`.
  2. Daftarkan Web App (`ejurnal-web`) lalu isi `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, dan `VITE_FIREBASE_APP_ID` pada `frontend/.env` (lihat `frontend/.env.example`).
  3. Aktifkan **Build → Authentication → Sign-in method → Google → Enable → Save**.
  4. Konfigurasi client berada di `frontend/src/config/firebase.js` dan menggunakan `signInWithPopup` untuk tombol **Lanjutkan dengan Google**.
- **Backend Registrasi & OAuth:** Menambahkan `POST /api/auth/mahasiswa/register`, `POST /api/auth/dosen/register`, dan `POST /api/auth/google` (login/registrasi otomatis 1 klik mengikuti peran `mahasiswa` / `dosen`).
- **Frontend `/register` & Firebase Google OAuth:** Mendaftarkan Web App Firebase `ejurnal-web`, mengaktifkan Google Sign-In di Firebase Authentication, dan mengintegrasikan `signInWithPopup`.
- **Shared `AuthLayout` & `GoogleSignInButton`:** Desain **full-bleed split-screen** konsisten pada `/login` dan `/register`, pill switch **Daftar | Masuk**, dimensi panel identik (`lg:h-dvh`), toggle lihat/sembunyikan kata sandi, navigasi 2 arah ke `/login`, `/register`, dan `/login-admin`, serta perbaikan scrollbar vertikal dan autofill email admin pada input NIM.
- **Konfigurasi:** Menambahkan variabel dummy `VITE_FIREBASE_*` pada `frontend/.env.example`.

### D. Rencana Lanjutan (`feat/s3-storage`)
- Konfigurasi dummy S3 (`STORAGE_DRIVER`, `S3_*`) disiapkan di `backend/.env.example` untuk migrasi penyimpanan PDF & cover ke Object Storage.


---

## 9. Diagram Arsitektur & Alur Sistem (Mermaid)

### 9.1 Arsitektur Sistem

Gambaran hubungan antara frontend React, backend Express REST API, database MySQL, penyimpanan berkas lokal, dan Firebase Authentication.

```mermaid
flowchart LR
    User["Pengguna (Mahasiswa / Dosen / Admin)"] --> FE["Frontend (React 19 + Vite)"]
    FE -->|"REST API (/api/*)"| BE["Backend (Express 5)"]
    FE -->|"Google Sign-In Popup"| FB["Firebase Authentication"]
    BE -->|"Sequelize ORM"| DB[("MySQL 8")]
    BE -->|"PDF & Cover"| ST["Local Storage (backend/storage/)"]
```

### 9.2 Alur Autentikasi & Registrasi (Manual & Google OAuth)

Alur login dan registrasi menggunakan kredensial lokal maupun Google Sign-In melalui Firebase.

```mermaid
flowchart TD
    A(["Mulai"]) --> B{"Pilih Metode"}
    B -->|"Form Manual"| C["Input NIM / Username / Email & Password"]
    C --> D["POST /api/auth/*/login atau /register"]
    D --> E{"Validasi Backend"}
    E -->|"Valid"| F["Set Cookie JWT httpOnly"]
    E -->|"Tidak Valid"| G["Tampilkan Pesan Error"]
    G --> C
    B -->|"Google OAuth"| H["Firebase signInWithPopup"]
    H --> I["POST /api/auth/google (email, nama, role)"]
    I --> J["Cari / Buat Akun di MySQL"]
    J --> F
    F --> K["Redirect & Muat Sesi /api/auth/user/me"]
```

### 9.3 Database Entity Relationship Diagram (ERD)

Relasi tabel utama pada database MySQL sesuai model di `backend/src/models/`.

```mermaid
erDiagram
    KATEGORI ||--o{ JURNAL : "kategori_id"
    JURNAL ||--o{ DOKUMEN_JURNAL : "jurnal_id"
    AKUN_ADMINISTRATOR ||--o{ RIWAYAT_AKTIVITAS : "akun_id"

    KATEGORI {
        int id PK
        string nama_kategori
        string deskripsi
    }
    JURNAL {
        int id PK
        string judul
        string penulis
        int tahun_terbit
        int kategori_id FK
        string status_publikasi
        string cover_path
    }
    DOKUMEN_JURNAL {
        int id PK
        int jurnal_id FK
        string nama_file
        string lokasi_file
        string status_akses
    }
    AKUN_ADMINISTRATOR {
        int id PK
        string nama
        string email
        string status
    }
    RIWAYAT_AKTIVITAS {
        int id PK
        int akun_id FK
        string tindakan
        string keterangan
    }
    MAHASISWA {
        int id PK
        string nim
        string nama
        string prodi
        string status
    }
    DOSEN {
        int id PK
        string nidn
        string username
        string email
        string status
    }
```

### 9.4 Git Branch Workflow

Alur kerja branch kolaboratif yang digunakan pada repository ini.

```mermaid
flowchart LR
    Main["main (produksi / stabil)"] --> Fix["fix/admin"]
    Main --> FeatAdmin["feat/admin"]
    Main --> FeatReg["feat/register"]
    Main --> FeatS3["feat/s3-storage"]
    Fix -->|"Pull Request"| Main
    FeatAdmin -->|"Pull Request"| Main
    FeatReg -->|"Pull Request"| Main
    FeatS3 -->|"Pull Request"| Main
```

---

## 10. Aturan Dokumentasi untuk AI Agent Berikutnya

1. Selalu periksa `README.md`, `backend/README.md`, dan `frontend/README.md` sebelum membuat dokumen baru.
2. Jangan menduplikasi informasi global; arahkan README subfolder ke dokumentasi utama.
3. **Wajib perbarui diagram Mermaid** jika perubahan kode mengubah alur sistem, arsitektur, endpoint API, atau relasi tabel database.
4. Jangan menulis secret, API key, atau kredensial asli di dalam dokumentasi.
5. Pastikan setiap instruksi dan link internal sesuai implementasi aktual sebelum menyatakan selesai.
