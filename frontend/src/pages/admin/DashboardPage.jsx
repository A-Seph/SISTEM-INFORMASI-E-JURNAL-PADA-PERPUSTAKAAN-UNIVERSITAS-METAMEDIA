import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderKanban,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import {
  ADMIN_DUMMY_CATEGORIES,
  ADMIN_DUMMY_JOURNALS,
  ADMIN_DUMMY_USERS,
  AKTIVITAS_TERBARU,
  JURNAL_PER_BULAN,
} from '../../data/adminDummyData';

const WARNA_PIE = ['#102D59', '#0866D8', '#3B82F6', '#60A5FA', '#93C5FD', '#CBD5E1'];

function StatCard({ judul, nilai, keterangan, Ikon, aksen }) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">{judul}</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#172B4D]">{nilai}</p>
          <p className="mt-1 text-xs text-slate-500">{keterangan}</p>
        </div>
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${aksen}`}
        >
          <Ikon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function DashboardPage() {
  useDocumentTitle('Dashboard Admin');

  const totalJurnal = ADMIN_DUMMY_JOURNALS.length;
  const totalPengguna = ADMIN_DUMMY_USERS.length;
  const totalKategori = ADMIN_DUMMY_CATEGORIES.length;
  const totalTerbit = ADMIN_DUMMY_JOURNALS.filter(
    (j) => j.status_publikasi === 'Terbit'
  ).length;

  const jurnalTerbaru = ADMIN_DUMMY_JOURNALS.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 4 Kartu Statistik */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          judul="Total Jurnal"
          nilai={totalJurnal}
          keterangan="Seluruh koleksi terdaftar"
          Ikon={BookOpen}
          aksen="bg-navy-50 text-[#102D59]"
        />
        <StatCard
          judul="Total Pengguna"
          nilai={totalPengguna}
          keterangan="Mahasiswa, Dosen & Admin"
          Ikon={Users}
          aksen="bg-blue-50 text-[#0866D8]"
        />
        <StatCard
          judul="Total Kategori"
          nilai={totalKategori}
          keterangan="Bidang keilmuan aktif"
          Ikon={FolderKanban}
          aksen="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          judul="Total Jurnal Terbit"
          nilai={totalTerbit}
          keterangan="Tersedia di katalog publik"
          Ikon={CheckCircle2}
          aksen="bg-emerald-50 text-emerald-600"
        />
      </section>

      {/* Grafik */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Grafik Jumlah Jurnal Berdasarkan Bulan */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172B4D]">
                Jumlah Jurnal per Bulan
              </h2>
              <p className="text-xs text-slate-500">Rekap penambahan koleksi tahun berjalan</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={JURNAL_PER_BULAN} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="jumlah" name="Jumlah Jurnal" fill="#0866D8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik Kategori Jurnal */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="font-display text-sm font-bold text-[#172B4D]">
              Distribusi Kategori Jurnal
            </h2>
            <p className="text-xs text-slate-500">Proporsi koleksi per bidang ilmu</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ADMIN_DUMMY_CATEGORIES}
                  dataKey="jumlah_jurnal"
                  nameKey="nama_kategori"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {ADMIN_DUMMY_CATEGORIES.map((entry, idx) => (
                    <Cell key={entry.id} fill={WARNA_PIE[idx % WARNA_PIE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            {ADMIN_DUMMY_CATEGORIES.map((kat, idx) => (
              <div key={kat.id} className="flex items-center gap-2 truncate text-slate-600">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: WARNA_PIE[idx % WARNA_PIE.length] }}
                />
                <span className="truncate">{kat.nama_kategori}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Aktivitas Terbaru & Jurnal Baru Ditambahkan */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* Aktivitas Terbaru */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#172B4D]">
              <Activity className="size-4 text-[#0866D8]" aria-hidden="true" />
              Aktivitas Terbaru
            </h2>
          </div>
          <ul className="mt-4 space-y-4">
            {AKTIVITAS_TERBARU.map((item) => (
              <li key={item.id} className="flex gap-3 text-xs">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-[#0866D8]" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#172B4D]">{item.aksi}</p>
                  <p className="mt-0.5 line-clamp-1 text-slate-600">{item.target}</p>
                  <p className="mt-0.5 text-[0.7rem] text-slate-400">
                    {item.aktor} · {item.waktu}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Jurnal yang Baru Ditambahkan */}
        <div className="min-w-0 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-sm font-bold text-[#172B4D]">
              Jurnal Baru Ditambahkan
            </h2>
            <Link
              to="/admin/jurnal"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0866D8] hover:underline"
            >
              Kelola Semua
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Judul Jurnal</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3">Tahun</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jurnalTerbaru.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="line-clamp-1 font-semibold text-[#172B4D]">{j.judul}</p>
                      <p className="text-[0.7rem] text-slate-500">{j.penulis}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 text-slate-600">
                      {j.kategori?.nama_kategori}
                    </td>
                    <td className="whitespace-nowrap px-3 text-slate-600">{j.tahun_terbit}</td>
                    <td className="whitespace-nowrap pl-3 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${
                          j.status_publikasi === 'Terbit'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {j.status_publikasi}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
