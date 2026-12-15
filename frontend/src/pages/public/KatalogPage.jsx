import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, BookOpen, Library, RotateCcw, SearchX, X } from 'lucide-react';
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
import { INFORMASI_PERPUSTAKAAN, KATALOG_PER_HALAMAN, UNIVERSITY_NAME } from '../../utils/constants';

function KatalogPage() {
  useDocumentTitle('Katalog Jurnal');

  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q')?.trim() || '';
  const kategori = searchParams.get('kategori') || '';
  const tahun = searchParams.get('tahun') || '';
  const halamanParam = Number.parseInt(searchParams.get('page'), 10) || 1;

  const [inputCari, setInputCari] = useState(q);
  const [daftar, setDaftar] = useState([]);
  const [meta, setMeta] = useState(null);
  const [kategoriList, setKategoriList] = useState([]);
  const [daftarTahun, setDaftarTahun] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [percobaan, setPercobaan] = useState(0);

  const qAktif = q.length >= 2 ? q : '';
  const inputTerlaluPendek = inputCari.trim().length === 1;

  const ubahFilter = useCallback(
    (perubahan = {}) => {
      const berikut = new URLSearchParams(searchParams);

      Object.entries(perubahan).forEach(([kunci, nilai]) => {
        const bersih = typeof nilai === 'string' ? nilai.trim() : nilai;
        if (bersih === '' || bersih === null || bersih === undefined) {
          berikut.delete(kunci);
        } else {
          berikut.set(kunci, bersih);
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

  const inputTertunda = useDebounce(inputCari, 500);

  useEffect(() => {
    const bersih = inputTertunda.trim();

    if (bersih.length === 1) return;
    if (bersih === q) return;

    ubahFilter({ q: bersih });
  }, [inputTertunda]);

  useEffect(() => {
    let aktif = true;

    Promise.allSettled([ambilKategori(), ambilDaftarJurnal({ limit: 100, page: 1 })]).then(
      ([hasilKategori, hasilSemua]) => {
        if (!aktif) return;

        if (hasilKategori.status === 'fulfilled') {
          setKategoriList(hasilKategori.value || []);
        }

        if (hasilSemua.status === 'fulfilled') {
          const tahunUnik = [
            ...new Set((hasilSemua.value.data || []).map((item) => item.tahun_terbit)),
          ].sort((a, b) => b - a);
          setDaftarTahun(tahunUnik);
        }
      }
    );

    return () => {
      aktif = false;
    };
  }, []);

  useEffect(() => {
    const pengendali = new AbortController();
    let aktif = true;

    setMemuat(true);
    setGalat('');

    const params = { page: halamanParam, limit: KATALOG_PER_HALAMAN };
    if (kategori) params.kategori = kategori;
    if (tahun) params.tahun = tahun;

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
  }, [qAktif, kategori, tahun, halamanParam, percobaan]);

  const adaFilter = Boolean(qAktif || kategori || tahun);
  const total = meta?.total ?? 0;
  const halamanAktif = meta?.page ?? halamanParam;

  const labelFilter = useMemo(() => {
    const label = [];
    if (qAktif) label.push(`“${qAktif}”`);
    if (kategori) label.push(kategori);
    if (tahun) label.push(`tahun ${tahun}`);
    return label;
  }, [qAktif, kategori, tahun]);

  const resetSemua = () => {
    setInputCari('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-navy-100 bg-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 88% 10%, rgba(37, 99, 235, 0.10), transparent 40%)',
          }}
          aria-hidden="true"
        />
        <div className="container-page relative py-10 lg:py-14">
          <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Katalog Jurnal' }]} />

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[1fr_minmax(0,34rem)]">
            <div>
              <p className="eyebrow">Katalog Jurnal</p>
              <h1 className="mt-3 text-[2.2rem] leading-[1.08] tracking-tight text-navy-900 sm:text-[2.8rem]">
                Telusuri koleksi jurnal
                <br className="hidden sm:block" />Perpustakaan {UNIVERSITY_NAME}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-navy-600/70">
                Gunakan pencarian kata kunci atau saring berdasarkan kategori dan tahun terbit.
                Semua jurnal yang tampil telah dipublikasikan oleh administrator perpustakaan.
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
                placeholder="Judul, penulis, kata kunci…"
              />
              {inputTerlaluPendek ? (
                <p className="mt-2 flex items-center gap-1.5 pl-2 text-[0.72rem] text-navy-600">
                  <AlertCircle className="size-3.5" aria-hidden="true" />
                  Masukkan minimal 2 karakter untuk mulai mencari.
                </p>
              ) : (
                <p className="mt-2 pl-2 text-[0.72rem] text-navy-500/50">
                  Tekan Enter untuk mencari. Pencarian dijalankan otomatis saat berhenti mengetik.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[17.5rem_1fr] lg:gap-10">
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <JournalFilter
              kategoriList={kategoriList}
              daftarTahun={daftarTahun}
              kategori={kategori}
              tahun={tahun}
              onUbah={ubahFilter}
              onReset={resetSemua}
            />

            <div className="rounded-xl border border-navy-100 bg-navy-900 p-5 text-navy-100">
              <Library className="size-5 text-primary-400" aria-hidden="true" />
              <p className="mt-3 font-display text-lg text-white">Butuh bantuan?</p>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-navy-200/70">
                Petugas perpustakaan siap membantu penelusuran koleksi pada jam layanan.
              </p>
              <p className="mt-3 text-[0.72rem] leading-relaxed text-navy-200/55">
                {INFORMASI_PERPUSTAKAAN.layanan}
                <br />
                {INFORMASI_PERPUSTAKAAN.email}
              </p>
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 pb-4">
              <div>
                <p className="text-sm font-semibold text-navy-900" role="status" aria-live="polite">
                  {memuat ? 'Memuat koleksi…' : `${total} jurnal ditemukan`}
                </p>
                <p className="mt-0.5 text-[0.75rem] text-navy-500/50">
                  {adaFilter
                    ? `Hasil penyaringan: ${labelFilter.join(' · ')}`
                    : 'Seluruh jurnal yang telah dipublikasikan'}
                </p>
              </div>

              {adaFilter ? (
                <button
                  type="button"
                  onClick={resetSemua}
                  className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 px-3 py-1.5 text-[0.72rem] font-semibold text-navy-700 transition hover:border-primary-300 hover:bg-white"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Hapus semua filter
                </button>
              ) : null}
            </div>

            {adaFilter ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {qAktif ? (
                  <button
                    type="button"
                    onClick={() => ubahFilter({ q: '' })}
                    className="chip transition hover:border-primary-300 hover:bg-navy-50"
                  >
                    Kata kunci: {qAktif}
                    <X className="size-3" aria-hidden="true" />
                  </button>
                ) : null}
                {kategori ? (
                  <button
                    type="button"
                    onClick={() => ubahFilter({ kategori: '' })}
                    className="chip transition hover:border-primary-300 hover:bg-navy-50"
                  >
                    Kategori: {kategori}
                    <X className="size-3" aria-hidden="true" />
                  </button>
                ) : null}
                {tahun ? (
                  <button
                    type="button"
                    onClick={() => ubahFilter({ tahun: '' })}
                    className="chip transition hover:border-primary-300 hover:bg-navy-50"
                  >
                    Tahun: {tahun}
                    <X className="size-3" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="mt-6">
              {galat ? (
                <ErrorState
                  pesan={galat}
                  aksi={
                    <button
                      type="button"
                      onClick={() => setPercobaan((nilai) => nilai + 1)}
                      className="btn btn-outline text-[0.78rem]"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Muat ulang
                    </button>
                  }
                />
              ) : memuat ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {Array.from({ length: 4 }, (_, index) => (
                    <JournalCardSkeleton key={index} />
                  ))}
                </div>
              ) : daftar.length > 0 ? (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {daftar.map((jurnal, index) => (
                      <JournalCard
                        key={jurnal.id}
                        jurnal={jurnal}
                        nomor={(halamanAktif - 1) * KATALOG_PER_HALAMAN + index + 1}
                      />
                    ))}
                  </div>

                  <Pagination meta={meta} onPageChange={(halaman) => ubahFilter({ page: halaman })} />
                </>
              ) : (
                <EmptyState
                  ikon={adaFilter ? SearchX : BookOpen}
                  judul={adaFilter ? 'Tidak ada jurnal yang cocok' : 'Katalog belum berisi jurnal'}
                  deskripsi={
                    adaFilter
                      ? 'Coba gunakan kata kunci lain, longgarkan filter kategori atau tahun, lalu telusuri kembali.'
                      : 'Administrator perpustakaan belum mempublikasikan koleksi jurnal. Silakan periksa kembali nanti.'
                  }
                  aksi={
                    adaFilter ? (
                      <button type="button" onClick={resetSemua} className="btn btn-primary text-[0.8rem]">
                        <RotateCcw className="size-4" aria-hidden="true" />
                        Tampilkan semua jurnal
                      </button>
                    ) : (
                      <Link to="/" className="btn btn-outline text-[0.8rem]">
                        Kembali ke beranda
                      </Link>
                    )
                  }
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default KatalogPage;