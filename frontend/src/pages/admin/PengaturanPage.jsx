import { useState } from 'react';
import { CheckCircle2, Image as ImageIcon, Lock, Save, Settings } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useAuth } from '../../context/AuthContext';
import { INFORMASI_PERPUSTAKAAN, LIBRARY_NAME } from '../../utils/constants';

function PengaturanPage() {
  useDocumentTitle('Pengaturan Sistem');
  const { admin } = useAuth();

  const [namaPerpustakaan, setNamaPerpustakaan] = useState(LIBRARY_NAME);
  const [alamat, setAlamat] = useState(INFORMASI_PERPUSTAKAAN.alamat);
  const [emailPerpustakaan, setEmailPerpustakaan] = useState(INFORMASI_PERPUSTAKAAN.email);
  const [logoPreview, setLogoPreview] = useState('/images/logo.png');

  const [namaAdmin, setNamaAdmin] = useState(admin?.nama || 'Administrator Perpustakaan');
  const [emailAdmin, setEmailAdmin] = useState(admin?.email || 'admin@metamedia.ac.id');
  const [sandiBaru, setSandiBaru] = useState('');
  const [tersimpan, setTersimpan] = useState('');

  const simpanUmum = (e) => {
    e.preventDefault();
    setTersimpan('Pengaturan perpustakaan dan informasi sistem berhasil disimpan.');
    setTimeout(() => setTersimpan(''), 3500);
  };

  const simpanAkun = (e) => {
    e.preventDefault();
    setSandiBaru('');
    setTersimpan('Profil administrator dan pengaturan akun berhasil diperbarui.');
    setTimeout(() => setTersimpan(''), 3500);
  };

  return (
    <div className="space-y-6">
      {tersimpan ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{tersimpan}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Identitas & Informasi Sistem */}
        <form
          onSubmit={simpanUmum}
          className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs"
        >
          <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-sm font-bold text-[#172B4D]">
            <Settings className="size-4 text-[#0866D8]" aria-hidden="true" />
            Identitas &amp; Informasi Perpustakaan
          </h2>

          <div className="mt-4 space-y-4 text-xs">
            <div className="flex items-center gap-4">
              <img
                src={logoPreview}
                alt="Logo Perpustakaan"
                className="size-14 rounded-xl border border-slate-200 bg-slate-50 p-1 object-contain"
              />
              <div>
                <label className="mb-1 flex items-center gap-1.5 font-semibold text-slate-700">
                  <ImageIcon className="size-3.5 text-[#0866D8]" aria-hidden="true" />
                  Logo Perpustakaan
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setLogoPreview(URL.createObjectURL(file));
                  }}
                  className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0866D8]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">Nama Perpustakaan</label>
              <input
                type="text"
                value={namaPerpustakaan}
                onChange={(e) => setNamaPerpustakaan(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">Alamat Kampus</label>
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Email Resmi Perpustakaan
              </label>
              <input
                type="email"
                value={emailPerpustakaan}
                onChange={(e) => setEmailPerpustakaan(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
              />
            </div>

            <div className="rounded-lg bg-[#F5F7FB] p-3 text-[0.75rem] text-slate-600">
              <strong className="text-[#172B4D]">Informasi Sistem:</strong> Sistem Informasi E-Jurnal
              v1.0 · Mode Baca Online Terproteksi (Tanpa Unduh).
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0866D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0756B8]"
              >
                <Save className="size-3.5" aria-hidden="true" />
                Simpan Pengaturan Sistem
              </button>
            </div>
          </div>
        </form>

        {/* Profil Administrator & Pengaturan Akun */}
        <form
          onSubmit={simpanAkun}
          className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs"
        >
          <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-sm font-bold text-[#172B4D]">
            <Lock className="size-4 text-[#0866D8]" aria-hidden="true" />
            Profil Administrator &amp; Akun
          </h2>

          <div className="mt-4 space-y-4 text-xs">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Nama Administrator
              </label>
              <input
                type="text"
                value={namaAdmin}
                onChange={(e) => setNamaAdmin(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Email Administrator
              </label>
              <input
                type="email"
                value={emailAdmin}
                onChange={(e) => setEmailAdmin(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Kata Sandi Baru (Opsional)
              </label>
              <input
                type="password"
                value={sandiBaru}
                onChange={(e) => setSandiBaru(e.target.value)}
                placeholder="Kosongkan jika tidak ingin mengubah kata sandi"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0866D8] focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#102D59] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0866D8]"
              >
                <Save className="size-3.5" aria-hidden="true" />
                Perbarui Profil Akun
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PengaturanPage;
