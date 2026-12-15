import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  FileText,
  ListTree,
  ShieldCheck,
  User,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import PdfViewer from '../../components/journal/PdfViewer';
import { ambilDetailJurnal } from '../../services/journalService';
import { ambilPesanError } from '../../services/api';
import { LIBRARY_NAME } from '../../utils/constants';

function BacaJurnalPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const [jurnal, setJurnal] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [tidakDitemukan, setTidakDitemukan] = useState(false);

  const [halamanTujuan, setHalamanTujuan] = useState(1);
  const [halamanAktif, setHalamanAktif] = useState(1);

  useDocumentTitle(jurnal ? `Baca: ${jurnal.judul}` : 'Pembaca Online');

  useEffect(() => {
    let aktif = true;
    setMemuat(true);
    setGalat('');
    setTidakDitemukan(false);
    setJurnal(null);
    setHalamanTujuan(1);
    setHalamanAktif(1);

    ambilDetailJurnal(id)
      .then((hasil) => {
        if (!aktif) return;
        setJurnal(hasil);
        setMemuat(false);
      })
      .catch((error) => {
        if (!aktif) return;
        if (error?.response?.status === 404) {
          setTidakDitemukan(true);
        } else {
          setGalat(ambilPesanError(error));
        }
        setMemuat(false);
      });

    return () => {
      aktif = false;
    };
  }, [id]);

  const dokumen = useMemo(() => jurnal?.daftar_dokumen || [], [jurnal]);

  const dokumenAktif = useMemo(() => {
    const diminta = Number.parseInt(searchParams.get('dokumen'), 10);
    const ditemukan = dokumen.find((item) => item.id === diminta);
    return ditemukan || dokumen[0] || { id: 1, nama_file: `${jurnal?.judul || 'Jurnal'}.pdf` };
  }, [dokumen, searchParams, jurnal?.judul]);

  const daftarIsi = useMemo(() => {
    if (jurnal?.daftar_isi?.length) return jurnal.daftar_isi;
    return [
      { halaman: 1, judul: 'Halaman Judul & Abstrak' },
      { halaman: 2, judul: '1. Pendahuluan' },
      { halaman: 3, judul: '2. Metodologi Penelitian' },
      { halaman: 4, judul: '3. Hasil & Pembahasan' },
      { halaman: 5, judul: '4. Kesimpulan & Daftar Pustaka' },
    ];
  }, [jurnal]);

  const handleHalamanBerubah = useCallback((hal) => {
    setHalamanAktif(hal);
  }, []);

  if (memuat) {
    return (
      <div className="container-page py-24">
        <Spinner label="Menyiapkan pembaca jurnal online…" />
      </div>
    );
  }

  if (galat) {
    return (
      <div className="container-page py-16">
        <ErrorState
          judul="Pembaca jurnal gagal dimuat"
          pesan={galat}
          aksi={
            <Link to="/katalog" className="btn btn-outline text-xs">
              Kembali ke Katalog
            </Link>
          }
        />
      </div>
    );
  }

  if (tidakDitemukan || !jurnal) {
    return (
      <div className="container-page py-16 lg:py-24">
        <div className="mx-auto max-w-xl">
          <EmptyState
            ikon={BookOpen}
            judul="Jurnal tidak ditemukan"
            deskripsi="Jurnal yang Anda cari tidak tersedia atau belum dipublikasikan."
            aksi={
              <Link to="/katalog" className="btn btn-primary text-xs">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Kembali ke Katalog
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const volume = jurnal.volume || 'Vol. 1';
  const nomor = jurnal.nomor || 'No. 1';

  return (
    <div className="min-h-screen bg-light-50 pb-14">
      {/* Header Identitas E-Jurnal & Metadata Dokumen */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-5 lg:py-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/logo.png"
                alt="Logo E-Jurnal Universitas Metamedia"
                className="size-8 shrink-0 rounded-lg object-contain"
              />
              <div>
                <p className="text-xs font-bold text-navy-900">
                  Pembaca Online E-Jurnal
                </p>
                <p className="text-[0.7rem] text-slate-500">{LIBRARY_NAME}</p>
              </div>
            </div>

            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition hover:border-primary-300 hover:bg-navy-50"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Kembali ke Katalog
            </Link>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                {jurnal.kategori?.nama_kategori || 'Jurnal Ilmiah'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                <ShieldCheck className="size-3.5 text-primary-600" aria-hidden="true" />
                Hanya Baca Online (Tanpa Unduh)
              </span>
            </div>

            <h1 className="mt-3 font-display text-xl font-bold leading-snug text-navy-900 sm:text-2xl">
              {jurnal.judul}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <User className="size-3.5 text-primary-500" aria-hidden="true" />
                {jurnal.penulis}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3.5 text-primary-500" aria-hidden="true" />
                {volume}, {nomor}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-primary-500" aria-hidden="true" />
                Tahun {jurnal.tahun_terbit}
              </span>
              {jurnal.penerbit ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5 text-primary-500" aria-hidden="true" />
                  {jurnal.penerbit}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Layout Digital Document Reader: Panel Daftar Isi (Kiri) + Pembaca PDF (Kanan) */}
      <section className="container-page pt-6">
        <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
          {/* Panel Daftar Isi di Sebelah Kiri */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-sm font-semibold text-navy-900">
                <ListTree className="size-4 text-primary-500" aria-hidden="true" />
                Daftar Isi
              </h2>

              <nav aria-label="Daftar isi jurnal" className="mt-3 space-y-1">
                {daftarIsi.map((bagian) => {
                  const aktif = halamanAktif === bagian.halaman;
                  return (
                    <button
                      key={`${bagian.halaman}-${bagian.judul}`}
                      type="button"
                      onClick={() => setHalamanTujuan(bagian.halaman)}
                      className={`flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                        aktif
                          ? 'bg-navy-900 font-semibold text-white'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900'
                      }`}
                    >
                      <span className="leading-snug">{bagian.judul}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[0.65rem] font-semibold ${
                          aktif ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        Hal. {bagian.halaman}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="rounded-xl border border-navy-100 bg-navy-50/70 p-4 text-xs leading-relaxed text-navy-800">
              <p className="font-semibold text-navy-900">Ketentuan Akses Mahasiswa</p>
              <p className="mt-1 text-slate-600">
                Dokumen jurnal ini hanya dapat dibaca secara daring melalui sistem. Fitur
                unduh dan akses berkas langsung dinonaktifkan sesuai kebijakan perpustakaan.
              </p>
            </div>
          </aside>

          {/* Area Pembaca Jurnal di Sebelah Kanan */}
          <div className="min-w-0">
            <PdfViewer
              jurnalId={jurnal.id}
              dokumen={dokumenAktif}
              halamanTujuan={halamanTujuan}
              onHalamanBerubah={handleHalamanBerubah}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default BacaJurnalPage;
