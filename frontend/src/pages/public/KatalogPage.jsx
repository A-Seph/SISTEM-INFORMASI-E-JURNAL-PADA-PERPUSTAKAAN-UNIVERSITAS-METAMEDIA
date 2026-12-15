import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, BookOpen, RotateCcw, SearchX, X } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useDebounce from '../../hooks/useDebounce';
import SearchBar from '../../components/journal/SearchBar';
import JournalFilter from '../../components/journal/JournalFilter';
import JournalCard from '../../components/journal/JournalCard';
import JournalCardSkeleton from '../../components/journal/JournalCardSkeleton';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { ambilDaftarJurnal, cariJurnal } from '../../services/journalService';
import { ambilKategori } from '../../services/categoryService';
import { ambilPesanError } from '../../services/api';
import { KATALOG_PER_HALAMAN, UNIVERSITY_NAME } from '../../utils/constants';

function KatalogPage() {
  useDocumentTitle('Katalog Jurnal');

  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q')?.trim() || '';
  const kategori = searchParams.get('kategori') || '';
  const tahun = searchParams.get('tahun') || '';
  const penulis = searchParams.get('penulis') || '';
  const sort = searchParams.get('sort') === 'terlama' ? 'terlama' : 'terbaru';
  const halamanParam = Number.parseInt(searchParams.get('page'), 10) || 1;

  const [inputCari, setInputCari] = useState(q);
  const [daftar, setDaftar] = useState([]);
  const [meta, setMeta] = useState(null);
  const [kategoriList, setKategoriList] = useState([]);
  const [daftarTahun, setDaftarTahun] = useState([]);
  const [daftarPenulis, setDaftarPenulis] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [percobaan, setPercobaan] = useState(0);

  const qAktif = q.length >= 2 ? q : '';

  const ubahFilter = useCallback(
    (perubahan = {}) => {
      const berikut = new URLSearchParams(searchParams);

      Object.entries(perubahan).forEach(([kunci, nilai]) => {
        const bersih = typeof nilai === 'string' ? nilai.trim() : nilai;
        if (bersih === '' || bersih === null || bersih === undefined) {
          berikut.delete(kunci);
        } else {
          berikut.set(kunci, String(bersih));
        }
      });

      if (!('page' in perubahan)) berikut.delete('page');
      setSearchParams(berikut, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    setInputCari(q);
  }, [q]);

  const inputTertunda = useDebounce(inputCari, 400);

  useEffect(() => {
    const bersih = inputTertunda.trim();
    if (bersih.length === 1) return;
    if (bersih === q) return;
    ubahFilter({ q: bersih });
  }, [inputTertunda, q, ubahFilter]);

  /* Muat metadata kategori, tahun terbit, dan daftar penulis */
  useEffect(() => {
    let aktif = true;

    Promise.allSettled([ambilKategori(), ambilDaftarJurnal({ limit: 100, page: 1 })]).then(
      ([hasilKategori, hasilSemua]) => {
        if (!aktif) return;

        if (hasilKategori.status === 'fulfilled') {
          setKategoriList(hasilKategori.value || []);
        }

        if (hasilSemua.status === 'fulfilled') {
          const semua = hasilSemua.value.data || [];
          const tahunUnik = [...new Set(semua.map((item) => item.tahun_terbit))]
            .filter(Boolean)
            .sort((a, b) => b - a);
          const penulisUnik = [...new Set(semua.map((item) => item.penulis))]
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b, 'id'));

          setDaftarTahun(tahunUnik);
          setDaftarPenulis(penulisUnik);
        }
      }
    );

    return () => {
      aktif = false;
    };
  }, []);

  /* Muat daftar jurnal sesuai filter & sorting */
  useEffect(() => {
    const pengendali = new AbortController();
    let aktif = true;

    setMemuat(true);
    setGalat('');

    const params = {
      page: halamanParam,
      limit: KATALOG_PER_HALAMAN,
      sort,
    };
    if (kategori) params.kategori = kategori;
    if (tahun) params.tahun = tahun;
    if (penulis) params.penulis = penulis;

    const permintaan = qAktif
      ? cariJurnal({ ...params, q: qAktif }, pengendali.signal)
      : ambilDaftarJurnal(params, pengendali.signal);

    permintaan
      .then((hasil) => {
        if (!aktif) return;
        setDaftar(hasil.data || []);
        setMeta(hasil.meta || null);
        setMemuat(false);
      })
      .catch((error) => {
        if (!aktif || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') return;
        setGalat(ambilPesanError(error));
        setMemuat(false);
      });

    return () => {
      aktif = false;
      pengendali.abort();
    };
  }, [qAktif, kategori, tahun, penulis, sort, halamanParam, percobaan]);

  const adaFilter = Boolean(qAktif || kategori || tahun || penulis);
  const total = meta?.total ?? daftar.length;

  const labelFilter = useMemo(() => {
    const label = [];
    if (qAktif) label.push(`"${qAktif}"`);
    if (kategori) label.push(kategori);
    if (tahun) label.push(`Tahun ${tahun}`);
    if (penulis) label.push(penulis);
    return label;
  }, [qAktif, kategori, tahun, penulis]);

  const resetSemua = () => {
    setInputCari('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="bg-light-50 pb-16">
      {/* Header Katalog */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="container-page py-10 lg:py-12">
          <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Katalog Jurnal' }]} />

          <div className="mt-5 grid items-end gap-6 lg:grid-cols-[1fr_minmax(0,30rem)]">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
                Katalog Jurnal
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                Telusuri koleksi jurnal ilmiah Perpustakaan {UNIVERSITY_NAME}. Gunakan pencarian
                atau filter di samping untuk menemukan referensi akademik yang Anda butuhkan.
              </p>
            </div>

            <div>
              <SearchBar
                nilai={inputCari}
                onUbah={setInputCari}
                onKirim={(nilai) => {
                  const bersih = String(nilai || '').trim();
                  if (bersih.length === 1) return;
                  ubahFilter({ q: bersih });
                }}
                placeholder="Cari judul, penulis, atau topik…"
                buttonLabel="Cari"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Konten Utama: Sidebar Filter + Grid Katalog */}
      <section className="container-page pt-8 lg:pt-10">
        <div className="grid gap-8 lg:grid-cols-[17.5rem_1fr]">
          {/* Sidebar Filter */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <JournalFilter
              kategoriList={kategoriList}
              daftarTahun={daftarTahun}
              daftarPenulis={daftarPenulis}
              kategori={kategori}
              tahun={tahun}
              penulis={penulis}
              onUbah={ubahFilter}
              onReset={resetSemua}
            />
          </aside>

          {/* Daftar Jurnal */}
          <div className="min-w-0">
            {/* Bar Status & Sorting */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-sm">
              <div>
                <p className="text-sm font-semibold text-navy-900" role="status" aria-live="polite">
                  {memuat ? 'Memuat koleksi jurnal…' : `Menampilkan ${total} jurnal`}
                </p>
                {adaFilter ? (
                  <p className="mt-0.5 text-xs text-slate-500">
                    Filter aktif: {labelFilter.join(' · ')}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-3">
                {adaFilter ? (
                  <button
                    type="button"
                    onClick={resetSemua}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-navy-900"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    Hapus Filter
                  </button>
                ) : null}

                <div className="flex items-center gap-2">
                  <label htmlFor="sort-katalog" className="sr-only">
                    Urutkan jurnal
                  </label>
                  <ArrowUpDown className="size-4 text-slate-400" aria-hidden="true" />
                  <select
                    id="sort-katalog"
                    value={sort}
                    onChange={(e) => ubahFilter({ sort: e.target.value })}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-primary-500 focus:outline-none"
                  >
                    <option value="terbaru">Terbaru</option>
                    <option value="terlama">Terlama</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Grid Card Jurnal */}
            <div className="mt-6">
              {galat ? (
                <ErrorState
                  pesan={galat}
                  aksi={
                    <button
                      type="button"
                      onClick={() => setPercobaan((n) => n + 1)}
                      className="btn btn-outline text-xs"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Muat Ulang
                    </button>
                  }
                />
              ) : memuat ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }, (_, i) => (
                    <JournalCardSkeleton key={i} />
                  ))}
                </div>
              ) : daftar.length > 0 ? (
                <>
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {daftar.map((jurnal) => (
                      <JournalCard key={jurnal.id} jurnal={jurnal} mode="katalog" />
                    ))}
                  </div>

                  <Pagination
                    meta={meta}
                    onPageChange={(halaman) => ubahFilter({ page: halaman })}
                  />
                </>
              ) : (
                <EmptyState
                  ikon={adaFilter ? SearchX : BookOpen}
                  judul={adaFilter ? 'Jurnal tidak ditemukan' : 'Belum ada koleksi jurnal'}
                  deskripsi={
                    adaFilter
                      ? 'Tidak ada jurnal yang sesuai dengan kata kunci atau filter yang dipilih.'
                      : 'Koleksi jurnal belum tersedia saat ini.'
                  }
                  aksi={
                    adaFilter ? (
                      <button type="button" onClick={resetSemua} className="btn btn-primary text-xs">
                        <RotateCcw className="size-4" aria-hidden="true" />
                        Reset Semua Filter
                      </button>
                    ) : (
                      <Link to="/" className="btn btn-outline text-xs">
                        Kembali ke Beranda
                      </Link>
                    )
                  }
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default KatalogPage;
