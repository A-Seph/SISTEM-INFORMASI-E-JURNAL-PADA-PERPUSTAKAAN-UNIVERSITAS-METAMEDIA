import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';

function NotFoundPage() {
  useDocumentTitle('Halaman tidak ditemukan');

  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-light-50 text-primary-600">
        <Compass className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-6 font-display text-6xl italic text-navy-800/20">404</p>
      <h1 className="mt-2 font-display text-2xl text-navy-900 sm:text-3xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-navy-700/65">
        Tautan yang Anda buka mungkin salah ketik atau sudah dipindahkan. Silakan kembali ke
        beranda atau telusuri katalog jurnal.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary text-[0.8rem]">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Beranda
        </Link>
        <Link to="/katalog" className="btn btn-outline text-[0.8rem]">
          Katalog jurnal
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
