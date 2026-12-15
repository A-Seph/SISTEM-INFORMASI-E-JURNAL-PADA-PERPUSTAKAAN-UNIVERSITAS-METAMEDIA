import { ChevronDown, Filter, RotateCcw } from 'lucide-react';

function SelectField({ id, label, value, onChange, children, disabled = false }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-slate-800 transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/15 disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function JournalFilter({
  kategoriList = [],
  daftarTahun = [],
  daftarPenulis = [],
  kategori = '',
  tahun = '',
  penulis = '',
  onUbah,
  onReset,
}) {
  const adaFilter = Boolean(kategori || tahun || penulis);

  return (
    <section
      aria-label="Filter katalog jurnal"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-navy-900">
          <Filter className="size-4 text-primary-500" aria-hidden="true" />
          Filter Katalog
        </h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!adaFilter}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 transition hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Filter Kategori */}
      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-700">Kategori Jurnal</p>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => onUbah?.({ kategori: '' })}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
              !kategori
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
            }`}
          >
            <span>Semua Kategori</span>
          </button>
          {kategoriList.map((item) => {
            const aktif = kategori === item.nama_kategori;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onUbah?.({ kategori: aktif ? '' : item.nama_kategori })}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  aktif
                    ? 'bg-primary-500 text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                }`}
              >
                <span className="truncate">{item.nama_kategori}</span>
                {typeof item.jumlah_jurnal === 'number' ? (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                      aktif ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.jumlah_jurnal}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tahun Terbit & Penulis */}
      <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
        <SelectField
          id="filter-tahun"
          label="Tahun Terbit"
          value={tahun}
          onChange={(nilai) => onUbah?.({ tahun: nilai })}
          disabled={daftarTahun.length === 0}
        >
          <option value="">Semua Tahun</option>
          {daftarTahun.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="filter-penulis"
          label="Penulis"
          value={penulis}
          onChange={(nilai) => onUbah?.({ penulis: nilai })}
          disabled={daftarPenulis.length === 0}
        >
          <option value="">Semua Penulis</option>
          {daftarPenulis.map((nama) => (
            <option key={nama} value={nama}>
              {nama}
            </option>
          ))}
        </SelectField>
      </div>
    </section>
  );
}

export default JournalFilter;
