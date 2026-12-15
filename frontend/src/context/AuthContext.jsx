/**
 * AuthContext.jsx
 * ---------------
 * Menyediakan state sesi administrator ke seluruh aplikasi:
 *   - admin     : objek data admin (id, nama, email, status) atau null jika belum login
 *   - loading   : true selama sedang memverifikasi sesi ke backend
 *   - login()   : mengirim kredensial, menyimpan data admin ke state jika berhasil
 *   - logout()  : menghapus sesi di backend, membersihkan state
 *
 * Token JWT disimpan di cookie httpOnly oleh backend sehingga frontend tidak
 * perlu menyentuhnya secara langsung. AuthContext hanya menyimpan data profil
 * admin di React state (memori, bukan localStorage) untuk keamanan lebih baik.
 *
 * Endpoint backend:
 *   POST /api/auth/login   { email, password }
 *   POST /api/auth/logout
 *   GET  /api/auth/me
 *
 * useAuth() : hook pendek untuk mengonsumsi konteks ini dari komponen manapun.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { ambilPesanError } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin]     = useState(null);
  const [loading, setLoading] = useState(true); // true saat verifikasi awal

  /* ---- Verifikasi sesi saat aplikasi pertama dimuat ---- */
  useEffect(() => {
    let aktif = true;

    async function periksaSesi() {
      try {
        const { data } = await api.get('/auth/me');
        if (aktif) setAdmin(data.data);
      } catch {
        // Belum login atau token kedaluwarsa — biarkan admin = null
      } finally {
        if (aktif) setLoading(false);
      }
    }

    periksaSesi();
    return () => { aktif = false; };
  }, []);

  /* ---- Sesi berakhir di tengah pemakaian (401 dari interceptor) ---- */
  useEffect(() => {
    function tanganiSesiBerakhir() {
      setAdmin(null);
    }

    window.addEventListener('ejurnal:sesi-berakhir', tanganiSesiBerakhir);
    return () => window.removeEventListener('ejurnal:sesi-berakhir', tanganiSesiBerakhir);
  }, []);

  /* ---- Login ---- */
  const login = useCallback(async (email, password) => {
    // Lemparkan error agar komponen penangkap (LoginAdminPage) bisa menampilkan pesan
    const { data } = await api.post('/auth/login', { email, password });
    setAdmin(data.data);
  }, []);

  /* ---- Logout ---- */
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Abaikan error jaringan — hapus state lokal tetap
    } finally {
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  return ctx;
}

export { ambilPesanError };
export default AuthContext;
