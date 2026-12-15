import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileText,
  Lock,
  ShieldCheck,
  UserRound,
  Building2,
  Tag,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { ambilDetailJurnal, ambilDaftarJurnal } from '../../services/journalService';
import { ambilPesanError } from '../../services/api';
import { formatUkuranBerkas, pecahKataKunci } from '../../utils/format';
import { UNIVERSITY_NAME } from '../../utils/constants';

function BarisMeta({ ikon: Ikon, label, children }) {
  return (
    <div className="flex gap-3 border-b border-navy-100 py-3.5 last:border-0">
      <Ikon className="mt-0.5 size-4 shrink-0 text-primary-600" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-navy-600/50">
          {label}
        </dt>
        <dd className="mt-1 text-[0.86rem] leading-relaxed text-navy-900">{children}</dd>
      </div>
    </div>
  );
}

function DetailJurnalPage() {
  const { id } = useParams();
  const [jurnal, setJurnal] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [tidakDitemukan, setTidakDitemukan] = useState(false);
  const [terkait, setTerkait] = useState([]);
  const [percobaan, setPercobaan] = useState(0);

  useDocumentTitle(jurnal?.judul || 'Detail Jurnal');

  useEffect(() => {
    let aktif = true;
    setMemuat(true);
    setGalat('');
    setTidakDitemukan(false);
    setJurnal(null);
    setTerkait([]);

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
  }, [id, percobaan]);

  useEffect(() => {
    if (!jurnal?.kategori?.nama_kategori) return undefined;

    const pengendali = new AbortController();
    let aktif = true;

    ambilDaftarJurnal(
      { kategori: jurnal.kategori.nama_kategori, limit: 4, page: 1 },
      pengendali.signal
    )
      .then((hasil) => {
        if (!aktif) return;
        setTerkait((hasil.data || []).filter((item) => item.id !== jurnal.id).slice(0, 3));
      })
      .catch(() => {
        /* bagian rekomendasi bersifat tambahan */
      });

    return () => {
      aktif = false;
      pengendali.abort();
    };
  }, [jurnal?.id, jurnal?.kategori?.nama_kategori]);

  if (memuat) {
    return (
      <div className="container-page py-24">
        <Spinner label="Memuat detail jurnal…" />
      </div>
    );
  }

  if (galat && !jurnal) {
    return (
      <div className="container-page py-16 lg:py-24">
        <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Katalog', to: '/katalog' }, { label: 'Detail' }]} />
        <div className="mx-auto mt-10 max-w-xl">
          <ErrorState
            judul="Detail jurnal gagal dimuat"
            pesan={galat}
            aksi={
              <button
                type="button"
                onClick={() => setPercobaan((nilai) => nilai + 1)}
                className="btn btn-outline text-[0.78rem]"
              >
                Coba lagi
              </button>
            }
          />
        </div>
      </div>
    );
  }

  if (tidakDitemukan || !jurnal) {
    return (
      <div className="container-page py-16 lg:py-24">
        <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Katalog', to: '/katalog' }, { label: 'Detail' }]} />
        <div className="mx-auto mt-10 max-w-xl">
          <EmptyState
            ikon={BookOpen}
            judul="Jurnal tidak ditemukan"
            deskripsi="Judul ini tidak tersedia pada katalog publik. Kemungkinan jurnal masih berstatus draf atau telah dihapus oleh administrator perpustakaan."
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

  const dokumen = jurnal.daftar_dokumen || [];
  const adaDokumen = dokumen.length > 0;
  const kataKunci = pecahKataKunci(jurnal.kata_kunci);
  const dokumenUtama = dokumen[0];

  return (
    <>
      <section className="border-b border-navy-100 bg-white">
        <div className="container-page py-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Katalog Jurnal', to: '/katalog' },
              { label: jurnal.kategori?.nama_kategori || 'Detail jurnal' },
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-12">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy">{jurnal.kategori?.nama_kategori || 'Umum'}</Badge>
                <Badge tone="muted">
                  <CalendarDays className="size-3" aria-hidden="true" />
                  {jurnal.tahun_terbit}
                </Badge>
                <Badge tone="outline">
                  {adaDokumen ? 'Tersedia untuk dibaca' : 'Dokumen belum tersedia'}
                </Badge>
              </div>

              <h1 className="mt-5 max-w-3xl text-balance text-[2rem] leading-[1.12] tracking-tight text-navy-900 sm:text-[2.6rem]">
                {jurnal.judul}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.86rem] text-navy-600/75">
                <span className="inline-flex items-center gap-2">
                  <UserRound className="size-4 text-primary-600" aria-hidden="true" />
                  <span>
                    <span className="sr-only">Penulis: </span>
                    {jurnal.penulis}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Building2 className="size-4 text-primary-600" aria-hidden="true" />
                  {jurnal.penerbit}
                </span>
              </div>

              {kataKunci.length > 0 ? (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <Tag className="size-3.5 text-primary-600" aria-hidden="true" />
                  {kataKunci.map((kata) => (
                    <Link
                      key={kata}
                      to={`/katalog?q=${encodeURIComponent(kata)}`}
                      className="chip transition hover:border-primary-300 hover:bg-navy-50"
                    >
                      {kata}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="rounded-xl border border-navy-100 bg-white p-6 shadow-card lg:sticky lg:top-24">
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-navy-600/50">
                Ketersediaan akses
              </p>

              {adaDokumen ? (
                <>
                  <p className="mt-3 flex items-start gap-2 text-[0.85rem] font-medium leading-snug text-navy-800">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-navy-500" aria-hidden="true" />
                    Dokumen dapat dibaca online
                  </p>
                  <div className="mt-3 rounded-lg bg-navy-50 px-4 py-3 text-[0.78rem] text-navy-700/75">
                    <p className="flex items-center gap-2 font-medium text-navy-800">
                      <FileText className="size-3.5" aria-hidden="true" />
                      {dokumenUtama.nama_file}
                    </p>
                    <p className="mt-1 pl-6 text-[0.72rem] text-navy-600/60">
                      {dokumenUtama.format_file} · {formatUkuranBerkas(dokumenUtama.ukuran_file)}
                      {dokumen.length > 1 ? ` · ${dokumen.length} dokumen` : ''}
                    </p>
                  </div>

                  <Link
                    to={`/jurnal/${jurnal.id}/baca`}
                    className="btn btn-primary mt-5 w-full text-[0.85rem] py-3"
                  >
                    <BookOpen className="size-4" aria-hidden="true" />
                    Baca Jurnal Online
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-3 flex items-start gap-2 text-[0.85rem] font-medium leading-snug text-navy-800">
                    <Lock className="mt-0.5 size-4 shrink-0 text-primary-600" aria-hidden="true" />
                    Dokumen belum tersedia
                  </p>
                  <p className="mt-2 text-[0.78rem] leading-relaxed text-navy-600/65">
                    Berkas jurnal ini belum diunggah atau sedang dibatasi oleh perpustakaan.
                    Silakan hubungi petugas untuk informasi lebih lanjut.
                  </p>
                  <button type="button" disabled className="btn btn-disabled mt-5 w-full text-[0.85rem] py-3">
                    <BookOpen className="size-4" aria-hidden="true" />
                    Baca Jurnal Online
                  </button>
                </>
              )}

              <div className="mt-5 flex items-start gap-2 border-t border-navy-100 pt-4 text-[0.68rem] leading-relaxed text-navy-600/50">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                Dokumen hanya dapat dibaca di dalam aplikasi. Tidak tersedia unduhan.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_22rem] lg:gap-12">
        <div className="space-y-8">
          <article className="rounded-xl border border-navy-100 bg-white p-7 shadow-card lg:p-9">
            <p className="eyebrow">Abstrak</p>
            <h2 className="mt-2 font-display text-2xl text-navy-900">Ringkasan Penelitian</h2>
            <p className="mt-5 whitespace-pre-line text-[0.92rem] leading-[1.85] text-navy-700/80">
              {jurnal.abstrak}
            </p>
          </article>

          <section className="rounded-xl border border-navy-100 bg-white p-7 shadow-card lg:p-9">
            <p className="eyebrow">Informasi Publikasi</p>
            <h2 className="mt-2 font-display text-2xl text-navy-900">Metadata Jurnal</h2>

            <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
              <BarisMeta ikon={UserRound} label="Penulis">
                {jurnal.penulis}
              </BarisMeta>
              <BarisMeta ikon={CalendarDays} label="Tahun Terbit">
                {jurnal.tahun_terbit}
              </BarisMeta>
              <BarisMeta ikon={Tag} label="Kategori">
                {jurnal.kategori?.nama_kategori || 'Tanpa kategori'}
              </BarisMeta>
              <BarisMeta ikon={Building2} label="Penerbit / Sumber">
                {jurnal.penerbit}
              </BarisMeta>
              <BarisMeta ikon={FileText} label="Kata Kunci">
                {kataKunci.length > 0 ? kataKunci.join(' · ') : '—'}
              </BarisMeta>
              <BarisMeta ikon={BookOpen} label="Jumlah Dokumen">
                {dokumen.length > 0 ? `${dokumen.length} berkas PDF` : 'Belum ada berkas'}
              </BarisMeta>
            </dl>
          </section>

          {dokumen.length > 1 ? (
            <section className="rounded-xl border border-navy-100 bg-white p-7 shadow-card lg:p-9">
              <p className="eyebrow">Berkas Tersedia</p>
              <h2 className="mt-2 font-display text-2xl text-navy-900">Pilih Dokumen</h2>
              <ul className="mt-5 space-y-2">
                {dokumen.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/jurnal/${jurnal.id}/baca?dokumen=${item.id}`}
                      className="group flex items-center justify-between gap-4 rounded-lg border border-navy-100 px-4 py-3 transition hover:border-primary-300 hover:bg-navy-50"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-600">
                          <FileText className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[0.84rem] font-medium text-navy-900">
                            {item.nama_file}
                          </span>
                          <span className="block text-[0.7rem] text-navy-600/50">
                            {item.format_file} · {formatUkuranBerkas(item.ukuran_file)}
                          </span>
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[0.74rem] font-semibold text-navy-700">
                        Baca
                        <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-5">
          <div className="rounded-xl border border-navy-100 bg-white p-6">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-navy-600/50">
              Hak Cipta
            </p>
            <p className="mt-2.5 text-[0.78rem] leading-relaxed text-navy-600/70">
              Karya ilmiah ini merupakan milik penulis dan penerbit. Pembacaan online
              disediakan untuk keperluan studi dan penelitian sivitas akademika
              {UNIVERSITY_NAME}.
            </p>
          </div>

          <div className="rounded-xl border border-navy-100 bg-white p-6">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-navy-600/50">
              Telusuri Lagi
            </p>
            <div className="mt-3 space-y-2">
              <Link
                to={`/katalog?kategori=${encodeURIComponent(jurnal.kategori?.nama_kategori || '')}`}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-[0.8rem] font-medium text-navy-700 transition hover:bg-navy-50"
              >
                Kategori {jurnal.kategori?.nama_kategori}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                to={`/katalog?tahun=${jurnal.tahun_terbit}`}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-[0.8rem] font-medium text-navy-700 transition hover:bg-navy-50"
              >
                Terbitan tahun {jurnal.tahun_terbit}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/katalog"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-[0.8rem] font-medium text-navy-700 transition hover:bg-navy-50"
              >
                Seluruh Katalog
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>
      </section>

      {terkait.length > 0 ? (
        <section className="border-t border-navy-100 bg-white">
          <div className="container-page py-12 lg:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Koleksi Terkait</p>
                <h2 className="mt-2 font-display text-2xl text-navy-900">
                  Jurnal lain di kategori {jurnal.kategori?.nama_kategori}
                </h2>
              </div>
              <Link
                to={`/katalog?kategori=${encodeURIComponent(jurnal.kategori?.nama_kategori || '')}`}
                className="text-sm font-semibold text-navy-700 underline-offset-4 hover:text-primary-600 hover:underline"
              >
                Lihat semua
              </Link>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 md:grid-cols-3">
              {terkait.map((item, index) => (
                <Link
                  key={item.id}
                  to={`/jurnal/${item.id}`}
                  className="group flex flex-col rounded-xl border border-navy-100 bg-white p-5 transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-lift"
                >
                  <span className="flex items-center justify-between text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-navy-600/75">
                    {item.tahun_terbit}
                    <span className="font-display italic text-navy-200/40">
                      0{index + 1}
                    </span>
                  </span>
                  <span className="mt-3 line-clamp-3 font-display text-[1.05rem] leading-snug text-navy-900">
                    {item.judul}
                  </span>
                  <span className="mt-3 flex items-center gap-1.5 text-[0.74rem] text-navy-600/60">
                    <UserRound className="size-3.5" aria-hidden="true" />
                    {item.penulis}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

export default DetailJurnalPage;