import { AlertCircle } from 'lucide-react';

function ErrorState({ judul = 'Gagal memuat data', pesan, aksi = null }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-red-50/70 p-6 sm:flex-row sm:items-center"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertCircle className="size-5" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="font-semibold text-red-900">{judul}</p>
        <p className="mt-1 text-sm leading-relaxed text-red-800/80">{pesan}</p>
      </div>
      {aksi ? <div className="shrink-0">{aksi}</div> : null}
    </div>
  );
}

export default ErrorState;
