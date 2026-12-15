# Backend — REST API E-Jurnal Perpustakaan Universitas Metamedia

Kerangka proyek Tahap 1. **Belum ada kode aplikasi** (`src/server.js`, model, dan route dibuat pada Tahap 2–3).

## Tanggung jawab folder

| Folder | Isi |
| --- | --- |
| `src/config/` | Pembacaan `.env`, instance Sequelize, konstanta (pagination, path storage) |
| `src/models/` | Model Sequelize: Admin, Journal, Category, JournalFile (+ asosiasi) |
| `src/routes/` | Router Express, mis. `public/journals`, `admin/journals`, `auth` |
| `src/controllers/` | Handler request/response, memanggil service |
| `src/services/` | Logika bisnis, pencarian/filter, transaksi database |
| `src/middlewares/` | `authenticate`, `authorizeAdmin`, `upload`, `validate`, `errorHandler`, `notFound` |
| `src/validators/` | Aturan validasi input per endpoint |
| `src/utils/` | Response envelope, pagination helper, slug generator, file helper |
| `database/migrations/` | Skema tabel |
| `database/seeders/` | Data awal (admin default, kategori) |
| `storage/` | Berkas privat: `journals/`, `covers/`, `temp/` — **jangan** di-serve statis |
| `docs/` | ERD, koleksi Postman, catatan pengujian |
| `tests/` | Pengujian endpoint |

## Perintah

```bash
npm run dev              # node --watch src/server.js
npm start                # production
npm run db:migrate       # jalankan migration
npm run db:seed          # isi data awal
```

## Konvensi response API (disepakati Tahap 3)

```json
{ "success": true, "message": "...", "data": {}, "meta": { "page": 1, "total": 0 } }
```

## Catatan versi

- Express 5: error pada handler async otomatis diteruskan ke error middleware.
- `bcryptjs` dipilih agar tidak memerlukan build tools native di Windows.
- Reload development memakai `node --watch` (Node 20.19+), tanpa `nodemon`.
- Dokumen jurnal hanya disajikan melalui endpoint yang memeriksa status publikasi; tidak ada endpoint unduh.
