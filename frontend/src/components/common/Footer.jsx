import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, ShieldCheck } from 'lucide-react';
import {
  INFORMASI_PERPUSTAKAAN,
  UNIVERSITY_NAME,
} from '../../utils/constants';

function Footer() {
  return (
    <footer className="mt-auto bg-navy-900 text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Logo Universitas Metamedia"
              className="size-11 shrink-0 rounded-full object-cover ring-1 ring-white/20"
            />
            <div className="leading-tight">
              <p className="font-display text-lg text-white">E-Jurnal</p>
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-navy-200/70">
                {UNIVERSITY_NAME}
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-navy-200/70">
            Layanan katalog dan ruang baca jurnal ilmiah bagi dosen dan mahasiswa. Seluruh
            dokumen dibaca langsung di dalam aplikasi tanpa fasilitas unduhan.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-[0.7rem] text-navy-200/60 ring-1 ring-navy-800/20">
            <ShieldCheck className="size-3.5 text-primary-400" aria-hidden="true" />
            Akses baca terkendali, tanpa unduhan
          </p>
        </div>

        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-primary-400">
            Navigasi
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-200/75">
            <li>
              <Link to="/" className="transition hover:text-primary-400">
                Beranda
              </Link>
            </li>
            <li>
              <Link to="/katalog" className="transition hover:text-primary-400">
                Katalog Jurnal
              </Link>
            </li>
            <li>
              <Link to="/#tentang-sistem" className="transition hover:text-primary-400">
                Tentang Sistem
              </Link>
            </li>
            <li>
              <Link to="/#cara-membaca" className="transition hover:text-primary-400">
                Panduan Membaca
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-primary-400">
                Login Administrator
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-primary-400">
            Informasi Perpustakaan
          </p>
          <ul className="mt-4 space-y-3 text-sm text-navy-200/75">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <span>{INFORMASI_PERPUSTAKAAN.alamat}</span>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <span>{INFORMASI_PERPUSTAKAAN.layanan}</span>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary-400" aria-hidden="true" />
              <a
                href={`mailto:${INFORMASI_PERPUSTAKAAN.email}`}
                className="break-all transition hover:text-primary-400"
              >
                {INFORMASI_PERPUSTAKAAN.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800/50">
        <div className="container-page flex flex-col gap-2 py-5 text-[0.72rem] text-navy-200/50 sm:flex-row sm:items-center sm:justify-between">
          <p>Dosen &amp; mahasiswa dapat mengakses katalog tanpa login.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;