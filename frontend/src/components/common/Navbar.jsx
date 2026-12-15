import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LogIn, Menu, X, Search } from 'lucide-react';
import { INFORMASI_PERPUSTAKAAN, UNIVERSITY_NAME } from '../../utils/constants';

const navigasi = [
  { label: 'Beranda', to: '/' },
  { label: 'Katalog Jurnal', to: '/katalog' },
  { label: 'Tentang Sistem', to: '/#tentang-sistem' },
];

function NavLinkItem({ item, onClick, mobile = false }) {
  if (item.to.includes('#')) {
    return (
      <Link
        to={item.to}
        onClick={onClick}
        className={
          mobile
            ? 'block rounded-lg px-3 py-2.5 text-sm font-medium text-navy-700 transition hover:bg-navy-50'
            : 'group relative text-sm font-medium text-navy-700/75 transition hover:text-navy-900'
        }
      >
        <span className="relative">
          {item.label}
          <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-primary-500 transition-all duration-300 group-hover:w-full" />
        </span>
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
          ? `block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-navy-900 text-white' : 'text-navy-700 hover:bg-navy-50'
            }`
          : `group relative text-sm font-medium transition ${
              isActive ? 'text-navy-900' : 'text-navy-700/70 hover:text-navy-900'
            }`
      }
    >
      {({ isActive }) => (
        <span className="relative">
          {item.label}
          <span
            className={`absolute -bottom-1.5 left-0 h-px bg-primary-500 transition-all duration-300 ${
              isActive ? 'w-full' : 'w-0 group-hover:w-full'
            }`}
          />
        </span>
      )}
    </NavLink>
  );
}

function Navbar() {
  const [terbuka, setTerbuka] = useState(false);
  const [menggulir, setMenggulir] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setTerbuka(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setMenggulir(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-navy-900 text-navy-100/80 md:block">
        <div className="container-page flex items-center justify-between py-2 text-[0.7rem] tracking-wide">
          <p className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary-500" aria-hidden="true" />
            Ruang baca digital sivitas akademika {UNIVERSITY_NAME}
          </p>
          <p>{INFORMASI_PERPUSTAKAAN.layanan}</p>
        </div>
      </div>

      <div
        className={`border-b bg-white/90 backdrop-blur-md transition-all duration-300 ${
          menggulir ? 'border-navy-200 shadow-sm' : 'border-transparent'
        }`}
      >
        <div className="container-page flex items-center justify-between gap-6 py-4">
          <Link to="/" className="group flex items-center gap-3" aria-label="Beranda E-Jurnal">
            <img
              src="/images/logo.png"
              alt="Logo Universitas Metamedia"
              className="h-11 w-11 rounded-full object-cover ring-2 ring-navy-200"
            />
            <span className="leading-tight">
              <span className="block font-display text-lg font-semibold tracking-tight text-navy-900">
                E-Jurnal
              </span>
              <span className="block text-[0.68rem] font-medium uppercase tracking-[0.16em] text-navy-600/70">
                Universitas Metamedia
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi utama">
            {navigasi.map((item) => (
              <NavLinkItem key={item.to} item={item} />
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              className="relative rounded-lg p-2 text-navy-600 hover:bg-navy-50 transition"
              aria-label="Pencarian cepat"
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="absolute -right-3 -top-3 flex size-2 items-center justify-center rounded-full bg-primary-500 text-white" aria-hidden="true" />
            </button>
            <Link
              to="/login"
              className="btn btn-primary text-[0.8rem]"
              title="Masuk ke area administrator"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Masuk Administrator
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setTerbuka((nilai) => !nilai)}
            className="flex size-10 items-center justify-center rounded-lg border border-navy-200 text-navy-700 md:hidden"
            aria-expanded={terbuka}
            aria-controls="menu-mobile"
            aria-label={terbuka ? 'Tutup menu' : 'Buka menu'}
          >
            {terbuka ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {terbuka ? (
          <div id="menu-mobile" className="border-t border-navy-100 bg-white px-4 pb-5 pt-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Navigasi utama (seluler)">
              {navigasi.map((item) => (
                <NavLinkItem
                  key={item.to}
                  item={item}
                  mobile
                  onClick={() => setTerbuka(false)}
                />
              ))}
            </nav>
            <Link
              to="/login"
              onClick={() => setTerbuka(false)}
              className="btn btn-primary mt-4 w-full text-[0.8rem]"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Masuk Administrator
            </Link>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export default Navbar;