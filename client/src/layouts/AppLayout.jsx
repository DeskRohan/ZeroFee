import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Code2,
  Home,
  RotateCcw,
  Bookmark,
  BarChart3,
  Search,
  Settings,
  Shield,
  LogOut,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/courses', label: 'Browse Courses', icon: BookOpen },
  { to: '/app/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/app/interview', label: 'Mock Interview', icon: Code2 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <Logo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="cursor-pointer rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F7F8FA] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Student navigation" className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#2F6BFF]/10 text-[#2F6BFF]'
                    : 'text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#14142B]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-[#FF7A1A] hover:bg-[#FF7A1A]/10"
            >
              <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
              Admin Panel
            </NavLink>
          )}
        </nav>
      </div>

      <div className="border-t border-[#E5E7EB] pt-4">
        <div className="mb-3 px-2">
          <p className="truncate text-sm font-semibold text-[#14142B]">{profile?.name || 'Learner'}</p>
          <p className="truncate text-xs text-[#6B7280]">{profile?.email}</p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="mb-1 flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F7F8FA]"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium text-[#DC2626] hover:bg-[#DC2626]/10"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E5E7EB] bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#14142B]/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-white shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 lg:pl-64">
        {/* Mobile Slim Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white/95 px-4 backdrop-blur-md lg:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] [corner-shape:squircle] border border-[#E5E7EB] bg-white text-[#14142B]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/app/courses"
              aria-label="Search courses"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] [corner-shape:squircle] border border-[#E5E7EB] bg-white text-[#14142B]"
            >
              <Search className="h-4 w-4" />
            </Link>
            <Link
              to="/app/settings"
              aria-label="Profile and settings"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] [corner-shape:squircle] bg-[#2F6BFF]/10 text-xs font-bold text-[#2F6BFF]"
            >
              {(profile?.name || profile?.email || 'U').slice(0, 1).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 pb-[88px] sm:p-6 sm:pb-[88px] lg:p-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Fixed Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-4 bottom-3 z-40 grid h-14 grid-cols-4 items-center rounded-full border border-[#E5E7EB] bg-white/95 px-1.5 shadow-[0_8px_24px_rgba(20,20,43,0.1)] backdrop-blur-md lg:hidden"
      >
        {[
          { to: '/app', label: 'Home', icon: Home, end: true },
          { to: '/app/courses', label: 'Courses', icon: BookOpen },
          { to: '/app/bookmarks', label: 'Bookmarks', icon: Bookmark },
          { to: '/app/settings', label: 'Profile', icon: User },
        ].map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 rounded-full py-1 text-[10px] font-semibold transition-colors ${
                isActive ? 'bg-[#2F6BFF]/10 text-[#2F6BFF]' : 'text-[#6B7280]'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
