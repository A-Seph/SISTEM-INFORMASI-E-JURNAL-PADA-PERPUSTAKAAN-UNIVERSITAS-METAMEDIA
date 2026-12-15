# Frontend — React E-Jurnal Perpustakaan Universitas Metamedia

Antarmuka publik (Tahap 4) untuk dosen dan mahasiswa: beranda, katalog + filter,
detail jurnal, dan pembaca jurnal online. Area administrator belum termasuk pada tahap ini.

## Halaman

| Rute | Halaman | Sumber folder |
| --- | --- | --- |
| `/` | Beranda + sorotan koleksi + panduan membaca | `src/pages/public/HomePage.jsx` |
| `/katalog` | Katalog jurnal, pencarian, filter kategori & tahun, pagination | `src/pages/public/KatalogPage.jsx` |
| `/jurnal/:id` | Detail jurnal: abstrak, metadata, ketersediaan akses | `src/pages/public/DetailJurnalPage.jsx` |
| `/jurnal/:id/baca` | Pembaca PDF online (pdf.js, canvas) | `src/pages/public/BacaJurnalPage.jsx` |
| `/login` | Penanda halaman login administrator (tahap berikutnya) | `src/pages/auth/LoginAdminPage.jsx` |

## Komponen utama

| Komponen | Fungsi |
| --- | --- |
| `components/journal/PdfViewer.jsx` | Mengambil PDF dari `GET /api/journals/:id/read`, merender ke `<canvas>` dengan pdf.js, kontrol halaman & zoom, tanpa toolbar/aksi unduh |
| `components/journal/JournalCard.jsx` | Kartu katalog (kategori, judul, penulis, tahun, kata kunci) |
| `components/journal/JournalFilter.jsx` | Filter kategori dan tahun (nilai tersimpan di query string) |
| `components/journal/SearchBar.jsx` | Kolom pencarian dengan debounce di halaman katalog |
| `components/common/*` | Navbar, footer, pagination, empty/error state, spinner, breadcrumb |

## Perintah

```bash
npm run dev       # Vite dev server (http://localhost:5173)
npm run build     # build produksi ke dist/
npm run preview   # pratinjau hasil build
```

## Catatan

- Tailwind v4 tidak memakai `tailwind.config.js`; tema (warna, font, shadow) didefinisikan
  lewat `@theme` di `src/styles/index.css`.
- Semua request API memakai `VITE_API_BASE_URL` (default `/api` sehingga memakai proxy Vite).
  Development meneruskan `/api` ke `VITE_API_PROXY_TARGET` (default `http://localhost:5000`).
- Tidak ada tombol, tautan, maupun atribut `download` di seluruh antarmuka. Dokumen dibaca
  melalui penampil PDF kustom agar toolbar unduh bawaan peramban tidak muncul.
- Pembaca jurnal dimuat secara *lazy* (`React.lazy`) agar bundel halaman katalog tetap ringan.
