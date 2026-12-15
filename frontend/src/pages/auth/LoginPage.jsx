import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { ambilPesanError, useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { LIBRARY_NAME, UNIVERSITY_NAME } from '../../utils/constants';

function LoginPage() {
  useDocumentTitle('Masuk E-Jurnal');

  const { user, admin, loading, loginMahasiswa, loginDosen } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const tujuanSetelahLogin = location.state?.from?.pathname || '/';

  const [peran, setPeran] = useState('mahasiswa'); // 'mahasiswa' | 'dosen'
  const [nim, setNim] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPass, setTampilPass] = useState(false);
  const [error, setError] = useState('');
  const [sedang, setSedang] = useState(false);

  useEffect(() => {
    if (!loading && (user || admin)) {
      navigate(tujuanSetelahLogin, { replace: true });
    }
  }, [user, admin, loading, navigate, tujuanSetelahLogin]);

  const gantiPeran = (peranBaru) => {
    setPeran(peranBaru);
    setError('');
    setPassword('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (peran === 'mahasiswa') {
      if (!nim.trim() || !password) {
        setError('NIM dan kata sandi wajib diisi.');
        return;
      }
    } else if (!identifier.trim() || !password) {
      setError('Username atau email dan kata sandi wajib diisi.');
      return;
    }

    setSedang(true);
    try {
      if (peran === 'mahasiswa') {
        await loginMahasiswa(nim, password);
      } else {
        await loginDosen(identifier, password);
      }
      navigate(tujuanSetelahLogin, { replace: true });
    } catch (err) {
      setError(
        ambilPesanError(
          err,
          peran === 'mahasiswa'
            ? 'NIM atau kata sandi salah.'
            : 'Username/email atau kata sandi salah.'
        )
      );
    } finally {
      setSedang(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-light-50">
        <Loader2 className="size-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-navy-900 p-4 sm:p-6">
      {/* Latar belakang foto perpustakaan dengan overlay navy */}
      <img
        src="/images/latar.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-900/85 to-primary-700/60"
        aria-hidden="true"
      />

      {/* Kartu Login */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl">
        {/* Header Identitas */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-7 pt-7 pb-6 text-center">
          <img
            src="/images/logo.png"
            alt="Logo Universitas Metamedia"
            className="mx-auto h-14 w-auto object-contain"
          />
          <h1 className="mt-4 font-display text-xl font-bold text-navy-900">
            Masuk ke E-Jurnal
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {LIBRARY_NAME} · {UNIVERSITY_NAME}
          </p>

          {/* Tab Switcher Mahasiswa / Dosen */}
          <div
            role="tablist"
            aria-label="Pilih jenis akun"
            className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={peran === 'mahasiswa'}
              onClick={() => gantiPeran('mahasiswa')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                peran === 'mahasiswa'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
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
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                peran === 'dosen'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <UserCheck className="size-4" aria-hidden="true" />
              Dosen
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="px-7 py-6">
          {error ? (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
            >
              <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {peran === 'mahasiswa' ? (
              <div>
                <label
                  htmlFor="login-nim"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  NIM (Nomor Induk Mahasiswa)
                </label>
                <input
                  id="login-nim"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  placeholder="Masukkan NIM Anda"
                  required
                  disabled={sedang}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-slate-50"
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="login-dosen"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-slate-50"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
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
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-11 text-sm text-navy-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  aria-label={tampilPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  onClick={() => setTampilPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 transition hover:text-navy-900"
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
              className="btn btn-primary w-full py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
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

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <Link
              to="/login-admin"
              className="text-xs font-medium text-slate-500 transition hover:text-navy-900 hover:underline"
            >
              Masuk sebagai Administrator Perpustakaan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
