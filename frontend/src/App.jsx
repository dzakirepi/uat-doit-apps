import UATForm from './pages/UATForm';
import UATDetail from './pages/UATDetail';
import { useMemo } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Placeholder from './pages/Placeholder';
import MainLayout from './layouts/MainLayout';

// Helper pemetaan untuk mengekstrak path rute
const pathOf = (menu) => menu.path ?? menu.menu_path ?? null;
const childrenOf = (menu) => (Array.isArray(menu.children) ? menu.children : []);

// Fungsi rekursif untuk mengumpulkan semua path unik dari menu user
function pathsOf(menus) {
  const paths = [];

  function walk(items) {
    for (const item of items) {
      const path = pathOf(item);
      if (path?.startsWith('/')) {
        paths.push(path);
      }
      walk(childrenOf(item));
    }
  }

  walk(menus);
  return [...new Set(paths)];
}

// Komponen loader animasi putar (Spinner Loading)
function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div 
        className="h-10 w-10 animate-spin rounded-full border-4 border-rose-100 border-t-rose-600" 
        aria-label="Memuat sesi"
      />
    </div>
  );
}

// Route Guard untuk proteksi halaman internal (harus login)
function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) return <Loading />;
  return user ? children : <Navigate to="/login" replace />;
}

// Route Guard untuk halaman publik (login, forgot password, reset password)
function PublicPage({ children }) {
  const { loading } = useAuth();
  
  return loading ? <Loading /> : children;
}

// Komponen Pemetaan Seluruh Rute Aplikasi
function AppRoutes() {
  const { menus } = useAuth();
  
  // Mengamankan kalkulasi daftar path dinamis agar tidak dihitung ulang setiap render
  const paths = useMemo(() => pathsOf(menus), [menus]);
  
  // Menentukan tujuan halaman utama fallback user secara aman
  const defaultProtectedRoute = paths.includes('/dashboard') 
    ? '/dashboard' 
    : (paths[0] || '/no-menu');

  return (
    <Routes>
      {/* 1. Halaman Publik */}
      <Route path="/login" element={<PublicPage><Login /></PublicPage>} />
      <Route path="/forgot-password" element={<PublicPage><ForgotPassword /></PublicPage>} />
      <Route path="/reset-password" element={<PublicPage><ResetPassword /></PublicPage>} />

      {/* 2. Halaman Terproteksi (Memerlukan Autentikasi) */}
      <Route element={<RequireAuth><MainLayout /></RequireAuth>}>
        
        {/* Rute Dashboard dengan validasi hak akses menu */}
        <Route 
          path="/dashboard" 
          element={paths.includes('/dashboard') ? <Dashboard /> : <Navigate to={defaultProtectedRoute} replace />} 
        />
        
        {/* Pendaftaran Otomatis Seluruh Submenu dari Database */}
        {paths
          .filter((p) => p !== '/dashboard')
          .map((p) => (
            <Route 
              key={p} 
              path={p.replace(/^\//, '')} 
              element={<Placeholder />} 
            />
          ))
        }

        {/* Fallback Halaman jika user tidak punya hak akses menu apapun */}
        <Route path="no-menu" element={<Placeholder />} />
        
        {/* Pengalihan Rute salah di dalam layout internal */}
        <Route path="*" element={<Navigate to={defaultProtectedRoute} replace />} />
      </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      {/* 3. Global Fallback Rute (Salah alamat di luar sistem layout) */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />

    </Routes>
  );
}

// Root Entry Point Aplikasi
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
