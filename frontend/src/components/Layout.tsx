import { type ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ── Sidebar nav item ──────────────────────────────────────────────────────────

interface NavItemProps {
  to?: string;
  active?: boolean;
  disabled?: boolean;
  tooltip: string;
  onClick?: () => void;
  children: ReactNode;
}

function NavItem({ to, active, disabled, tooltip, onClick, children }: NavItemProps) {
  const base =
    "relative w-11 h-11 rounded-xl flex items-center justify-center transition-all group";
  const activeClass = "bg-white shadow-sm";
  const hoverClass = "hover:bg-indigo-500";
  const disabledClass = "opacity-30 cursor-default";

  const iconClass = `w-5 h-5 ${active ? "text-indigo-600" : "text-white"}`;

  const content = (
    <>
      <span className={iconClass}>{children}</span>
      {/* Tooltip */}
      <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 z-50">
        {tooltip}
      </span>
    </>
  );

  if (onClick)
    return (
      <button
        title={tooltip}
        onClick={onClick}
        className={`${base} ${active ? activeClass : hoverClass}`}
      >
        {content}
      </button>
    );
  if (disabled)
    return (
      <div title={tooltip} className={`${base} ${disabledClass}`}>
        {content}
      </div>
    );
  return (
    <Link
      to={to ?? "/"}
      title={tooltip}
      className={`${base} ${active ? activeClass : hoverClass}`}
    >
      {content}
    </Link>
  );
}

// ── Sidebar icons (inline SVG) ────────────────────────────────────────────────

const IcHome = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);
const IcCalendar = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);
const IcCheck = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IcAgenda = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IcSettings = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);
const IcFolder = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
  </svg>
);
const IcLogout = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);
const IcBell = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);
const IcSearch = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const IcChevron = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);
const IcUsers = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);
const IcPlus = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

// ── Layout ────────────────────────────────────────────────────────────────────

interface LayoutProps {
  children: ReactNode;
  /** Optional: controlled search value for pages that support filtering */
  searchValue?: string;
  onSearchChange?: (v: string) => void;
}

export default function Layout({ children, searchValue, onSearchChange }: LayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [localSearch, setLocalSearch] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const searchVal = searchValue ?? localSearch;
  const handleSearch = (v: string) => {
    setLocalSearch(v);
    onSearchChange?.(v);
  };

  return (
    <div className="flex min-h-screen bg-indigo-50">
      {/* ── Sidebar ───────────────────────────────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 w-[72px] bg-indigo-600 flex flex-col items-center py-5 z-40 shadow-xl">
        {/* Logo */}
        <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-md">
          <span className="text-indigo-600 w-5 h-5"><IcPlus /></span>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col items-center gap-2 flex-1">
          <NavItem to="/" active={pathname === "/"} tooltip="Dashboard">
            <IcHome />
          </NavItem>
          <NavItem to="/appointments/new" active={pathname === "/appointments/new"} tooltip="Nueva cita">
            <IcCalendar />
          </NavItem>
          <NavItem to="/history" active={pathname === "/history"} tooltip="Historial">
            <IcCheck />
          </NavItem>
          <NavItem to="/agenda" active={pathname === "/agenda"} tooltip="Agenda del día">
            <IcAgenda />
          </NavItem>
          <NavItem to="/users" active={pathname === "/users"} tooltip="Usuarios">
            <IcUsers />
          </NavItem>
          <NavItem disabled tooltip="Configuración">
            <IcSettings />
          </NavItem>
          <NavItem disabled tooltip="Archivos">
            <IcFolder />
          </NavItem>
        </nav>

        {/* Logout */}
        <NavItem tooltip="Cerrar sesión" onClick={handleLogout}>
          <IcLogout />
        </NavItem>
      </aside>

      {/* ── Main area ─────────────────────────────────────────────────── */}
      <div className="ml-[72px] flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center px-6 gap-4 sticky top-0 z-30 shadow-sm">
          {/* Search */}
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3.5 py-2.5 w-64 border border-gray-100">
            <span className="text-gray-400 w-4 h-4 shrink-0"><IcSearch /></span>
            <input
              value={searchVal}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Buscar citas..."
              className="bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400 w-full"
            />
          </div>

          <div className="flex-1" />

          {/* History link */}
          <Link
            to="/history"
            className="hidden md:flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Historial de citas
            <span className="w-4 h-4"><IcChevron /></span>
          </Link>

          {/* New appointment */}
          <Link
            to="/appointments/new"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
          >
            <span className="w-4 h-4"><IcPlus /></span>
            Nueva cita
          </Link>

          {/* Notification bell */}
          <button className="relative w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
            <span className="w-4 h-4"><IcBell /></span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </button>

          {/* User info */}
          <div className="flex items-center gap-2.5 border-l border-gray-100 pl-4">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {user?.name.charAt(0).toUpperCase() ?? "A"}
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name ?? "Admin"}</p>
              <p className="text-xs text-gray-400 capitalize leading-tight">{user?.role ?? "admin"}</p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
