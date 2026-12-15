import { useMemo, useState } from 'react';
import { BookOpen, Calendar, Printer, Users } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import {
  ADMIN_DUMMY_CATEGORIES,
  ADMIN_DUMMY_JOURNALS,
  JURNAL_PER_BULAN,
  STATISTIK_AKTIVITAS_PENGGUNA,
} from '../../data/adminDummyData';
import { LIBRARY_NAME } from '../../utils/constants';

function LaporanPage() {
  useDocumentTitle('Laporan Koleksi');

  const [tahunMulai, setTahunMulai] = useState('2022');
  const [tahunAkhir, setTahunAkhir] = useState('2026');

  const jurnalPeriode = useMemo(() => {
    const mulai = Number(tahunMulai);
    const akhir = Number(tahunAkhir);
    return ADMIN_DUMMY_JOURNALS.filter(
      (j) => j.tahun_terbit >= mulai && j.tahun_terbit <= akhir
    );
  }, [tahunMulai, tahunAkhir]);

  const perKategori = useMemo(() => {
    return ADMIN_DUMMY_CATEGORIES.map((k) => ({
      kategori: k.nama_kategori,
      jumlah: jurnalPeriode.filter((j) => j.kategori?.nama_kategori === k.nama_kategori).length,
    }));
  }, [jurnalPeriode]);

  const perTahun = useMemo(() => {
    const map = {};
    jurnalPeriode.forEach((j) => {
      map[j.tahun_terbit] = (map[j.tahun_terbit] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([tahun, jumlah]) => ({ tahun, jumlah }));
  }, [jurnalPeriode]);

  return (
    <div className="space-y-6">
      {/* Filter Periode & Cetak */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
            <Calendar className="size-4 text-[#0866D8]" aria-hidden="true" />
            Periode Tahun:
          </span>
          <select
            value={tahunMulai}
            onChange={(e) => setTahunMulai(e.target.value)}
            aria-label="Tahun mulai"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
          >
            {['2022', '2023', '2024', '2025', '2026'].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <span className="text-slate-400">s/d</span>
          <select
            value={tahunAkhir}
            onChange={(e) => setTahunAkhir(e.target.value)}
            aria-label="Tahun akhir"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
          >
            {['2022', '2023', '2024', '2025', '2026'].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#102D59] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0866D8]"
        >
          <Printer className="size-4" aria-hidden="true" />
          Cetak Laporan
        </button>
      </div>

      {/* Area Laporan (Print Friendly) */}
      <div id="area-laporan" className="space-y-6">
        <div className="laporan-header rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0866D8]">
                {LIBRARY_NAME}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[#172B4D]">
                Laporan Koleksi &amp; Aktivitas E-Jurnal ({tahunMulai} – {tahunAkhir})
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-2.5">
              <BookOpen className="size-5 text-[#102D59]" aria-hidden="true" />
              <div>
                <p className="text-[0.68rem] font-semibold uppercase text-slate-500">
                  Total Jurnal Periode
                </p>
                <p className="font-display text-xl font-bold text-[#102D59]">
                  {jurnalPeriode.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Grafik Perkembangan & Kategori */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-[#172B4D]">
              Grafik Perkembangan Koleksi Jurnal
            </h3>
            <p className="text-xs text-slate-500">Tren penambahan jurnal bulanan</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={JURNAL_PER_BULAN} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="jumlah"
                    name="Jurnal"
                    stroke="#0866D8"
                    fill="#DBEAFE"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-[#172B4D]">
              Jumlah Jurnal Berdasarkan Tahun
            </h3>
            <p className="text-xs text-slate-500">Distribusi tahun terbit pada periode terpilih</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perTahun} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="tahun" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="jumlah" name="Jumlah Jurnal" fill="#102D59" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tabel Kategori & Statistik Aktivitas Pengguna */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-[#172B4D]">
              Jumlah Jurnal Berdasarkan Kategori
            </h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[0.7rem] font-semibold uppercase text-slate-500">
                  <th className="py-2.5">Kategori</th>
                  <th className="py-2.5 text-right">Jumlah Jurnal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {perKategori.map((row) => (
                  <tr key={row.kategori}>
                    <td className="py-2.5 font-medium text-[#172B4D]">{row.kategori}</td>
                    <td className="py-2.5 text-right font-semibold text-[#0866D8]">
                      {row.jumlah}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#172B4D]">
              <Users className="size-4 text-[#0866D8]" aria-hidden="true" />
              Statistik Aktivitas Pengguna
            </h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[0.7rem] font-semibold uppercase text-slate-500">
                  <th className="py-2.5">Peran</th>
                  <th className="py-2.5 text-right">Login Bulan Ini</th>
                  <th className="py-2.5 text-right">Akses Baca Online</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {STATISTIK_AKTIVITAS_PENGGUNA.map((s) => (
                  <tr key={s.peran}>
                    <td className="py-2.5 font-medium text-[#172B4D]">{s.peran}</td>
                    <td className="py-2.5 text-right text-slate-600">{s.login_bulan_ini}</td>
                    <td className="py-2.5 text-right font-semibold text-[#102D59]">
                      {s.baca_online}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LaporanPage;
