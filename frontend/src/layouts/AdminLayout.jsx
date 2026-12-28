import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeft,
  PenTool,
  Search,
  Settings,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LIBRARY_NAME } from '../utils/constants';

const MENU_GROUPS = [
  {
    label: 'Menu',
    items: [
      { ke: '/admin/dashboard', label: 'Dashboard', Ikon: LayoutDashboard },
      { ke: '/admin/laporan', label: 'Laporan', Ikon: BarChart3 },
    ],
  },
  {
    label: 'Koleksi',
    items: [
      { ke: '/admin/jurnal', label: 'Kelola Jurnal', Ikon: BookOpen },
      { ke: '/admin/kategori', label: 'Kategori Jurnal', Ikon: FolderKanban },
      { ke: '/admin/penulis', label: 'Kelola Penulis', Ikon: PenTool },
    ],
  },
  {
    label: 'Sistem',
    items: [
      { ke: '/admin/pengguna', label: 'Kelola Pengguna', Ikon: Users },
      { ke: '/admin/pengaturan', label: 'Pengaturan', Ikon: Settings },
    ],
  },
];

const MENU_ADMIN = MENU_GROUPS.flatMap((group) => group.items);

const NOTIFIKASI_AWAL = [
  {
    id: 1,
    judul: 'Jurnal baru ditambahkan',
    waktu: '10 menit lalu',
    dibaca: false,
  },
  {
    id: 2,
    judul: '3 pengguna mahasiswa baru terdaftar',
    waktu: '2 jam lalu',
    dibaca: false,
  },
  {
    id: 3,
    judul: 'Laporan bulanan siap dicetak',
    waktu: 'Kemarin',
    dibaca: true,
  },
];

function NavItem({ ke, label, Ikon, ciut = false, onClick }) {
  return (
    <NavLink
      to={ke}
      end={ke === '/admin/dashboard'}
      onClick={onClick}
      title={ciut ? label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
          ciut ? 'justify-center px-2.5' : ''
        } ${
          isActive
            ? 'bg-[#0866D8] text-white shadow-sm'
            : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Ikon
            className={`size-[1.15rem] shrink-0 ${
              isActive ? 'text-white' : 'text-blue-200/75 group-hover:text-white'
            }`}
            aria-hidden="true"
          />
          {!ciut ? <span className="truncate">{label}</span> : null}
        </>
      )}
    </NavLink>
  );
}

function Sidebar({ ciut = false, onToggleCiut, onTutup }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login-admin', { replace: true });
  }

  return (
    <aside className="flex h-full w-full flex-col bg-[#102D59] text-white">
      {/* Header Logo E-Jurnal & Nama Perpustakaan */}
      <div
        className={`flex items-center gap-2 border-b border-white/10 px-4 py-4 ${
          ciut ? 'flex-col justify-center px-2' : 'justify-between'
        }`}
      >
        <Link
          to="/admin/dashboard"
          onClick={onTutup}
          className={`flex min-w-0 items-center gap-3 ${ciut ? 'justify-center' : ''}`}
        >
          <img
            src="/images/logo.png"
            alt="Logo E-Jurnal Universitas Metamedia"
            className="size-9 shrink-0 rounded-lg bg-white/95 p-0.5 object-contain"
          />
          {!ciut ? (
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-sm font-bold text-white">E-Jurnal</p>
              <p className="truncate text-[0.66rem] text-blue-200/80">{LIBRARY_NAME}</p>
            </div>
          ) : null}
        </Link>

        {onToggleCiut ? (
          <button
            type="button"
            onClick={onToggleCiut}
            title={ciut ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            aria-label={ciut ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="hidden shrink-0 rounded-lg p-1.5 text-blue-200/75 transition hover:bg-white/10 hover:text-white lg:inline-flex"
          >
            <PanelLeft className="size-4" aria-hidden="true" />
          </button>
        ) : null}

        {onTutup ? (
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={onTutup}
            className="shrink-0 rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Navigasi Utama (Dikelompokkan per Kategori) */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Navigasi admin">
        {MENU_GROUPS.map((group, idx) => (
          <div key={group.label} className="space-y-1">
            {!ciut ? (
              <p className="px-3 pb-1 text-[0.7rem] font-semibold tracking-wider text-blue-200/60">
                {group.label}
              </p>
            ) : idx > 0 ? (
              <div className="mx-2 mb-2 border-t border-white/10" aria-hidden="true" />
            ) : null}

            {group.items.map(({ ke, label, Ikon }) => (
              <NavItem
                key={ke}
                ke={ke}
                label={label}
                Ikon={Ikon}
                ciut={ciut}
                onClick={onTutup}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="shrink-0 border-t border-white/10 px-3 pt-3 pb-4">
        <button
          type="button"
          onClick={handleLogout}
          title={ciut ? 'Logout' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-blue-100/80 transition hover:bg-red-500/20 hover:text-red-200 ${
            ciut ? 'justify-center px-2.5' : ''
          }`}
        >
          <LogOut className="size-[1.15rem] shrink-0" aria-hidden="true" />
          {!ciut ? <span>Logout</span> : null}
        </button>
      </div>
    </aside>
  );
}

function Topbar({ onBukaSidebar }) {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [kataCari, setKataCari] = useState('');
  const [notifTerbuka, setNotifTerbuka] = useState(false);
  const [profilTerbuka, setProfilTerbuka] = useState(false);
  const [notifikasi, setNotifikasi] = useState(NOTIFIKASI_AWAL);

  const menuAktif = useMemo(() => {
    const cocok = MENU_ADMIN.find((m) => location.pathname.startsWith(m.ke));
    return cocok || { label: 'Dashboard', ke: '/admin/dashboard' };
  }, [location.pathname]);

  const belumDibaca = notifikasi.filter((n) => !n.dibaca).length;

  const tandaiSemuaDibaca = () => {
    setNotifikasi((prev) => prev.map((n) => ({ ...n, dibaca: true })));
  };

  const kirimCari = (e) => {
    e.preventDefault();
    const q = kataCari.trim();
    navigate(q ? `/admin/jurnal?q=${encodeURIComponent(q)}` : '/admin/jurnal');
  };

  async function handleLogout() {
    setProfilTerbuka(false);
    await logout();
    navigate('/login-admin', { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 md:px-6 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Kiri: Tombol Menu Mobile + Judul Halaman & Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            onClick={onBukaSidebar}
            className="rounded-lg border border-slate-200 p-2 text-[#172B4D] transition hover:bg-slate-50 lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>

          <div>
            <h1 className="font-display text-lg font-bold leading-tight text-[#172B4D]">
              {menuAktif.label}
            </h1>
            <nav aria-label="Breadcrumb" className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Link to="/admin/dashboard" className="hover:text-[#0866D8]">
                Admin
              </Link>
              <span>/</span>
              <span className="font-medium text-[#0866D8]">{menuAktif.label}</span>
            </nav>
          </div>
        </div>

        {/* Kanan: Pencarian, Notifikasi, Profil Admin */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <form onSubmit={kirimCari} className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={kataCari}
              onChange={(e) => setKataCari(e.target.value)}
              placeholder="Cari jurnal cepat…"
              aria-label="Cari jurnal cepat"
              className="w-56 rounded-xl border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#172B4D] placeholder:text-slate-400 focus:border-[#0866D8] focus:bg-white focus:outline-none"
            />
          </form>

          {/* Notifikasi */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifTerbuka((v) => !v);
                setProfilTerbuka(false);
              }}
              aria-label="Notifikasi"
              className="relative flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-[#102D59]"
            >
              <Bell className="size-4" aria-hidden="true" />
              {belumDibaca > 0 ? (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-[#0866D8] text-[0.6rem] font-bold text-white">
                  {belumDibaca}
                </span>
              ) : null}
            </button>

            {notifTerbuka ? (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setNotifTerbuka(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <p className="text-xs font-bold text-[#172B4D]">Notifikasi</p>
                    <button
                      type="button"
                      onClick={tandaiSemuaDibaca}
                      className="text-[0.7rem] font-semibold text-[#0866D8] hover:underline"
                    >
                      Tandai dibaca
                    </button>
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {notifikasi.map((n) => (
                      <li
                        key={n.id}
                        className={`rounded-lg px-2.5 py-2 text-xs ${
                          n.dibaca ? 'text-slate-500' : 'bg-blue-50/70 font-medium text-[#172B4D]'
                        }`}
                      >
                        <p>{n.judul}</p>
                        <p className="mt-0.5 text-[0.68rem] text-slate-400">{n.waktu}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : null}
          </div>

          {/* Profil Administrator */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfilTerbuka((v) => !v);
                setNotifTerbuka(false);
              }}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left transition hover:bg-slate-50"
              aria-expanded={profilTerbuka}
              aria-haspopup="true"
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#102D59] text-white">
                <UserCircle2 className="size-4" aria-hidden="true" />
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="max-w-[9rem] truncate text-xs font-semibold text-[#172B4D]">
                  {admin?.nama || 'Administrator'}
                </p>
                <p className="text-[0.65rem] text-slate-500">Administrator</p>
              </div>
              <ChevronDown
                className={`size-3.5 text-slate-400 transition-transform ${
                  profilTerbuka ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {profilTerbuka ? (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setProfilTerbuka(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-4 py-2">
                    <p className="truncate text-xs font-semibold text-[#172B4D]">
                      {admin?.nama || 'Administrator'}
                    </p>
                    <p className="truncate text-[0.68rem] text-slate-500">
                      {admin?.email || 'admin@metamedia.ac.id'}
                    </p>
                  </div>
                  <Link
                    to="/admin/pengaturan"
                    onClick={() => setProfilTerbuka(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Settings className="size-3.5 text-slate-500" aria-hidden="true" />
                    Pengaturan Akun
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut className="size-3.5" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

function AdminLayout() {
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);
  const [sidebarCiut, setSidebarCiut] = useState(false);

  return (
    <div className="flex min-h-dvh bg-[#F5F7FB] text-[#172B4D]">
      {/* Sidebar Desktop */}
      <div
        className={`hidden transition-all duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:flex print:hidden ${
          sidebarCiut ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <Sidebar
          ciut={sidebarCiut}
          onToggleCiut={() => setSidebarCiut((v) => !v)}
        />
      </div>

      {/* Sidebar Mobile Drawer */}
      {sidebarTerbuka ? (
        <>
          <div
            className="fixed inset-0 z-40 bg-navy-950/50 backdrop-blur-xs lg:hidden print:hidden"
            onClick={() => setSidebarTerbuka(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 z-50 flex w-64 lg:hidden print:hidden">
            <Sidebar onTutup={() => setSidebarTerbuka(false)} />
          </div>
        </>
      ) : null}

      {/* Area Konten Utama */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-200 print:pl-0 ${
          sidebarCiut ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <Topbar onBukaSidebar={() => setSidebarTerbuka(true)} />
        <main className="flex-1 p-4 md:p-6 lg:p-7 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
