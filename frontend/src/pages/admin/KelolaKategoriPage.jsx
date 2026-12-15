import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit3, FolderKanban, Loader2, Plus, Search, Trash2, X } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import {
  ambilSemuaKategori,
  hapusKategori,
  perbaruiKategori,
  tambahKategori,
} from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import { ADMIN_DUMMY_CATEGORIES } from '../../data/adminDummyData';

function KelolaKategoriPage() {
  useDocumentTitle('Kategori Jurnal');

  const [kategori, setKategori] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [kataCari, setKataCari] = useState('');

  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [nama, setNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);
  const [galatForm, setGalatForm] = useState('');
  const [hapusTarget, setHapusTarget] = useState(null);

  const muatKategori = useCallback(async () => {
    setMemuat(true);
    try {
      const data = await ambilSemuaKategori();
      setKategori(Array.isArray(data) ? data : []);
    } catch {
      setKategori(ADMIN_DUMMY_CATEGORIES);
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatKategori();
  }, [muatKategori]);

  const tersaring = useMemo(() => {
    const q = kataCari.trim().toLowerCase();
    if (!q) return kategori;
    return kategori.filter(
      (k) =>
        (k.nama_kategori || '').toLowerCase().includes(q) ||
        (k.deskripsi || '').toLowerCase().includes(q)
    );
  }, [kategori, kataCari]);

  const bukaTambah = () => {
    setEditId(null);
    setNama('');
    setDeskripsi('');
    setGalatForm('');
    setModal(true);
  };

  const bukaEdit = (item) => {
    setEditId(item.id);
    setNama(item.nama_kategori || '');
    setDeskripsi(item.deskripsi || '');
    setGalatForm('');
    setModal(true);
  };

  const simpan = async (e) => {
    e.preventDefault();
    setGalatForm('');
    if (!nama.trim() || nama.trim().length < 2) {
      setGalatForm('Nama kategori minimal 2 karakter.');
      return;
    }

    setMenyimpan(true);
    try {
      const payload = {
        nama_kategori: nama.trim(),
        deskripsi: deskripsi.trim() || undefined,
      };
      if (editId) {
        await perbaruiKategori(editId, payload);
      } else {
        await tambahKategori(payload);
      }
      await muatKategori();
      setModal(false);
    } catch (err) {
      setGalatForm(ambilPesanError(err, 'Gagal menyimpan kategori.'));
    } finally {
      setMenyimpan(false);
    }
  };

  const konfirmasiHapus = async () => {
    if (!hapusTarget) return;
    try {
      await hapusKategori(hapusTarget.id);
      await muatKategori();
    } catch (err) {
      alert(ambilPesanError(err, 'Gagal menghapus kategori.'));
    } finally {
      setHapusTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="relative min-w-[14rem] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={kataCari}
            onChange={(e) => setKataCari(e.target.value)}
            placeholder="Cari kategori…"
            className="w-full rounded-lg border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#172B4D] focus:border-[#0866D8] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0866D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0756B8]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Kategori
        </button>
      </div>

      {/* Daftar Kategori */}
      {memuat ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <Loader2 className="size-6 animate-spin text-[#0866D8]" aria-label="Memuat kategori" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tersaring.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#0866D8]">
                      <FolderKanban className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-sm font-bold text-[#172B4D]">
                        {item.nama_kategori}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {item.jumlah_jurnal ?? 0} jurnal
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {item.deskripsi || 'Belum ada deskripsi kategori.'}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => bukaEdit(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0866D8] hover:bg-blue-50"
                >
                  <Edit3 className="size-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setHapusTarget(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit */}
      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                {editId ? 'Edit Kategori' : 'Tambah Kategori'}
              </h2>
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>

            {galatForm ? (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {galatForm}
              </div>
            ) : null}

            <form onSubmit={simpan} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  disabled={menyimpan}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Deskripsi</label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  disabled={menyimpan}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  disabled={menyimpan}
                  className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0866D8] px-4 py-2 font-semibold text-white hover:bg-[#0756B8] disabled:opacity-60"
                >
                  {menyimpan ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  {menyimpan ? 'Menyimpan…' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        terbuka={Boolean(hapusTarget)}
        judul="Hapus Kategori"
        pesan={`Apakah Anda yakin ingin menghapus kategori "${hapusTarget?.nama_kategori}"?`}
        onBatal={() => setHapusTarget(null)}
        onKonfirmasi={konfirmasiHapus}
      />
    </div>
  );
}

export default KelolaKategoriPage;
