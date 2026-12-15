import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, UserRound } from 'lucide-react';
import { formatNomorUrut, pecahKataKunci, potongTeks } from '../../utils/format';

function JournalCard({ jurnal, nomor = 1 }) {
  const kataKunci = pecahKataKunci(jurnal.kata_kunci).slice(0, 3);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-navy-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary-300 hover:shadow-lift">
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex items-center rounded-full bg-navy-50 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy-600">
          {jurnal.kategori?.nama_kategori || 'Tanpa kategori'}
        </span>
        <span className="font-display text-sm italic text-navy-200/40" aria-hidden="true">
          {formatNomorUrut(nomor)}
        </span>
      </div>

      <h3 className="mt-4 text-[1.18rem] leading-snug text-navy-900">
        <Link
          to={`/jurnal/${jurnal.id}`}
          className="bg-gradient-to-r from-primary-500 to-primary-500 bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 focus-visible:outline-none"
        >
          {jurnal.judul}
        </Link>
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.78rem] text-navy-600/70">
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-3.5 text-primary-600" aria-hidden="true" />
          {jurnal.penulis}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5 text-primary-600" aria-hidden="true" />
          {jurnal.tahun_terbit}
        </span>
      </div>

      {jurnal.abstrak ? (
        <p className="mt-4 line-clamp-3 flex-1 text-[0.85rem] leading-relaxed text-navy-700/65">
          {potongTeks(jurnal.abstrak, 200)}
        </p>
      ) : (
        <div className="flex-1" />
      )}

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-navy-100 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {kataKunci.map((kata) => (
            <span key={kata} className="chip">
              {kata}
            </span>
          ))}
        </div>
        <span
          className="flex shrink-0 items-center gap-1 text-[0.78rem] font-semibold text-navy-700 transition group-hover:text-primary-600"
          aria-hidden="true"
        >
          Detail
          <ArrowUpRight
            className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </article>
  );
}

export default JournalCard;