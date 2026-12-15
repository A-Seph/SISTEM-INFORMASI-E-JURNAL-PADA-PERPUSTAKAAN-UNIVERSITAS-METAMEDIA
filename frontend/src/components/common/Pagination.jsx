import { ChevronLeft, ChevronRight } from 'lucide-react';

function susunHalaman(halaman, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const kandidat = new Set([1, total, halaman, halaman - 1, halaman + 1]);
  const urut = [...kandidat].filter((item) => item >= 1 && item <= total).sort((a, b) => a - b);

  const hasil = [];
  let sebelumnya = 0;

  urut.forEach((nomor) => {
    if (sebelumnya && nomor - sebelumnya > 1) {
      hasil.push(`jeda-${sebelumnya}`);
    }
    hasil.push(nomor);
    sebelumnya = nomor;
  });

  return hasil;
}

function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null;

  const halamanAktif = meta.page;
  const daftar = susunHalaman(halamanAktif, meta.total_pages);

  const tombolDasar =
    'flex size-9 items-center justify-center rounded-full border text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav
      aria-label="Navigasi halaman katalog"
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(halamanAktif - 1)}
        disabled={!meta.has_prev}
        className={`${tombolDasar} border-navy-900/15 text-navy-800 hover:bg-light-50`}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      {daftar.map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === halamanAktif ? 'page' : undefined}
            className={`${tombolDasar} ${
              item === halamanAktif
                ? 'border-navy-900 bg-navy-900 text-white'
                : 'border-navy-900/15 text-navy-800 hover:bg-light-50'
            }`}
          >
            {item}
          </button>
        ) : (
          <span
            key={item}
            className="px-1 text-sm text-navy-800/50"
            aria-hidden="true"
          >
            …
          </span>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(halamanAktif + 1)}
        disabled={!meta.has_next}
        className={`${tombolDasar} border-navy-900/15 text-navy-800 hover:bg-light-50`}
        aria-label="Halaman berikutnya"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export default Pagination;
