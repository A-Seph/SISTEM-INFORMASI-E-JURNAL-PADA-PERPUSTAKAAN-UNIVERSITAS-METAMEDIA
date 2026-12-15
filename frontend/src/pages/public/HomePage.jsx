import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  CalendarDays,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import SearchBar from '../../components/journal/SearchBar';
import JournalCard from '../../components/journal/JournalCard';
import JournalCardSkeleton from '../../components/journal/JournalCardSkeleton';
import ErrorState from '../../components/common/ErrorState';
import Badge from '../../components/common/Badge';
import { ambilDaftarJurnal } from '../../services/journalService';
import { ambilKategori } from '../../services/categoryService';
import { ambilPesanError } from '../../services/api';
import { formatNomorUrut } from '../../utils/format';
import {
  INFORMASI_PERPUSTAKAAN,
  UNIVERSITY_NAME,
} from '../../utils/constants';

const langkahMembaca = [
  {
    nomor: '01',
    judul: 'Telusuri katalog',
    teks: 'Gunakan kata kunci, kategori, atau tahun terbit untuk menemukan jurnal yang relevan dengan kajian Anda.',
  },
  {
    nomor: '02',
    judul: 'Periksa detail',
    teks: 'Baca abstrak, kata kunci, penerbit, serta status ketersediaan dokumen sebelum membuka jurnal.',
  },
  {
    nomor: '03',
    judul: 'Baca di peramban',
    teks: 'Dokumen PDF ditampilkan langsung di dalam aplikasi. Tidak ada tombol unduh pada seluruh halaman.',
  },
];

function HomePage() {
  useDocumentTitle('Beranda');
  const navigate = useNavigate();

  const [kataKunci, setKataKunci] = useState('');
  const [jurnalTerbaru, setJurnalTerbaru] = useState([]);
  const [totalJurnal, setTotalJurnal] = useState(0);
  const [kategori, setKategori] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let aktif = true;
    setMemuat(true);
    setGalat('');

    Promise.allSettled([
      ambilDaftarJurnal({ limit: 6, page: 1 }),
      ambilKategori(),
    ]).then(([hasilJurnal, hasilKategori]) => {
      if (!aktif) return;

      if (hasilJurnal.status === 'fulfilled') {
        setJurnalTerbaru(hasilJurnal.value.data || []);
        setTotalJurnal(hasilJurnal.value.meta?.total || 0);
      } else {
        setGalat(ambilPesanError(hasilJurnal.reason));
      }

      if (hasilKategori.status === 'fulfilled') {
        setKategori(hasilKategori.value || []);
      }

      setMemuat(false);
    });

    return () => {
      aktif = false;
    };
  }, [percobaan]);

  const sorotan = jurnalTerbaru[0];
  const kategoriUtama = useMemo(() => kategori.filter((item) => item.jumlah_jurnal > 0), [kategori]);

  const kirimPencarian = (nilai) => {
    const bersih = String(nilai || '').trim();
    navigate(bersih ? `/katalog?q=${encodeURIComponent(bersih)}` : '/katalog');
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 -top-40 size-[32rem] rounded-full bg-primary-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 size-[28rem] rounded-full bg-primary-600/05 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-page relative py-16 lg:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <div className="animate-rise">
              <p className="flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-primary-300">
                <span className="h-px w-8 bg-primary-500/50" aria-hidden="true" />
                Sistem Informasi E-Jurnal Perpustakaan {UNIVERSITY_NAME}
              </p>

              <h1 className="mt-5 text-balance font-display text-[2.7rem] leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[4rem]">
                Temukan Referensi Ilmiah<br />
                dan Penelitian
              </h1>

              <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-navy-200/80">
                Selamat datang di Sistem Informasi E-Jurnal pada Perpustakaan
                Universitas Metamedia. Temukan dan baca berbagai referensi jurnal
                ilmiah secara online untuk mendukung kegiatan akademik dan
                penelitian Anda.
              </p>

              <div className="mt-9 max-w-2xl">
                <SearchBar
                  nilai={kataKunci}
                  onUbah={setKataKunci}
                  onKirim={kirimPencarian}
                  placeholder="Cari judul jurnal, penulis, atau kata kunci…"
                  besar
                />
                <p className="mt-3 pl-1 text-[0.72rem] tracking-wide text-navy-200/60">
                  Pencarian mencakup judul, nama penulis, kata kunci, abstrak, dan
                  informasi penerbitan.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link to="/katalog" className="btn btn-primary">
                  Jelajahi Katalog
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a
                  href="#tentang-sistem"
                  className="inline-flex items-center gap-2 text-sm font-medium text-navy-200/80 underline-offset-4 transition hover:text-white hover:underline"
                >
                  Tentang Sistem
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="animate-rise [animation-delay:100ms] hidden lg:block">
              <div className="relative h-[24rem] w-full rounded-2xl overflow-hidden shadow-lift border border-navy-800/30">
                <div className="absolute inset-0 bg-navy-900/40" />
                <div className="absolute inset-0 flex items-center justify-center p-8">
                  <div className="grid gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <BookMarked className="size-12 text-primary-400/30" aria-hidden="true" />
                      <span className="text-navy-300/50 text-sm">Koleksi Jurnal</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <CalendarDays className="size-12 text-primary-400/30" aria-hidden="true" />
                      <span className="text-navy-300/50 text-sm">Arsip Digital</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <UserRound className="size-12 text-primary-400/30" aria-hidden="true" />
                      <span className="text-navy-300/50 text-sm">Sivitas Akademika</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistik Koleksi */}
      <section className="bg-navy-50 border-b border-navy-100">
        <div className="container-page py-12">
          <dl className="grid gap-4 sm:grid-cols-3 border-t border-navy-100 pt-8">
            <div>
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy-600/60">
                Jumlah Jurnal
              </dt>
              <dd className="mt-1 font-display text-2xl text-navy-900">
                {memuat ? '—' : totalJurnal}
              </dd>
            </div>
            <div className="border-l border-navy-100 pl-4">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy-600/60">
                Kategori
              </dt>
              <dd className="mt-1 font-display text-2xl text-navy-900">
                {memuat ? '—' : kategori.length}
              </dd>
            </div>
            <div className="border-l border-navy-100 pl-4">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy-600/60">
                Dokumen Jurnal
              </dt>
              <dd className="mt-1 font-display text-2xl text-navy-900">
                {memuat ? '—' : jurnalTerbaru.reduce((acc, j) => acc + (j.jumlah_dokumen || 0), 0)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Kategori Jurnal */}
      {kategoriUtama.length > 0 ? (
        <section className="bg-white">
          <div className="container-page py-12">
            <div className="flex items-center justify-between mb-8">
              <p className="eyebrow">Bidang Koleksi</p>
              <Link
                to="/katalog"
                className="text-sm font-semibold text-navy-700 underline-offset-4 hover:text-primary-600 hover:underline"
              >
                Lihat semua
                <ArrowRight className="size-3.5 ml-1" aria-hidden="true" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {kategoriUtama.map((item) => (
                <Link
                  key={item.id}
                  to={`/katalog?kategori=${encodeURIComponent(item.nama_kategori)}`}
                  className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-navy-100 bg-white px-4 py-2 text-sm font-medium text-navy-700 transition hover:border-primary-300 hover:bg-navy-50 hover:text-navy-900"
                >
                  {item.nama_kategori}
                  <span className="text-[0.62rem] font-semibold text-primary-500/80 transition group-hover:text-primary-600">
                    {formatNomorUrut(item.jumlah_jurnal, 2)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Jurnal Terbaru */}
      <section className="bg-navy-50">
        <div className="container-page py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <p className="eyebrow">Koleksi Terbaru</p>
              <h2 className="mt-2 text-3xl tracking-tight text-navy-900 sm:text-[2.2rem]">
                Jurnal yang baru dipublikasikan
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-navy-600/70">
                Enam judul terbaru dari katalog perpustakaan. Gunakan pencarian,
                kategori, dan tahun terbit untuk menelusuri koleksi lebih jauh.
              </p>
            </div>
            <Link
              to="/katalog"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy-800 transition hover:text-primary-600"
            >
              Lihat semua koleksi
              <span className="flex size-8 items-center justify-center rounded-full border border-navy-200 transition group-hover:border-primary-300 group-hover:bg-primary-50 group-hover:text-primary-600">
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          {galat ? (
            <div className="mt-10">
              <ErrorState
                pesan={galat}
                aksi={
                  <button
                    type="button"
                    onClick={() => setPercobaan((nilai) => nilai + 1)}
                    className="btn btn-outline text-[0.78rem]"
                  >
                    Muat ulang
                  </button>
                }
              />
            </div>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {memuat
                ? Array.from({ length: 6 }, (_, index) => <JournalCardSkeleton key={index} />)
                : jurnalTerbaru.map((jurnal, index) => (
                    <JournalCard key={jurnal.id} jurnal={jurnal} nomor={index + 1} />
                  ))}
            </div>
          )}

          {!memuat && !galat && jurnalTerbaru.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-navy-200 bg-white/50 px-8 py-16 text-center">
              <Search className="mx-auto size-6 text-primary-400" aria-hidden="true" />
              <p className="mt-4 font-display text-xl text-navy-900">Koleksi Belum Tersedia</p>
              <p className="mt-2 text-sm text-navy-600/65">
                Katalog jurnal belum memiliki judul yang dipublikasikan.
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {/* Panduan Membaca */}
      <section id="cara-membaca" className="bg-white border-y border-navy-100">
        <div className="container-page py-16 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="eyebrow">Panduan Membaca</p>
              <h2 className="mt-2 text-3xl tracking-tight text-navy-900 sm:text-[2.2rem]">
                Tiga Langkah Menuju Dokumen
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-navy-600/70">
                Seluruh proses berlangsung di dalam peramban. Anda tidak perlu
                memasang aplikasi tambahan maupun mengunduh berkas.
              </p>

              <ol className="mt-10 space-y-8">
                {langkahMembaca.map((langkah) => (
                  <li key={langkah.nomor} className="flex gap-5">
                    <span className="font-display text-sm italic text-primary-500">
                      {langkah.nomor}
                    </span>
                    <div className="border-l border-navy-100 pl-6">
                      <h3 className="text-lg text-navy-900">{langkah.judul}</h3>
                      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-navy-600/70">
                        {langkah.teks}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col gap-5">
              <div className="rounded-xl border border-navy-100 bg-white p-7 shadow-card">
                <Badge tone="navy">Kebijakan Akses</Badge>
                <h3 className="mt-4 text-xl leading-snug text-navy-900">
                  Dibaca di tempat, bukan diunduh
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-navy-600/70">
                  Dokumen jurnal ditampilkan langsung melalui pembaca PDF internal.
                  Antarmuka tidak menyediakan tombol, tautan, maupun menu unduh
                  pada halaman detail dan pembaca online. Hak cipta tetap berada
                  pada penulis dan penerbit.
                </p>
                <ul className="mt-5 space-y-2.5 text-[0.82rem] text-navy-600/70">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-navy-500" aria-hidden="true" />
                    Akses dokumen diperiksa oleh server
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-navy-500" aria-hidden="true" />
                    Tanpa akun untuk dosen dan mahasiswa
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-navy-500" aria-hidden="true" />
                    Dokumen dibatasi sesuai kebijakan perpustakaan
                  </li>
                </ul>
              </div>

              <div className="rounded-xl bg-navy-900 p-7 text-navy-100">
                <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-primary-400">
                  Kunjungi Perpustakaan
                </p>
                <ul className="mt-4 space-y-3 text-[0.82rem] text-navy-200/75">
                  <li className="flex gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
                    {INFORMASI_PERPUSTAKAAN.alamat}
                  </li>
                  <li className="flex gap-2.5">
                    <Clock className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
                    {INFORMASI_PERPUSTAKAAN.layanan}
                  </li>
                  <li className="flex gap-2.5">
                    <Mail className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
                    <a
                      href={`mailto:${INFORMASI_PERPUSTAKAAN.email}`}
                      className="break-all underline-offset-4 hover:text-primary-400 hover:underline"
                    >
                      {INFORMASI_PERPUSTAKAAN.email}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tentang Sistem */}
      <section id="tentang-sistem" className="bg-navy-50 border-t border-navy-100">
        <div className="container-page py-16 lg:py-20">
          <div className="rounded-2xl border border-navy-200 bg-white p-8 lg:p-12 shadow-card flex flex-col lg:flex-row gap-8">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <GraduationCap className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="eyebrow">Tentang Sistem</p>
              <h2 className="mt-2 text-2xl font-display text-navy-900">
                Sistem Informasi E-Jurnal Perpustakaan {UNIVERSITY_NAME}
              </h2>
              <p className="mt-4 max-w-xl text-navy-600/70 leading-relaxed">
                Sistem Informasi E-Jurnal adalah platform digital perpustakaan yang
                menyediakan akses koleksi jurnal ilmiah bagi dosen dan mahasiswa.
                Semua jurnal dapat ditelusuri, dilihat detailnya, dan dibaca secara
                online langsung melalui peramban tanpa perlu mengunduh berkas.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-navy-600/70">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary-500" aria-hidden="true" />
                  Katalog jurnal ilmiah terkelola oleh perpustakaan
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary-500" aria-hidden="true" />
                  Pencarian dan filter berdasarkan kategori serta tahun terbit
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary-500" aria-hidden="true" />
                  Pembacaan PDF online tanpa fitur unduh
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Akhir */}
      <section className="bg-primary-600">
        <div className="container-page py-16 lg:py-20">
          <div className="relative overflow-hidden rounded-2xl bg-white p-8 lg:p-12 shadow-lift flex flex-col lg:flex-row lg:items-center gap-8">
            <div className="max-w-xl">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-primary-500/70">
                Mulai sekarang
              </p>
              <h2 className="mt-2 text-3xl leading-tight tracking-tight text-navy-900 sm:text-[2.4rem]">
                Temukan referensi untuk tugas akhir Anda.
              </h2>
              <p className="mt-4 text-navy-600/70 leading-relaxed">
                Telusuri seluruh judul jurnal berdasarkan bidang ilmu, tahun terbit,
                atau kata kunci tertentu. Akses gratis untuk dosen dan mahasiswa.
              </p>
            </div>
            <Link to="/katalog" className="btn btn-primary shrink-0">
              Buka Katalog Jurnal
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;