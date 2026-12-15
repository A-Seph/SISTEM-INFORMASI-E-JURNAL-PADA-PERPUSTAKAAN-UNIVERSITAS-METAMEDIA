import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ambilPesanError } from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { LIBRARY_NAME, UNIVERSITY_NAME } from '../../utils/constants';

function LoginAdminPage() {
  useDocumentTitle('Login Administrator');

  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, loading, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPass, setTampilPass] = useState(false);
  const [error, setError] = useState('');
  const [sedang, setSedang] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setSedang(true);
    try {
      await login(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(ambilPesanError(err, 'Email atau kata sandi salah. Coba lagi.'));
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

      {/* Kartu Login Administrator */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl">
        {/* Header Identitas */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-7 pt-7 pb-6 text-center">
          <img
            src="/images/logo.png"
            alt="Logo Universitas Metamedia"
            className="mx-auto h-14 w-auto object-contain"
          />
          <h1 className="mt-4 font-display text-xl font-bold text-navy-900">
            Login Administrator
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {LIBRARY_NAME} · {UNIVERSITY_NAME}
          </p>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-navy-100 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900">
            <ShieldCheck className="size-3.5 text-primary-500" aria-hidden="true" />
            Panel Administrasi Perpustakaan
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
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email Administrator
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@metamedia.ac.id"
                required
                disabled={sedang}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-slate-50"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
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
              ) : (
                'Masuk sebagai Administrator'
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <Link
              to="/login"
              className="text-xs font-medium text-slate-500 transition hover:text-navy-900 hover:underline"
            >
              Kembali ke Login Mahasiswa &amp; Dosen
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginAdminPage;
