import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Laptop,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import SearchBar from '../../components/journal/SearchBar';
import JournalCard from '../../components/journal/JournalCard';
import JournalCardSkeleton from '../../components/journal/JournalCardSkeleton';
import { ambilDaftarJurnal } from '../../services/journalService';
import { ambilKategori } from '../../services/categoryService';
import { KATEGORI_PUBLIK, LIBRARY_NAME, UNIVERSITY_NAME } from '../../utils/constants';

const IKON_KATEGORI = {
  'Teknologi Informasi': Laptop,
  Manajemen: Briefcase,
  Pendidikan: GraduationCap,
  Kesehatan: HeartPulse,
  'Sains dan Teknologi': FlaskConical,
  Lainnya: Layers,
};

function HomePage() {
  useDocumentTitle('Beranda');
  const navigate = useNavigate();

  const [kataKunci, setKataKunci] = useState('');
  const [jurnalTerbaru, setJurnalTerbaru] = useState([]);
  const [kategori, setKategori] = useState(KATEGORI_PUBLIK);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;
    setMemuat(true);

    Promise.allSettled([
      ambilDaftarJurnal({ limit: 6, page: 1, sort: 'terbaru' }),
      ambilKategori(),
    ]).then(([hasilJurnal, hasilKategori]) => {
      if (!aktif) return;

      if (hasilJurnal.status === 'fulfilled') {
        setJurnalTerbaru(hasilJurnal.value.data || []);
      }

      if (hasilKategori.status === 'fulfilled' && hasilKategori.value?.length > 0) {
        setKategori(hasilKategori.value);
      }

      setMemuat(false);
    });

    return () => {
      aktif = false;
    };
  }, []);

  const kirimPencarian = (nilai) => {
    const bersih = String(nilai || '').trim();
    navigate(bersih ? `/katalog?q=${encodeURIComponent(bersih)}` : '/katalog');
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <img
          src="/images/latar.png"
          alt="Suasana Perpustakaan Universitas Metamedia"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-navy-900/95 via-navy-900/85 to-navy-800/75"
          aria-hidden="true"
        />

        <div className="container-page relative py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-blue-100 backdrop-blur-xs">
              <BookOpen className="size-3.5 text-primary-300" aria-hidden="true" />
              {LIBRARY_NAME}
            </span>

            <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Selamat Datang di E-Jurnal
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
              Akses koleksi jurnal ilmiah {UNIVERSITY_NAME} untuk mendukung kegiatan
              akademik dan penelitian.
            </p>

            <div className="mx-auto mt-8 max-w-2xl">
              <SearchBar
                nilai={kataKunci}
                onUbah={setKataKunci}
                onKirim={kirimPencarian}
                placeholder="Cari jurnal berdasarkan judul, penulis, atau topik…"
                buttonLabel="Cari"
                besar
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-blue-100/80">
              <span>Pencarian cepat:</span>
              {['Teknologi Informasi', 'Manajemen', 'Pendidikan'].map((topik) => (
                <Link
                  key={topik}
                  to={`/katalog?kategori=${encodeURIComponent(topik)}`}
                  className="underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white"
                >
                  {topik}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Jurnal */}
      <section className="border-b border-slate-200/80 bg-light-50 py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary-500">
                Bidang Ilmu
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Kategori Jurnal
              </h2>
            </div>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition hover:text-primary-700"
            >
              Lihat semua kategori
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kategori.map((item) => {
              const Ikon = IKON_KATEGORI[item.nama_kategori] || Layers;
              return (
                <Link
                  key={item.id || item.nama_kategori}
                  to={`/katalog?kategori=${encodeURIComponent(item.nama_kategori)}`}
                  className="group flex items-start gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition group-hover:bg-primary-500 group-hover:text-white">
                    <Ikon className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-navy-900 group-hover:text-primary-600">
                        {item.nama_kategori}
                      </h3>
                      {typeof item.jumlah_jurnal === 'number' ? (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          {item.jumlah_jurnal}
                        </span>
                      ) : null}
                    </div>
                    {item.deskripsi ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {item.deskripsi}
                      </p>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Jurnal Terbaru */}
      <section className="bg-white py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary-500">
                Koleksi Terkini
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Jurnal Terbaru
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Publikasi ilmiah terbaru yang tersedia pada repositori digital {LIBRARY_NAME}.
              </p>
            </div>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy-900 transition hover:border-primary-300 hover:bg-navy-50"
            >
              Buka Katalog Lengkap
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {memuat
              ? Array.from({ length: 6 }, (_, i) => <JournalCardSkeleton key={i} />)
              : jurnalTerbaru.map((jurnal) => (
                  <JournalCard key={jurnal.id} jurnal={jurnal} mode="home" />
                ))}
          </div>
        </div>
      </section>

      {/* Tentang & Bantuan */}
      <section id="tentang" className="border-t border-slate-200/80 bg-light-50 py-16">
        <div className="container-page grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200/90 bg-white p-7 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-navy-900 text-white">
              <GraduationCap className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
              Tentang E-Jurnal {UNIVERSITY_NAME}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Sistem Informasi E-Jurnal menyediakan akses terpusat terhadap artikel ilmiah
              terkurasi bagi mahasiswa dan dosen. Seluruh koleksi dapat ditelusuri melalui
              katalog dan dibaca secara daring melalui pembaca PDF terintegrasi.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-navy-800">
              <ShieldCheck className="size-4 text-primary-500" aria-hidden="true" />
              Akses baca online terproteksi tanpa fitur unduh untuk menjaga hak cipta.
            </div>
          </div>

          <div id="bantuan" className="rounded-xl border border-slate-200/90 bg-white p-7 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-500 text-white">
              <HelpCircle className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
              Bantuan Penggunaan
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <strong className="font-semibold text-navy-900">1. Pencarian:</strong> Gunakan kolom
                pencarian di beranda atau katalog untuk mencari berdasarkan judul, penulis, atau topik.
              </li>
              <li>
                <strong className="font-semibold text-navy-900">2. Penyaringan:</strong> Saring
                koleksi di halaman katalog berdasarkan kategori, tahun terbit, dan nama penulis.
              </li>
              <li>
                <strong className="font-semibold text-navy-900">3. Membaca Online:</strong> Buka
                pembaca online untuk menavigasi halaman, daftar isi, dan memperbesar tampilan teks.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
