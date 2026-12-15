/**
 * JournalMeta.jsx
 * ---------------
 * Komponen daftar metadata jurnal (penulis, tahun, kategori, penerbit, dll.)
 * untuk ditampilkan di halaman DetailJurnalPage dan widget preview.
 *
 * Props:
 *  - jurnal {object}  — objek data jurnal dari API
 *  - tampak  {'lengkap'|'ringkas'}  — 'ringkas' hanya tampil 3 baris utama
 */

import { Building2, CalendarDays, FileText, Tag, UserRound } from 'lucide-react';
import { pecahKataKunci } from '../../utils/format';
import Badge from '../common/Badge';

function BarisMeta({ ikon: Ikon, label, children }) {
  return (
    <div className="flex gap-3 border-b border-navy-900/8 py-3.5 last:border-0">
      <Ikon className="mt-0.5 size-4 shrink-0 text-primary-600" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-navy-700/45">
          {label}
        </dt>
        <dd className="mt-1 text-[0.86rem] leading-relaxed text-navy-900">{children}</dd>
      </div>
    </div>
  );
}

function JournalMeta({ jurnal, tampak = 'lengkap' }) {
  if (!jurnal) return null;

  const kataKunci = pecahKataKunci(jurnal.kata_kunci);
  const dokumen = jurnal.daftar_dokumen || [];

  return (
    <dl>
      <BarisMeta ikon={UserRound} label="Penulis">
        {jurnal.penulis || '—'}
      </BarisMeta>

      <BarisMeta ikon={CalendarDays} label="Tahun terbit">
        {jurnal.tahun_terbit || '—'}
      </BarisMeta>

      <BarisMeta ikon={Tag} label="Kategori">
        {jurnal.kategori?.nama_kategori ? (
          <Badge tone="forest">{jurnal.kategori.nama_kategori}</Badge>
        ) : (
          '—'
        )}
      </BarisMeta>

      {tampak === 'lengkap' ? (
        <>
          <BarisMeta ikon={Building2} label="Penerbit / sumber">
            {jurnal.penerbit || '—'}
          </BarisMeta>

          <BarisMeta ikon={FileText} label="Kata kunci">
            {kataKunci.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {kataKunci.map((kata) => (
                  <span key={kata} className="chip">
                    {kata}
                  </span>
                ))}
              </span>
            ) : (
              '—'
            )}
          </BarisMeta>

          <BarisMeta ikon={FileText} label="Berkas PDF">
            {dokumen.length > 0 ? `${dokumen.length} berkas PDF tersedia` : 'Belum ada berkas'}
          </BarisMeta>
        </>
      ) : null}
    </dl>
  );
}

export default JournalMeta;
