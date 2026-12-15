import { Link } from 'react-router-dom';
import { BookOpen, Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { INFORMASI_PERPUSTAKAAN, LIBRARY_NAME, UNIVERSITY_NAME } from '../../utils/constants';

function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-800 bg-navy-900 text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1.3fr]">
        {/* Informasi Perpustakaan */}
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Logo E-Jurnal Universitas Metamedia"
              className="size-10 shrink-0 rounded-xl bg-white/95 p-1 object-contain"
            />
            <div className="leading-tight">
              <p className="font-display text-lg font-bold text-white">E-Jurnal</p>
              <p className="text-xs font-medium text-navy-200">{LIBRARY_NAME}</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-200/80">
            Portal resmi akses koleksi jurnal ilmiah {UNIVERSITY_NAME} untuk mendukung kegiatan
            akademik, pembelajaran, dan penelitian sivitas akademika secara daring.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-navy-700 bg-navy-800/60 px-3.5 py-1.5 text-xs text-navy-100">
            <ShieldCheck className="size-3.5 text-primary-400" aria-hidden="true" />
            Baca online terproteksi (tanpa unduh)
          </div>
        </div>

        {/* Navigasi */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-300">
            Navigasi
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-100/80">
            <li>
              <Link to="/" className="transition hover:text-white">
                Beranda
              </Link>
            </li>
            <li>
              <Link to="/katalog" className="transition hover:text-white">
                Katalog Jurnal
              </Link>
            </li>
            <li>
              <Link to="/#tentang" className="transition hover:text-white">
                Tentang Perpustakaan
              </Link>
            </li>
            <li>
              <Link to="/#bantuan" className="transition hover:text-white">
                Bantuan &amp; Panduan
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-white">
                Login
              </Link>
            </li>
          </ul>
        </div>

        {/* Kontak */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-300">
            Kontak Perpustakaan
          </p>
          <ul className="mt-4 space-y-3 text-sm text-navy-100/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <span>{INFORMASI_PERPUSTAKAAN.alamat}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <span>{INFORMASI_PERPUSTAKAAN.layanan}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <span>{INFORMASI_PERPUSTAKAAN.telepon}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <a
                href={`mailto:${INFORMASI_PERPUSTAKAAN.email}`}
                className="break-all transition hover:text-white"
              >
                {INFORMASI_PERPUSTAKAAN.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800/80 bg-navy-950/40">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-navy-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} {LIBRARY_NAME}. Hak cipta dilindungi.</p>
          <p>Sistem Informasi E-Jurnal Akademik</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
