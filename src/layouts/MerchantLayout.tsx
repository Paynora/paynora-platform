import { NavLink, Outlet, Link, useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Logo from '../components/Logo';
import LanguageSelector from '../components/LanguageSelector';
import { useAuth } from '../features/auth/useAuth';
import { supabase } from '../lib/supabase';
import { Merchant } from '../features/merchants/merchantApi';

const sections = [
  { to: '', label: 'Overview', end: true },
  { to: 'payment-requests', label: 'Payment Requests' },
  { to: 'api-keys', label: 'API Keys' },
  { to: 'webhooks', label: 'Webhooks' },
  { to: 'developer', label: 'Developer' },
  { to: 'developer/logs', label: 'API Logs' },
  { to: 'settings', label: 'Settings' },
];

export default function MerchantLayout() {
  const { merchantId } = useParams();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!merchantId) return;
    supabase
      .from('merchants')
      .select('*')
      .eq('id', merchantId)
      .maybeSingle()
      .then(({ data }) => setMerchant((data as Merchant) ?? null));
  }, [merchantId]);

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
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-white/10 bg-navy-800 transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center border-b border-white/10 px-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Logo className="h-7 w-auto" />
          </Link>
        </div>
        {merchant && (
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-sm font-semibold text-white">{merchant.name}</p>
            <p className="text-xs text-white/50">/{merchant.slug}</p>
          </div>
        )}
        <nav className="space-y-1 p-3">
          {sections.map((s) => (
            <NavLink
              key={s.to}
              to={`/dashboard/merchants/${merchantId}/${s.to}`}
              end={s.end}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {s.label}
            </NavLink>
          ))}
          <Link
            to="/dashboard/merchants"
            className="block rounded-lg px-3 py-2 text-sm text-white/50 hover:bg-white/5 hover:text-white"
          >
            ← All merchants
          </Link>
        </nav>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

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
            <button
              onClick={onLogout}
              className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10"
            >
              Logout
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
