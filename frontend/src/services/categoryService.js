/**
 * categoryService.js
 * ------------------
 * Pemanggil endpoint kategori untuk halaman publik dengan fallback data dummy.
 */

import api from './api';
import { DUMMY_CATEGORIES } from '../data/dummyJournals';

export async function ambilKategori(signal) {
  try {
    const { data } = await api.get('/categories', { signal });
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    if (list.length > 0) return list;
    return DUMMY_CATEGORIES;
  } catch (error) {
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw error;
    }
    return DUMMY_CATEGORIES;
  }
}
