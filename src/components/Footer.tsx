import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useI18n } from '../lib/i18n';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-white/10 bg-navy-800/50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo className="h-8 w-auto" />
          <p className="mt-3 max-w-sm text-sm text-white/60">
            {t.home.heroSubtitle}
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Product</h3>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/features" className="hover:text-white">{t.nav.features}</Link></li>
            <li><Link to="/pricing" className="hover:text-white">{t.nav.pricing}</Link></li>
            <li><Link to="/developers" className="hover:text-white">{t.nav.developers}</Link></li>
            <li><Link to="/api-docs" className="hover:text-white">{t.nav.docs}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Company</h3>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/about" className="hover:text-white">{t.nav.about}</Link></li>
            <li><Link to="/contact" className="hover:text-white">{t.nav.contact}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-6 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Paynora. All rights reserved.
      </div>
    </footer>
  );
}
