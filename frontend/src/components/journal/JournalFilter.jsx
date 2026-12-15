import { ChevronDown, Filter, RotateCcw } from 'lucide-react';

function Pilihan({ id, label, value, onChange, children, disabled = false }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-navy-700/60"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          className="field appearance-none pr-10 font-medium disabled:cursor-not-allowed disabled:bg-light-50/60"
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-600/60"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function JournalFilter({
  kategoriList = [],
  daftarTahun = [],
  kategori = '',
  tahun = '',
  onUbah,
  onReset,
}) {
  const adaFilter = Boolean(kategori || tahun);

  return (
    <section
      aria-label="Filter katalog"
      className="rounded-2xl border border-navy-900/10 bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
          <Filter className="size-4 text-primary-600" aria-hidden="true" />
          Saring koleksi
        </h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!adaFilter}
          className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold text-navy-600 transition hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="mt-4 grid gap-4">
        <Pilihan
          id="filter-kategori"
          label="Kategori"
          value={kategori}
          onChange={(nilai) => onUbah?.({ kategori: nilai })}
        >
          <option value="">Semua kategori</option>
          {kategoriList.map((item) => (
            <option key={item.id} value={item.nama_kategori}>
              {item.nama_kategori} ({item.jumlah_jurnal})
            </option>
          ))}
        </Pilihan>

        <Pilihan
          id="filter-tahun"
          label="Tahun terbit"
          value={tahun}
          onChange={(nilai) => onUbah?.({ tahun: nilai })}
          disabled={daftarTahun.length === 0}
        >
          <option value="">Semua tahun</option>
          {daftarTahun.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Pilihan>
      </div>
    </section>
  );
}

export default JournalFilter;
