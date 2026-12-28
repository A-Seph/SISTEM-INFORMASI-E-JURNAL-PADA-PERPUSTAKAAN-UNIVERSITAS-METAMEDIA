import { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { ADMIN_DUMMY_USERS } from '../../data/adminDummyData';

const ROLES_SRS = ['Dosen', 'Mahasiswa', 'Administrator'];

const FORM_AWAL = {
  nama: '',
  email: '',
  role: 'Mahasiswa',
  status: 'Aktif',
};

function KelolaPenggunaPage() {
  useDocumentTitle('Kelola Pengguna');

  const [pengguna, setPengguna] = useState(ADMIN_DUMMY_USERS);
  const [kataCari, setKataCari] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [halaman, setHalaman] = useState(1);
  const PER_HALAMAN = 10;

  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(FORM_AWAL);
  const [hapusTarget, setHapusTarget] = useState(null);

  const tersaring = useMemo(() => {
    const q = kataCari.trim().toLowerCase();
    return pengguna.filter((u) => {
      if (filterRole && u.role !== filterRole) return false;
      if (q) {
        const gabungan = `${u.nama} ${u.email} ${u.role}`.toLowerCase();
        if (!gabungan.includes(q)) return false;
      }
      return true;
    });
  }, [pengguna, kataCari, filterRole]);

  const bukaTambah = () => {
    setEditId(null);
    setForm(FORM_AWAL);
    setModal(true);
  };

  const bukaEdit = (u) => {
    setEditId(u.id);
    setForm({
      nama: u.nama,
      email: u.email,
      role: u.role,
      status: u.status,
    });
    setModal(true);
  };

  const simpan = (e) => {
    e.preventDefault();
    if (editId) {
      setPengguna((prev) =>
        prev.map((u) =>
          u.id === editId
            ? {
                ...u,
                nama: form.nama.trim(),
                email: form.email.trim(),
                role: form.role,
                status: form.status,
              }
            : u
        )
      );
    } else {
      setPengguna((prev) => [
        {
          id: Date.now(),
          nama: form.nama.trim(),
          email: form.email.trim(),
          role: form.role,
          status: form.status,
          tanggal_daftar: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
    }
    setModal(false);
  };

  const konfirmasiHapus = () => {
    if (!hapusTarget) return;
    setPengguna((prev) => prev.filter((u) => u.id !== hapusTarget.id));
    setHapusTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[14rem] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={kataCari}
              onChange={(e) => setKataCari(e.target.value)}
              placeholder="Cari nama atau email…"
              className="w-full rounded-lg border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#172B4D] focus:border-[#0866D8] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            aria-label="Filter role"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
          >
            <option value="">Semua Role</option>
            {ROLES_SRS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0866D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0756B8]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Pengguna
        </button>
      </div>

      {/* Tabel Pengguna */}
      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Nama Pengguna</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status Akun</th>
                <th className="px-4 py-3.5">Tanggal Pendaftaran</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tersaring
                .slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN)
                .map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-semibold text-[#172B4D]">{u.nama}</td>
                  <td className="px-4 py-3.5 text-slate-600">{u.email}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="inline-flex rounded-md bg-navy-50 px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#102D59]">
                      {u.role}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${
                        u.status === 'Aktif'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                    {u.tanggal_daftar}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => bukaEdit(u)}
                        title="Edit"
                        className="rounded-lg border border-slate-200 p-1.5 text-blue-600 hover:bg-blue-50"
                      >
                        <Edit3 className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHapusTarget(u)}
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

        {tersaring.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
            <p>
              Menampilkan{' '}
              <span className="font-semibold text-[#172B4D]">
                {(halaman - 1) * PER_HALAMAN + 1}–
                {Math.min(halaman * PER_HALAMAN, tersaring.length)}
              </span>{' '}
              dari <span className="font-semibold text-[#172B4D]">{tersaring.length}</span> pengguna
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={halaman <= 1}
                onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#172B4D] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Sebelumnya
              </button>
              <span className="px-2 font-semibold text-[#172B4D]">
                {halaman} / {Math.max(1, Math.ceil(tersaring.length / PER_HALAMAN))}
              </span>
              <button
                type="button"
                disabled={halaman >= Math.ceil(tersaring.length / PER_HALAMAN)}
                onClick={() =>
                  setHalaman((p) =>
                    Math.min(Math.ceil(tersaring.length / PER_HALAMAN), p + 1)
                  )
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#172B4D] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Berikutnya
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Modal Tambah / Edit Pengguna */}
      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                {editId ? 'Edit Pengguna' : 'Tambah Pengguna'}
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
                <label className="mb-1 block font-semibold text-slate-700">Nama Pengguna</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  >
                    {ROLES_SRS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Status Akun</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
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
        judul="Hapus Pengguna"
        pesan={`Apakah Anda yakin ingin menghapus akun "${hapusTarget?.nama}"?`}
        onBatal={() => setHapusTarget(null)}
        onKonfirmasi={konfirmasiHapus}
      />
    </div>
  );
}

export default KelolaPenggunaPage;
