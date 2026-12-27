import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import Logo from '../components/Logo';
import LanguageSelector from '../components/LanguageSelector';
import { useAuth } from '../features/auth/useAuth';
import { useI18n } from '../lib/i18n';

const sections = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/wallet', label: 'Wallet' },
  { to: '/dashboard/transactions', label: 'Transactions' },
  { to: '/dashboard/payment-requests', label: 'Payment Requests' },
  { to: '/dashboard/profile', label: 'Profile' },
  { to: '/dashboard/security', label: 'Security' },
  { to: '/dashboard/notifications', label: 'Notifications' },
  { to: '/dashboard/settings', label: 'Settings' },
];

export default function DashboardLayout() {
  const { session, signOut } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function onLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm transition-colors ${
      isActive
        ? 'bg-ice-500/20 text-cyan-300'
        : 'text-white/70 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen bg-navy">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-white/10 bg-navy-800 transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center border-b border-white/10 px-4">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-7 w-auto" />
          </Link>
        </div>
        <nav className="space-y-1 p-3">
          {sections.map((s) => (
            <NavLink
              key={s.to}
              to={s.to}
              end={s.end}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {s.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-navy/80 px-4 backdrop-blur-xl md:px-6">
          <button
            className="text-white md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d={open ? 'M6 6l12 12M6 18L18 6' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>

          <div className="ml-auto flex items-center gap-3">
            <LanguageSelector />
            <span className="hidden text-sm text-white/70 sm:inline">
              {session?.user.email}
            </span>
            <button
              onClick={onLogout}
              className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10"
            >
              {t.nav.logout ?? 'Logout'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
