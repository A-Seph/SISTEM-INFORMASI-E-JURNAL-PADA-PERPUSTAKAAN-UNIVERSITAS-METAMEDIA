/**
 * LaporanPage.jsx  —  UI-07
 * --------------------------
 * Halaman laporan koleksi jurnal. Fitur:
 *   - Filter berdasarkan kategori dan/atau tahun terbit
 *   - Tabel daftar koleksi jurnal sesuai filter
 *   - Ringkasan jumlah koleksi (total, dipublikasikan, draft)
 *   - Tombol Cetak Laporan (window.print()) dengan tampilan ramah cetak
 *     (kelas .no-print + aturan @media print pada src/styles/index.css)
 *
 * Kontrak backend:
 *   GET /api/admin/reports/journals?kategori=&tahun=
 *   → { data: { ringkasan, filter, dibuat_pada, jurnal }, meta }
 */

import { useEffect, useState } from 'react';
import { Filter, Printer, AlertCircle, BookOpen, Loader2 } from 'lucide-react';
import { ambilDataLaporan, ambilSemuaKategori } from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import { formatTanggal } from '../../utils/format';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';
import { UNIVERSITY_NAME, LIBRARY_NAME } from '../../utils/constants';

/* ------------------------------------------------------------------ */
/*  Rentang tahun untuk dropdown filter                                */
/* ------------------------------------------------------------------ */
const TAHUN_SEKARANG = new Date().getFullYear();
const OPSI_TAHUN = Array.from(
  { length: TAHUN_SEKARANG - 1990 + 1 },
  (_, i) => TAHUN_SEKARANG - i
);

/* ------------------------------------------------------------------ */
/*  Halaman                                                            */
/* ------------------------------------------------------------------ */
function LaporanPage() {
  useDocumentTitle('Laporan Koleksi Jurnal');

  const [kategori,     setKategori]     = useState([]);
  const [data,         setData]         = useState([]);
  const [ringkasan,    setRingkasan]    = useState(null);
  const [meta,         setMeta]         = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [sudahMuat,    setSudahMuat]    = useState(false);
  const [error,        setError]        = useState('');
  const [filKategori,  setFilKategori]  = useState('');
  const [filTahun,     setFilTahun]     = useState('');

  /* Muat daftar kategori untuk dropdown */
  useEffect(() => {
    ambilSemuaKategori().then(setKategori).catch(() => {});
  }, []);

  async function muatLaporan() {
    setLoading(true);
    setError('');
    try {
      const hasil = await ambilDataLaporan({
        ...(filKategori && { kategori: filKategori }),
        ...(filTahun && { tahun: filTahun }),
      });
      setData(hasil.jurnal ?? []);
      setRingkasan(hasil.ringkasan ?? null);
      setMeta(hasil.meta ?? null);
      setSudahMuat(true);
    } catch (err) {
      setError(ambilPesanError(err));
      setSudahMuat(false);
    } finally {
      setLoading(false);
    }
  }

  /* Tampilkan seluruh koleksi saat halaman pertama dibuka */
  useEffect(() => { muatLaporan(); }, []);

  function handleCetak() {
    window.print();
  }

  /* Label filter untuk header laporan */
  const labelKategori = filKategori
    ? kategori.find((k) => String(k.id) === String(filKategori))?.nama_kategori || ''
    : 'Semua Kategori';
  const labelTahun = filTahun || 'Semua Tahun';
  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  const totalData = meta?.total ?? data.length;

  return (
    <div className="space-y-6 animate-[rise_0.5s_ease-out_both]">
      {/* Judul & tombol cetak */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Laporan</p>
          <h1 className="mt-1 font-display text-2xl text-forest-950">Laporan Koleksi Jurnal</h1>
          <p className="mt-1 text-sm text-forest-600/60">
            Filter data lalu klik "Cetak Laporan" untuk mencetak atau menyimpan sebagai PDF.
          </p>
        </div>
        {sudahMuat && data.length > 0 && (
          <button
            type="button"
            onClick={handleCetak}
            className="btn btn-primary flex items-center gap-2"
          >
            <Printer className="size-4" aria-hidden="true" />
            Cetak Laporan
          </button>
        )}
      </div>

      {/* Panel filter */}
      <div className="no-print rounded-2xl border border-forest-900/8 bg-white/80 p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-4 text-forest-500" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-forest-900">Filter Laporan</h2>
          <span className="ml-auto text-xs text-forest-600/50">Halaman awal menampilkan seluruh koleksi</span>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="min-w-44 flex-1">
            <label htmlFor="fil-kategori" className="label-field">Kategori</label>
            <select id="fil-kategori" value={filKategori}
              onChange={(e) => setFilKategori(e.target.value)} className="field mt-1">
              <option value="">Semua Kategori</option>
              {kategori.map((k) => (
                <option key={k.id} value={k.id}>{k.nama_kategori}</option>
              ))}
            </select>
          </div>
          <div className="min-w-44 flex-1">
            <label htmlFor="fil-tahun" className="label-field">Tahun Terbit</label>
            <select id="fil-tahun" value={filTahun}
              onChange={(e) => setFilTahun(e.target.value)} className="field mt-1">
              <option value="">Semua Tahun</option>
              {OPSI_TAHUN.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" onClick={muatLaporan} disabled={loading}
              className="btn btn-primary flex items-center gap-2 disabled:opacity-60">
              {loading ? (
                <><Loader2 className="size-4 animate-spin" /> Memuat…</>
              ) : 'Tampilkan Data'}
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="no-print flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="no-print py-16"><Spinner label="Memuat data laporan…" /></div>
      )}

      {/* Area laporan */}
      {!loading && sudahMuat && (
        <div id="area-laporan" className="overflow-hidden rounded-2xl border border-forest-900/8 bg-white shadow-sm">
          {/* Header laporan (ikut tercetak) */}
          <div className="laporan-header border-b-2 border-forest-900/15 px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-brass-700">
                  {UNIVERSITY_NAME}
                </p>
                <h2 className="mt-1 font-display text-xl text-forest-950">
                  Laporan Koleksi E-Jurnal
                </h2>
                <p className="mt-0.5 text-sm text-forest-600">{LIBRARY_NAME}</p>
              </div>
              <div className="shrink-0 text-right text-xs text-forest-600/60">
                <p>Dicetak: {tanggalCetak}</p>
                <p className="mt-0.5">Total koleksi: {totalData} jurnal</p>
              </div>
            </div>

            {/* Rincian filter & ringkasan */}
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-forest-600/75">
              <span>Kategori: <strong className="text-forest-800">{labelKategori}</strong></span>
              <span>Tahun: <strong className="text-forest-800">{labelTahun}</strong></span>
              {ringkasan && (
                <>
                  <span>Dipublikasikan: <strong className="text-forest-800">{ringkasan.published ?? 0}</strong></span>
                  <span>Draft: <strong className="text-forest-800">{ringkasan.draft ?? 0}</strong></span>
                </>
              )}
            </div>
          </div>

          {/* Tabel laporan */}
          {data.length === 0 ? (
            <div className="px-6 py-10">
              <EmptyState
                judul="Tidak ada data"
                deskripsi="Tidak ada jurnal yang sesuai dengan filter yang dipilih."
                ikon={BookOpen}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-forest-900/8 bg-forest-50/80">
                    <th className="w-10 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">No.</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Judul Jurnal</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Penulis</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Kategori</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Tahun</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Penerbit</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-900/5">
                  {data.map((j, idx) => (
                    <tr key={j.id} className="transition hover:bg-forest-50/30">
                      <td className="px-3 py-3 text-xs text-forest-500">{idx + 1}</td>
                      <td className="px-3 py-3">
                        <p className="line-clamp-2 font-medium text-forest-900">{j.judul}</p>
                      </td>
                      <td className="px-3 py-3 text-forest-700">{j.penulis}</td>
                      <td className="px-3 py-3 text-forest-600">{j.kategori?.nama_kategori || '—'}</td>
                      <td className="px-3 py-3 text-forest-700">{j.tahun_terbit}</td>
                      <td className="px-3 py-3 text-forest-600">{j.penerbit || '—'}</td>
                      <td className="px-3 py-3">
                        {j.status_publikasi === 'published' ? (
                          <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[0.65rem] font-semibold text-emerald-700">
                            Dipublikasikan
                          </span>
                        ) : (
                          <span className="inline-block rounded-full bg-parchment-200 px-2 py-0.5 text-[0.65rem] font-semibold text-forest-600">
                            Draft
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-forest-900/10 bg-forest-50/40">
                    <td colSpan={7} className="px-3 py-3 text-right text-xs text-forest-600/60">
                      Total ditampilkan: <strong className="text-forest-800">{data.length} jurnal</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {/* Footer cetak */}
          <div className="hidden px-6 py-4 text-[0.65rem] text-forest-600/50 print:block">
            Laporan dihasilkan oleh Sistem Informasi E-Jurnal {formatTanggal(new Date(), 'd MMMM yyyy, HH:mm')} WIB.
          </div>
        </div>
      )}
    </div>
  );
}

export default LaporanPage;