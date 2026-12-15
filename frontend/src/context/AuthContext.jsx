/**
 * AuthContext.jsx
 * ---------------
 * Menyediakan state sesi dari backend database untuk:
 *   - user  : sesi Mahasiswa atau Dosen ({ id, nama, role, nim?, username?, email?, prodi? })
 *   - admin : sesi Administrator ({ id, nama, email, status })
 *   - loginMahasiswa(nim, password)
 *   - loginDosen(identifier, password)
 *   - login(email, password) -> login administrator
 *   - logout() / logoutUser()
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { ambilPesanError } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ---- Verifikasi sesi admin & user saat aplikasi pertama dimuat ---- */
  useEffect(() => {
    let aktif = true;

    async function periksaSesi() {
      const [hasilAdmin, hasilUser] = await Promise.allSettled([
        api.get('/auth/me'),
        api.get('/auth/user/me'),
      ]);

      if (!aktif) return;

      if (hasilAdmin.status === 'fulfilled') {
        setAdmin(hasilAdmin.value.data?.data ?? null);
      }

      if (hasilUser.status === 'fulfilled') {
        setUser(hasilUser.value.data?.data ?? null);
      }

      setLoading(false);
    }

    periksaSesi();
    return () => {
      aktif = false;
    };
  }, []);

  /* ---- Sesi berakhir di tengah pemakaian ---- */
  useEffect(() => {
    function tanganiSesiBerakhir() {
      setAdmin(null);
    }

    window.addEventListener('ejurnal:sesi-berakhir', tanganiSesiBerakhir);
    return () => window.removeEventListener('ejurnal:sesi-berakhir', tanganiSesiBerakhir);
  }, []);

  /* ---- Login Mahasiswa (NIM & Kata Sandi) ---- */
  const loginMahasiswa = useCallback(async (nim, password) => {
    const { data } = await api.post('/auth/mahasiswa/login', {
      nim: String(nim || '').trim(),
      password,
    });
    setUser(data.data);
    return data.data;
  }, []);

  /* ---- Login Dosen (Username atau Email & Kata Sandi) ---- */
  const loginDosen = useCallback(async (identifier, password) => {
    const { data } = await api.post('/auth/dosen/login', {
      identifier: String(identifier || '').trim(),
      password,
    });
    setUser(data.data);
    return data.data;
  }, []);

  /* ---- Logout Mahasiswa / Dosen ---- */
  const logoutUser = useCallback(async () => {
    try {
      await api.post('/auth/user/logout');
    } catch {
      // Abaikan error jaringan
    } finally {
      setUser(null);
    }
  }, []);

  /* ---- Login Administrator ---- */
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAdmin(data.data);
  }, []);

  /* ---- Logout Administrator ---- */
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Abaikan error jaringan
    } finally {
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        user,
        loading,
        login,
        logout,
        loginMahasiswa,
        loginDosen,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  return ctx;
}

export { ambilPesanError };
export default AuthContext;
