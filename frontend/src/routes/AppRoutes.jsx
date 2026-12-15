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
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import { useAuth } from '../context/AuthContext';

/* ---- Halaman publik (eager) ---- */
import HomePage          from '../pages/public/HomePage';
import KatalogPage       from '../pages/public/KatalogPage';
import DetailJurnalPage  from '../pages/public/DetailJurnalPage';
import NotFoundPage      from '../pages/public/NotFoundPage';
import LoginAdminPage    from '../pages/auth/LoginAdminPage';

/* ---- Halaman admin (eager — relatif kecil) ---- */
import DashboardPage      from '../pages/admin/DashboardPage';
import KelolaJurnalPage   from '../pages/admin/KelolaJurnalPage';
import KelolaKategoriPage from '../pages/admin/KelolaKategoriPage';
import KelolaDokumenPage  from '../pages/admin/KelolaDokumenPage';
import KelolaAkunPage     from '../pages/admin/KelolaAkunPage';
import LaporanPage        from '../pages/admin/LaporanPage';

/* ---- Halaman baca jurnal (lazy — PDF.js besar) ---- */
const BacaJurnalPage = lazy(() => import('../pages/public/BacaJurnalPage'));

/* ------------------------------------------------------------------ */
/*  ProtectedRoute                                                     */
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
    return <Navigate to="/login" replace />;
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
        {/* ---- Rute Publik ---- */}
        <Route element={<PublicLayout />}>
          <Route path="/"              element={<HomePage />} />
          <Route path="/katalog"       element={<KatalogPage />} />
          <Route path="/jurnal/:id"    element={<DetailJurnalPage />} />
          <Route path="/jurnal/:id/baca" element={<BacaJurnalPage />} />
          <Route path="*"              element={<NotFoundPage />} />
        </Route>

        {/* ---- Halaman Login (tanpa layout publik) ---- */}
        <Route path="/login" element={<LoginAdminPage />} />

        {/* ---- Rute Admin (dilindungi) ---- */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin"           element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<DashboardPage />} />
            <Route path="/admin/jurnal"    element={<KelolaJurnalPage />} />
            <Route path="/admin/kategori"  element={<KelolaKategoriPage />} />
            <Route path="/admin/dokumen"   element={<KelolaDokumenPage />} />
            <Route path="/admin/akun"      element={<KelolaAkunPage />} />
            <Route path="/admin/laporan"   element={<LaporanPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
