
import { useEffect, useMemo, useState } from 'react';
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  X,
} from 'lucide-react';

import Swal from 'sweetalert2';

import Brand from '../components/Brand';
import MenuIcon from '../components/MenuIcon';
import { useAuth } from '../context/AuthContext';

// ============================================
// MENU HELPER
// ============================================

const getPath = (menu) =>
  menu.path ?? menu.menu_path ?? null;

const getName = (menu) =>
  menu.name ?? menu.menu_name ?? 'Menu';

const getCode = (menu) =>
  menu.code ?? menu.menu_code ?? null;

const getId = (menu) =>
  menu.id ?? menu.menu_id ?? getCode(menu);

const getIcon = (menu) => menu.icon;

const getChildren = (menu) =>
  Array.isArray(menu.children) ? menu.children : [];

// ============================================
// BREADCRUMB
// ============================================

function findCurrent(items, pathname, parents = []) {
  for (const item of items) {
    if (getPath(item) === pathname) {
      return [...parents, item];
    }

    const found = findCurrent(
      getChildren(item),
      pathname,
      [...parents, item]
    );

    if (found) return found;
  }

  return null;
}

// ============================================
// SIDEBAR ITEM
// ============================================

function SidebarItem({
  item,
  level = 0,
  closeMobile,
  currentPath,
}) {
  const children = getChildren(item);
  const path = getPath(item);
  const hasChildren = children.length > 0;

  const containsActive = useMemo(
    () => Boolean(findCurrent([item], currentPath)),
    [item, currentPath]
  );

  const [open, setOpen] = useState(containsActive);

  useEffect(() => {
    if (containsActive) {
      setOpen(true);
    }
  }, [containsActive]);

  const baseClass = `
    flex w-full items-center gap-3
    rounded-xl px-3 py-3
    text-sm font-medium
    transition-all duration-200
    ${level > 0 ? 'pl-9' : ''}
  `;

  const activeClass =
    'bg-rose-50 text-rose-700';

  const normalClass =
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900';

  const content = (
    <>
      <MenuIcon name={getIcon(item)} size={18} />

      <span className="min-w-0 flex-1 truncate text-left">
        {getName(item)}
      </span>

      {hasChildren && (
        open
          ? <ChevronDown size={15} />
          : <ChevronRight size={15} />
      )}
    </>
  );

  return (
    <li>
      {hasChildren ? (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className={`
            ${baseClass}
            ${containsActive ? activeClass : normalClass}
          `}
        >
          {content}
        </button>
      ) : path ? (
        <NavLink
          to={path}
          onClick={closeMobile}
          className={({ isActive }) => `
            ${baseClass}
            ${isActive ? activeClass : normalClass}
          `}
        >
          {content}
        </NavLink>
      ) : (
        <div className={`${baseClass} ${normalClass}`}>
          {content}
        </div>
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

// ============================================
// MAIN LAYOUT
// ============================================

export default function MainLayout() {
  const { user, menus, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = Array.isArray(menus) ? menus : [];

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // ============================================
  // RESPONSIVE SIDEBAR
  // ============================================

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Tutup sidebar mobile dengan tombol ESC
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // ============================================
  // BREADCRUMB
  // ============================================

  const trail = useMemo(
    () => findCurrent(menuItems, location.pathname),
    [menuItems, location.pathname]
  );

  const current = trail?.at(-1);

  const pageTitle = current
    ? getName(current)
    : location.pathname === '/dashboard'
      ? 'Dashboard'
      : 'Halaman';

  // ============================================
  // USER PROFILE
  // ============================================

  const userDisplayName =
    user?.employee_name ||
    user?.name ||
    user?.username ||
    'User';

  const userRoleName =
    user?.role_name ||
    user?.role ||
    'User';

  const avatarInitial =
    userDisplayName.slice(0, 1).toUpperCase();

  // ============================================
  // SIDEBAR TOGGLE
  // ============================================

  function toggleSidebar() {
    if (window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  // ============================================
  // LOGOUT
  // ============================================

  async function signOut() {
    const result = await Swal.fire({
      title: 'Keluar dari aplikasi?',
      text: 'Sesi login Anda akan diakhiri.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, logout',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#e11d48',
    });

    if (!result.isConfirmed) return;

    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }

    navigate('/login', { replace: true });
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div
  className={`
    min-h-screen w-full overflow-x-hidden bg-[#f6f8fc]
    lg:grid
    ${collapsed
      ? 'lg:grid-cols-[minmax(0,1fr)]'
      : 'lg:grid-cols-[270px_minmax(0,1fr)]'
    }
  `}
>

      {/* ========================================
          MOBILE BACKDROP
      ======================================== */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={closeMobile}
          className="
            fixed inset-0 z-[40]
            bg-slate-950/50
            backdrop-blur-[2px]
            lg:hidden
          "
        />
      )}

      {/* ========================================
          SIDEBAR
      ======================================== */}

     <aside
       className={`
         fixed inset-y-0 left-0 z-[50]
         flex w-[270px] max-w-[85vw]
         flex-col
         border-r border-slate-200
         bg-white
         shadow-xl shadow-slate-900/10
         transition-transform duration-300 ease-in-out

       ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}

         lg:sticky lg:top-0 lg:h-screen
         lg:w-full lg:max-w-none
         lg:translate-x-0
         lg:shadow-none

       ${collapsed ? 'lg:hidden' : ''}
    `}
  >

        {/* LOGO */}

        <div className="
          flex h-[82px] shrink-0
          items-center justify-between
          border-b border-slate-100
          px-6
        ">
          <Brand />

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Tutup sidebar"
            className="
              rounded-lg p-2
              text-slate-500
              hover:bg-slate-100
              lg:hidden
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* MENU */}

        <div className="
          min-h-0 flex-1
          overflow-y-auto overflow-x-hidden
          px-4 py-7
        ">

          <p className="
            mb-3 px-3
            text-[10px] font-bold
            uppercase tracking-[.17em]
            text-slate-400
          ">
            Navigation
          </p>

          <nav aria-label="Menu utama">
            <ul className="space-y-1">
              {menuItems.length > 0 ? (
                menuItems.map((item) => (
                  <SidebarItem
                    key={getId(item)}
                    item={item}
                    closeMobile={closeMobile}
                    currentPath={location.pathname}
                  />
                ))
              ) : (
                <li className="
                  px-3 py-3
                  text-sm text-slate-400
                ">
                  Belum ada menu untuk role ini.
                </li>
              )}
            </ul>
          </nav>
        </div>

        {/* USER PROFILE */}

        <div className="
          shrink-0
          border-t border-slate-100
          bg-white p-4
        ">
          <div className="
            rounded-2xl
            bg-slate-50 p-3
          ">

            <div className="flex items-center gap-3">
              <div className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-slate-800
                text-sm font-bold text-white
              ">
                {avatarInitial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {userDisplayName}
                </p>

                <p className="truncate text-xs text-slate-500">
                  {userRoleName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="
                mt-3 flex w-full
                items-center justify-center gap-2
                rounded-lg border border-slate-200
                bg-white px-4 py-2
                text-sm font-medium text-slate-600
                transition
                hover:border-rose-200
                hover:bg-rose-50
                hover:text-rose-600
              "
            >
              <LogOut size={16} />
              Logout
            </button>

          </div>
        </div>

      </aside>

      {/* ========================================
          MAIN CONTENT
          Desktop: bergeser mengikuti sidebar
          Mobile: full width
      ======================================== */}

      <div className="
        min-h-screen min-w-0 w-full
        overflow-x-hidden
      ">

        {/* ======================================
            HEADER
        ====================================== */}

        <header className="
          sticky top-0 z-[30]
          flex h-[82px]
          items-center justify-between
          gap-3
          border-b border-slate-200
          bg-white/95
          px-4 backdrop-blur
          sm:px-6 lg:px-8
        ">

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">

            <button
              type="button"
              aria-label="Toggle sidebar"
              aria-expanded={
                window.innerWidth < 1024
                  ? mobileOpen
                  : !collapsed
              }
              onClick={toggleSidebar}
              className="
                shrink-0 rounded-xl p-2
                text-slate-600
                transition hover:bg-slate-100
              "
            >
              <span className="hidden lg:block">
                {collapsed
                  ? <Menu size={21} />
                  : <PanelLeftClose size={21} />
                }
              </span>

              <span className="lg:hidden">
                {mobileOpen
                  ? <X size={21} />
                  : <Menu size={21} />
                }
              </span>
            </button>

            <div className="min-w-0">
              <p className="
                truncate text-xs
                font-medium text-slate-400
              ">
                UAT Management
                {' / '}
                {trail?.slice(0, -1).map(getName).join(' / ') || 'Workspace'}
              </p>

              <h1 className="
                mt-0.5 truncate
                text-lg font-bold
                text-slate-900
                sm:text-xl
              ">
                {pageTitle}
              </h1>
            </div>

          </div>

          <span className="
            hidden shrink-0
            rounded-full bg-rose-50
            px-4 py-2
            text-xs font-bold text-rose-600
            sm:inline-flex
          ">
            {userRoleName}
          </span>

        </header>

        {/* ======================================
            PAGE CONTENT
        ====================================== */}

        <main className="
          min-h-[calc(100vh-82px)]
          w-full min-w-0
          px-3 py-5
          sm:px-6 sm:py-7
          lg:px-8
        ">
          <div className="
            mx-auto w-full min-w-0
            max-w-[1550px]
          ">
            <Outlet
              context={{
                pageTitle,
                menuItem: current,
              }}
            />
          </div>
        </main>

      </div>

    </div>
  );
}
