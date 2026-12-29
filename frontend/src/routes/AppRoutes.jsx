/**
 * AppRoutes.jsx
 * -------------
 * Mendefinisikan semua rute aplikasi:
 *
 *  Publik (di dalam PublicLayout):
 *    /             → Beranda
 *    /katalog      → Katalog jurnal
 *    /jurnal/:id   → Detail jurnal
 *    /jurnal/:id/baca → Baca jurnal (lazy)
 *    *             → 404
 *
 *  Autentikasi (tanpa layout wrapper):
 *    /login        → Halaman login administrator
 *
 *  Admin (di dalam AdminLayout, dilindungi ProtectedRoute):
 *    /admin                → redirect ke /admin/dashboard
 *    /admin/dashboard      → Dashboard
 *    /admin/jurnal         → Kelola Jurnal
 *    /admin/kategori       → Kelola Kategori
 *    /admin/dokumen        → Kelola Dokumen
 *    /admin/akun           → Kelola Akun Admin
 *    /admin/laporan        → Laporan Koleksi
 *
 * ProtectedRoute memeriksa AuthContext:
 *   - Jika masih loading (verifikasi sesi awal) → tampilkan spinner
 *   - Jika belum login → redirect ke /login
 *   - Jika sudah login → render children/outlet
 */

import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import { useAuth } from '../context/AuthContext';

/* ---- Halaman publik (eager) ---- */
import HomePage          from '../pages/public/HomePage';
import KatalogPage       from '../pages/public/KatalogPage';
import DetailJurnalPage  from '../pages/public/DetailJurnalPage';
import NotFoundPage      from '../pages/public/NotFoundPage';
import LoginPage         from '../pages/auth/LoginPage';
import RegisterPage      from '../pages/auth/RegisterPage';
import LoginAdminPage    from '../pages/auth/LoginAdminPage';

/* ---- Halaman admin (eager — relatif kecil) ---- */
import DashboardPage      from '../pages/admin/DashboardPage';
import KelolaJurnalPage   from '../pages/admin/KelolaJurnalPage';
import KelolaKategoriPage from '../pages/admin/KelolaKategoriPage';
import KelolaPenggunaPage from '../pages/admin/KelolaPenggunaPage';
import KelolaPenulisPage  from '../pages/admin/KelolaPenulisPage';
import LaporanPage        from '../pages/admin/LaporanPage';
import AktivitasPage      from '../pages/admin/AktivitasPage';
import PengaturanPage     from '../pages/admin/PengaturanPage';

/* ---- Halaman baca jurnal (lazy — PDF.js besar) ---- */
const BacaJurnalPage = lazy(() => import('../pages/public/BacaJurnalPage'));

/* ------------------------------------------------------------------ */
/*  ProtectedPublicRoute (Mahasiswa / Dosen / Admin)                   */
/* ------------------------------------------------------------------ */
function ProtectedPublicRoute() {
  const { user, admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-light-50">
        <Loader2 className="size-7 animate-spin text-primary-500" aria-label="Memeriksa sesi…" />
      </div>
    );
  }

  if (!user && !admin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

/* ------------------------------------------------------------------ */
/*  ProtectedRoute (Admin)                                             */
/* ------------------------------------------------------------------ */
function ProtectedRoute() {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-parchment-100">
        <Loader2 className="size-7 animate-spin text-forest-500" aria-label="Memeriksa sesi…" />
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/login-admin" replace />;
  }

  return <Outlet />;
}

/* ------------------------------------------------------------------ */
/*  Fallback loading untuk lazy pages                                  */
/* ------------------------------------------------------------------ */
function FallbackLoading() {
  return (
    <div className="container-page py-24">
      <div className="flex items-center justify-center gap-3 text-navy-600">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        <span className="text-sm font-medium">Menyiapkan halaman…</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Komponen utama                                                     */
/* ------------------------------------------------------------------ */
function AppRoutes() {
  return (
    <Suspense fallback={<FallbackLoading />}>
      <Routes>
        {/* ---- Halaman Login & Register Mahasiswa & Dosen ---- */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login-admin" element={<LoginAdminPage />} />

        {/* ---- Rute Publik E-Jurnal (Dapat diakses tanpa login) ---- */}
        <Route element={<PublicLayout />}>
          <Route path="/"              element={<HomePage />} />
          <Route path="/katalog"       element={<KatalogPage />} />
          <Route path="/jurnal/:id"    element={<DetailJurnalPage />} />
          <Route path="/jurnal/:id/baca" element={<BacaJurnalPage />} />
          <Route path="*"              element={<NotFoundPage />} />
        </Route>

        {/* ---- Rute Admin (dilindungi) ---- */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin"            element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard"  element={<DashboardPage />} />
            <Route path="/admin/jurnal"     element={<KelolaJurnalPage />} />
            <Route path="/admin/kategori"   element={<KelolaKategoriPage />} />
            <Route path="/admin/pengguna"   element={<KelolaPenggunaPage />} />
            <Route path="/admin/penulis"    element={<KelolaPenulisPage />} />
            <Route path="/admin/laporan"    element={<LaporanPage />} />
            <Route path="/admin/aktivitas"  element={<AktivitasPage />} />
            <Route path="/admin/pengaturan" element={<PengaturanPage />} />
            <Route path="/admin/akun"       element={<Navigate to="/admin/pengguna" replace />} />
            <Route path="/admin/dokumen"    element={<Navigate to="/admin/jurnal" replace />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
