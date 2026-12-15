import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, FileText, User } from 'lucide-react';
import { potongTeks } from '../../utils/format';

const WARNA_COVER = [
  'from-navy-900 to-navy-700',
  'from-navy-800 to-primary-600',
  'from-[#0D3B66] to-primary-500',
  'from-[#12355B] to-[#1D4E89]',
  'from-navy-900 to-[#0866D8]',
  'from-[#163A70] to-[#2B5BA3]',
];

function JournalCover({ jurnal }) {
  const indeks = ((jurnal?.id || 1) - 1) % WARNA_COVER.length;
  const gradien = WARNA_COVER[indeks];
  const kategori = jurnal?.kategori?.nama_kategori || 'Jurnal Ilmiah';
  const volume = jurnal?.volume || 'Vol. 1';
  const nomor = jurnal?.nomor || 'No. 1';

  if (jurnal?.cover_path) {
    return (
      <div className="relative h-44 w-full overflow-hidden rounded-t-xl bg-navy-900">
        <img
          src={jurnal.cover_path}
          alt={`Cover ${jurnal.judul}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-900/20 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4">
          <span className="inline-flex items-center rounded-md bg-white/90 px-2.5 py-1 text-[0.68rem] font-semibold tracking-wide text-navy-900 shadow-xs">
            {kategori}
          </span>
          <span className="rounded-md bg-navy-900/80 px-2 py-0.5 text-[0.7rem] font-medium text-white">
            {jurnal?.tahun_terbit || '—'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-t-xl bg-gradient-to-br ${gradien} p-5 text-white`}
    >
      {/* Aksen garis akademik halus */}
      <div
        className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full border border-white/10 bg-white/5"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-full w-1.5 bg-primary-400/80"
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between gap-2 pl-2">
        <span className="inline-flex items-center rounded-md bg-white/15 px-2.5 py-1 text-[0.68rem] font-semibold tracking-wide text-white backdrop-blur-xs">
          {kategori}
        </span>
        <span className="text-[0.7rem] font-medium text-blue-100">
          {jurnal?.tahun_terbit || '—'}
        </span>
      </div>

      <div className="relative pl-2">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-blue-200/90">
          {jurnal?.penerbit || 'Perpustakaan Universitas Metamedia'}
        </p>
        <p className="mt-1 line-clamp-2 font-display text-sm font-semibold leading-snug text-white">
          {jurnal?.judul}
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-[0.7rem] text-blue-100/90">
          <BookOpen className="size-3.5" aria-hidden="true" />
          {volume}, {nomor}
        </p>
      </div>
    </div>
  );
}

/**
 * JournalCard
 * @param {object} props
 * @param {object} props.jurnal
 * @param {'home'|'katalog'} [props.mode='katalog']
 */
function JournalCard({ jurnal, mode = 'katalog' }) {
  const volume = jurnal?.volume || 'Vol. 1';
  const nomor = jurnal?.nomor || 'No. 1';
  const tujuan = mode === 'home' ? `/jurnal/${jurnal.id}/baca` : `/jurnal/${jurnal.id}`;
  const labelTombol = mode === 'home' ? 'Baca Selengkapnya' : 'Lihat Detail';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md">
      <Link to={tujuan} className="block focus-visible:outline-none">
        <JournalCover jurnal={jurnal} />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-[1.02rem] font-semibold leading-snug text-navy-900 transition group-hover:text-primary-600">
          <Link to={tujuan}>{jurnal.judul}</Link>
        </h3>

        <div className="mt-3 space-y-1.5 text-xs text-slate-600">
          <p className="flex items-center gap-2 truncate">
            <User className="size-3.5 shrink-0 text-primary-500" aria-hidden="true" />
            <span className="truncate font-medium text-slate-700">{jurnal.penulis}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 text-primary-500" aria-hidden="true" />
              {volume}, {nomor}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-primary-500" aria-hidden="true" />
              {jurnal.tahun_terbit}
            </span>
          </div>
        </div>

        {mode === 'katalog' && jurnal.abstrak ? (
          <p className="mt-3.5 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
            {potongTeks(jurnal.abstrak, 150)}
          </p>
        ) : (
          <div className="flex-1" />
        )}

        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link
            to={tujuan}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-navy-900/15 bg-navy-50 px-4 py-2 text-xs font-semibold text-navy-900 transition hover:border-primary-500 hover:bg-primary-500 hover:text-white"
          >
            {labelTombol}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default JournalCard;
