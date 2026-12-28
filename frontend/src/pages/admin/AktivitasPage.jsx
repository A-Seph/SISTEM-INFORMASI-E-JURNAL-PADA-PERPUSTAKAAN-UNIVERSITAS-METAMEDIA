import { useMemo, useState } from 'react';
import { Activity, Clock, Search, User } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { AKTIVITAS_TERBARU } from '../../data/adminDummyData';

function AktivitasPage() {
  useDocumentTitle('Aktivitas Terbaru — Admin');

  const [cari, setCari] = useState('');

  const daftarTerfilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return AKTIVITAS_TERBARU;
    return AKTIVITAS_TERBARU.filter(
      (item) =>
        item.judul?.toLowerCase().includes(q) ||
        item.detail?.toLowerCase().includes(q) ||
        item.pelaku?.toLowerCase().includes(q) ||
        item.waktu?.toLowerCase().includes(q)
    );
  }, [cari]);

  return (
    <div className="space-y-5">
      {/* Header & Pencarian */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="size-4 text-[#0866D8]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#172B4D]">
              Aktivitas Terbaru
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Riwayat tindakan administrator dan perubahan data pada sistem e-jurnal.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari aktivitas…"
            aria-label="Cari aktivitas"
            className="w-full rounded-xl border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#172B4D] placeholder:text-slate-400 focus:border-[#0866D8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Daftar Aktivitas */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        {daftarTerfilter.length === 0 ? (
          <div className="py-12 text-center">
            <Activity className="mx-auto size-8 text-slate-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-slate-600">
              Tidak ada aktivitas yang cocok.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {daftarTerfilter.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-3.5 py-4 first:pt-1 last:pb-1"
              >
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[#0866D8]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#172B4D]">{item.judul}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{item.detail}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <User className="size-3" aria-hidden="true" />
                      {item.pelaku}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" aria-hidden="true" />
                      {item.waktu}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AktivitasPage;
