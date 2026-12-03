import { useMemo } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Placeholder from './pages/Placeholder';
import UATForm from './pages/UATForm';
import UATDetail from './pages/UATDetail';
import MasterUser from './pages/MasterUser';
import UserPrivilege from './pages/UserPrivilege';
import MainLayout from './layouts/MainLayout';
import MasterCustomer from './pages/MasterCustomer';
import MasterProject from './pages/MasterProject';
import MasterModule from './pages/MasterModule';
import MasterEmployee from './pages/MasterEmployee';
import MasterScenario from './pages/MasterScenario';
import ManualBook from './pages/ManualBook/ManualBook';
import UATApproval from './pages/UATApproval';

// menu_path (dari tabel mst_menu) -> halaman React.
// Menu yang belum ada di sini otomatis tampil sebagai <Placeholder />.
const PAGES = {
  '/master/customer': MasterCustomer,
  '/master/project': MasterProject,
  '/master/module': MasterModule,
  '/master/scenario': MasterScenario,
  '/master/employee': MasterEmployee,
  '/user-management/users': MasterUser,
  '/user-management/privilege': UserPrivilege,
  '/manual-books': ManualBook,
};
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

  walk(menus || []);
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

  const paths = useMemo(() => pathsOf(menus), [menus]);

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

        <Route
          path="/dashboard"
          element={paths.includes('/dashboard') ? <Dashboard /> : <Navigate to={defaultProtectedRoute} replace />}
        />

        {/* Semua menu dari database: halaman asli kalau ada di PAGES, selain itu Placeholder */}
        {paths
          .filter((p) => p !== '/dashboard')
          .map((p) => {
            const Page = PAGES[p] || Placeholder;
            return <Route key={p} path={p.replace(/^\//, '')} element={<Page />} />;
          })}

        {/* Fallback jika user tidak punya hak akses menu apa pun */}
        <Route path="no-menu" element={<Placeholder />} />

        <Route path="/uat/create" element={<UATForm />} />

        <Route path="/uat/internal/create" element={<Navigate to="/uat/create" replace />} />
        <Route path="/uat/external/create" element={<Navigate to="/uat/create" replace />} />

        {/* EDIT UAT */}
        <Route path="/uat/:id/edit" element={<UATForm />} />
        
        {/* DETAIL UAT */}
        <Route path="/uat/:id" element={<UATDetail />} />

        {/* Rute salah di dalam layout */}
        <Route path="*" element={<Navigate to={defaultProtectedRoute} replace />} />
      </Route>

      {/* 3. Global Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
      <Route path="/uat/approval" element={<UATApproval />} />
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