import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, LogOut, Menu, PanelLeftClose, X } from 'lucide-react';
import Swal from 'sweetalert2';
import Brand from '../components/Brand';
import MenuIcon from '../components/MenuIcon';
import { useAuth } from '../context/AuthContext';

// Helper functions untuk memetakan data menu secara dinamis
const getPath = (menu) => menu.path ?? menu.menu_path ?? null;
const getName = (menu) => menu.name ?? menu.menu_name ?? 'Menu';
const getCode = (menu) => menu.code ?? menu.menu_code ?? null;
const getId = (menu) => menu.id ?? menu.menu_id ?? getCode(menu);
const getIcon = (menu) => menu.icon;
const getChildren = (menu) => (Array.isArray(menu.children) ? menu.children : []);

// Fungsi rekursif untuk mencari breadcrumb (trail) berdasarkan pathname
function findCurrent(items, pathname, parents = []) {
  for (const item of items) {
    if (getPath(item) === pathname) return [...parents, item];
    const found = findCurrent(getChildren(item), pathname, [...parents, item]);
    if (found) return found;
  }
  return null;
}

function SidebarItem({ item, level = 0, closeMobile, currentPath }) {
  const children = getChildren(item);
  const path = getPath(item);
  const hasChildren = children.length > 0;

  // OPTIMASI: Bungkus pencarian status aktif dengan useMemo agar tidak melakukan rekursi berulang di setiap render
  const containsActive = useMemo(() => {
    return Boolean(findCurrent([item], currentPath));
  }, [item, currentPath]);

  const [open, setOpen] = useState(containsActive);

  // Otomatis buka accordion menu jika submenu di dalamnya sedang aktif
  useEffect(() => {
    if (containsActive) setOpen(true);
  }, [containsActive]);

  const content = (
    <>
      <MenuIcon name={getIcon(item)} size={18} />
      <span className="flex-1 truncate text-left">{getName(item)}</span>
      {hasChildren && (open ? <ChevronDown size={15} /> : <ChevronRight size={15} />)}
    </>
  );

  const baseClass = `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${level ? 'pl-9' : ''}`;
  const activeClass = 'bg-rose-50 text-rose-700';
  const normalClass = 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';

  return (
    <li>
      {hasChildren ? (
        <button 
          onClick={() => setOpen((v) => !v)} 
          className={`${baseClass} ${containsActive ? activeClass : normalClass}`}
        >
          {content}
        </button>
      ) : path ? (
        <NavLink 
          to={path} 
          onClick={closeMobile} 
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : normalClass}`}
        >
          {content}
        </NavLink>
      ) : (
        <div className={`${baseClass} ${normalClass}`}>{content}</div>
      )}

      {hasChildren && open && (
        <ul className="mt-1 space-y-1">
          {children.map((child) => (
            <SidebarItem 
              key={getId(child)} 
              item={child} 
              level={level + 1} 
              closeMobile={closeMobile} 
              currentPath={currentPath} 
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function MainLayout() {
  const { user, menus, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Otomatis tutup mobile sidebar saat rute berpindah
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Cari breadcrumb aktif berdasarkan rute saat ini
  const trail = useMemo(() => findCurrent(menus, location.pathname), [menus, location.pathname]);
  const current = trail?.at(-1);
  const pageTitle = current ? getName(current) : location.pathname === '/dashboard' ? 'Dashboard' : 'Halaman';

  // Format inisial nama user
  const userDisplayName = user?.employee_name || user?.name || user?.username || 'User';
  const userRoleName = user?.role_name || user?.role || 'User';
  const avatarInitial = userDisplayName.slice(0, 1).toUpperCase();

  async function signOut() {
    const result = await Swal.fire({ 
      title: 'Keluar dari aplikasi?', 
      text: 'Sesi login Anda akan diakhiri.', 
      icon: 'question', 
      showCancelButton: true, 
      confirmButtonText: 'Ya, logout', 
      cancelButtonText: 'Batal', 
      confirmButtonColor: '#e11d48' 
    });

    if (!result.isConfirmed) return;

    try { 
      await logout(); 
    } catch (error) { 
      /* Tetap bersihkan sesi lokal jika request gagal */ 
    }
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      {/* Backdrop Mobile Sidebar */}
      {mobileOpen && (
        <button 
          aria-label="Tutup sidebar" 
          onClick={() => setMobileOpen(false)} 
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-slate-200 bg-white shadow-xl shadow-slate-900/5 transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'lg:-translate-x-full' : ''}`}>
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-6">
          <Brand />
          <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-slate-500 lg:hidden">
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.17em] text-slate-400">Navigation</p>
          <nav aria-label="Menu utama">
            <ul className="space-y-1">
              {menus.length ? (
                menus.map((item) => (
                  <SidebarItem 
                    key={getId(item)} 
                    item={item} 
                    closeMobile={() => setMobileOpen(false)} 
                    currentPath={location.pathname} 
                  />
                ))
              ) : (
                <li className="px-3 py-3 text-sm text-slate-400">Belum ada menu untuk role ini.</li>
              )}
            </ul>
          </nav>
        </div>

        {/* User Profile Card Footer */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-2xl bg-slate-50 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-white">
                {avatarInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{userDisplayName}</p>
                <p className="text-xs text-slate-500">{userRoleName}</p>
              </div>
            </div>
            <button 
              onClick={signOut} 
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:border-rose-200 hover:text-rose-600"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`min-h-screen transition-all duration-200 ${collapsed ? '' : 'lg:pl-[270px]'}`}>
        <header className="sticky top-0 z-20 flex h-[82px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <button 
              aria-label="Toggle sidebar" 
              onClick={() => { 
                if (window.innerWidth < 1024) setMobileOpen((v) => !v); 
                else setCollapsed((v) => !v); 
              }} 
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            >
              {collapsed ? <Menu size={21} /> : <PanelLeftClose size={21} />}
            </button>
            <div>
              <p className="text-xs font-medium text-slate-400">
                UAT Management / {trail?.slice(0, -1).map(getName).join(' / ') || 'Workspace'}
              </p>
              <h1 className="mt-0.5 text-lg font-bold text-slate-900 sm:text-xl">{pageTitle}</h1>
            </div>
          </div>
          <span className="hidden rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 sm:inline-flex">
            {userRoleName}
          </span>
        </header>

        <div className="mx-auto max-w-[1550px] px-5 py-7 sm:px-8">
          <Outlet context={{ pageTitle, menuItem: current }} />
        </div>
      </div>
    </div>
  );
}
