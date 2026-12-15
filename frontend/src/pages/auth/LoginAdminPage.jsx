/**
 * AdminPage.jsx  —  UI-03
 * ----------------------------
 * Halaman  khusus administrator dengan layout split-screen.
 *
 * Panel Kiri: Latar biru muda (#F4F8FD), logo, judul, tagline, ilustrasi akademik.
 * Panel Kanan: Kartu putih terpusat, form , pesan error, copyright.
 *
 * Fitur:
 *   - Input username/email
 *   - Input password dengan toggle tampilkan/sembunyikan
 *   - Tombol  biru penuh
 *   - Pesan error jika kredensial salah atau akun nonaktif
 *   - Redirect otomatis ke /admin/dashboard jika sudah 
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ambilPesanError } from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';

function AdminPage() {
  useDocumentTitle('Login Administrator');

  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();

  /* Jika sudah , langsung ke dashboard */
  useEffect(() => {
    if (!loading && admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, loading, navigate]);

  /* State form */
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPass, setTampilPass] = useState(false);
  const [error, setError] = useState('');
  const [sedang, setSedang] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Username/email dan kata sandi wajib diisi.');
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

  /* Tampilkan spinner saat memverifikasi sesi awal */
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-navy-50">
        <Loader2 className="size-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    /* Wrapper: latar.png penuh layar */
    <div
      className="relative flex min-h-dvh items-center justify-center p-4"
      style={{
        backgroundImage: 'url(/images/latar.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Overlay tipis agar kontras */}
      <div className="absolute inset-0 bg-navy-950/40" />

      {/* ================================================================ */}
      {/*  Kotak form login — tengah layar                                */}
      {/* ================================================================ */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white/95 backdrop-blur-sm shadow-2xl px-8 py-10">

        {/* Header */}
        <div className="mb-7 text-center">
          <img
            src="/images/logo.png"
            alt="Logo Universitas Metamedia"
            className="h-16 w-auto mx-auto mb-4"
          />
          <h2 className="text-xl font-display font-bold text-navy-900">
            Login Administrator
          </h2>
          <p className="mt-1.5 text-sm text-navy-500">
            Masuk untuk mengakses panel administrasi.
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="mb-5 w-full flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Username / Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-semibold text-navy-700"
            >
              Username atau Email
            </label>
            <input
              id="email"
              type="text"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@metamedia.ac.id"
              required
              disabled={sedang}
              className="w-full rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm text-navy-900 placeholder:text-navy-400/50 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition disabled:opacity-50 disabled:bg-navy-50"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-semibold text-navy-700"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="password"
                type={tampilPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={sedang}
                className="w-full rounded-xl border border-navy-200 bg-white pr-11 px-4 py-3 text-sm text-navy-900 placeholder:text-navy-400/50 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition disabled:opacity-50 disabled:bg-navy-50"
              />
              <button
                type="button"
                aria-label={tampilPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setTampilPass((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-navy-400 transition hover:text-navy-700"
              >
                {tampilPass ? (
                  <Eye className="size-4" aria-hidden="true" />
                ) : (
                  <EyeOff className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Tombol submit */}
          <button
            type="submit"
            disabled={sedang}
            className="btn btn-primary w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sedang ? (
              <>
                <Loader2 className="size-4 animate-spin mr-2" aria-hidden="true" />
                Masuk…
              </>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-navy-400">
          Dosen dan mahasiswa tidak memerlukan akun untuk mengakses katalog.
        </p>
      </div>
    </div>
  );
}

export default AdminPage;