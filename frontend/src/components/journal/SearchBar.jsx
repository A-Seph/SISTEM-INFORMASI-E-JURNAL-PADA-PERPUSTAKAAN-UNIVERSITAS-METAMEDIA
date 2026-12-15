import { Search, X } from 'lucide-react';

function SearchBar({
  nilai = '',
  onUbah,
  onKirim,
  placeholder = 'Cari judul, penulis, atau kata kunci…',
  buttonLabel = 'Cari',
  besar = false,
  id = 'pencarian-jurnal',
}) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onKirim?.(nilai);
      }}
      className={`flex items-center gap-2 rounded-xl border border-navy-200 bg-white pl-4 shadow-sm transition focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-100 sm:pl-5 ${
        besar ? 'py-2.5 pr-2.5' : 'py-1.5 pr-1.5'
      }`}
    >
      <Search
        className={`shrink-0 text-primary-600 ${besar ? 'size-5' : 'size-4'}`}
        aria-hidden="true"
      />
      <label htmlFor={id} className="sr-only">
        Kata kunci pencarian jurnal
      </label>
      <input
        id={id}
        type="search"
        value={nilai}
        onChange={(event) => onUbah?.(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className={`min-w-0 flex-1 bg-transparent font-medium text-navy-900 placeholder:font-normal placeholder:text-navy-400/50 focus:outline-none ${
          besar ? 'py-2 text-[0.98rem]' : 'py-1.5 text-sm'
        } [&::-webkit-search-cancel-button]:hidden`}
      />
      {nilai ? (
        <button
          type="button"
          onClick={() => {
            onUbah?.('');
            onKirim?.('');
          }}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-navy-500/60 transition hover:bg-navy-50 hover:text-navy-700"
          aria-label="Bersihkan kata kunci"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
      <button type="submit" className={`btn btn-primary shrink-0 ${besar ? 'px-6' : 'px-4 py-2.5'}`}>
        <Search className="size-4 sm:hidden" aria-hidden="true" />
        <span className="hidden sm:inline">{buttonLabel}</span>
        <span className="sr-only sm:hidden">{buttonLabel}</span>
      </button>
    </form>
  );
}

export default SearchBar;