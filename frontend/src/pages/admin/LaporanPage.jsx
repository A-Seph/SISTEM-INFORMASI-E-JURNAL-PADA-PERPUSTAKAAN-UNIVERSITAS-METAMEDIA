import { useMemo, useState } from 'react';
import { Download, Calendar, Printer, Users } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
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
import { INFORMASI_PERPUSTAKAAN, LIBRARY_NAME } from '../../utils/constants';

function LaporanPage() {
  useDocumentTitle('Laporan Koleksi');

  const [tahunMulai, setTahunMulai] = useState('2022');
  const [tahunAkhir, setTahunAkhir] = useState('2026');
  const [jenisLaporan, setJenisLaporan] = useState('semua');
  const [filterNilai, setFilterNilai] = useState('');

  const daftarPenulis = useMemo(() => {
    const unik = new Set(ADMIN_DUMMY_JOURNALS.map((j) => j.penulis).filter(Boolean));
    return Array.from(unik).sort((a, b) => a.localeCompare(b));
  }, []);

  const jurnalPeriode = useMemo(() => {
    const mulai = Number(tahunMulai);
    const akhir = Number(tahunAkhir);
    return ADMIN_DUMMY_JOURNALS.filter((j) => {
      const dalamPeriode = j.tahun_terbit >= mulai && j.tahun_terbit <= akhir;
      if (!dalamPeriode) return false;
      if (jenisLaporan === 'penulis' && filterNilai) return j.penulis === filterNilai;
      if (jenisLaporan === 'kategori' && filterNilai)
        return j.kategori?.nama_kategori === filterNilai;
      if (jenisLaporan === 'status' && filterNilai) return j.status_publikasi === filterNilai;
      return true;
    });
  }, [tahunMulai, tahunAkhir, jenisLaporan, filterNilai]);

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

  const unduhPdf = async () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 14;

    // Muat logo dari /images/logo.png (jika tersedia)
    try {
      const resp = await fetch('/images/logo.png');
      if (resp.ok) {
        const blob = await resp.blob();
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        doc.addImage(dataUrl, 'PNG', marginX, 10, 18, 18);
      }
    } catch {
      // Lanjutkan tanpa logo jika gagal dimuat
    }

    // Kop Surat Resmi
    doc.setTextColor(16, 45, 89);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('UNIVERSITAS METAMEDIA', pageW / 2, 15, { align: 'center' });
    doc.setFontSize(14);
    doc.text(LIBRARY_NAME.toUpperCase(), pageW / 2, 21.5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `${INFORMASI_PERPUSTAKAAN.alamat} · Email: ${INFORMASI_PERPUSTAKAAN.email}`,
      pageW / 2,
      26.5,
      { align: 'center' }
    );

    // Garis ganda khas kop surat
    doc.setDrawColor(16, 45, 89);
    doc.setLineWidth(0.8);
    doc.line(marginX, 30.5, pageW - marginX, 30.5);
    doc.setLineWidth(0.25);
    doc.line(marginX, 31.8, pageW - marginX, 31.8);

    // Judul Laporan Dinamis
    const judulLaporan =
      jenisLaporan === 'penulis'
        ? 'LAPORAN KOLEKSI JURNAL BERDASARKAN PENULIS'
        : jenisLaporan === 'kategori'
          ? 'LAPORAN KOLEKSI JURNAL BERDASARKAN KATEGORI'
          : jenisLaporan === 'status'
            ? 'LAPORAN KOLEKSI JURNAL BERDASARKAN STATUS'
            : 'LAPORAN KOLEKSI JURNAL ELEKTRONIK';

    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(judulLaporan, pageW / 2, 39, { align: 'center' });

    const subBagian = [`Periode ${tahunMulai}–${tahunAkhir}`, `Jumlah: ${jurnalPeriode.length} jurnal`];
    if (jenisLaporan !== 'semua' && filterNilai) subBagian.push(filterNilai);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    doc.text(subBagian.join(' · '), pageW / 2, 44, { align: 'center' });

    // Tabel Koleksi Jurnal
    autoTable(doc, {
      startY: 49,
      margin: { left: marginX, right: marginX, bottom: 18 },
      head: [['No.', 'Judul Jurnal', 'Penulis', 'Kategori', 'Tahun', 'Status']],
      body: jurnalPeriode.map((j, idx) => [
        idx + 1,
        j.judul,
        j.penulis,
        j.kategori?.nama_kategori || '-',
        j.tahun_terbit,
        j.status_publikasi,
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        textColor: [0, 0, 0],
        lineColor: [80, 80, 80],
        lineWidth: 0.2,
        cellPadding: 2.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: [232, 238, 245],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        halign: 'left',
      },
      columnStyles: {
        0: { cellWidth: 11, halign: 'center' },
        1: { cellWidth: 105 },
        2: { cellWidth: 68 },
        3: { cellWidth: 42 },
        4: { cellWidth: 19, halign: 'center' },
        5: { cellWidth: 24, halign: 'center' },
      },
      didDrawPage: (data) => {
        const totalPages = doc.internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
          `Halaman ${data.pageNumber} dari ${totalPages}`,
          pageW - marginX,
          pageH - 8,
          { align: 'right' }
        );
      },
    });

    // Blok Tanda Tangan
    let finalY = (doc.lastAutoTable?.finalY || 120) + 12;
    if (finalY + 34 > pageH - 12) {
      doc.addPage();
      finalY = 22;
    }

    const tanggalCetak = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const signX = pageW - marginX - 38;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.text(`Padang, ${tanggalCetak}`, signX, finalY, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text('Kepala Perpustakaan', signX, finalY + 5, { align: 'center' });
    doc.line(signX - 30, finalY + 24, signX + 30, finalY + 24);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('NIP / NIDN. ........................', signX, finalY + 28.5, { align: 'center' });

    const suffix = jenisLaporan === 'semua' ? 'semua' : jenisLaporan;
    doc.save(`laporan-koleksi-${suffix}-${tahunMulai}-${tahunAkhir}.pdf`);
  };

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

          <select
            value={jenisLaporan}
            onChange={(e) => {
              setJenisLaporan(e.target.value);
              setFilterNilai('');
            }}
            aria-label="Jenis laporan"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
          >
            <option value="semua">Semua Koleksi</option>
            <option value="penulis">Per Penulis / Dosen</option>
            <option value="kategori">Per Kategori</option>
            <option value="status">Per Status</option>
          </select>

          {jenisLaporan === 'penulis' ? (
            <select
              value={filterNilai}
              onChange={(e) => setFilterNilai(e.target.value)}
              aria-label="Pilih penulis atau dosen"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
            >
              <option value="">Semua Penulis / Dosen</option>
              {daftarPenulis.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          ) : null}

          {jenisLaporan === 'kategori' ? (
            <select
              value={filterNilai}
              onChange={(e) => setFilterNilai(e.target.value)}
              aria-label="Pilih kategori"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
            >
              <option value="">Semua Kategori</option>
              {ADMIN_DUMMY_CATEGORIES.map((k) => (
                <option key={k.id} value={k.nama_kategori}>
                  {k.nama_kategori}
                </option>
              ))}
            </select>
          ) : null}

          {jenisLaporan === 'status' ? (
            <select
              value={filterNilai}
              onChange={(e) => setFilterNilai(e.target.value)}
              aria-label="Pilih status"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#172B4D] focus:border-[#0866D8] focus:outline-none"
            >
              <option value="">Semua Status</option>
              <option value="Terbit">Terbit</option>
              <option value="Draf">Draf</option>
            </select>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={unduhPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0866D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0756B8]"
          >
            <Download className="size-4" aria-hidden="true" />
            Unduh PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#172B4D] transition hover:bg-slate-50"
          >
            <Printer className="size-4" aria-hidden="true" />
            Cetak
          </button>
        </div>
      </div>

      {/* Area Laporan (Print Friendly) */}
      <div id="area-laporan" className="space-y-6">
        <div className="laporan-header rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs print:border-0 print:p-0 print:shadow-none">
          {/* Kop Surat Resmi Akademik */}
          <div className="flex items-center gap-4 border-b-[3px] border-double border-[#102D59] pb-4">
            <img
              src="/images/logo.png"
              alt="Logo Universitas Metamedia"
              className="size-16 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1 text-center">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#102D59]">
                Universitas Metamedia
              </p>
              <h2 className="font-display text-lg font-extrabold uppercase tracking-wide text-[#102D59]">
                {LIBRARY_NAME}
              </h2>
              <p className="mt-0.5 text-[0.7rem] text-slate-600">
                {INFORMASI_PERPUSTAKAAN.alamat} · Email: {INFORMASI_PERPUSTAKAAN.email}
              </p>
            </div>
            <div className="hidden w-16 shrink-0 sm:block" aria-hidden="true" />
          </div>

          {/* Judul Laporan & Ringkasan */}
          <div className="mt-4">
            <h3 className="text-center font-display text-sm font-bold uppercase tracking-wide text-[#172B4D]">
              {jenisLaporan === 'penulis'
                ? 'Laporan Koleksi Jurnal Berdasarkan Penulis'
                : jenisLaporan === 'kategori'
                  ? 'Laporan Koleksi Jurnal Berdasarkan Kategori'
                  : jenisLaporan === 'status'
                    ? 'Laporan Koleksi Jurnal Berdasarkan Status'
                    : 'Laporan Koleksi Jurnal Elektronik'}
            </h3>
            <p className="mt-1 text-center text-xs text-slate-600">
              Periode {tahunMulai}–{tahunAkhir} · Jumlah: <strong className="text-[#172B4D]">{jurnalPeriode.length} jurnal</strong>
              {jenisLaporan !== 'semua' && filterNilai ? (
                <>
                  {' '}· <strong className="text-[#172B4D]">{filterNilai}</strong>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {/* Tabel Daftar Jurnal Sesuai Filter */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs print:border-0 print:p-0 print:shadow-none">
          <h3 className="font-display text-sm font-bold text-[#172B4D]">
            Daftar Jurnal {jenisLaporan !== 'semua' && filterNilai ? `— ${filterNilai}` : ''}
          </h3>
          <div className="mt-3 overflow-x-auto print:overflow-visible">
            <table className="w-full table-fixed border-collapse text-left text-xs print:text-[0.62rem]">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50 text-[0.68rem] font-semibold uppercase text-slate-600 print:text-[0.58rem]">
                  <th className="w-[6%] px-1.5 py-2">No.</th>
                  <th className="w-[34%] px-1.5 py-2">Judul Jurnal</th>
                  <th className="w-[24%] px-1.5 py-2">Penulis</th>
                  <th className="w-[16%] px-1.5 py-2">Kategori</th>
                  <th className="w-[9%] px-1.5 py-2">Tahun</th>
                  <th className="w-[11%] px-1.5 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jurnalPeriode.length > 0 ? (
                  jurnalPeriode.map((j, idx) => (
                    <tr key={j.id}>
                      <td className="px-2 py-2 text-slate-500">{idx + 1}</td>
                      <td className="px-2 py-2 font-medium text-[#172B4D]">{j.judul}</td>
                      <td className="px-2 py-2 text-slate-600">{j.penulis}</td>
                      <td className="px-2 py-2 text-slate-600">{j.kategori?.nama_kategori}</td>
                      <td className="px-2 py-2 text-slate-600">{j.tahun_terbit}</td>
                      <td className="px-2 py-2 text-right font-semibold text-[#102D59]">
                        {j.status_publikasi}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                      Tidak ada jurnal pada filter ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Grafik Perkembangan & Kategori (tampil untuk laporan keseluruhan) */}
        {jenisLaporan === 'semua' ? (
        <>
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
        </>
        ) : null}
        {/* Blok Tanda Tangan (tampil jelas saat dicetak) */}
        <div className="flex justify-end rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs print:border-0 print:pt-8 print:shadow-none">
          <div className="w-60 text-center text-xs text-slate-700">
            <p>
              Padang,{' '}
              {new Date().toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="mt-0.5 font-semibold text-[#172B4D]">Kepala Perpustakaan</p>
            <div className="h-16" aria-hidden="true" />
            <p className="border-t border-slate-400 pt-1 font-semibold text-[#172B4D]">
              ( ........................................ )
            </p>
            <p className="mt-0.5 text-[0.7rem] text-slate-500">NIP / NIDN. ........................</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LaporanPage;
