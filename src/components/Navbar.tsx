import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../features/auth/useAuth';
import { useIsAdmin } from '../features/admin/useIsAdmin';

export default function Navbar() {
  const { t } = useI18n();
  const { session, signOut } = useAuth();
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-cyan-400' : 'text-white/70 hover:text-white'
    }`;

  async function onLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <Logo className="h-8 w-auto" />
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={linkClass} end>{t.nav.home}</NavLink>
          <NavLink to="/features" className={linkClass}>{t.nav.features}</NavLink>
          <NavLink to="/pricing" className={linkClass}>{t.nav.pricing}</NavLink>
          <NavLink to="/about" className={linkClass}>{t.nav.about}</NavLink>
          <NavLink to="/contact" className={linkClass}>{t.nav.contact}</NavLink>
          <NavLink to="/developers" className={linkClass}>{t.nav.developers}</NavLink>
          <NavLink to="/api-docs" className={linkClass}>{t.nav.docs}</NavLink>
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSelector />
          {session ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="rounded-lg border border-cyan-400/40 px-3 py-1.5 text-sm text-cyan-300 hover:bg-cyan-400/10"
                >
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-90"
              >
                Dashboard
              </Link>
              <button
                onClick={onLogout}
                className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-white/80 hover:text-white">
                {t.nav.login}
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-90"
              >
                {t.nav.register}
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-white"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={open ? 'M6 6l12 12M6 18L18 6' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" className={linkClass} onClick={() => setOpen(false)} end>
              {t.nav.home}
            </NavLink>
            <NavLink to="/features" className={linkClass} onClick={() => setOpen(false)}>
              {t.nav.features}
            </NavLink>
            <NavLink to="/pricing" className={linkClass} onClick={() => setOpen(false)}>
              {t.nav.pricing}
            </NavLink>
            <NavLink to="/about" className={linkClass} onClick={() => setOpen(false)}>
              {t.nav.about}
            </NavLink>
            <NavLink to="/contact" className={linkClass} onClick={() => setOpen(false)}>
              {t.nav.contact}
            </NavLink>
            <NavLink to="/developers" className={linkClass} onClick={() => setOpen(false)}>
              {t.nav.developers}
            </NavLink>
            <NavLink to="/api-docs" className={linkClass} onClick={() => setOpen(false)}>
              {t.nav.docs}
            </NavLink>

            <div className="pt-2">
              <LanguageSelector />
            </div>

            {session ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-cyan-400/40 px-4 py-2 text-center text-sm text-cyan-300"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    setOpen(false);
                    onLogout();
                  }}
                  className="rounded-lg border border-white/20 px-4 py-2 text-center text-sm text-white"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm text-white/80"
                  onClick={() => setOpen(false)}
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-center text-sm font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
