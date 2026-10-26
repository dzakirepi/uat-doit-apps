import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Memuat ulang sesi user dan data menu secara paralel
  const refreshSession = useCallback(async () => {
    try {
      const [me, menuResult] = await Promise.all([
        api.get('/auth/me'), 
        api.get('/menus')
      ]);

      setUser(me.data?.user || me.data);
      setMenus(Array.isArray(menuResult.data?.data) ? menuResult.data.data : []);
      return true;
    } catch (error) {
      setUser(null);
      setMenus([]);
      return false;
    }
  }, []);

  // 2. Cek sesi saat komponen pertama kali dimuat (mencegah memory leak dengan active flag)
  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      await refreshSession();
      if (active) setLoading(false);
    };

    initAuth();
    return () => { active = false; };
  }, [refreshSession]);

  // 3. Fungsi Login
  const login = useCallback(async (username, password) => {
    await api.post('/auth/login', { username, password });
    const ok = await refreshSession();
    if (!ok) {
      throw new Error('Login berhasil, tetapi profil atau menu gagal dimuat.');
    }
  }, [refreshSession]);

  // 4. Fungsi Logout
  const logout = useCallback(async () => {
    try { 
      await api.post('/auth/logout'); 
    } finally {
      setUser(null);
      setMenus([]);
    }
  }, []);

  // 5. Mencegah unnecessary re-renders pada komponen yang menggunakan useAuth
  const contextValue = useMemo(() => ({
    user,
    menus,
    loading,
    login,
    logout,
    refreshSession
  }), [user, menus, loading, login, logout, refreshSession]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom Hook untuk menggunakan Auth Context
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return value;
}
