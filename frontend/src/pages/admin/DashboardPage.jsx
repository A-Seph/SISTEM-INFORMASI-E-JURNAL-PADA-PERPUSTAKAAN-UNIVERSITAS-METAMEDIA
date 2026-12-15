/**
 * DashboardPage.jsx  —  UI-04
 * ----------------------------
 * Dashboard Administrator.
 *
 * Konten:
 *   - Header: judul + subjudul
 *   - 3 kartu statistik (Total Jurnal, Kategori, Dokumen)
 *   - Grid 2 kolom (65/35):
 *       Kiri  → tabel Jurnal Terbaru (maks 5 baris)
 *       Kanan → timeline Aktivitas Terbaru
 *
 * Data dari: GET /api/admin/dashboard
 *   Response: { statistik, jurnal_terbaru, aktivitas_terbaru }
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  FolderOpen,
  FileText,
  AlertCircle,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { ambilRingkasanDashboard } from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import { formatTanggal } from '../../utils/format';
import useDocumentTitle from '../../hooks/useDocumentTitle';

/* ------------------------------------------------------------------ */
/*  Kartu Statistik                                                    */
/* ------------------------------------------------------------------ */
function KartuStat({ label, nilai, Ikon, warnaBg, warnaIkon }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <span
        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${warnaBg}`}
      >
        <Ikon className={`size-6 ${warnaIkon}`} aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-bold text-[#0F2D59]">
          {nilai !== null && nilai !== undefined
            ? Number(nilai).toLocaleString('id-ID')
            : '—'}
        </p>
        <p className="mt-0.5 text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Badge Status Jurnal                                                */
/* ------------------------------------------------------------------ */
function BadgeStatus({ status }) {
  if (status === 'published') {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        Publik
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
      Draft
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Dot warna aktivitas                                                */
/* ------------------------------------------------------------------ */
function dotAktivitas(tindakan = '') {
  if (tindakan.startsWith('tambah'))  return 'bg-emerald-500';
  if (tindakan.startsWith('upload'))  return 'bg-blue-500';
  if (tindakan.startsWith('ubah'))    return 'bg-orange-400';
  if (tindakan.startsWith('hapus'))   return 'bg-red-500';
  return 'bg-slate-400';
}

function formatWaktuAktivitas(waktu) {
  if (!waktu) return '';
  try {
    const tgl = new Date(waktu);
    const hari = new Date();
    const selisihHari = Math.floor((hari - tgl) / 86400000);
    const jam  = tgl.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    if (selisihHari === 0) return `Hari ini, ${jam}`;
    if (selisihHari === 1) return `Kemarin, ${jam}`;
    return formatTanggal(waktu, 'd MMM yyyy') + `, ${jam}`;
  } catch {
    return String(waktu);
  }
}

/* ------------------------------------------------------------------ */
/*  Skeleton loading                                                   */
/* ------------------------------------------------------------------ */
function SkeletonBar({ w = 'w-full', h = 'h-4' }) {
  return <div className={`${w} ${h} animate-pulse rounded-lg bg-slate-200`} />;
}

function SkeletonKartu() {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <div className="size-12 animate-pulse rounded-xl bg-slate-200" />
      <div className="flex-1 space-y-2">
        <SkeletonBar w="w-16" h="h-6" />
        <SkeletonBar w="w-24" h="h-3" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Halaman Dashboard                                                  */
/* ------------------------------------------------------------------ */
function DashboardPage() {
  useDocumentTitle('Dashboard — Admin');

  const [ringkasan, setRingkasan] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  async function muatData() {
    setLoading(true);
    setError('');
    try {
      const hasil = await ambilRingkasanDashboard();
      setRingkasan(hasil);
    } catch (err) {
      setError(ambilPesanError(err, 'Gagal memuat data dashboard.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { muatData(); }, []);

  const stat          = ringkasan?.statistik       ?? {};
  const jurnalTerbaru = ringkasan?.jurnal_terbaru  ?? [];
  const aktivitas     = ringkasan?.aktivitas_terbaru ?? [];

  return (
    <div className="space-y-6">

      {/* ============================================================ */}
      {/*  Header halaman                                              */}
      {/* ============================================================ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2D59]">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500">Ringkasan data sistem E-Jurnal</p>
        </div>
        <button
          type="button"
          onClick={muatData}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Perbarui
        </button>
      </div>

      {/* Error global */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
          <button
            type="button"
            onClick={muatData}
            className="ml-auto text-xs font-semibold underline-offset-2 hover:underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/*  3 Kartu Statistik                                           */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {loading ? (
          <>
            <SkeletonKartu />
            <SkeletonKartu />
            <SkeletonKartu />
          </>
        ) : (
          <>
            <KartuStat
              label="Total Jurnal"
              nilai={stat.total_jurnal}
              Ikon={BookOpen}
              warnaBg="bg-blue-50"
              warnaIkon="text-blue-500"
            />
            <KartuStat
              label="Kategori"
              nilai={stat.total_kategori}
              Ikon={FolderOpen}
              warnaBg="bg-violet-50"
              warnaIkon="text-violet-500"
            />
            <KartuStat
              label="Dokumen"
              nilai={stat.total_dokumen}
              Ikon={FileText}
              warnaBg="bg-sky-50"
              warnaIkon="text-sky-500"
            />
          </>
        )}
      </div>

      {/* ============================================================ */}
      {/*  Grid 2 kolom: Jurnal Terbaru (kiri) + Aktivitas (kanan)    */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[65fr_35fr]">

        {/* ---- Kolom Kiri: Jurnal Terbaru ---- */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
          {/* Header kartu */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <h2 className="text-sm font-semibold text-[#0F2D59]">Jurnal Terbaru</h2>
            <Link
              to="/admin/jurnal"
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Lihat Semua
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Tabel */}
          {loading ? (
            <div className="space-y-3 p-5">
              {[...Array(4)].map((_, i) => (
                <SkeletonBar key={i} h="h-8" />
              ))}
            </div>
          ) : jurnalTerbaru.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Belum ada jurnal.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Judul</th>
                    <th className="px-4 py-3 hidden md:table-cell">Penulis</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Tahun</th>
                    <th className="px-4 py-3 hidden lg:table-cell">Kategori</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jurnalTerbaru.slice(0, 5).map((j) => (
                    <tr key={j.id} className="transition hover:bg-slate-50/60">
                      <td className="max-w-[180px] px-5 py-3">
                        <p className="truncate font-medium text-slate-800" title={j.judul}>
                          {j.judul}
                        </p>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="truncate max-w-[120px] text-slate-600" title={j.penulis}>
                          {j.penulis || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell text-slate-600">
                        {j.tahun_terbit || '—'}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="truncate max-w-[100px] block text-slate-600">
                          {j.kategori?.nama_kategori || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <BadgeStatus status={j.status_publikasi} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            to={`/jurnal/${j.id}`}
                            title="Lihat detail"
                            className="rounded-lg p-1.5 text-blue-500 transition hover:bg-blue-50"
                          >
                            <Eye className="size-4" aria-hidden="true" />
                          </Link>
                          <Link
                            to={`/admin/jurnal`}
                            title="Edit jurnal"
                            className="rounded-lg p-1.5 text-orange-500 transition hover:bg-orange-50"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            title="Hapus jurnal"
                            className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                            onClick={() => {/* ditangani di KelolaJurnalPage */}}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ---- Kolom Kanan: Aktivitas Terbaru ---- */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
          {/* Header kartu */}
          <div className="border-b border-[#E2E8F0] px-5 py-4">
            <h2 className="text-sm font-semibold text-[#0F2D59]">Aktivitas Terbaru</h2>
          </div>

          {loading ? (
            <div className="space-y-4 p-5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-1 size-2.5 shrink-0 animate-pulse rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-1.5">
                    <SkeletonBar h="h-3" />
                    <SkeletonBar w="w-24" h="h-2.5" />
                  </div>
                </div>
              ))}
            </div>
          ) : aktivitas.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Belum ada riwayat aktivitas.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {aktivitas.map((item, idx) => (
                <li key={item.id ?? idx} className="flex items-start gap-3 px-5 py-3.5">
                  {/* Dot indikator */}
                  <span
                    className={`mt-1.5 size-2.5 shrink-0 rounded-full ${dotAktivitas(item.tindakan)}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 leading-snug">
                      {item.keterangan || item.tindakan?.replace(/_/g, ' ')}
                    </p>
                    <p className="mt-0.5 text-[0.65rem] text-slate-400">
                      {formatWaktuAktivitas(item.waktu || item.created_at)}
                      {item.akun?.nama ? ` · ${item.akun.nama}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
