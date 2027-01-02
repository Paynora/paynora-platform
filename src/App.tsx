import { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import MerchantLayout from './layouts/MerchantLayout';
import Loading from './components/Loading';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './features/auth/ProtectedRoute';
import AdminRoute from './features/admin/AdminRoute';
import Home from './pages/Home';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import MerchantWebhooks from './pages/merchant/MerchantWebhooks';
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
import Merchants from './pages/dashboard/Merchants';
import MerchantOverview from './pages/merchant/MerchantOverview';
import MerchantPaymentRequests from './pages/merchant/MerchantPaymentRequests';
import MerchantApiKeys from './pages/merchant/MerchantApiKeys';
import MerchantSettings from './pages/merchant/MerchantSettings';
import DeveloperDocs from './pages/developer/DeveloperDocs';
import DeveloperLogs from './pages/merchant/DeveloperLogs';
import AdminDashboard from './pages/admin/AdminDashboard';
import CheckoutPage from './pages/checkout/CheckoutPage';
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
                <Route path="webhooks" element={<MerchantWebhooks />} />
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

              {/* Hosted Checkout (no navbar/footer) */}
              <Route path="/checkout/:token" element={<CheckoutPage />} />

              {/* Dashboard */}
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
                <Route path="merchants" element={<Merchants />} />
              </Route>

              {/* Merchant */}
              <Route
                path="/dashboard/merchants/:merchantId"
                element={
                  <ProtectedRoute>
                    <MerchantLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<MerchantOverview />} />
                <Route path="payment-requests" element={<MerchantPaymentRequests />} />
                <Route path="api-keys" element={<MerchantApiKeys />} />
                <Route path="developer" element={<DeveloperDocs />} />
                <Route path="developer/logs" element={<DeveloperLogs />} />
                <Route path="settings" element={<MerchantSettings />} />
              </Route>

              {/* Admin */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ErrorBoundary>
    </I18nProvider>
  );
}
