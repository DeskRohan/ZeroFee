import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import { Logo } from '../components/ui/Logo';

export function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
      <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo to="/admin" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF7A1A]/10 px-2.5 py-0.5 text-xs font-semibold text-[#FF7A1A]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `text-sm font-medium ${isActive ? 'text-[#2F6BFF]' : 'text-[#4B5563] hover:text-[#14142B]'}`
              }
            >
              Overview
            </NavLink>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#14142B]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Student App
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
