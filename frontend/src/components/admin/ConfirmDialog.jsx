import { AlertTriangle, X } from 'lucide-react';

function ConfirmDialog({
  terbuka,
  judul = 'Konfirmasi Hapus',
  pesan = 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.',
  labelKonfirmasi = 'Ya, Hapus',
  onBatal,
  onKonfirmasi,
}) {
  if (!terbuka) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="confirm-dialog-title"
                className="font-display text-base font-bold text-[#172B4D]"
              >
                {judul}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{pesan}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBatal}
            aria-label="Tutup dialog"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onBatal}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onKonfirmasi}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            {labelKonfirmasi}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
