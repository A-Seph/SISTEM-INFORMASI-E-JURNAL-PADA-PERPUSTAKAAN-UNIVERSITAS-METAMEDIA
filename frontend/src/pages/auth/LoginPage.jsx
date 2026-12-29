import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signInWithPopup } from 'firebase/auth';
import { Eye, EyeOff, GraduationCap, Loader2, ShieldAlert, UserCheck } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../layouts/AuthLayout';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import api from '../../services/api';
import { auth, googleProvider } from '../../config/firebase';
import { LIBRARY_NAME, UNIVERSITY_NAME } from '../../utils/constants';

const INPUT_CLASS =
  'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#172B4D] placeholder:text-slate-400 focus:border-[#0866D8] focus:outline-none focus:ring-2 focus:ring-[#0866D8]/20 disabled:bg-slate-50';

function LoginPage() {
  useDocumentTitle('Masuk');
  const navigate = useNavigate();
  const location = useLocation();
  const { loginMahasiswa, loginDosen } = useAuth();

  const [peran, setPeran] = useState('mahasiswa');
  const [nim, setNim] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPass, setTampilPass] = useState(false);
  const [sedang, setSedang] = useState(false);
  const [galat, setGalat] = useState('');

  const tujuan = location.state?.from?.pathname || '/';

  const gantiPeran = (baru) => {
    setPeran(baru);
    setGalat('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGalat('');
    setSedang(true);

    try {
      if (peran === 'mahasiswa') {
        await loginMahasiswa(nim.trim(), password);
      } else {
        await loginDosen(identifier.trim(), password);
      }
      navigate(tujuan, { replace: true });
    } catch (err) {
      setGalat(
        err.response?.data?.message ||
          err.message ||
          'Gagal masuk. Periksa kembali kredensial Anda.'
      );
    } finally {
      setSedang(false);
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

    setSedang(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      await api.post('/auth/google', {
        email: user.email,
        nama: user.displayName || user.email?.split('@')[0] || 'Pengguna Google',
        role: peran,
      });
      window.location.replace('/');
    } catch (err) {
      if (err?.code === 'auth/operation-not-allowed') {
        setGalat('Google Sign-In belum diaktifkan di Firebase Console.');
      } else if (err?.code === 'auth/popup-closed-by-user') {
        setGalat('Popup login Google ditutup sebelum selesai.');
      } else {
        setGalat(err?.message || 'Gagal login dengan Google.');
      }
    } finally {
      setSedang(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      imageSide="right"
      title="Selamat Datang Kembali"
      subtitle={`${LIBRARY_NAME} · ${UNIVERSITY_NAME}`}
      heroTitle="Setiap Karya Ilmiah Punya Makna"
      heroSubtitle={`Jelajahi koleksi jurnal akademik ${UNIVERSITY_NAME} langsung dari browser Anda.`}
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
          aria-selected={peran === 'mahasiswa'}
          onClick={() => gantiPeran('mahasiswa')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            peran === 'mahasiswa'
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
          aria-selected={peran === 'dosen'}
          onClick={() => gantiPeran('dosen')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            peran === 'dosen'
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

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
        {peran === 'mahasiswa' ? (
          <div>
            <label htmlFor="login-nim" className="mb-1 block font-semibold text-slate-700">
              NIM
            </label>
            <input
              id="login-nim"
              name="nim"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              placeholder="Contoh: 2211500001"
              required
              disabled={sedang}
              className={INPUT_CLASS}
            />
          </div>
        ) : (
          <div>
            <label htmlFor="login-dosen" className="mb-1 block font-semibold text-slate-700">
              Username atau Email
            </label>
            <input
              id="login-dosen"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Masukkan username atau email"
              required
              disabled={sedang}
              className={INPUT_CLASS}
            />
          </div>
        )}

        <div>
          <label htmlFor="login-password" className="mb-1 block font-semibold text-slate-700">
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={tampilPass ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              required
              disabled={sedang}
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

        <button
          type="submit"
          disabled={sedang}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0866D8] px-4 text-sm font-semibold text-white transition hover:bg-[#0756B8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sedang ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Memproses…
            </>
          ) : peran === 'mahasiswa' ? (
            'Masuk sebagai Mahasiswa'
          ) : (
            'Masuk sebagai Dosen'
          )}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[0.7rem] text-slate-400">
        <div className="h-px flex-1 bg-slate-200" />
        <span>atau</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton onClick={handleGoogleOAuth} disabled={sedang} />

      <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-center text-xs">
        <p className="text-slate-500">
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-[#0866D8] hover:underline">
            Daftar sekarang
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

export default LoginPage;
