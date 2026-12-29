# Frontend — React E-Jurnal Perpustakaan Universitas Metamedia

Antarmuka web berbasis **React 19 + Vite 8 + Tailwind CSS v4 + React Router 7** untuk katalog publik, autentikasi (manual & Firebase Google OAuth), dan panel administrator.

Dokumentasi utama proyek: [../README.md](../README.md)

## Rute Halaman

| Rute | Halaman | Sumber File |
| --- | --- | --- |
| `/` | Beranda | `src/pages/public/HomePage.jsx` |
| `/katalog` | Katalog jurnal, pencarian, filter kategori/tahun, pagination | `src/pages/public/KatalogPage.jsx` |
| `/jurnal/:id` | Detail jurnal | `src/pages/public/DetailJurnalPage.jsx` |
| `/jurnal/:id/baca` | Pembaca PDF online (`pdfjs-dist`, lazy-loaded) | `src/pages/public/BacaJurnalPage.jsx` |
| `/login` | Login Mahasiswa & Dosen (+ Google OAuth) | `src/pages/auth/LoginPage.jsx` |
| `/register` | Registrasi Mahasiswa & Dosen (+ Google OAuth) | `src/pages/auth/RegisterPage.jsx` |
| `/login-admin` | Login Administrator | `src/pages/auth/LoginAdminPage.jsx` |
| `/admin/dashboard` | Dashboard admin & grafik | `src/pages/admin/DashboardPage.jsx` |
| `/admin/jurnal` | Kelola Jurnal (CRUD + pagination) | `src/pages/admin/KelolaJurnalPage.jsx` |
| `/admin/kategori` | Kelola Kategori | `src/pages/admin/KelolaKategoriPage.jsx` |
| `/admin/penulis` | Kelola Penulis (filter bidang, sort by, pagination) | `src/pages/admin/KelolaPenulisPage.jsx` |
| `/admin/pengguna` | Kelola Pengguna (pagination) | `src/pages/admin/KelolaPenggunaPage.jsx` |
| `/admin/aktivitas` | Aktivitas Terbaru (pencarian riwayat) | `src/pages/admin/AktivitasPage.jsx` |
| `/admin/laporan` | Laporan koleksi, Kop Surat, cetak A4 landscape & unduh PDF (`jspdf`) | `src/pages/admin/LaporanPage.jsx` |
| `/admin/pengaturan` | Pengaturan perpustakaan (drag & drop logo) & profil | `src/pages/admin/PengaturanPage.jsx` |

## Instalasi & Perintah

```bash
cd frontend
npm install
copy .env.example .env      # isi VITE_FIREBASE_* jika menggunakan Google OAuth

npm run dev                 # Vite dev server (http://localhost:5173)
npm run build               # build produksi ke dist/
npm run preview             # pratinjau hasil build
```

## Environment Variables (`frontend/.env`)

- `VITE_APP_NAME` — Nama aplikasi di antarmuka.
- `VITE_API_BASE_URL` — Basis URL REST API (default `http://localhost:5000/api`).
- `VITE_API_PROXY_TARGET` — Target proxy Vite `/api` saat development.
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` — Konfigurasi Web App Firebase untuk tombol **Lanjutkan dengan Google**.

## Catatan Teknis

- **Shared Auth Layout:** `src/layouts/AuthLayout.jsx` dan `src/components/auth/GoogleSignInButton.jsx` dipakai bersama oleh `/login` dan `/register`.
- **Tailwind CSS v4:** Tema didefinisikan melalui `@theme` di `src/styles/index.css` (tanpa `tailwind.config.js`).
- **Ekspor PDF Laporan:** Menggunakan `jspdf` dan `jspdf-autotable` untuk auto-download PDF A4 landscape.
