import { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { ADMIN_DUMMY_AUTHORS, ADMIN_DUMMY_CATEGORIES } from '../../data/adminDummyData';

const FORM_AWAL = {
  nama: '',
  afiliasi: '',
  email: '',
  bidang: 'Teknologi Informasi',
};

function KelolaPenulisPage() {
  useDocumentTitle('Kelola Penulis');

  const [penulis, setPenulis] = useState(ADMIN_DUMMY_AUTHORS);
  const [kataCari, setKataCari] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(FORM_AWAL);
  const [hapusTarget, setHapusTarget] = useState(null);

  const tersaring = useMemo(() => {
    const q = kataCari.trim().toLowerCase();
    if (!q) return penulis;
    return penulis.filter((p) =>
      `${p.nama} ${p.afiliasi} ${p.email} ${p.bidang}`.toLowerCase().includes(q)
    );
  }, [penulis, kataCari]);

  const bukaTambah = () => {
    setEditId(null);
    setForm(FORM_AWAL);
    setModal(true);
  };

  const bukaEdit = (item) => {
    setEditId(item.id);
    setForm({
      nama: item.nama,
      afiliasi: item.afiliasi,
      email: item.email,
      bidang: item.bidang,
    });
    setModal(true);
  };

  const simpan = (e) => {
    e.preventDefault();
    if (editId) {
      setPenulis((prev) =>
        prev.map((p) =>
          p.id === editId
            ? {
                ...p,
                nama: form.nama.trim(),
                afiliasi: form.afiliasi.trim(),
                email: form.email.trim(),
                bidang: form.bidang,
              }
            : p
        )
      );
    } else {
      setPenulis((prev) => [
        {
          id: Date.now(),
          nama: form.nama.trim(),
          afiliasi: form.afiliasi.trim(),
          email: form.email.trim(),
          bidang: form.bidang,
          jumlah_jurnal: 0,
        },
        ...prev,
      ]);
    }
    setModal(false);
  };

  const konfirmasiHapus = () => {
    if (!hapusTarget) return;
    setPenulis((prev) => prev.filter((p) => p.id !== hapusTarget.id));
    setHapusTarget(null);
  };

  return (
    <div className="space-y-5">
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
            placeholder="Cari penulis atau afiliasi…"
            className="w-full rounded-lg border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#172B4D] focus:border-[#0866D8] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0866D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0756B8]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Penulis
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Nama Penulis</th>
                <th className="px-4 py-3.5">Afiliasi / Program Studi</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Bidang Keilmuan</th>
                <th className="px-4 py-3.5">Jumlah Jurnal</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tersaring.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-semibold text-[#172B4D]">{p.nama}</td>
                  <td className="px-4 py-3.5 text-slate-600">{p.afiliasi}</td>
                  <td className="px-4 py-3.5 text-slate-600">{p.email}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#0866D8]">
                      {p.bidang}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#172B4D]">
                    {p.jumlah_jurnal}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => bukaEdit(p)}
                        title="Edit"
                        className="rounded-lg border border-slate-200 p-1.5 text-blue-600 hover:bg-blue-50"
                      >
                        <Edit3 className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHapusTarget(p)}
                        title="Hapus"
                        className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                {editId ? 'Edit Penulis' : 'Tambah Penulis'}
              </h2>
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={simpan} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Nama Penulis</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Afiliasi / Program Studi
                </label>
                <input
                  type="text"
                  required
                  value={form.afiliasi}
                  onChange={(e) => setForm({ ...form, afiliasi: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Bidang Keilmuan</label>
                <select
                  value={form.bidang}
                  onChange={(e) => setForm({ ...form, bidang: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                >
                  {ADMIN_DUMMY_CATEGORIES.map((k) => (
                    <option key={k.id} value={k.nama_kategori}>
                      {k.nama_kategori}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0866D8] px-4 py-2 font-semibold text-white hover:bg-[#0756B8]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        terbuka={Boolean(hapusTarget)}
        judul="Hapus Penulis"
        pesan={`Apakah Anda yakin ingin menghapus data penulis "${hapusTarget?.nama}"?`}
        onBatal={() => setHapusTarget(null)}
        onKonfirmasi={konfirmasiHapus}
      />
    </div>
  );
}

export default KelolaPenulisPage;
