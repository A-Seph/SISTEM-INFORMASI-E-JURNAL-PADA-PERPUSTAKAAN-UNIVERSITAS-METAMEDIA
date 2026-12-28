import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import {
  ambilDaftarJurnalAdmin,
  ambilSemuaKategori,
  hapusJurnal,
  perbaruiJurnal,
  tambahJurnal,
  unggahCover,
  unggahDokumen,
} from '../../services/adminService';
import { ambilPesanError } from '../../services/api';
import { ADMIN_DUMMY_CATEGORIES, ADMIN_DUMMY_JOURNALS } from '../../data/adminDummyData';

const FORM_KOSONG = {
  judul: '',
  penulis: '',
  abstrak: '',
  kategori_id: '',
  penerbit: 'Perpustakaan Universitas Metamedia',
  kata_kunci: '',
  volume: 'Vol. 1',
  nomor: 'No. 1',
  tahun_terbit: String(new Date().getFullYear()),
  cover_path: '',
  coverFile: null,
  filePdf: null,
  status_publikasi: 'published',
};

function labelStatus(status) {
  return status === 'published' || status === 'Terbit' ? 'Terbit' : 'Draf';
}

function KelolaJurnalPage() {
  useDocumentTitle('Kelola Jurnal');
  const [searchParams] = useSearchParams();

  const [daftarJurnal, setDaftarJurnal] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [memuat, setMemuat] = useState(true);

  const [kataCari, setKataCari] = useState(searchParams.get('q') || '');
  const [filterKategori, setFilterKategori] = useState('');
  const [filterTahun, setFilterTahun] = useState('');
  const [halaman, setHalaman] = useState(1);
  const PER_HALAMAN = 10;

  const [modalForm, setModalForm] = useState(false);
  const [modeEditId, setModeEditId] = useState(null);
  const [form, setForm] = useState(FORM_KOSONG);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galatForm, setGalatForm] = useState('');

  const [detailJurnal, setDetailJurnal] = useState(null);
  const [hapusTarget, setHapusTarget] = useState(null);

  const muatData = useCallback(async () => {
    setMemuat(true);
    try {
      const [hasilJurnal, hasilKat] = await Promise.all([
        ambilDaftarJurnalAdmin({ limit: 100, page: 1 }),
        ambilSemuaKategori(),
      ]);
      setDaftarJurnal(hasilJurnal.data || []);
      setKategoriList(hasilKat || []);
    } catch {
      setDaftarJurnal(ADMIN_DUMMY_JOURNALS);
      setKategoriList(ADMIN_DUMMY_CATEGORIES);
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatData();
  }, [muatData]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setKataCari(q);
  }, [searchParams]);

  const daftarTahun = useMemo(
    () => [...new Set(daftarJurnal.map((j) => j.tahun_terbit))].filter(Boolean).sort((a, b) => b - a),
    [daftarJurnal]
  );

  const jurnalTersaring = useMemo(() => {
    const q = kataCari.trim().toLowerCase();
    return daftarJurnal.filter((j) => {
      if (filterKategori && j.kategori?.nama_kategori !== filterKategori) return false;
      if (filterTahun && String(j.tahun_terbit) !== filterTahun) return false;
      if (q) {
        const gabungan = `${j.judul} ${j.penulis} ${j.abstrak}`.toLowerCase();
        if (!gabungan.includes(q)) return false;
      }
      return true;
    });
  }, [daftarJurnal, kataCari, filterKategori, filterTahun]);

  const bukaTambah = () => {
    setModeEditId(null);
    setGalatForm('');
    setForm({
      ...FORM_KOSONG,
      kategori_id: kategoriList[0]?.id ? String(kategoriList[0].id) : '',
    });
    setModalForm(true);
  };

  const bukaEdit = (jurnal) => {
    setModeEditId(jurnal.id);
    setGalatForm('');
    setForm({
      judul: jurnal.judul || '',
      penulis: jurnal.penulis || '',
      abstrak: jurnal.abstrak || '',
      kategori_id: jurnal.kategori_id ? String(jurnal.kategori_id) : String(jurnal.kategori?.id || ''),
      penerbit: jurnal.penerbit || 'Perpustakaan Universitas Metamedia',
      kata_kunci: jurnal.kata_kunci || '',
      volume: jurnal.volume || 'Vol. 1',
      nomor: jurnal.nomor || 'No. 1',
      tahun_terbit: String(jurnal.tahun_terbit || new Date().getFullYear()),
      cover_path: jurnal.cover_path || '',
      coverFile: null,
      filePdf: null,
      status_publikasi:
        jurnal.status_publikasi === 'published' || jurnal.status_publikasi === 'Terbit'
          ? 'published'
          : 'draft',
    });
    setModalForm(true);
  };

  const simpanForm = async (e) => {
    e.preventDefault();
    setGalatForm('');

    if (form.abstrak.trim().length < 20) {
      setGalatForm('Abstrak minimal 20 karakter.');
      return;
    }
    if (!form.kategori_id) {
      setGalatForm('Kategori wajib dipilih.');
      return;
    }

    setMenyimpan(true);
    try {
      const payload = {
        judul: form.judul.trim(),
        penulis: form.penulis.trim(),
        abstrak: form.abstrak.trim(),
        tahun_terbit: Number(form.tahun_terbit),
        kata_kunci: form.kata_kunci.trim() || form.judul.trim().split(' ').slice(0, 3).join(', '),
        kategori_id: Number(form.kategori_id),
        penerbit: form.penerbit.trim() || 'Perpustakaan Universitas Metamedia',
        status_publikasi: form.status_publikasi,
      };

      let hasil;
      if (modeEditId) {
        hasil = await perbaruiJurnal(modeEditId, payload);
      } else {
        hasil = await tambahJurnal(payload);
      }

      const targetId = hasil?.id || modeEditId;
      if (form.coverFile && targetId) {
        await unggahCover(targetId, form.coverFile);
      }

      if (form.filePdf && targetId) {
        await unggahDokumen(targetId, form.filePdf, {
          mode: modeEditId ? 'ganti' : 'tambah',
          status_akses: 'diizinkan',
        });
      }

      await muatData();
      setModalForm(false);
    } catch (err) {
      setGalatForm(ambilPesanError(err, 'Gagal menyimpan jurnal. Pastikan semua kolom valid.'));
    } finally {
      setMenyimpan(false);
    }
  };

  const konfirmasiHapus = async () => {
    if (!hapusTarget) return;
    try {
      await hapusJurnal(hapusTarget.id);
      await muatData();
    } catch (err) {
      alert(ambilPesanError(err, 'Gagal menghapus jurnal.'));
    } finally {
      setHapusTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar Pencarian, Filter & Tombol Tambah */}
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
              placeholder="Cari judul atau penulis…"
              className="w-full rounded-lg border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#172B4D] focus:border-[#0866D8] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            aria-label="Filter kategori"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
          >
            <option value="">Semua Kategori</option>
            {kategoriList.map((k) => (
              <option key={k.id} value={k.nama_kategori}>
                {k.nama_kategori}
              </option>
            ))}
          </select>

          <select
            value={filterTahun}
            onChange={(e) => setFilterTahun(e.target.value)}
            aria-label="Filter tahun terbit"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
          >
            <option value="">Semua Tahun</option>
            {daftarTahun.map((t) => (
              <option key={t} value={t}>
                {t}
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
          Tambah Jurnal
        </button>
      </div>

      {/* Tabel Daftar Jurnal */}
      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
        {memuat ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="size-6 animate-spin text-[#0866D8]" aria-label="Memuat jurnal" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Jurnal &amp; Penulis</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Tahun</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jurnalTersaring.length > 0 ? (
                  jurnalTersaring
                    .slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN)
                    .map((j) => {
                    const statusLabel = labelStatus(j.status_publikasi);
                    return (
                      <tr key={j.id} className="hover:bg-slate-50/70">
                        <td className="max-w-sm px-4 py-3.5">
                          <p className="line-clamp-1 font-semibold text-[#172B4D]">{j.judul}</p>
                          <p className="mt-0.5 text-[0.72rem] text-slate-500">{j.penulis}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {j.kategori?.nama_kategori || '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {j.tahun_terbit}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${
                              statusLabel === 'Terbit'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailJurnal(j)}
                              title="Lihat Detail"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-[#102D59]"
                            >
                              <Eye className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => bukaEdit(j)}
                              title="Edit"
                              className="rounded-lg border border-slate-200 p-1.5 text-blue-600 transition hover:bg-blue-50"
                            >
                              <Edit3 className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setHapusTarget(j)}
                              title="Hapus"
                              className="rounded-lg border border-slate-200 p-1.5 text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-500">
                      Tidak ada jurnal yang sesuai dengan pencarian atau filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!memuat && jurnalTersaring.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
            <p>
              Menampilkan{' '}
              <span className="font-semibold text-[#172B4D]">
                {(halaman - 1) * PER_HALAMAN + 1}–
                {Math.min(halaman * PER_HALAMAN, jurnalTersaring.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#172B4D]">{jurnalTersaring.length}</span> jurnal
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
                {halaman} / {Math.max(1, Math.ceil(jurnalTersaring.length / PER_HALAMAN))}
              </span>
              <button
                type="button"
                disabled={halaman >= Math.ceil(jurnalTersaring.length / PER_HALAMAN)}
                onClick={() =>
                  setHalaman((p) =>
                    Math.min(Math.ceil(jurnalTersaring.length / PER_HALAMAN), p + 1)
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

      {/* Modal Tambah / Edit Jurnal */}
      {modalForm ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#172B4D]">
                {modeEditId ? 'Edit Jurnal' : 'Tambah Jurnal Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalForm(false)}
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

            <form onSubmit={simpanForm} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Judul Jurnal</label>
                <input
                  type="text"
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  disabled={menyimpan}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Penulis</label>
                  <input
                    type="text"
                    required
                    value={form.penulis}
                    onChange={(e) => setForm({ ...form, penulis: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Kategori</label>
                  <select
                    value={form.kategori_id}
                    onChange={(e) => setForm({ ...form, kategori_id: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  >
                    {kategoriList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama_kategori}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Abstrak <span className="font-normal text-slate-400">(min. 20 karakter)</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.abstrak}
                  onChange={(e) => setForm({ ...form, abstrak: e.target.value })}
                  disabled={menyimpan}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Kata Kunci</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Sistem Informasi, E-Jurnal"
                    value={form.kata_kunci}
                    onChange={(e) => setForm({ ...form, kata_kunci: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Penerbit</label>
                  <input
                    type="text"
                    required
                    value={form.penerbit}
                    onChange={(e) => setForm({ ...form, penerbit: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Volume</label>
                  <input
                    type="text"
                    value={form.volume}
                    onChange={(e) => setForm({ ...form, volume: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Nomor</label>
                  <input
                    type="text"
                    value={form.nomor}
                    onChange={(e) => setForm({ ...form, nomor: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Tahun Terbit</label>
                  <input
                    type="number"
                    min="1900"
                    max="2030"
                    required
                    value={form.tahun_terbit}
                    onChange={(e) => setForm({ ...form, tahun_terbit: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Status Publikasi</label>
                  <select
                    value={form.status_publikasi}
                    onChange={(e) => setForm({ ...form, status_publikasi: e.target.value })}
                    disabled={menyimpan}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
                  >
                    <option value="published">Terbit</option>
                    <option value="draft">Draf</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 font-semibold text-slate-700">
                    <ImageIcon className="size-3.5 text-[#0866D8]" />
                    Cover Jurnal
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={menyimpan}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setForm({
                          ...form,
                          coverFile: file,
                          cover_path: URL.createObjectURL(file),
                        });
                      }
                    }}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#0866D8]"
                  />
                  {form.cover_path ? (
                    <img
                      src={form.cover_path}
                      alt="Preview Cover"
                      className="mt-2 h-20 w-16 rounded-md border border-slate-200 object-cover"
                    />
                  ) : null}
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 font-semibold text-slate-700">
                    <FileText className="size-3.5 text-[#0866D8]" />
                    File PDF Jurnal
                  </label>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={menyimpan}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setForm({ ...form, filePdf: file });
                    }}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#0866D8]"
                  />
                  {form.filePdf ? (
                    <p className="mt-1.5 truncate text-[0.7rem] font-medium text-emerald-700">
                      Dipilih: {form.filePdf.name}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalForm(false)}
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
                  {menyimpan ? 'Menyimpan…' : 'Simpan Jurnal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Modal Detail Jurnal */}
      {detailJurnal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#172B4D]">Detail Jurnal</h2>
              <button
                type="button"
                onClick={() => setDetailJurnal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs text-slate-600">
              <p className="text-sm font-bold text-[#102D59]">{detailJurnal.judul}</p>
              <p>
                <strong className="text-slate-800">Penulis:</strong> {detailJurnal.penulis}
              </p>
              <p>
                <strong className="text-slate-800">Kategori:</strong>{' '}
                {detailJurnal.kategori?.nama_kategori || '—'}
              </p>
              <p>
                <strong className="text-slate-800">Tahun Terbit:</strong>{' '}
                {detailJurnal.tahun_terbit}
              </p>
              <p>
                <strong className="text-slate-800">Penerbit:</strong>{' '}
                {detailJurnal.penerbit || '—'}
              </p>
              <p className="pt-2 leading-relaxed">
                <strong className="block text-slate-800">Abstrak:</strong>
                {detailJurnal.abstrak}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        terbuka={Boolean(hapusTarget)}
        judul="Hapus Jurnal"
        pesan={`Apakah Anda yakin ingin menghapus jurnal "${hapusTarget?.judul}"?`}
        onBatal={() => setHapusTarget(null)}
        onKonfirmasi={konfirmasiHapus}
      />
    </div>
  );
}

export default KelolaJurnalPage;
