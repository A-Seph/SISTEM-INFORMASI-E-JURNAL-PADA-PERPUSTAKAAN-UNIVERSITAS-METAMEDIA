import { useState } from 'react';
import { Link } from 'react-router-dom';
import { signInWithPopup } from 'firebase/auth';
import { Eye, EyeOff, GraduationCap, Loader2, ShieldAlert, UserCheck } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthLayout from '../../layouts/AuthLayout';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import api from '../../services/api';
import { auth, googleProvider } from '../../config/firebase';
import { LIBRARY_NAME } from '../../utils/constants';

const INPUT_CLASS =
  'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#172B4D] placeholder:text-slate-400 focus:border-[#0866D8] focus:outline-none focus:ring-2 focus:ring-[#0866D8]/20 disabled:bg-slate-50';

function RegisterPage() {
  useDocumentTitle('Daftar Akun');

  const [role, setRole] = useState('mahasiswa');
  const [nim, setNim] = useState('');
  const [nidn, setNidn] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [nama, setNama] = useState('');
  const [prodi, setProdi] = useState('');
  const [angkatan, setAngkatan] = useState('');
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [tampilPass, setTampilPass] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState('');

  const gantiRole = (baru) => {
    setRole(baru);
    setGalat('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGalat('');

    if (password.length < 8) {
      setGalat('Kata sandi minimal 8 karakter.');
      return;
    }
    if (password !== konfirmasi) {
      setGalat('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setMemuat(true);
    try {
      if (role === 'mahasiswa') {
        await api.post('/auth/mahasiswa/register', {
          nim: nim.trim(),
          nama: nama.trim(),
          prodi: prodi.trim() || undefined,
          angkatan: angkatan ? Number(angkatan) : undefined,
          password,
        });
      } else {
        await api.post('/auth/dosen/register', {
          nidn: nidn.trim() || undefined,
          username: username.trim(),
          email: email.trim(),
          nama: nama.trim(),
          prodi: prodi.trim() || undefined,
          password,
        });
      }
      window.location.replace('/');
    } catch (err) {
      setGalat(
        err.response?.data?.message ||
          'Registrasi gagal. Periksa kembali data yang Anda masukkan.'
      );
    } finally {
      setMemuat(false);
    }
  };

  const handleGoogleOAuth = async () => {
    setGalat('');
    if (!import.meta.env.VITE_FIREBASE_API_KEY) {
      setGalat(
        'Firebase OAuth belum dikonfigurasi. Tambahkan VITE_FIREBASE_* di frontend/.env.'
      );
      return;
    }

    setMemuat(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      await api.post('/auth/google', {
        email: user.email,
        nama: user.displayName || user.email?.split('@')[0] || 'Pengguna Google',
        role,
      });
      window.location.replace('/');
    } catch (err) {
      if (err?.code === 'auth/operation-not-allowed') {
        setGalat('Google Sign-In belum diaktifkan di Firebase Console.');
      } else if (err?.code === 'auth/popup-closed-by-user') {
        setGalat('Popup login Google ditutup sebelum selesai.');
      } else {
        setGalat(err?.message || 'Gagal daftar dengan Google.');
      }
    } finally {
      setMemuat(false);
    }
  };

  return (
    <AuthLayout
      mode="register"
      imageSide="left"
      title="Buat Akun Baru"
      subtitle="Pilih peran Anda untuk mulai menggunakan E-Jurnal."
      heroTitle="Temukan Riset & Jurnal Terbaik"
      heroSubtitle={`Akses koleksi karya ilmiah ${LIBRARY_NAME} secara cepat, rapi, dan terpercaya.`}
    >
      {/* Switch Peran */}
      <div
        role="tablist"
        aria-label="Pilih jenis akun"
        className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={role === 'mahasiswa'}
          onClick={() => gantiRole('mahasiswa')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            role === 'mahasiswa'
              ? 'bg-white text-[#0866D8] shadow-xs'
              : 'text-slate-600 hover:text-[#172B4D]'
          }`}
        >
          <GraduationCap className="size-4" aria-hidden="true" />
          Mahasiswa
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={role === 'dosen'}
          onClick={() => gantiRole('dosen')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            role === 'dosen'
              ? 'bg-white text-[#0866D8] shadow-xs'
              : 'text-slate-600 hover:text-[#172B4D]'
          }`}
        >
          <UserCheck className="size-4" aria-hidden="true" />
          Dosen
        </button>
      </div>

      {galat ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{galat}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
        <div>
          <label htmlFor="reg-nama" className="mb-1 block font-semibold text-slate-700">
            Nama Lengkap
          </label>
          <input
            id="reg-nama"
            type="text"
            autoComplete="name"
            required
            disabled={memuat}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama lengkap"
            className={INPUT_CLASS}
          />
        </div>

        {role === 'mahasiswa' ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-nim" className="mb-1 block font-semibold text-slate-700">
                NIM
              </label>
              <input
                id="reg-nim"
                type="text"
                inputMode="numeric"
                required
                disabled={memuat}
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="2211500001"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="reg-angkatan" className="mb-1 block font-semibold text-slate-700">
                Angkatan
              </label>
              <input
                id="reg-angkatan"
                type="number"
                min={2000}
                max={2100}
                disabled={memuat}
                value={angkatan}
                onChange={(e) => setAngkatan(e.target.value)}
                placeholder="2024"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-username" className="mb-1 block font-semibold text-slate-700">
                  Username
                </label>
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  required
                  disabled={memuat}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="nama.dosen"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="reg-nidn" className="mb-1 block font-semibold text-slate-700">
                  NIDN (Opsional)
                </label>
                <input
                  id="reg-nidn"
                  type="text"
                  inputMode="numeric"
                  disabled={memuat}
                  value={nidn}
                  onChange={(e) => setNidn(e.target.value)}
                  placeholder="1012048801"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1 block font-semibold text-slate-700">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                required
                disabled={memuat}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dosen@metamedia.ac.id"
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="reg-prodi" className="mb-1 block font-semibold text-slate-700">
            Program Studi (Opsional)
          </label>
          <input
            id="reg-prodi"
            type="text"
            disabled={memuat}
            value={prodi}
            onChange={(e) => setProdi(e.target.value)}
            placeholder={role === 'mahasiswa' ? 'Sistem Informasi' : 'Teknik Informatika'}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-password" className="mb-1 block font-semibold text-slate-700">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={tampilPass ? 'text' : 'password'}
                autoComplete="new-password"
                required
                disabled={memuat}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 karakter"
                className={`${INPUT_CLASS} pr-10`}
              />
              <button
                type="button"
                aria-label={tampilPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setTampilPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 transition hover:text-[#172B4D]"
              >
                {tampilPass ? (
                  <Eye className="size-4" aria-hidden="true" />
                ) : (
                  <EyeOff className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="reg-konfirmasi" className="mb-1 block font-semibold text-slate-700">
              Konfirmasi
            </label>
            <input
              id="reg-konfirmasi"
              type={tampilPass ? 'text' : 'password'}
              autoComplete="new-password"
              required
              disabled={memuat}
              value={konfirmasi}
              onChange={(e) => setKonfirmasi(e.target.value)}
              placeholder="Ulangi sandi"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={memuat}
          className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0866D8] px-4 text-sm font-semibold text-white transition hover:bg-[#0756B8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {memuat ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Daftar sebagai {role === 'mahasiswa' ? 'Mahasiswa' : 'Dosen'}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[0.7rem] text-slate-400">
        <div className="h-px flex-1 bg-slate-200" />
        <span>atau</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton onClick={handleGoogleOAuth} disabled={memuat} />

      <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-center text-xs">
        <p className="text-slate-500">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-[#0866D8] hover:underline">
            Masuk di sini
          </Link>
        </p>
        <p>
          <Link
            to="/login-admin"
            className="font-medium text-slate-400 transition hover:text-[#172B4D] hover:underline"
          >
            Masuk sebagai Administrator Perpustakaan
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;
