/**
 * KelolaKategoriPage.jsx  —  UI-06a
 * -----------------------------------
 * Halaman pengelolaan kategori jurnal. Fitur:
 *   - Tabel daftar kategori
 *   - Tombol Tambah → modal form
 *   - Tombol Edit per baris → modal form (isi data lama)
 *   - Tombol Hapus per baris → modal konfirmasi
 *   - Validasi: nama wajib diisi
 */

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ambilSemuaKategori,
  tambahKategori,
  perbaruiKategori,
  hapusKategori,
} from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';

/* ------------------------------------------------------------------ */
/*  Modal form kategori                                                */
/* ------------------------------------------------------------------ */
function ModalFormKategori({ mode, data, sedangSimpan, error, onBatal, onSimpan }) {
  const [namaKategori, setNamaKategori] = useState(
    mode === 'edit' ? data?.nama_kategori || '' : ''
  );
  const [deskripsi, setDeskripsi] = useState(mode === 'edit' ? data?.deskripsi || '' : '');
  const [errNama, setErrNama]     = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const nilai = namaKategori.trim();
    if (!nilai) { setErrNama('Nama kategori wajib diisi.'); return; }
    if (nilai.length < 2) { setErrNama('Nama kategori minimal 2 karakter.'); return; }
    if (nilai.length > 100) { setErrNama('Nama kategori maksimal 100 karakter.'); return; }
    onSimpan({ nama_kategori: nilai, deskripsi: deskripsi.trim() });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={onBatal} aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-forest-900/8 px-6 py-4">
          <h2 className="text-base font-semibold text-forest-950">
            {mode === 'edit' ? 'Edit Kategori' : 'Tambah Kategori Baru'}
          </h2>
          <button type="button" aria-label="Tutup" onClick={onBatal}
            className="rounded-lg p-1.5 text-forest-500 transition hover:bg-forest-50">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Error server */}
        {error && (
          <div className="mx-6 mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
          {/* Nama */}
          <div>
            <label htmlFor="nama-kategori" className="label-field">
              Nama Kategori <span className="text-red-500">*</span>
            </label>
            <input
              id="nama-kategori"
              type="text"
              value={namaKategori}
              onChange={(e) => { setNamaKategori(e.target.value); setErrNama(''); }}
              placeholder="cth: Teknologi Informasi"
              maxLength={100}
              className={`field ${errNama ? 'border-red-400' : ''}`}
            />
            {errNama && <p className="mt-1 text-xs text-red-600">{errNama}</p>}
          </div>

          {/* Deskripsi */}
          <div>
            <label htmlFor="deskripsi-kategori" className="label-field">Deskripsi</label>
            <textarea
              id="deskripsi-kategori"
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Deskripsi singkat kategori (opsional)…"
              className="field resize-none"
            />
          </div>

          {/* Tombol */}
          <div className="flex justify-end gap-3 border-t border-forest-900/6 pt-4">
            <button type="button" onClick={onBatal} disabled={sedangSimpan}
              className="rounded-xl border border-forest-900/15 px-5 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50">
              Batal
            </button>
            <button type="submit" disabled={sedangSimpan}
              className="btn btn-primary flex items-center gap-2 disabled:opacity-60">
              {sedangSimpan && <Loader2 className="size-4 animate-spin" />}
              {mode === 'edit' ? 'Simpan Perubahan' : 'Tambah Kategori'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal konfirmasi hapus                                             */
/* ------------------------------------------------------------------ */
function ModalKonfirmasi({ kategori, sedangHapus, onBatal, onKonfirmasi }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={onBatal} aria-hidden="true" />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-red-100 text-red-600">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-forest-950">Hapus Kategori?</h2>
        </div>
        <p className="text-sm text-forest-700/70">
          Kategori <strong className="text-forest-900">"{kategori?.nama_kategori}"</strong> akan dihapus.
          Kategori yang masih dipakai oleh jurnal tidak dapat dihapus.
        </p>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onBatal} disabled={sedangHapus}
            className="flex-1 rounded-xl border border-forest-900/15 px-4 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50">
            Batal
          </button>
          <button type="button" onClick={onKonfirmasi} disabled={sedangHapus}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60">
            {sedangHapus && <Loader2 className="size-4 animate-spin" />}
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Halaman utama                                                      */
/* ------------------------------------------------------------------ */
function KelolaKategoriPage() {
  useDocumentTitle('Kelola Kategori');

  const [kategori,     setKategori]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [notif,        setNotif]        = useState('');
  const [modalForm,    setModalForm]    = useState(null); // null | 'tambah' | 'edit'
  const [dipilih,      setDipilih]      = useState(null);
  const [modalHapus,   setModalHapus]   = useState(null);
  const [errorForm,    setErrorForm]    = useState('');
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [sedangHapus,  setSedangHapus]  = useState(false);

  async function muatKategori() {
    setLoading(true);
    setError('');
    try {
      const data = await ambilSemuaKategori();
      setKategori(data);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { muatKategori(); }, []);

  async function handleSimpan(payload) {
    setSedangSimpan(true);
    setErrorForm('');
    try {
      if (modalForm === 'edit') {
        await perbaruiKategori(dipilih.id, payload);
        setNotif('Kategori berhasil diperbarui.');
      } else {
        await tambahKategori(payload);
        setNotif('Kategori berhasil ditambahkan.');
      }
      setModalForm(null);
      setDipilih(null);
      muatKategori();
      setTimeout(() => setNotif(''), 4000);
    } catch (err) {
      setErrorForm(ambilPesanError(err));
    } finally {
      setSedangSimpan(false);
    }
  }

  async function handleHapus() {
    setSedangHapus(true);
    try {
      await hapusKategori(modalHapus.id);
      setNotif('Kategori berhasil dihapus.');
      setModalHapus(null);
      muatKategori();
      setTimeout(() => setNotif(''), 4000);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <div className="space-y-6 animate-[rise_0.5s_ease-out_both]">
      {/* Judul */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Pengelolaan</p>
          <h1 className="mt-1 font-display text-2xl text-forest-950">Kelola Kategori</h1>
        </div>
        <button
          type="button"
          onClick={() => { setModalForm('tambah'); setDipilih(null); setErrorForm(''); }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Kategori
        </button>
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

      {/* Tabel */}
      <div className="overflow-hidden rounded-2xl border border-forest-900/8 bg-white/80 shadow-sm">
        {loading ? (
          <div className="py-16"><Spinner label="Memuat kategori…" /></div>
        ) : kategori.length === 0 ? (
          <EmptyState
            judul="Belum ada kategori"
            deskripsi="Tambah kategori pertama untuk mengelompokkan jurnal."
            ikon={FolderOpen}
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-forest-900/6 bg-forest-50/60">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">#</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Nama Kategori</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Deskripsi</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Jumlah Jurnal</th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-forest-600/70">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {kategori.map((k, idx) => (
                <tr key={k.id} className="transition hover:bg-forest-50/40">
                  <td className="px-5 py-3 text-xs text-forest-500">{idx + 1}</td>
                  <td className="px-5 py-3 font-medium text-forest-900">{k.nama_kategori}</td>
                  <td className="max-w-xs px-5 py-3 text-forest-600">
                    <p className="line-clamp-2">{k.deskripsi || <span className="italic text-forest-400">—</span>}</p>
                  </td>
                  <td className="px-5 py-3 text-forest-700">{k.jumlah_jurnal ?? 0} jurnal</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" aria-label="Edit kategori"
                        onClick={() => { setDipilih(k); setModalForm('edit'); setErrorForm(''); }}
                        className="rounded-lg p-1.5 text-forest-600 transition hover:bg-forest-100">
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button type="button" aria-label="Hapus kategori"
                        onClick={() => setModalHapus(k)}
                        className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50">
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modalForm && (
        <ModalFormKategori
          mode={modalForm}
          data={dipilih}
          sedangSimpan={sedangSimpan}
          error={errorForm}
          onBatal={() => { setModalForm(null); setDipilih(null); }}
          onSimpan={handleSimpan}
        />
      )}
      {modalHapus && (
        <ModalKonfirmasi
          kategori={modalHapus}
          sedangHapus={sedangHapus}
          onBatal={() => setModalHapus(null)}
          onKonfirmasi={handleHapus}
        />
      )}
    </div>
  );
}

export default KelolaKategoriPage;