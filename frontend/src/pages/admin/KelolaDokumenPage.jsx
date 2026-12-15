/**
 * KelolaDokumenPage.jsx  —  UI-06b
 * ----------------------------------
 * Halaman pengelolaan dokumen (berkas PDF) jurnal. Fitur:
 *   - Tabel daftar jurnal beserta jumlah dokumen yang sudah diunggah
 *   - Tombol Upload / Kelola Dokumen per jurnal → modal
 *   - Mode "tambah" (dokumen baru) atau "ganti" (hapus semua lalu unggah)
 *   - Status akses dokumen: diizinkan (bisa dibaca publik) / dibatasi
 *   - Validasi format (PDF) & ukuran sebelum dikirim, progress upload
 *   - Hapus dokumen dengan konfirmasi
 *
 * Kontrak backend:
 *   GET    /api/admin/journals/:id                  → daftar_dokumen
 *   POST   /api/admin/journals/:id/document         (field "dokumen", mode, status_akses)
 *   DELETE /api/admin/journals/:id/document/:docId
 */

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Paperclip,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ambilDaftarJurnalAdmin,
  ambilDokumenJurnal,
  unggahDokumen,
  hapusDokumen,
} from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import { formatUkuranBerkas } from '../../utils/format';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useDebounce from '../../hooks/useDebounce';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';

/* Samakan dengan MAX_FILE_SIZE_MB pada backend/.env */
const MAKS_UKURAN_MB = Number(import.meta.env.VITE_MAX_PDF_SIZE_MB || 25);
const MAKS_UKURAN_BYTES = MAKS_UKURAN_MB * 1024 * 1024;

/* ------------------------------------------------------------------ */
/*  Modal upload / kelola dokumen                                      */
/* ------------------------------------------------------------------ */
function ModalDokumen({ jurnal, onBatal, onSukses, onPerubahan }) {
  const [berkas,      setBerkas]      = useState(null);
  const [errorFile,   setErrorFile]   = useState('');
  const [errorServer, setErrorServer] = useState('');
  const [progres,     setProgres]     = useState(0);
  const [sedangUpload, setSedangUpload] = useState(false);
  const [dokumenLama, setDokumenLama] = useState([]);
  const [loadDok,     setLoadDok]     = useState(true);
  const [modalHapus,  setModalHapus]  = useState(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const [mode, setMode]               = useState('tambah');
  const [statusAkses, setStatusAkses] = useState('diizinkan');

  /* Muat dokumen lama yang sudah ada */
  const muatDokumen = useCallback(async () => {
    setLoadDok(true);
    try {
      const data = await ambilDokumenJurnal(jurnal.id);
      setDokumenLama(data);
    } catch {
      setDokumenLama([]);
    } finally {
      setLoadDok(false);
    }
  }, [jurnal.id]);

  useEffect(() => { muatDokumen(); }, [muatDokumen]);

  function pilihBerkas(e) {
    const file = e.target.files?.[0];
    setErrorFile('');
    if (!file) { setBerkas(null); return; }

    const ekstensiPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!ekstensiPdf) {
      setErrorFile('Hanya berkas PDF yang diizinkan.');
      setBerkas(null);
      return;
    }
    if (file.size > MAKS_UKURAN_BYTES) {
      setErrorFile(`Ukuran berkas melebihi batas ${MAKS_UKURAN_MB} MB.`);
      setBerkas(null);
      return;
    }
    setBerkas(file);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!berkas) { setErrorFile('Pilih berkas PDF terlebih dahulu.'); return; }

    setSedangUpload(true);
    setErrorServer('');
    setProgres(0);

    try {
      await unggahDokumen(
        jurnal.id,
        berkas,
        { mode: dokumenLama.length > 0 ? mode : 'tambah', status_akses: statusAkses },
        (pct) => setProgres(pct)
      );
      onSukses(
        `Dokumen "${berkas.name}" berhasil ${mode === 'ganti' ? 'menggantikan dokumen lama' : 'diunggah'} untuk jurnal "${jurnal.judul}".`
      );
    } catch (err) {
      setErrorServer(ambilPesanError(err, 'Gagal mengunggah dokumen. Coba lagi.'));
      setSedangUpload(false);
    }
  }

  async function handleHapusDokumen() {
    setSedangHapus(true);
    setErrorServer('');
    try {
      await hapusDokumen(jurnal.id, modalHapus.id);
      setDokumenLama((prev) => prev.filter((d) => d.id !== modalHapus.id));
      setModalHapus(null);
      onPerubahan?.();
    } catch (err) {
      setErrorServer(ambilPesanError(err));
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 py-10" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={!sedangUpload ? onBatal : undefined} aria-hidden="true" />
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-forest-900/8 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-forest-950">Kelola Dokumen Jurnal</h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-forest-600/60">{jurnal.judul}</p>
          </div>
          <button type="button" aria-label="Tutup" onClick={onBatal} disabled={sedangUpload}
            className="rounded-lg p-1.5 text-forest-500 transition hover:bg-forest-50 disabled:opacity-40">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Dokumen tersimpan */}
          {loadDok ? (
            <Spinner label="Memuat dokumen…" className="py-2" />
          ) : dokumenLama.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-forest-600/60">
                Dokumen Tersimpan ({dokumenLama.length})
              </p>
              <ul className="space-y-2">
                {dokumenLama.map((dok) => (
                  <li key={dok.id} className="flex items-center justify-between gap-3 rounded-xl border border-forest-900/8 bg-forest-50/60 px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText className="size-4 shrink-0 text-forest-500" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-forest-900">
                          {dok.nama_file || `Dokumen #${dok.id}`}
                        </p>
                        <p className="text-[0.65rem] text-forest-500">
                          {dok.format_file || 'PDF'}
                          {dok.ukuran_file ? ` · ${formatUkuranBerkas(dok.ukuran_file)}` : ''}
                          {dok.status_akses === 'dibatasi' ? ' · Dibatasi' : ''}
                        </p>
                      </div>
                    </div>
                    {!modalHapus && (
                      <button type="button" aria-label="Hapus dokumen" onClick={() => setModalHapus(dok)}
                        className="shrink-0 rounded-lg p-1.5 text-red-500 transition hover:bg-red-50">
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-forest-900/15 px-4 py-3 text-xs text-forest-600/60">
              Jurnal ini belum memiliki dokumen. Unggah berkas PDF di bawah.
            </p>
          )}

          {/* Konfirmasi hapus dokumen */}
          {modalHapus && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800">
                Hapus dokumen <strong>"{modalHapus.nama_file || `#${modalHapus.id}`}"</strong>?
                Berkas akan dihapus dari penyimpanan server.
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => setModalHapus(null)} disabled={sedangHapus}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-white disabled:opacity-50">
                  Batal
                </button>
                <button type="button" onClick={handleHapusDokumen} disabled={sedangHapus}
                  className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60">
                  {sedangHapus && <Loader2 className="size-3 animate-spin" />}
                  Hapus
                </button>
              </div>
            </div>
          )}

          {/* Error server */}
          {errorServer && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {errorServer}
            </div>
          )}

          {/* Form upload */}
          <form onSubmit={handleUpload} noValidate className="space-y-4 border-t border-forest-900/6 pt-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-forest-600/60">
              {dokumenLama.length > 0 ? 'Tambah / Ganti Dokumen' : 'Unggah Dokumen Baru'}
            </p>

            {/* Mode & status akses */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="mode-unggah" className="label-field">Mode Unggah</label>
                <select id="mode-unggah" value={dokumenLama.length > 0 ? mode : 'tambah'}
                  onChange={(e) => setMode(e.target.value)}
                  disabled={sedangUpload || dokumenLama.length === 0} className="field disabled:bg-forest-50/60">
                  <option value="tambah">Tambah dokumen baru</option>
                  <option value="ganti">Ganti semua dokumen</option>
                </select>
              </div>
              <div>
                <label htmlFor="status-akses" className="label-field">Status Akses</label>
                <select id="status-akses" value={statusAkses} onChange={(e) => setStatusAkses(e.target.value)}
                  disabled={sedangUpload} className="field">
                  <option value="diizinkan">Diizinkan (bisa dibaca publik)</option>
                  <option value="dibatasi">Dibatasi (tidak bisa dibaca publik)</option>
                </select>
              </div>
            </div>

            {dokumenLama.length > 0 && mode === 'ganti' && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Mode <strong>Ganti</strong> akan menghapus seluruh dokumen lama jurnal ini sebelum menyimpan berkas baru.
              </p>
            )}

            {/* Area pilih file */}
            <label
              htmlFor="berkas-pdf"
              className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition ${
                berkas
                  ? 'border-forest-500 bg-forest-50'
                  : 'border-forest-900/15 bg-parchment-50 hover:border-forest-500/40 hover:bg-forest-50/40'
              }`}
            >
              <UploadCloud
                className={`size-8 ${berkas ? 'text-forest-600' : 'text-forest-400'}`}
                aria-hidden="true"
              />
              {berkas ? (
                <div>
                  <p className="break-all text-sm font-semibold text-forest-800">{berkas.name}</p>
                  <p className="text-xs text-forest-500">{formatUkuranBerkas(berkas.size)}</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-forest-700">Klik untuk memilih berkas PDF</p>
                  <p className="text-xs text-forest-500">
                    Format: PDF · Maksimal {MAKS_UKURAN_MB} MB
                  </p>
                </div>
              )}
              <input
                id="berkas-pdf"
                type="file"
                accept="application/pdf,.pdf"
                onChange={pilihBerkas}
                disabled={sedangUpload}
                className="sr-only"
              />
            </label>

            {errorFile && (
              <p className="flex items-center gap-1.5 text-xs text-red-600">
                <AlertCircle className="size-3.5" aria-hidden="true" />
                {errorFile}
              </p>
            )}

            {/* Progress bar */}
            {sedangUpload && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-forest-600/70">
                  <span>Mengunggah…</span>
                  <span>{progres}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-forest-100">
                  <div
                    className="h-full rounded-full bg-forest-500 transition-all duration-300"
                    style={{ width: `${progres}%` }}
                  />
                </div>
              </div>
            )}

            {/* Tombol aksi */}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={onBatal} disabled={sedangUpload}
                className="rounded-xl border border-forest-900/15 px-5 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50">
                Tutup
              </button>
              <button type="submit" disabled={sedangUpload || !berkas}
                className="btn btn-primary flex items-center gap-2 disabled:opacity-50">
                {sedangUpload ? (
                  <><Loader2 className="size-4 animate-spin" /> Mengunggah…</>
                ) : (
                  <><Paperclip className="size-4" /> Unggah Dokumen</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Halaman utama                                                      */
/* ------------------------------------------------------------------ */
function KelolaDokumenPage() {
  useDocumentTitle('Kelola Dokumen');

  const [jurnal,   setJurnal]   = useState([]);
  const [meta,     setMeta]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [notif,    setNotif]    = useState('');
  const [search,   setSearch]   = useState('');
  const [halaman,  setHalaman]  = useState(1);
  const [modalDokumen, setModalDokumen] = useState(null); // jurnal yang dipilih

  const debouncedSearch = useDebounce(search, 400);

  const muatJurnal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: halaman, limit: 10,
        ...(debouncedSearch && { q: debouncedSearch }),
      };
      const { data, meta: m } = await ambilDaftarJurnalAdmin(params);
      setJurnal(data);
      setMeta(m);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setLoading(false);
    }
  }, [halaman, debouncedSearch]);

  useEffect(() => { muatJurnal(); }, [muatJurnal]);
  useEffect(() => { setHalaman(1); }, [debouncedSearch]);

  function handleSukses(pesan) {
    setModalDokumen(null);
    setNotif(pesan);
    muatJurnal();
    setTimeout(() => setNotif(''), 5000);
  }

  return (
    <div className="space-y-6 animate-[rise_0.5s_ease-out_both]">
      {/* Judul */}
      <div>
        <p className="eyebrow">Pengelolaan</p>
        <h1 className="mt-1 font-display text-2xl text-forest-950">Kelola Dokumen</h1>
        <p className="mt-1 text-sm text-forest-600/60">
          Unggah, ganti, atau hapus berkas PDF untuk setiap jurnal. Berkas disimpan privat di server.
        </p>
      </div>

      {/* Notif */}
      {notif && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notif}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-forest-400" aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul, penulis, atau kata kunci…" className="field pl-9" />
      </div>

      {/* Tabel */}
      <div className="overflow-hidden rounded-2xl border border-forest-900/8 bg-white/80 shadow-sm">
        {loading ? (
          <div className="py-16"><Spinner label="Memuat data jurnal…" /></div>
        ) : jurnal.length === 0 ? (
          <EmptyState judul="Tidak ada jurnal ditemukan" deskripsi="Ubah kata kunci pencarian." ikon={FileText} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-forest-900/6 bg-forest-50/60">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">#</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Judul Jurnal</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Penulis</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Tahun</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Dokumen</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-forest-600/70">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {jurnal.map((j, idx) => (
                  <tr key={j.id} className="transition hover:bg-forest-50/40">
                    <td className="px-5 py-3 text-xs text-forest-500">
                      {meta ? (meta.page - 1) * meta.limit + idx + 1 : idx + 1}
                    </td>
                    <td className="max-w-xs px-5 py-3">
                      <p className="line-clamp-2 font-medium text-forest-900">{j.judul}</p>
                    </td>
                    <td className="px-5 py-3 text-forest-700">{j.penulis}</td>
                    <td className="px-5 py-3 text-forest-600">{j.tahun_terbit}</td>
                    <td className="px-5 py-3">
                      {j.jumlah_dokumen > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-2.5 py-0.5 text-[0.65rem] font-semibold text-forest-700">
                          <FileText className="size-3" aria-hidden="true" />
                          {j.jumlah_dokumen} berkas
                        </span>
                      ) : (
                        <span className="text-xs italic text-forest-400">Belum ada</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setModalDokumen(j)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-forest-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-forest-700 transition hover:border-forest-900/25 hover:bg-forest-50"
                      >
                        <UploadCloud className="size-3.5" aria-hidden="true" />
                        {j.jumlah_dokumen > 0 ? 'Kelola' : 'Upload'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta && meta.total_pages > 1 && (
          <div className="flex items-center justify-between border-t border-forest-900/6 px-5 py-3">
            <p className="text-xs text-forest-600/60">
              Halaman {meta.page} dari {meta.total_pages}
            </p>
            <div className="flex gap-2">
              <button type="button" disabled={meta.page <= 1} onClick={() => setHalaman((h) => h - 1)}
                className="flex size-8 items-center justify-center rounded-lg border border-forest-900/12 text-forest-700 transition hover:bg-forest-50 disabled:opacity-40">
                ‹
              </button>
              <button type="button" disabled={meta.page >= meta.total_pages} onClick={() => setHalaman((h) => h + 1)}
                className="flex size-8 items-center justify-center rounded-lg border border-forest-900/12 text-forest-700 transition hover:bg-forest-50 disabled:opacity-40">
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal dokumen */}
      {modalDokumen && (
        <ModalDokumen
          jurnal={modalDokumen}
          onBatal={() => setModalDokumen(null)}
          onSukses={handleSukses}
          onPerubahan={muatJurnal}
        />
      )}
    </div>
  );
}

export default KelolaDokumenPage;