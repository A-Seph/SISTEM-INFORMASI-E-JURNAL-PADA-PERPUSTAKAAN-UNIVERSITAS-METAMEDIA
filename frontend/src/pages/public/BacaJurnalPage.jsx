import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  FileText,
  Keyboard,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import PdfViewer from '../../components/journal/PdfViewer';
import { ambilDetailJurnal } from '../../services/journalService';
import { ambilPesanError } from '../../services/api';
import { formatUkuranBerkas } from '../../utils/format';

function BacaJurnalPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jurnal, setJurnal] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [tidakDitemukan, setTidakDitemukan] = useState(false);

  useDocumentTitle(jurnal ? `Baca: ${jurnal.judul}` : 'Baca Online');

  useEffect(() => {
    let aktif = true;
    setMemuat(true);
    setGalat('');
    setTidakDitemukan(false);
    setJurnal(null);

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
    return ditemukan || dokumen[0] || null;
  }, [dokumen, searchParams]);

  if (memuat) {
    return (
      <div className="container-page py-24">
        <Spinner label="Menyiapkan pembaca jurnal…" />
      </div>
    );
  }

  if (galat) {
    return (
      <div className="container-page py-16">
        <ErrorState judul="Pembaca jurnal gagal dimuat" pesan={galat} aksi={<Link to="/katalog" className="btn btn-outline text-[0.78rem]">Kembali ke katalog</Link>} />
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
            deskripsi="Jurnal yang Anda tuju tidak tersedia pada katalog publik atau belum dipublikasikan."
            aksi={
              <Link to="/katalog" className="btn btn-primary text-[0.8rem]">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Kembali ke katalog
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (dokumen.length === 0) {
    return (
      <div className="container-page py-16 lg:py-24">
        <div className="mx-auto max-w-xl">
          <EmptyState
            ikon={FileText}
            judul="Dokumen belum tersedia"
            deskripsi="Jurnal ini belum memiliki berkas yang dapat dibaca secara online. Kemungkinan dokumen sedang dibatasi atau belum diunggah oleh administrator."
            aksi={
              <Link to={`/jurnal/${jurnal.id}`} className="btn btn-primary text-[0.8rem]">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Kembali ke detail jurnal
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-navy-50 pb-16">
      <section className="border-b border-navy-100 bg-white">
        <div className="container-page py-6 lg:py-8">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Katalog', to: '/katalog' },
              { label: 'Detail', to: `/jurnal/${jurnal.id}` },
              { label: 'Baca Online' },
            ]}
          />

          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">
                  <BookOpen className="size-3" aria-hidden="true" />
                  Pembaca online
                </Badge>
                <Badge tone="muted">{jurnal.kategori?.nama_kategori || 'Umum'}</Badge>
              </div>

              <h1 className="mt-3 max-w-3xl text-balance font-display text-[1.7rem] leading-tight tracking-tight text-navy-900 sm:text-[2.2rem]">
                {jurnal.judul}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.8rem] text-navy-600/65">
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="size-3.5 text-primary-600" aria-hidden="true" />
                  {jurnal.penulis}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-primary-600" aria-hidden="true" />
                  {jurnal.tahun_terbit}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="size-3.5" aria-hidden="true" />
                  {dokumenAktif?.format_file || 'PDF'} ·{' '}
                  {formatUkuranBerkas(dokumenAktif?.ukuran_file)}
                </span>
              </div>
            </div>

            <Link to={`/jurnal/${jurnal.id}`} className="btn btn-outline shrink-0 text-[0.78rem]">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke detail
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page pt-8">
        {dokumen.length > 1 ? (
          <div className="mb-6 rounded-xl border border-navy-100 bg-white p-5">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-navy-600/50">
              Pilih berkas
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {dokumen.map((item) => {
                const aktif = item.id === dokumenAktif?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const berikut = new URLSearchParams(searchParams);
                      berikut.set('dokumen', String(item.id));
                      setSearchParams(berikut, { replace: true });
                    }}
                    aria-pressed={aktif}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-[0.76rem] font-medium transition ${
                      aktif
                        ? 'border-primary-500 bg-primary-50 text-primary-600'
                        : 'border-navy-100 text-navy-600 hover:border-primary-300 hover:bg-navy-50'
                    }`}
                  >
                    <FileText className="size-3.5" aria-hidden="true" />
                    {item.nama_file}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <PdfViewer jurnalId={jurnal.id} dokumen={dokumenAktif} />

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-navy-100 bg-white px-4 py-3 text-[0.74rem] leading-relaxed text-navy-600/65">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-navy-500" aria-hidden="true" />
            <span>
              Dokumen disajikan melalui endpoint perpustakaan dan hanya untuk pembacaan.
              Aplikasi tidak menyediakan tombol maupun menu unduh.
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-navy-100 bg-white px-4 py-3 text-[0.74rem] leading-relaxed text-navy-600/65">
            <Keyboard className="mt-0.5 size-4 shrink-0 text-navy-500" aria-hidden="true" />
            <span>
              Klik area dokumen lalu gunakan tombol panah kiri/kanan untuk berpindah halaman.
              Gunakan kontrol zoom untuk memperbesar teks.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BacaJurnalPage;