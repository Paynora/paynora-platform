import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Loading from './components/Loading';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './features/auth/ProtectedRoute';
import Home from './pages/Home';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import About from './pages/About';
import Contact from './pages/Contact';
import Developers from './pages/Developers';
import ApiDocs from './pages/ApiDocs';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import Overview from './pages/dashboard/Overview';
import Wallet from './pages/dashboard/Wallet';
import Transactions from './pages/dashboard/Transactions';
import PaymentRequests from './pages/dashboard/PaymentRequests';
import Profile from './pages/dashboard/Profile';
import Security from './pages/dashboard/Security';
import Notifications from './pages/dashboard/Notifications';
import Settings from './pages/dashboard/Settings';
import { I18nProvider } from './lib/i18n';
import { AuthProvider } from './features/auth/AuthProvider';
import AuthCallback from './features/auth/AuthCallback';

export default function App() {
  return (
    <I18nProvider>
      <ErrorBoundary>
        <AuthProvider>
          <Suspense fallback={<Loading />}>
            <Routes>
              {/* Public */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/features" element={<Features />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/developers" element={<Developers />} />
                <Route path="/api-docs" element={<ApiDocs />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Dashboard — protected */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Overview />} />
                <Route path="wallet" element={<Wallet />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="payment-requests" element={<PaymentRequests />} />
                <Route path="profile" element={<Profile />} />
                <Route path="security" element={<Security />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </ErrorBoundary>
    </I18nProvider>
  );
}
