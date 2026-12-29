import { Link } from 'react-router-dom';
import { LIBRARY_NAME } from '../utils/constants';

function AuthLayout({
  mode = 'login',
  imageSide = 'right',
  title,
  subtitle,
  heroTitle,
  heroSubtitle,
  children,
}) {
  const isRegister = mode === 'register';

  const heroPanel = (
    <div className="relative hidden p-4 lg:flex lg:h-dvh">
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl p-8 text-white">
        <img
          src="/images/latar.png"
          alt="Gedung Universitas Metamedia"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#091B38]/90 via-[#102D59]/35 to-[#102D59]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <img
            src="/images/logo.png"
            alt="Logo Universitas Metamedia"
            className="size-10 rounded-full bg-white p-1 shadow-sm object-contain"
          />
          <span className="font-display text-sm font-bold tracking-tight">
            E-Jurnal Metamedia
          </span>
        </div>

        <div className="relative z-10 max-w-sm">
          <h2 className="font-display text-3xl font-bold leading-tight">{heroTitle}</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-white/85">
            {heroSubtitle || LIBRARY_NAME}
          </p>
        </div>
      </div>
    </div>
  );

  const formPanel = (
    <div className="flex min-h-dvh flex-col justify-between p-6 sm:p-10 lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:px-14 lg:py-6 [scrollbar-width:thin]">
      {/* Topbar: Logo (mobile) + Pill switch Daftar | Masuk */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 lg:invisible">
          <img
            src="/images/logo.png"
            alt="Logo Universitas Metamedia"
            className="size-8 rounded-lg object-contain"
          />
          <span className="font-display text-sm font-bold text-[#102D59]">E-Jurnal</span>
        </div>

        <nav
          aria-label="Navigasi autentikasi"
          className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-semibold"
        >
          <Link
            to="/register"
            aria-current={isRegister ? 'page' : undefined}
            className={`rounded-full px-4 py-1.5 transition ${
              isRegister
                ? 'bg-[#102D59] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102D59]'
            }`}
          >
            Daftar
          </Link>
          <Link
            to="/login"
            aria-current={!isRegister ? 'page' : undefined}
            className={`rounded-full px-4 py-1.5 transition ${
              !isRegister
                ? 'bg-[#102D59] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102D59]'
            }`}
          >
            Masuk
          </Link>
        </nav>
      </div>

      {/* Main form container */}
      <div className="mx-auto my-auto w-full max-w-sm py-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172B4D]">{title}</h1>
          {subtitle ? <p className="mt-1 text-xs text-slate-500">{subtitle}</p> : null}
        </div>
        {children}
      </div>

      <div aria-hidden="true" />
    </div>
  );

  return (
    <div className="grid min-h-dvh bg-white lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      {imageSide === 'left' ? (
        <>
          {heroPanel}
          {formPanel}
        </>
      ) : (
        <>
          {formPanel}
          {heroPanel}
        </>
      )}
    </div>
  );
}

export default AuthLayout;
