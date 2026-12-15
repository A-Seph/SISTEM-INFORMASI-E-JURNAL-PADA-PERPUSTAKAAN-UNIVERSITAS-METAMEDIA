/**
 * journalService.js
 * -----------------
 * Pemanggil endpoint jurnal untuk halaman publik dengan fallback data dummy
 * agar antarmuka publik tetap berfungsi penuh saat backend belum dijalankan.
 */

import api from './api';
import { DUMMY_JOURNALS, buatPdfDummy } from '../data/dummyJournals';

function saringDanUrutkanDummy(params = {}) {
  const {
    q = '',
    kategori = '',
    tahun = '',
    penulis = '',
    sort = 'terbaru',
    page = 1,
    limit = 6,
  } = params;

  const qLower = String(q).trim().toLowerCase();
  const katLower = String(kategori).trim().toLowerCase();
  const tahunNum = tahun ? Number.parseInt(tahun, 10) : null;
  const penulisLower = String(penulis).trim().toLowerCase();

  let hasil = DUMMY_JOURNALS.filter((item) => {
    if (katLower && (item.kategori?.nama_kategori || '').toLowerCase() !== katLower) {
      return false;
    }
    if (tahunNum && item.tahun_terbit !== tahunNum) {
      return false;
    }
    if (penulisLower && !(item.penulis || '').toLowerCase().includes(penulisLower)) {
      return false;
    }
    if (qLower) {
      const gabungan = [
        item.judul,
        item.penulis,
        item.kata_kunci,
        item.abstrak,
        item.penerbit,
        item.kategori?.nama_kategori,
      ]
        .join(' ')
        .toLowerCase();
      if (!gabungan.includes(qLower)) return false;
    }
    return true;
  });

  hasil = [...hasil].sort((a, b) => {
    if (sort === 'terlama') {
      return a.tahun_terbit - b.tahun_terbit || a.id - b.id;
    }
    return b.tahun_terbit - a.tahun_terbit || a.id - b.id;
  });

  const total = hasil.length;
  const perHalaman = Number(limit) || 6;
  const totalPages = Math.max(1, Math.ceil(total / perHalaman));
  const halaman = Math.min(Math.max(Number(page) || 1, 1), totalPages);
  const mulai = (halaman - 1) * perHalaman;

  return {
    data: hasil.slice(mulai, mulai + perHalaman),
    meta: {
      total,
      page: halaman,
      limit: perHalaman,
      total_pages: totalPages,
      has_prev: halaman > 1,
      has_next: halaman < totalPages,
    },
  };
}

export async function ambilDaftarJurnal(params = {}, signal) {
  try {
    const { data } = await api.get('/journals', { params, signal });
    if (Array.isArray(data?.data) && data.data.length > 0) {
      return { data: data.data, meta: data.meta ?? null };
    }
    return saringDanUrutkanDummy(params);
  } catch (error) {
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw error;
    }
    return saringDanUrutkanDummy(params);
  }
}

export async function cariJurnal(params = {}, signal) {
  try {
    const { data } = await api.get('/journals/search', { params, signal });
    if (Array.isArray(data?.data) && data.data.length > 0) {
      return { data: data.data, meta: data.meta ?? null };
    }
    return saringDanUrutkanDummy(params);
  } catch (error) {
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw error;
    }
    return saringDanUrutkanDummy(params);
  }
}

export async function ambilDetailJurnal(id) {
  const numId = Number.parseInt(id, 10);
  try {
    const { data } = await api.get(`/journals/${id}`);
    if (data?.data) {
      return data.data;
    }
  } catch {
    // Fallback ke dummy
  }

  const dummy = DUMMY_JOURNALS.find((j) => j.id === numId);
  if (dummy) return dummy;

  const notFound = new Error('Jurnal tidak ditemukan');
  notFound.response = { status: 404 };
  throw notFound;
}

export async function ambilBerkasJurnal(jurnalId, dokumenId, signal) {
  try {
    const { data } = await api.get(`/journals/${jurnalId}/read`, {
      params: dokumenId ? { dokumen: dokumenId } : undefined,
      responseType: 'arraybuffer',
      signal,
    });
    if (data && data.byteLength > 0) {
      return data;
    }
  } catch (error) {
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw error;
    }
  }

  const numId = Number.parseInt(jurnalId, 10);
  const dummy = DUMMY_JOURNALS.find((j) => j.id === numId) || DUMMY_JOURNALS[0];
  return buatPdfDummy(dummy).buffer;
}
