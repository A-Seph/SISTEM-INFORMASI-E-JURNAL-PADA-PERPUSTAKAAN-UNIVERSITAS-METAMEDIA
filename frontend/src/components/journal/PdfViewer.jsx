/**
 * PdfViewer.jsx
 * -------------
 * Pembaca PDF online berbasis PDF.js.
 *
 * Kebijakan WAJIB:
 *  - Tidak ada tombol unduh/download dalam bentuk apapun.
 *  - onContextMenu memblokir "Save image as..." dari klik kanan.
 *  - draggable={false} mencegah drag-and-drop gambar canvas.
 *  - user-select: none mencegah seleksi elemen UI yang tidak perlu.
 *  - Tidak ada <a href> ke berkas PDF maupun link download.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ChevronLeft,
  ChevronRight,
  FileWarning,
  Loader2,
  Lock,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ambilBerkasJurnal } from '../../services/journalService';
import { ambilPesanError } from '../../services/api';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const ZOOM_MIN = 0.6;
const ZOOM_MAX = 2.0;
const ZOOM_LANGKAH = 0.2;

function pesanKegagalan(error) {
  const status = error?.response?.status;
  if (status === 403) {
    return 'Akses dokumen ini dibatasi. Silakan hubungi petugas perpustakaan.';
  }
  if (status === 404) {
    return error.response?.data?.message || 'Berkas dokumen tidak ditemukan.';
  }
  return ambilPesanError(error, 'Dokumen gagal dimuat. Silakan coba lagi.');
}

function PdfViewer({ jurnalId, dokumen, halamanTujuan = 1, onHalamanBerubah }) {
  const [status, setStatus] = useState('memuat'); // 'memuat' | 'siap' | 'gagal'
  const [pesan, setPesan] = useState('');
  const [dokumenPdf, setDokumenPdf] = useState(null);
  const [jumlahHalaman, setJumlahHalaman] = useState(0);
  const [halaman, setHalaman] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [merender, setMerender] = useState(false);
  const [lebar, setLebar] = useState(0);
  const [percobaan, setPercobaan] = useState(0);

  const canvasRef = useRef(null);
  const wadahRef = useRef(null);

  /* Sinkronkan halaman ketika Daftar Isi di klik dari luar */
  useEffect(() => {
    if (status === 'siap' && halamanTujuan >= 1 && halamanTujuan <= jumlahHalaman) {
      setHalaman(halamanTujuan);
    }
  }, [halamanTujuan, status, jumlahHalaman]);

  /* Beri tahu parent saat halaman berubah */
  useEffect(() => {
    onHalamanBerubah?.(halaman, jumlahHalaman);
  }, [halaman, jumlahHalaman, onHalamanBerubah]);

  /* Muat berkas PDF */
  useEffect(() => {
    if (!jurnalId) return undefined;

    let aktif = true;
    const pengendali = new AbortController();
    let tugasMuat = null;

    setStatus('memuat');
    setPesan('');
    setDokumenPdf(null);
    setJumlahHalaman(0);
    setHalaman(1);
    setZoom(1);

    (async () => {
      try {
        const buffer = await ambilBerkasJurnal(jurnalId, dokumen?.id, pengendali.signal);
        if (!aktif) return;

        tugasMuat = pdfjsLib.getDocument({
          data: new Uint8Array(buffer),
          isEvalSupported: false,
          disableAutoFetch: true,
          disableStream: true,
        });

        const hasil = await tugasMuat.promise;
        if (!aktif) {
          hasil.destroy();
          return;
        }

        setDokumenPdf(hasil);
        setJumlahHalaman(hasil.numPages);
        setStatus('siap');
      } catch (error) {
        if (!aktif) return;
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') return;
        setStatus('gagal');
        setPesan(pesanKegagalan(error));
      }
    })();

    return () => {
      aktif = false;
      pengendali.abort();
      if (tugasMuat) {
        Promise.resolve(tugasMuat.destroy?.()).catch(() => {});
      }
    };
  }, [jurnalId, dokumen?.id, percobaan]);

  /* Pantau lebar wadah dengan ResizeObserver */
  useEffect(() => {
    const elemen = wadahRef.current;
    if (!elemen) return undefined;

    const amati = () => setLebar(elemen.clientWidth);
    amati();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', amati);
      return () => window.removeEventListener('resize', amati);
    }

    const pengamat = new ResizeObserver(amati);
    pengamat.observe(elemen);
    return () => pengamat.disconnect();
  }, []);

  /* Render halaman PDF ke canvas */
  useEffect(() => {
    if (!dokumenPdf || !lebar) return undefined;

    let dibatalkan = false;
    let tugasRender = null;
    setMerender(true);

    (async () => {
      try {
        const halamanPdf = await dokumenPdf.getPage(halaman);
        if (dibatalkan) return;

        const dasar = halamanPdf.getViewport({ scale: 1 });
        const skalaPas = Math.min(Math.max((lebar - 16) / dasar.width, 0.4), 1.6);
        const viewport = halamanPdf.getViewport({ scale: skalaPas * zoom });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rasio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * rasio);
        canvas.height = Math.floor(viewport.height * rasio);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const konteks = canvas.getContext('2d');
        konteks.setTransform(1, 0, 0, 1, 0, 0);
        konteks.fillStyle = '#ffffff';
        konteks.fillRect(0, 0, canvas.width, canvas.height);

        tugasRender = halamanPdf.render({
          canvasContext: konteks,
          viewport,
          ...(rasio !== 1 ? { transform: [rasio, 0, 0, rasio, 0, 0] } : {}),
        });

        await tugasRender.promise;
        if (!dibatalkan) setMerender(false);
      } catch (error) {
        if (dibatalkan || error?.name === 'RenderingCancelledException') return;
        setMerender(false);
        setStatus('gagal');
        setPesan('Halaman dokumen gagal ditampilkan. Silakan muat ulang dokumen.');
      }
    })();

    return () => {
      dibatalkan = true;
      try {
        tugasRender?.cancel();
      } catch {
        /* diabaikan */
      }
    };
  }, [dokumenPdf, halaman, zoom, lebar]);

  const gantiHalaman = useCallback(
    (tujuan) => {
      setHalaman((sekarang) => {
        const berikut = Math.min(Math.max(tujuan, 1), jumlahHalaman || 1);
        return berikut === sekarang ? sekarang : berikut;
      });
    },
    [jumlahHalaman]
  );

  const aturZoom = (arah) => {
    setZoom((nilai) => {
      const berikut = Number((nilai + arah * ZOOM_LANGKAH).toFixed(2));
      return Math.min(Math.max(berikut, ZOOM_MIN), ZOOM_MAX);
    });
  };

  const padaTombol = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      gantiHalaman(halaman - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      gantiHalaman(halaman + 1);
    }
  };

  const blokirKlikKanan = (event) => {
    event.preventDefault();
    return false;
  };

  const siap = status === 'siap';

  return (
    <section
      aria-label="Pembaca jurnal online"
      className="relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      onContextMenu={blokirKlikKanan}
    >
      {/* Toolbar Pembaca */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white">
            <Lock className="size-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-navy-900">
              Mode Baca Online Terproteksi
            </p>
            <p className="text-[0.7rem] text-slate-500">
              Dokumen hanya dapat dibaca langsung di peramban
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Navigasi Halaman */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => gantiHalaman(halaman - 1)}
              disabled={!siap || halaman <= 1}
              className="flex size-8 items-center justify-center rounded-l-lg text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-[4.5rem] border-x border-slate-200 px-2.5 text-center text-xs font-semibold text-navy-900">
              {siap ? `${halaman} / ${jumlahHalaman}` : '— / —'}
            </span>
            <button
              type="button"
              onClick={() => gantiHalaman(halaman + 1)}
              disabled={!siap || halaman >= jumlahHalaman}
              className="flex size-8 items-center justify-center rounded-r-lg text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Kontrol Zoom */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => aturZoom(-1)}
              disabled={!siap || zoom <= ZOOM_MIN}
              className="flex size-8 items-center justify-center rounded-l-lg text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Zoom out"
              title="Perkecil"
            >
              <ZoomOut className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              disabled={!siap}
              className="min-w-[3.25rem] border-x border-slate-200 px-2 text-center text-xs font-semibold text-navy-900 transition hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Reset zoom ke 100%"
              title="Reset ke 100%"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => aturZoom(1)}
              disabled={!siap || zoom >= ZOOM_MAX}
              className="flex size-8 items-center justify-center rounded-r-lg text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Zoom in"
              title="Perbesar"
            >
              <ZoomIn className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Area Dokumen PDF */}
      <div
        role="group"
        aria-label="Area dokumen PDF"
        tabIndex={siap ? 0 : -1}
        onKeyDown={padaTombol}
        className="relative min-h-[68vh] bg-slate-100/90 px-3 py-6 sm:px-6"
      >
        <div ref={wadahRef} className="overflow-x-auto">
          <canvas
            ref={canvasRef}
            className="mx-auto select-none rounded-md shadow-md"
            aria-label="Halaman dokumen jurnal"
            onContextMenu={blokirKlikKanan}
            draggable={false}
            style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
          />
        </div>

        {status === 'memuat' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/95 px-6 text-center">
            <Loader2 className="size-7 animate-spin text-primary-500" aria-hidden="true" />
            <p className="text-sm font-semibold text-navy-900">Memuat dokumen jurnal…</p>
            <p className="text-xs text-slate-500">Menyiapkan halaman PDF untuk dibaca secara online.</p>
          </div>
        ) : null}

        {status === 'gagal' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/95 px-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <FileWarning className="size-6" aria-hidden="true" />
            </span>
            <p className="max-w-sm text-sm text-slate-700">{pesan}</p>
            <button
              type="button"
              onClick={() => setPercobaan((n) => n + 1)}
              className="btn btn-primary mt-1 text-xs"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Muat Ulang
            </button>
          </div>
        ) : null}

        {siap && merender ? (
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-navy-900 shadow-sm">
              <Loader2 className="size-3.5 animate-spin text-primary-500" aria-hidden="true" />
              Merender halaman {halaman}…
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default PdfViewer;
