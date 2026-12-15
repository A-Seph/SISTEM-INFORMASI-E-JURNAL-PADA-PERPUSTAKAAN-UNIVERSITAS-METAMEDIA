import { Inbox } from 'lucide-react';

function EmptyState({ judul, deskripsi, aksi = null, ikon: Ikon = Inbox }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-900/15 bg-white/60 px-6 py-16 text-center">
      <span className="mb-5 flex size-14 items-center justify-center rounded-full bg-light-50 text-navy-500">
        <Ikon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="text-xl text-navy-900">{judul}</h3>
      {deskripsi ? (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-navy-700/70">{deskripsi}</p>
      ) : null}
      {aksi ? <div className="mt-6">{aksi}</div> : null}
    </div>
  );
}

export default EmptyState;
