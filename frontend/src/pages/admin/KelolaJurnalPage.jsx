/**
 * KelolaJurnalPage.jsx  —  UI-05
 * --------------------------------
 * Halaman pengelolaan jurnal. Fitur:
 *   - Tabel daftar jurnal dengan search dan filter (kategori, status, tahun)
 *   - Tombol Tambah Jurnal → modal form
 *   - Tombol Edit per baris → modal form (isi data lama)
 *   - Tombol Hapus per baris → modal konfirmasi
 *   - Form metadata lengkap: judul, penulis, abstrak, tahun terbit,
 *     kata kunci, kategori, penerbit, status publikasi
 *   - Validasi form + pesan error/sukses
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ambilDaftarJurnalAdmin,
  ambilSemuaKategori,
  tambahJurnal,
  perbaruiJurnal,
  hapusJurnal,
} from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useDebounce from '../../hooks/useDebounce';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';

/* ------------------------------------------------------------------ */
/*  Nilai kosong form                                                  */
/* ------------------------------------------------------------------ */
const FORM_KOSONG = {
  judul: '',
  penulis: '',
  abstrak: '',
  tahun_terbit: '',
  kata_kunci: '',
  kategori_id: '',
  penerbit: '',
  status_publikasi: 'draft',
};

/* Pilihan tahun untuk filter (backend membatasi 1900 – tahun berjalan + 1) */
const TAHUN_MAKS = new Date().getFullYear() + 1;
const OPSI_TAHUN = Array.from({ length: TAHUN_MAKS - 1990 + 1 }, (_, i) => TAHUN_MAKS - i);

/* ------------------------------------------------------------------ */
/*  Badge status                                                       */
/* ------------------------------------------------------------------ */
function BadgeStatus({ status }) {
  return status === 'published' ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[0.65rem] font-semibold text-emerald-700">
      <span className="size-1.5 rounded-full bg-emerald-500" />
      Dipublikasikan
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-parchment-200 px-2.5 py-0.5 text-[0.65rem] font-semibold text-forest-600">
      <span className="size-1.5 rounded-full bg-forest-400" />
      Draft
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal konfirmasi hapus                                             */
/* ------------------------------------------------------------------ */
function ModalKonfirmasi({ jurnal, sedangHapus, onBatal, onKonfirmasi }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={onBatal} aria-hidden="true" />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-red-100 text-red-600">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-forest-950">Hapus Jurnal?</h2>
        </div>
        <p className="text-sm text-forest-700/70">
          Jurnal <strong className="text-forest-900">"{jurnal?.judul}"</strong> akan dihapus
          secara permanen beserta seluruh dokumennya. Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onBatal}
            disabled={sedangHapus}
            className="flex-1 rounded-xl border border-forest-900/15 px-4 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onKonfirmasi}
            disabled={sedangHapus}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {sedangHapus ? <Loader2 className="size-4 animate-spin" /> : null}
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal form jurnal (tambah / edit)                                  */
/* ------------------------------------------------------------------ */
function ModalFormJurnal({ mode, data, kategori, sedangSimpan, error, onBatal, onSimpan }) {
  const [form, setForm] = useState(() =>
    mode === 'edit' && data
      ? {
          judul:            data.judul             || '',
          penulis:          data.penulis            || '',
          abstrak:          data.abstrak            || '',
          tahun_terbit:     String(data.tahun_terbit || ''),
          kata_kunci:       data.kata_kunci          || '',
          kategori_id:      String(data.kategori_id  || ''),
          penerbit:         data.penerbit            || '',
          status_publikasi: data.status_publikasi    || 'draft',
        }
      : { ...FORM_KOSONG }
  );

  const [validasi, setValidasi] = useState({});

  function ubahField(nama, nilai) {
    setForm((prev) => ({ ...prev, [nama]: nilai }));
    if (validasi[nama]) setValidasi((prev) => ({ ...prev, [nama]: '' }));
  }

  function periksa() {
    const err = {};
    const tahun = String(form.tahun_terbit || '').trim();
    const tahunMaks = new Date().getFullYear() + 1;

    if (!form.judul.trim()) err.judul = 'Judul wajib diisi.';
    else if (form.judul.trim().length < 3) err.judul = 'Judul minimal 3 karakter.';

    if (!form.penulis.trim()) err.penulis = 'Penulis wajib diisi.';
    else if (form.penulis.trim().length < 2) err.penulis = 'Penulis minimal 2 karakter.';

    if (!form.abstrak.trim()) err.abstrak = 'Abstrak wajib diisi.';
    else if (form.abstrak.trim().length < 20) err.abstrak = 'Abstrak minimal 20 karakter.';

    if (!tahun) err.tahun_terbit = 'Tahun terbit wajib diisi.';
    else if (!/^\d{4}$/.test(tahun) || Number(tahun) < 1900 || Number(tahun) > tahunMaks) {
      err.tahun_terbit = `Tahun harus 4 digit antara 1900-${tahunMaks}.`;
    }

    if (!form.kategori_id) err.kategori_id = 'Kategori wajib dipilih.';

    if (!form.kata_kunci.trim()) err.kata_kunci = 'Kata kunci wajib diisi.';
    else if (form.kata_kunci.trim().length < 2) err.kata_kunci = 'Kata kunci minimal 2 karakter.';

    if (!form.penerbit.trim()) err.penerbit = 'Penerbit wajib diisi.';
    else if (form.penerbit.trim().length < 2) err.penerbit = 'Penerbit minimal 2 karakter.';

    return err;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = periksa();
    if (Object.keys(err).length > 0) { setValidasi(err); return; }
    onSimpan({ ...form, tahun_terbit: Number(form.tahun_terbit) });
  }

  const inputKelas = (nama) =>
    `field ${validasi[nama] ? 'border-red-400 focus:border-red-400 focus:ring-red-200/50' : ''}`;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 py-10" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={onBatal} aria-hidden="true" />
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        {/* Header modal */}
        <div className="flex items-center justify-between border-b border-forest-900/8 px-6 py-4">
          <h2 className="text-base font-semibold text-forest-950">
            {mode === 'edit' ? 'Edit Jurnal' : 'Tambah Jurnal Baru'}
          </h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onBatal}
            className="rounded-lg p-1.5 text-forest-500 transition hover:bg-forest-50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Error dari server */}
        {error && (
          <div className="mx-6 mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
          {/* Judul */}
          <div>
            <label htmlFor="judul" className="label-field">Judul Jurnal <span className="text-red-500">*</span></label>
            <input id="judul" type="text" value={form.judul} onChange={(e) => ubahField('judul', e.target.value)}
              placeholder="Masukkan judul lengkap jurnal" className={inputKelas('judul')} />
            {validasi.judul && <p className="mt-1 text-xs text-red-600">{validasi.judul}</p>}
          </div>

          {/* Penulis + Penerbit */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="penulis" className="label-field">Penulis <span className="text-red-500">*</span></label>
              <input id="penulis" type="text" value={form.penulis} onChange={(e) => ubahField('penulis', e.target.value)}
                placeholder="Nama penulis" className={inputKelas('penulis')} />
              {validasi.penulis && <p className="mt-1 text-xs text-red-600">{validasi.penulis}</p>}
            </div>
            <div>
              <label htmlFor="penerbit" className="label-field">Penerbit <span className="text-red-500">*</span></label>
              <input id="penerbit" type="text" value={form.penerbit} onChange={(e) => ubahField('penerbit', e.target.value)}
                placeholder="Nama penerbit / lembaga" className={inputKelas('penerbit')} />
              {validasi.penerbit && <p className="mt-1 text-xs text-red-600">{validasi.penerbit}</p>}
            </div>
          </div>

          {/* Tahun + Kategori + Status */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="tahun_terbit" className="label-field">Tahun Terbit <span className="text-red-500">*</span></label>
              <input id="tahun_terbit" type="text" inputMode="numeric" maxLength={4}
                value={form.tahun_terbit} onChange={(e) => ubahField('tahun_terbit', e.target.value)}
                placeholder="2024" className={inputKelas('tahun_terbit')} />
              {validasi.tahun_terbit && <p className="mt-1 text-xs text-red-600">{validasi.tahun_terbit}</p>}
            </div>
            <div>
              <label htmlFor="kategori_id" className="label-field">Kategori <span className="text-red-500">*</span></label>
              <select id="kategori_id" value={form.kategori_id} onChange={(e) => ubahField('kategori_id', e.target.value)}
                className={`field ${validasi.kategori_id ? 'border-red-400' : ''}`}>
                <option value="">— Pilih Kategori —</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>{k.nama_kategori}</option>
                ))}
              </select>
              {validasi.kategori_id && <p className="mt-1 text-xs text-red-600">{validasi.kategori_id}</p>}
            </div>
            <div>
              <label htmlFor="status" className="label-field">Status</label>
              <select id="status" value={form.status_publikasi} onChange={(e) => ubahField('status_publikasi', e.target.value)} className="field">
                <option value="draft">Draft</option>
                <option value="published">Dipublikasikan</option>
              </select>
            </div>
          </div>

          {/* Kata kunci */}
          <div>
            <label htmlFor="kata_kunci" className="label-field">Kata Kunci <span className="text-red-500">*</span></label>
            <input id="kata_kunci" type="text" value={form.kata_kunci}
              onChange={(e) => ubahField('kata_kunci', e.target.value)}
              placeholder="pisahkan dengan koma: pendidikan, teknologi, riset" className={inputKelas('kata_kunci')} />
            {validasi.kata_kunci && <p className="mt-1 text-xs text-red-600">{validasi.kata_kunci}</p>}
          </div>

          {/* Abstrak */}
          <div>
            <label htmlFor="abstrak" className="label-field">Abstrak <span className="text-red-500">*</span></label>
            <textarea id="abstrak" rows={5} value={form.abstrak}
              onChange={(e) => ubahField('abstrak', e.target.value)}
              placeholder="Ringkasan jurnal (minimal 20 karakter)…" className={`${inputKelas('abstrak')} resize-none`} />
            {validasi.abstrak && <p className="mt-1 text-xs text-red-600">{validasi.abstrak}</p>}
          </div>

          {/* Tombol aksi */}
          <div className="flex justify-end gap-3 border-t border-forest-900/6 pt-4">
            <button type="button" onClick={onBatal} disabled={sedangSimpan}
              className="rounded-xl border border-forest-900/15 px-5 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50">
              Batal
            </button>
            <button type="submit" disabled={sedangSimpan}
              className="btn btn-primary flex items-center gap-2 disabled:opacity-60">
              {sedangSimpan ? <Loader2 className="size-4 animate-spin" /> : null}
              {mode === 'edit' ? 'Simpan Perubahan' : 'Tambah Jurnal'}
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
function KelolaJurnalPage() {
  useDocumentTitle('Kelola Jurnal');

  /* State data */
  const [jurnal,    setJurnal]    = useState([]);
  const [meta,      setMeta]      = useState(null);
  const [kategori,  setKategori]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  /* State filter */
  const [search,    setSearch]    = useState('');
  const [filKategori, setFilKategori] = useState('');
  const [filStatus, setFilStatus] = useState('');
  const [filTahun,  setFilTahun]  = useState('');
  const [halaman,   setHalaman]   = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  /* State modal */
  const [modalForm,     setModalForm]     = useState(null); // null | 'tambah' | 'edit'
  const [jurnalDipilih, setJurnalDipilih] = useState(null);
  const [modalHapus,    setModalHapus]    = useState(null);
  const [errorForm,     setErrorForm]     = useState('');
  const [sedangSimpan,  setSedangSimpan]  = useState(false);
  const [sedangHapus,   setSedangHapus]   = useState(false);
  const [notif,         setNotif]         = useState('');

  /* Muat kategori sekali */
  useEffect(() => {
    ambilSemuaKategori().then(setKategori).catch(() => {});
  }, []);

  /* Muat jurnal saat filter berubah */
  const muatJurnal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: halaman, limit: 10,
        ...(debouncedSearch && { q: debouncedSearch }),
        ...(filKategori && { kategori: filKategori }),
        ...(filStatus && { status: filStatus }),
        ...(filTahun && { tahun: filTahun }),
      };
      const { data, meta: m } = await ambilDaftarJurnalAdmin(params);
      setJurnal(data);
      setMeta(m);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setLoading(false);
    }
  }, [halaman, debouncedSearch, filKategori, filStatus, filTahun]);

  useEffect(() => { muatJurnal(); }, [muatJurnal]);

  /* Reset ke halaman 1 saat filter berubah */
  useEffect(() => { setHalaman(1); }, [debouncedSearch, filKategori, filStatus, filTahun]);

  /* ---- Simpan jurnal (tambah / edit) ---- */
  async function handleSimpan(payload) {
    setSedangSimpan(true);
    setErrorForm('');
    try {
      if (modalForm === 'edit') {
        await perbaruiJurnal(jurnalDipilih.id, payload);
        setNotif('Jurnal berhasil diperbarui.');
      } else {
        await tambahJurnal(payload);
        setNotif('Jurnal berhasil ditambahkan.');
      }
      setModalForm(null);
      setJurnalDipilih(null);
      muatJurnal();
      setTimeout(() => setNotif(''), 4000);
    } catch (err) {
      setErrorForm(ambilPesanError(err));
    } finally {
      setSedangSimpan(false);
    }
  }

  /* ---- Hapus jurnal ---- */
  async function handleHapus() {
    setSedangHapus(true);
    try {
      await hapusJurnal(modalHapus.id);
      setNotif('Jurnal berhasil dihapus.');
      setModalHapus(null);
      muatJurnal();
      setTimeout(() => setNotif(''), 4000);
    } catch (err) {
      setNotif('');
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
          <h1 className="mt-1 font-display text-2xl text-forest-950">Kelola Jurnal</h1>
        </div>
        <button
          type="button"
          onClick={() => { setModalForm('tambah'); setJurnalDipilih(null); setErrorForm(''); }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Jurnal
        </button>
      </div>

      {/* Notif sukses */}
      {notif && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notif}
        </div>
      )}

      {/* Error global */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Filter & search */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-forest-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, penulis, atau kata kunci…"
            className="field pl-9"
          />
        </div>
        <select value={filKategori} onChange={(e) => setFilKategori(e.target.value)} className="field w-auto">
          <option value="">Semua Kategori</option>
          {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
        </select>
        <select value={filStatus} onChange={(e) => setFilStatus(e.target.value)} className="field w-auto">
          <option value="">Semua Status</option>
          <option value="published">Dipublikasikan</option>
          <option value="draft">Draft</option>
        </select>
        <select value={filTahun} onChange={(e) => setFilTahun(e.target.value)} className="field w-auto">
          <option value="">Semua Tahun</option>
          {OPSI_TAHUN.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Tabel */}
      <div className="overflow-hidden rounded-2xl border border-forest-900/8 bg-white/80 shadow-sm">
        {loading ? (
          <div className="py-16"><Spinner label="Memuat jurnal…" /></div>
        ) : jurnal.length === 0 ? (
          <EmptyState
            judul="Belum ada jurnal"
            deskripsi="Tambah jurnal pertama atau ubah filter pencarian."
            ikon={BookOpen}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-forest-900/6 bg-forest-50/60">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">#</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Judul</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Penulis</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Kategori</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Tahun</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-forest-600/70">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-forest-600/70">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-900/5">
                  {jurnal.map((j, idx) => (
                    <tr key={j.id} className="transition hover:bg-forest-50/40">
                      <td className="px-4 py-3 text-xs text-forest-500">
                        {meta ? (meta.page - 1) * meta.per_page + idx + 1 : idx + 1}
                      </td>
                      <td className="max-w-xs px-4 py-3">
                        <p className="line-clamp-2 font-medium text-forest-900">{j.judul}</p>
                      </td>
                      <td className="px-4 py-3 text-forest-700">{j.penulis}</td>
                      <td className="px-4 py-3 text-forest-600">{j.kategori?.nama_kategori || '—'}</td>
                      <td className="px-4 py-3 text-forest-600">{j.tahun_terbit}</td>
                      <td className="px-4 py-3"><BadgeStatus status={j.status_publikasi} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            aria-label="Edit jurnal"
                            onClick={() => { setJurnalDipilih(j); setModalForm('edit'); setErrorForm(''); }}
                            className="rounded-lg p-1.5 text-forest-600 transition hover:bg-forest-100"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Hapus jurnal"
                            onClick={() => setModalHapus(j)}
                            className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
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

            {/* Pagination */}
            {meta && meta.total_pages > 1 && (
              <div className="flex items-center justify-between border-t border-forest-900/6 px-4 py-3">
                <p className="text-xs text-forest-600/60">
                  Halaman {meta.page} dari {meta.total_pages} ({meta.total} data)
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={meta.page <= 1}
                    onClick={() => setHalaman((h) => h - 1)}
                    className="flex size-8 items-center justify-center rounded-lg border border-forest-900/12 text-forest-700 transition hover:bg-forest-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={meta.page >= meta.total_pages}
                    onClick={() => setHalaman((h) => h + 1)}
                    className="flex size-8 items-center justify-center rounded-lg border border-forest-900/12 text-forest-700 transition hover:bg-forest-50 disabled:opacity-40"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal form tambah/edit */}
      {modalForm && (
        <ModalFormJurnal
          mode={modalForm}
          data={jurnalDipilih}
          kategori={kategori}
          sedangSimpan={sedangSimpan}
          error={errorForm}
          onBatal={() => { setModalForm(null); setJurnalDipilih(null); }}
          onSimpan={handleSimpan}
        />
      )}

      {/* Modal konfirmasi hapus */}
      {modalHapus && (
        <ModalKonfirmasi
          jurnal={modalHapus}
          sedangHapus={sedangHapus}
          onBatal={() => setModalHapus(null)}
          onKonfirmasi={handleHapus}
        />
      )}
    </div>
  );
}

export default KelolaJurnalPage;