import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const isLandingPage = pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#4B5563]">
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
        <div className="flex w-full items-center justify-between gap-4 px-4 sm:px-8 py-3.5">
          <Logo />

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="secondary" size="sm">Admin</Button>
                  </Link>
                )}
                <Link to="/app">
                  <Button variant="primary" size="sm">My Learning</Button>
                </Link>
              </>
            ) : (
              <>
                {pathname !== '/courses' && (
                  <Link to="/courses">
                    <Button variant="secondary" size="sm">Browse Courses</Button>
                  </Link>
                )}
                <Link to="/login">
                  <Button variant="primary" size="sm">Sign In</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((p) => !p)}
            className="cursor-pointer rounded-lg p-2 text-[#14142B] hover:bg-[#F7F8FA] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-[#14142B]">
                Home
              </Link>
              <Link to="/courses" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-[#14142B]">
                Courses
              </Link>
              <div className="mt-2 flex flex-col gap-2 border-t border-[#E5E7EB] pt-3">
                {user ? (
                  <Link to="/app" onClick={() => setMenuOpen(false)}>
                    <Button className="w-full">My Learning</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMenuOpen(false)}>
                      <Button variant="secondary" className="w-full">Sign In</Button>
                    </Link>
                    <Link to="/signup" onClick={() => setMenuOpen(false)}>
                      <Button variant="orange" className="w-full">Get Started</Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer id="contact" className="border-t border-[#E5E7EB] bg-[#F7F8FA] py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-[#6B7280]">
              Har course, sabke liye, bilkul free — structured roadmaps, zero paywalls, zero subscriptions.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#14142B]">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#6B7280]">
              <li><Link to="/courses" className="hover:text-[#14142B]">All Courses</Link></li>
              <li><Link to="/app" className="hover:text-[#14142B]">Student Dashboard</Link></li>
              <li><Link to="/signup" className="hover:text-[#14142B]">Create Free Account</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#14142B]">Support</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#6B7280]">
              <li><a href="mailto:zerofee@gmail.com" className="hover:text-[#14142B]">zerofee@gmail.com</a></li>
              <li>
                <a
                  href="https://www.instagram.com/ig.rohang"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14142B]"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/DeskRohan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14142B]"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://in.linkedin.com/in/rohangodakhindi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14142B]"
                >
                  LinkedIn
                </a>
              </li>
              <li><span>100% Free Forever</span></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-6xl space-y-2 border-t border-[#E5E7EB] px-4 pt-6 text-xs text-[#6B7280] sm:px-6">
          <p>
            Built with ❤️ by <strong className="text-[#14142B]">ROHAN GODAKHIDI</strong>
          </p>
          <p>© {new Date().getFullYear()} ZeroFee. Free education for everyone.</p>
        </div>
      </footer>
    </div>
  );
}
