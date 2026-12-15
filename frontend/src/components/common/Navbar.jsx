import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, LogIn, LogOut, Menu, UserCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LIBRARY_NAME } from '../../utils/constants';

const navigasi = [
  { label: 'Beranda', to: '/' },
  { label: 'Katalog', to: '/katalog' },
  { label: 'Tentang', to: '/#tentang' },
  { label: 'Bantuan', to: '/#bantuan' },
];

function NavItem({ item, onClick, mobile = false }) {
  if (item.to.includes('#')) {
    return (
      <Link
        to={item.to}
        onClick={onClick}
        className={
          mobile
            ? 'block rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-navy-50 hover:text-navy-900'
            : 'relative py-1 text-sm font-medium text-slate-600 transition hover:text-navy-900'
        }
      >
        {item.label}
      </Link>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        mobile
          ? `block rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-navy-900 text-white'
                : 'text-slate-700 hover:bg-navy-50 hover:text-navy-900'
            }`
          : `relative py-1 text-sm font-medium transition ${
              isActive
                ? 'text-navy-900 font-semibold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary-500'
                : 'text-slate-600 hover:text-navy-900'
            }`
      }
    >
      {item.label}
    </NavLink>
  );
}

function Navbar() {
  const [terbuka, setTerbuka] = useState(false);
  const [menggulir, setMenggulir] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, admin, logoutUser, logout } = useAuth();

  useEffect(() => {
    setTerbuka(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setMenggulir(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const tanganiKeluar = async () => {
    setTerbuka(false);
    if (user) logoutUser();
    if (admin) await logout();
    navigate('/login', { replace: true });
  };

  const labelPeran = user?.role === 'dosen' ? 'Dosen' : user ? 'Mahasiswa' : admin ? 'Admin' : '';
  const namaTampil = user?.nama || admin?.nama || '';

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
        menggulir ? 'border-slate-200 shadow-sm' : 'border-slate-200/70'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
        {/* Logo E-Jurnal + Nama Perpustakaan Universitas Metamedia */}
        <Link
          to="/"
          className="group flex items-center gap-3 focus-visible:outline-none"
          aria-label="Beranda E-Jurnal Perpustakaan Universitas Metamedia"
        >
          <img
            src="/images/logo.png"
            alt="Logo E-Jurnal Universitas Metamedia"
            className="size-10 shrink-0 rounded-xl object-contain"
          />
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight text-navy-900 sm:text-lg">
              E-Jurnal
            </span>
            <span className="block text-[0.7rem] font-medium text-slate-500 sm:text-xs">
              {LIBRARY_NAME}
            </span>
          </div>
        </Link>

        {/* Navigasi Desktop */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
          {navigasi.map((item) => (
            <NavItem key={item.to} item={item} />
          ))}
        </nav>

        {/* Profil Pengguna & Tombol Login/Keluar */}
        <div className="hidden items-center gap-3 md:flex">
          {user || admin ? (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                {user?.role === 'dosen' ? (
                  <UserCheck className="size-3.5 text-primary-600" aria-hidden="true" />
                ) : (
                  <GraduationCap className="size-3.5 text-primary-600" aria-hidden="true" />
                )}
                <span className="font-semibold text-navy-900">{labelPeran}</span>
                <span className="text-slate-400">·</span>
                <span className="max-w-[9rem] truncate text-slate-600">{namaTampil}</span>
              </div>
              <button
                type="button"
                onClick={tanganiKeluar}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                Keluar
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-500"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Login
            </Link>
          )}
        </div>

        {/* Tombol Menu Mobile */}
        <button
          type="button"
          onClick={() => setTerbuka((v) => !v)}
          className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-navy-900 transition hover:bg-slate-50 md:hidden"
          aria-expanded={terbuka}
          aria-controls="menu-mobile"
          aria-label={terbuka ? 'Tutup menu' : 'Buka menu'}
        >
          {terbuka ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {terbuka ? (
        <div
          id="menu-mobile"
          className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-md md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
            {navigasi.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                mobile
                onClick={() => setTerbuka(false)}
              />
            ))}
          </nav>
          <div className="mt-4 border-t border-slate-100 pt-4">
            {user || admin ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                  <span className="font-semibold text-navy-900">{labelPeran}:</span>
                  <span className="truncate">{namaTampil}</span>
                </div>
                <button
                  type="button"
                  onClick={tanganiKeluar}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setTerbuka(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-500"
              >
                <LogIn className="size-4" aria-hidden="true" />
                Login
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

export default Navbar;
