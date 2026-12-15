/**
 * KelolaAkunPage.jsx  —  UI-06c
 * --------------------------------
 * Halaman pengelolaan akun administrator. Fitur:
 *   - Tabel daftar akun admin dengan status aktif/nonaktif
 *   - Tombol Tambah Akun → modal form
 *   - Tombol Edit per baris → modal form (password opsional saat edit)
 *   - Tombol Nonaktifkan / Aktifkan per baris
 *   - Admin yang sedang login tidak bisa menonaktifkan akunnya sendiri
 *
 * Kontrak backend:
 *   GET   /api/admin/users              → { data: [{ id, nama, email, status, created_at }] }
 *   POST  /api/admin/users              → { nama, email, password, status? }
 *   PUT   /api/admin/users/:id          → { nama?, email?, password?, status? }
 *   PATCH /api/admin/users/:id/status   → { status: 'aktif' | 'nonaktif' }
 *
 * Tidak ada endpoint hapus akun: akun dinonaktifkan agar riwayat aktivitas
 * dan relasi data tetap utuh (sesuai NFR integritas data).
 */

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  ShieldOff,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  ambilDaftarAkun,
  tambahAkun,
  perbaruiAkun,
  ubahStatusAkun,
} from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';

/* ------------------------------------------------------------------ */
/*  Badge status akun                                                  */
/* ------------------------------------------------------------------ */
function BadgeStatusAkun({ status }) {
  const aktif = status === 'aktif';
  return aktif ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[0.65rem] font-semibold text-emerald-700">
      <span className="size-1.5 rounded-full bg-emerald-500" />Aktif
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[0.65rem] font-semibold text-red-600">
      <span className="size-1.5 rounded-full bg-red-400" />Nonaktif
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal form akun                                                    */
/* ------------------------------------------------------------------ */
function ModalFormAkun({ mode, data, akunSendiri, sedangSimpan, error, onBatal, onSimpan }) {
  const awal = {
    nama:     mode === 'edit' ? data?.nama || '' : '',
    email:    mode === 'edit' ? data?.email || '' : '',
    password: '',
    status:   mode === 'edit' ? data?.status || 'aktif' : 'aktif',
  };

  const [form, setForm] = useState(awal);
  const [validasi, setValidasi] = useState({});

  function ubah(nama, nilai) {
    setForm((p) => ({ ...p, [nama]: nilai }));
    if (validasi[nama]) setValidasi((p) => ({ ...p, [nama]: '' }));
  }

  function periksa() {
    const err = {};
    const nama = form.nama.trim();
    const email = form.email.trim();

    if (!nama) err.nama = 'Nama wajib diisi.';
    else if (nama.length < 2) err.nama = 'Nama minimal 2 karakter.';

    if (!email) err.email = 'Email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err.email = 'Format email tidak valid.';

    if (mode === 'tambah' && !form.password) {
      err.password = 'Kata sandi wajib diisi saat membuat akun baru.';
    } else if (form.password) {
      if (form.password.length < 8) err.password = 'Kata sandi minimal 8 karakter.';
      else if (!/[A-Za-z]/.test(form.password)) err.password = 'Kata sandi harus mengandung huruf.';
      else if (!/\d/.test(form.password)) err.password = 'Kata sandi harus mengandung angka.';
    }

    return err;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = periksa();
    if (Object.keys(err).length > 0) { setValidasi(err); return; }

    const payload = {
      nama: form.nama.trim(),
      email: form.email.trim(),
      status: form.status,
    };
    if (form.password) payload.password = form.password;

    onSimpan(payload);
  }

  const cls = (n) => `field ${validasi[n] ? 'border-red-400' : ''}`;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 py-10" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={onBatal} aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-forest-900/8 px-6 py-4">
          <h2 className="text-base font-semibold text-forest-950">
            {mode === 'edit' ? 'Edit Akun Admin' : 'Tambah Akun Admin Baru'}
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
            <label htmlFor="akun-nama" className="label-field">Nama Lengkap <span className="text-red-500">*</span></label>
            <input id="akun-nama" type="text" value={form.nama} onChange={(e) => ubah('nama', e.target.value)}
              placeholder="Nama lengkap administrator" maxLength={100} className={cls('nama')} />
            {validasi.nama && <p className="mt-1 text-xs text-red-600">{validasi.nama}</p>}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="akun-email" className="label-field">Email <span className="text-red-500">*</span></label>
            <input id="akun-email" type="email" value={form.email} onChange={(e) => ubah('email', e.target.value)}
              placeholder="admin@metamedia.ac.id" autoComplete="off" maxLength={150} className={cls('email')} />
            {validasi.email && <p className="mt-1 text-xs text-red-600">{validasi.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="akun-password" className="label-field">
              Kata Sandi {mode === 'edit' && <span className="font-normal text-forest-500/60">(kosongkan jika tidak diubah)</span>}
              {mode === 'tambah' && <span className="text-red-500">*</span>}
            </label>
            <input id="akun-password" type="password" value={form.password}
              onChange={(e) => ubah('password', e.target.value)}
              placeholder={mode === 'edit' ? '••••••••' : 'Min. 8 karakter, kombinasi huruf & angka'}
              autoComplete="new-password" className={cls('password')} />
            {validasi.password
              ? <p className="mt-1 text-xs text-red-600">{validasi.password}</p>
              : <p className="mt-1 text-[0.7rem] text-forest-600/50">Minimal 8 karakter, mengandung huruf dan angka.</p>}
          </div>

          {/* Status */}
          <div>
            <label htmlFor="akun-status" className="label-field">Status Akun</label>
            <select
              id="akun-status"
              value={form.status}
              onChange={(e) => ubah('status', e.target.value)}
              disabled={akunSendiri}
              className="field disabled:cursor-not-allowed disabled:bg-forest-50/60 disabled:text-forest-500"
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
            {akunSendiri && (
              <p className="mt-1 text-[0.7rem] text-forest-600/60">
                Anda tidak dapat menonaktifkan akun yang sedang digunakan.
              </p>
            )}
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
              {mode === 'edit' ? 'Simpan Perubahan' : 'Buat Akun'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Halaman utama                                                      */
/* ------------------------------------------------------------------ */
function KelolaAkunPage() {
  useDocumentTitle('Kelola Akun Admin');

  const { admin: adminSaya } = useAuth();

  const [akun,         setAkun]         = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [notif,        setNotif]        = useState('');
  const [modalForm,    setModalForm]    = useState(null); // null | 'tambah' | 'edit'
  const [dipilih,      setDipilih]      = useState(null);
  const [errorForm,    setErrorForm]    = useState('');
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [sedangStatus, setSedangStatus] = useState(null); // id akun yang sedang diubah statusnya

  async function muatAkun() {
    setLoading(true);
    setError('');
    try {
      const data = await ambilDaftarAkun();
      setAkun(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { muatAkun(); }, []);

  async function handleSimpan(payload) {
    setSedangSimpan(true);
    setErrorForm('');
    try {
      if (modalForm === 'edit') {
        await perbaruiAkun(dipilih.id, payload);
        setNotif('Akun berhasil diperbarui.');
      } else {
        await tambahAkun(payload);
        setNotif('Akun berhasil dibuat.');
      }
      setModalForm(null);
      setDipilih(null);
      muatAkun();
      setTimeout(() => setNotif(''), 4000);
    } catch (err) {
      setErrorForm(ambilPesanError(err));
    } finally {
      setSedangSimpan(false);
    }
  }

  async function handleUbahStatus(a) {
    const statusBaru = a.status === 'aktif' ? 'nonaktif' : 'aktif';
    setSedangStatus(a.id);
    setError('');
    try {
      await ubahStatusAkun(a.id, statusBaru);
      setNotif(`Akun "${a.nama}" berhasil ${statusBaru === 'aktif' ? 'diaktifkan' : 'dinonaktifkan'}.`);
      muatAkun();
      setTimeout(() => setNotif(''), 4000);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setSedangStatus(null);
    }
  }

  const iniAkunSaya = (id) => Number(adminSaya?.id) === Number(id);

  return (
    <div className="space-y-6 animate-[rise_0.5s_ease-out_both]">
      {/* Judul */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Pengelolaan</p>
          <h1 className="mt-1 font-display text-2xl text-forest-950">Kelola Akun Admin</h1>
          <p className="mt-1 text-sm text-forest-600/60">
            Tambah, ubah, dan nonaktifkan akun administrator. Akun tidak dihapus agar riwayat aktivitas tetap utuh.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setModalForm('tambah'); setDipilih(null); setErrorForm(''); }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Akun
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
          <div className="py-16"><Spinner label="Memuat daftar akun…" /></div>
        ) : akun.length === 0 ? (
          <EmptyState judul="Belum ada akun" deskripsi="Tambah akun administrator pertama." ikon={UserCircle2} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-forest-900/6 bg-forest-50/60">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">#</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Nama</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Email</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Status</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-forest-600/70">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {akun.map((a, idx) => (
                  <tr key={a.id} className={`transition hover:bg-forest-50/40 ${iniAkunSaya(a.id) ? 'bg-brass-50/30' : ''}`}>
                    <td className="px-5 py-3 text-xs text-forest-500">{idx + 1}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-forest-900">{a.nama}</span>
                        {iniAkunSaya(a.id) && (
                          <span className="rounded-full bg-brass-100 px-2 py-0.5 text-[0.6rem] font-semibold text-brass-700">
                            Anda
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-forest-600">{a.email}</td>
                    <td className="px-5 py-3"><BadgeStatusAkun status={a.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {/* Edit */}
                        <button type="button" aria-label="Edit akun"
                          onClick={() => { setDipilih(a); setModalForm('edit'); setErrorForm(''); }}
                          className="rounded-lg p-1.5 text-forest-600 transition hover:bg-forest-100">
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>

                        {/* Nonaktifkan / Aktifkan — tidak untuk akun sendiri */}
                        {!iniAkunSaya(a.id) && (
                          <button type="button"
                            aria-label={a.status === 'aktif' ? 'Nonaktifkan akun' : 'Aktifkan akun'}
                            onClick={() => handleUbahStatus(a)}
                            disabled={sedangStatus === a.id}
                            className={`rounded-lg p-1.5 transition ${
                              a.status === 'aktif'
                                ? 'text-amber-500 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            } disabled:opacity-40`}
                          >
                            {sedangStatus === a.id
                              ? <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                              : a.status === 'aktif'
                                ? <ShieldOff className="size-4" aria-hidden="true" />
                                : <ShieldCheck className="size-4" aria-hidden="true" />
                            }
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal form */}
      {modalForm && (
        <ModalFormAkun
          mode={modalForm}
          data={dipilih}
          akunSendiri={modalForm === 'edit' && iniAkunSaya(dipilih?.id)}
          sedangSimpan={sedangSimpan}
          error={errorForm}
          onBatal={() => { setModalForm(null); setDipilih(null); }}
          onSimpan={handleSimpan}
        />
      )}
    </div>
  );
}

export default KelolaAkunPage;