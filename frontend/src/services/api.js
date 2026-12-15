import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT || 15000),
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

/**
 * Jika backend menjawab 401 pada endpoint terproteksi (token kedaluwarsa /
 * akun dinonaktifkan), beri tahu AuthContext agar sesi lokal dibersihkan.
 * Endpoint login dan pemeriksaan sesi awal dikecualikan.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/me')) {
      window.dispatchEvent(new Event('ejurnal:sesi-berakhir'));
    }

    return Promise.reject(error);
  }
);

export function ambilPesanError(error, pesanCadangan = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'Permintaan memakan waktu terlalu lama. Periksa koneksi Anda.';
    }

    if (!error.response) {
      return 'Server tidak dapat dihubungi. Pastikan layanan backend sudah berjalan.';
    }

    // Tampilkan pesan validasi pertama bila ada, agar admin tahu field mana yang salah.
    const detail = error.response.data?.errors?.[0]?.message;
    return detail || error.response.data?.message || pesanCadangan;
  }

  return error?.message || pesanCadangan;
}

export default api;
