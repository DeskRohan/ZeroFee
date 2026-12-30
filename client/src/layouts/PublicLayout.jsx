import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const isLandingPage = pathname === '/';
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#4B5563]">
      <header ref={menuRef} className="sticky top-0 z-50 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
        <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:px-8 md:h-[72px]">
          <Logo />

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] [corner-shape:squircle] border border-[#E5E7EB] bg-white text-[#14142B] hover:bg-[#F7F8FA]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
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

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] [corner-shape:squircle] border border-[#E5E7EB] bg-white text-[#14142B]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <Link
                to="/app"
                className="inline-flex h-10 items-center gap-2 rounded-[12px] [corner-shape:squircle] bg-[#2F6BFF] px-3.5 text-xs font-semibold text-white"
              >
                My Learning
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-10 items-center rounded-[12px] [corner-shape:squircle] border border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#14142B]"
              >
                Login
              </Link>
            )}
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((p) => !p)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] [corner-shape:squircle] border border-[#E5E7EB] bg-white text-[#14142B] hover:bg-[#F7F8FA]"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E5E7EB] rounded-b-[20px] [corner-shape:squircle] bg-white p-4 shadow-lg md:hidden">
            <nav className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center rounded-[12px] px-3 text-sm font-semibold text-[#14142B] hover:bg-[#F8FAFC]"
              >
                Home
              </Link>
              <Link
                to="/courses"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center rounded-[12px] px-3 text-sm font-semibold text-[#14142B] hover:bg-[#F8FAFC]"
              >
                Browse Courses
              </Link>
              <Link
                to="/courses?search=DSA"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center rounded-[12px] px-3 text-sm font-semibold text-[#14142B] hover:bg-[#F8FAFC]"
              >
                DSA Practice
              </Link>
              <Link
                to="/app"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center rounded-[12px] px-3 text-sm font-semibold text-[#14142B] hover:bg-[#F8FAFC]"
              >
                Mock Interview
              </Link>
              <div className="mt-2 flex flex-col gap-2 border-t border-[#E5E7EB] pt-3">
                {user ? (
                  <Link to="/app" onClick={() => setMenuOpen(false)}>
                    <Button className="w-full rounded-[16px]">My Learning</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMenuOpen(false)}>
                      <Button variant="secondary" className="w-full rounded-[16px]">Login</Button>
                    </Link>
                    <Link to="/signup" onClick={() => setMenuOpen(false)}>
                      <Button variant="primary" className="w-full rounded-[16px]">Get Started</Button>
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
