/**
 * PdfViewer.jsx
 * -------------
 * Pembaca PDF kustom berbasis PDF.js.
 *
 * Kebijakan WAJIB (FR-07):
 *  - Tidak ada tombol unduh/download dalam bentuk apapun.
 *  - onContextMenu pada <canvas> memblokir "Save image as..." dari klik kanan.
 *  - draggable={false} mencegah drag-and-drop gambar canvas.
 *  - user-select: none mencegah seleksi elemen UI yang tidak perlu.
 *  - Berkas PDF diminta dengan responseType 'arraybuffer' (tidak via URL langsung),
 *    sehingga pengguna tidak dapat melihat URL berkas di network tab secara mudah.
 *  - Tidak ada <a href> ke berkas PDF maupun link download.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ChevronLeft,
  ChevronRight,
  FileWarning,
  Keyboard,
  Loader2,
  Lock,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ambilBerkasJurnal } from '../../services/journalService';
import { ambilPesanError } from '../../services/api';
import { formatUkuranBerkas } from '../../utils/format';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const ZOOM_MIN = 0.6;
const ZOOM_MAX = 2.2;
const ZOOM_LANGKAH = 0.2;

/** Pesan error yang sesuai konteks berdasarkan status HTTP. */
function pesanKegagalan(error) {
  const status = error?.response?.status;

  if (status === 403) {
    return 'Akses dokumen ini dibatasi. Silakan hubungi petugas perpustakaan untuk informasi lebih lanjut.';
  }
  if (status === 404) {
    return (
      error.response?.data?.message || 'Berkas dokumen tidak ditemukan pada penyimpanan server.'
    );
  }

  return ambilPesanError(error, 'Dokumen gagal dimuat. Silakan coba lagi.');
}

function PdfViewer({ jurnalId, dokumen }) {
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

  /* ---- Muat berkas PDF dari server ---- */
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

  /* ---- Pantau lebar wadah dengan ResizeObserver ---- */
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

  /* ---- Render halaman PDF ke canvas ---- */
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
        const skalaPas = Math.min(Math.max((lebar - 4) / dasar.width, 0.3), 2);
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

  /* ---- Navigasi halaman ---- */
  const gantiHalaman = useCallback(
    (tujuan) => {
      setHalaman((sekarang) => {
        const berikut = Math.min(Math.max(tujuan, 1), jumlahHalaman || 1);
        return berikut === sekarang ? sekarang : berikut;
      });
    },
    [jumlahHalaman]
  );

  /* ---- Zoom ---- */
  const aturZoom = (arah) => {
    setZoom((nilai) => {
      const berikut = Number((nilai + arah * ZOOM_LANGKAH).toFixed(2));
      return Math.min(Math.max(berikut, ZOOM_MIN), ZOOM_MAX);
    });
  };

  /* ---- Keyboard: panah kiri/kanan ---- */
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

  /* ---- Blokir semua aksi klik kanan pada area viewer ---- */
  const blokirkananMenu = (event) => {
    event.preventDefault();
    return false;
  };

  const siap = status === 'siap';

  return (
    <section
      aria-label="Pembaca jurnal online"
      className="relative rounded-xl border border-navy-200 bg-white shadow-card"
      onContextMenu={blokirkananMenu}
    >
      {/* ---- Toolbar atas ---- */}
      <div className="sticky top-0 z-20 flex flex-col gap-2 rounded-t-xl border-b border-navy-100 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        {/* Info berkas — kiri */}
        <div className="min-w-0 flex items-center gap-3">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            <Lock className="size-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-navy-900">
              {dokumen?.nama_file || 'Dokumen jurnal'}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[0.7rem] text-navy-500/60">
              Mode baca · {formatUkuranBerkas(dokumen?.ukuran_file)} · tanpa unduhan
            </p>
          </div>
        </div>

        {/* Kontrol navigasi & zoom — kanan */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Navigasi halaman */}
          <div className="flex items-center rounded-full border border-navy-200 bg-white">
            <button
              type="button"
              onClick={() => gantiHalaman(halaman - 1)}
              disabled={!siap || halaman <= 1}
              className="flex size-9 items-center justify-center rounded-full text-navy-600 transition hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-20 px-1 text-center text-[0.72rem] font-medium text-navy-700">
              {siap ? `${halaman} / ${jumlahHalaman}` : '— / —'}
            </span>
            <button
              type="button"
              onClick={() => gantiHalaman(halaman + 1)}
              disabled={!siap || halaman >= jumlahHalaman}
              className="flex size-9 items-center justify-center rounded-full text-navy-600 transition hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Kontrol zoom */}
          <div className="flex items-center rounded-full border border-navy-200 bg-white">
            <button
              type="button"
              onClick={() => aturZoom(-1)}
              disabled={!siap || zoom <= ZOOM_MIN}
              className="flex size-9 items-center justify-center rounded-full text-navy-600 transition hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Perkecil tampilan"
            >
              <ZoomOut className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              disabled={!siap}
              className="min-w-[3rem] rounded-full px-1 text-center text-[0.72rem] font-medium text-navy-700 transition hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Kembalikan ukuran tampilan ke 100%"
              title="Pas lebar"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => aturZoom(1)}
              disabled={!siap || zoom >= ZOOM_MAX}
              className="flex size-9 items-center justify-center rounded-full text-navy-600 transition hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Perbesar tampilan"
            >
              <ZoomIn className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* ---- Area kanvas dokumen ---- */}
      <div
        role="group"
        aria-label="Area dokumen"
        tabIndex={siap ? 0 : -1}
        onKeyDown={padaTombol}
        className="relative min-h-[70vh] rounded-b-xl bg-navy-50/40 px-3 py-6 sm:min-h-[80vh] sm:px-6"
      >
        <div ref={wadahRef} className="overflow-x-auto overflow-y-hidden">
          {/*
           * onContextMenu → blokir "Save image as..." dari klik kanan pada canvas
           * draggable={false} → cegah drag-and-drop konten canvas
           * style.userSelect / style.WebkitUserSelect → cegah seleksi
           */}
          <canvas
            ref={canvasRef}
            className="mx-auto select-none"
            aria-label="Halaman dokumen PDF"
            onContextMenu={blokirkananMenu}
            draggable={false}
            style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
          />
        </div>

        {/* Overlay: sedang memuat dokumen */}
        {status === 'memuat' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-b-xl bg-white/90 px-6 text-center">
            <Loader2 className="size-7 animate-spin text-primary-500" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-navy-900">Menyiapkan dokumen…</p>
              <p className="mt-1 text-xs text-navy-500/60">
                Dokumen sedang diambil dari server perpustakaan.
              </p>
            </div>
          </div>
        ) : null}

        {/* Overlay: gagal memuat */}
        {status === 'gagal' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-b-xl bg-white/90 px-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-danger-light text-danger">
              <FileWarning className="size-6" aria-hidden="true" />
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-navy-800">{pesan}</p>
            <button
              type="button"
              onClick={() => setPercobaan((nilai) => nilai + 1)}
              className="btn btn-primary mt-2 text-[0.78rem] px-4"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Coba lagi
            </button>
          </div>
        ) : null}

        {/* Indikator render halaman */}
        {siap && merender ? (
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[0.7rem] text-navy-800 shadow-sm">
              <Loader2 className="size-3.5 animate-spin text-primary-500" aria-hidden="true" />
              Merender halaman {halaman}
            </span>
          </div>
        ) : null}
      </div>

      {/* ---- Petunjuk keyboard (di bawah viewer) ---- */}
      {siap ? (
        <div className="rounded-b-xl border-t border-navy-100 bg-white px-5 py-3">
          <p className="flex items-center gap-2 text-[0.68rem] text-navy-500/60">
            <Keyboard className="size-3.5 shrink-0" aria-hidden="true" />
            Klik area dokumen, lalu gunakan tombol ← → untuk berpindah halaman.
          </p>
        </div>
      ) : null}
    </section>
  );
}

export default PdfViewer;