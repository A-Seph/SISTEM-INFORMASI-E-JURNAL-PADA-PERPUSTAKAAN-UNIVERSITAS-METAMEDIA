/**
 * AdminLayout.jsx
 * ---------------
 * Layout utama semua halaman administrator.
 *
 * Struktur:
 *   - Sidebar kiri tetap (desktop): Navy gelap #163A70, logo, menu, tombol logout
 *   - Topbar atas: putih bersih, judul halaman, profil admin di kanan
 *   - Konten halaman (Outlet)
 *
 * Dijaga ProtectedRoute → hanya admin yang sudah login yang bisa masuk.
 */

import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  FileText,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  ChevronDown,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/* ------------------------------------------------------------------ */
/*  Daftar menu navigasi                                               */
/* ------------------------------------------------------------------ */
const MENU_ADMIN = [
  { ke: '/admin/dashboard', label: 'Dashboard',         Ikon: LayoutDashboard },
  { ke: '/admin/jurnal',    label: 'Data Jurnal',        Ikon: BookOpen        },
  { ke: '/admin/kategori',  label: 'Kategori Jurnal',    Ikon: FolderOpen      },
  { ke: '/admin/dokumen',   label: 'Dokumen Jurnal',     Ikon: FileText        },
  { ke: '/admin/akun',      label: 'Akun Administrator', Ikon: Users           },
  { ke: '/admin/laporan',   label: 'Laporan Koleksi',    Ikon: BarChart3       },
];

/* ------------------------------------------------------------------ */
/*  Item navigasi sidebar                                              */
/* ------------------------------------------------------------------ */
function NavItem({ ke, label, Ikon, onClick }) {
  return (
    <NavLink
      to={ke}
      end={ke === '/admin/dashboard'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
          isActive
            ? 'bg-[#2563EB] text-white shadow-sm'
            : 'text-white/70 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Ikon
            className={`size-4.5 shrink-0 ${isActive ? 'text-white' : 'text-white/60'}`}
            aria-hidden="true"
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

/* ------------------------------------------------------------------ */
/*  Sidebar                                                            */
/* ------------------------------------------------------------------ */
function Sidebar({ onTutup }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <aside
      className="flex h-full w-64 flex-col"
      style={{ backgroundColor: '#163A70' }}
    >
      {/* ---- Logo & nama aplikasi ---- */}
      <div className="flex items-center justify-between gap-2 px-4 py-5 border-b border-white/10">
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-3 min-w-0"
          onClick={onTutup}
        >
          <img
            src="/images/logo.png"
            alt="Logo Universitas Metamedia"
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-white/20"
          />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-bold text-white">E-Jurnal</p>
            <p className="truncate text-[0.65rem] text-white/55">
              Universitas Metamedia
            </p>
          </div>
        </Link>

        {/* Tombol tutup — hanya mobile */}
        {onTutup && (
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={onTutup}
            className="shrink-0 rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* ---- Navigasi ---- */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Navigasi admin">
        {MENU_ADMIN.map(({ ke, label, Ikon }) => (
          <NavItem key={ke} ke={ke} label={label} Ikon={Ikon} onClick={onTutup} />
        ))}
      </nav>

      {/* ---- Info admin + logout ---- */}
      <div className="border-t border-white/10 px-3 py-4 space-y-1">
        <div className="rounded-lg bg-white/8 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {admin?.nama || 'Administrator'}
          </p>
          <p className="truncate text-[0.65rem] text-white/50">
            {admin?.email || ''}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-red-500/20 hover:text-red-300"
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          Keluar
        </button>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  Topbar                                                             */
/* ------------------------------------------------------------------ */
function Topbar({ onBukaSidebar }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownTerbuka, setDropdownTerbuka] = useState(false);

  async function handleLogout() {
    setDropdownTerbuka(false);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 md:px-6">
      {/* Tombol buka sidebar (mobile) */}
      <button
        type="button"
        aria-label="Buka menu navigasi"
        onClick={onBukaSidebar}
        className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      {/* Spacer — mendorong profil ke kanan */}
      <div className="flex-1" />

      {/* Profil admin */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setDropdownTerbuka((v) => !v)}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-slate-100"
          aria-expanded={dropdownTerbuka}
          aria-haspopup="true"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-[#163A70] text-white">
            <UserCircle2 className="size-4" aria-hidden="true" />
          </span>
          <span className="hidden text-sm font-medium text-slate-700 sm:block">
            {admin?.nama || 'Admin'}
          </span>
          <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500 sm:block">
            admin
          </span>
          <ChevronDown
            className={`size-4 text-slate-400 transition-transform ${dropdownTerbuka ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {/* Dropdown */}
        {dropdownTerbuka && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setDropdownTerbuka(false)}
              aria-hidden="true"
            />
            <div className="absolute right-0 top-full z-20 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-2.5">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {admin?.nama || 'Administrator'}
                </p>
                <p className="truncate text-[0.65rem] text-slate-400">
                  {admin?.email || ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Keluar
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Layout utama                                                       */
/* ------------------------------------------------------------------ */
function AdminLayout() {
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);

  return (
    <div className="flex min-h-dvh bg-[#F4F8FD]">

      {/* ---- Sidebar Desktop (fixed, selalu terlihat lg ke atas) ---- */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 print:hidden">
        <Sidebar />
      </div>

      {/* ---- Sidebar Mobile: overlay + slide-in ---- */}
      {sidebarTerbuka && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden print:hidden"
            onClick={() => setSidebarTerbuka(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 z-50 flex w-64 lg:hidden print:hidden">
            <Sidebar onTutup={() => setSidebarTerbuka(false)} />
          </div>
        </>
      )}

      {/* ---- Area konten utama ---- */}
      <div className="flex flex-1 flex-col lg:pl-64 print:pl-0">

        {/* Topbar */}
        <Topbar onBukaSidebar={() => setSidebarTerbuka(true)} />

        {/* Konten halaman */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
