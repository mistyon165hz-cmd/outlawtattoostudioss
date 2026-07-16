import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { AppShell } from './components/layout/AppShell';
import { ModuleRoute, ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { ConsultationsPage } from './pages/ConsultationsPage';
import { CustomersPage } from './pages/CustomersPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { MessagesPage } from './pages/MessagesPage';
import { WaiversPage } from './pages/WaiversPage';
import { StaffPage } from './pages/StaffPage';
import { UsersPage } from './pages/UsersPage';
import { InventoryPage } from './pages/InventoryPage';
import { GiftCardsPage } from './pages/GiftCardsPage';
import { FinancePage } from './pages/FinancePage';
import { MarketingPage } from './pages/MarketingPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { AftercarePage } from './pages/AftercarePage';
import { ContentPage } from './pages/ContentPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AccountPage } from './pages/AccountPage';

const routerBasename = import.meta.env.PROD ? '/portal' : '/';

function HomeEntry() {
  const { canView, homePath } = useAuth();
  if (canView('dashboard')) return <DashboardPage />;
  return <Navigate to={homePath === '/' ? '/account' : homePath} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={routerBasename}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<HomeEntry />} />
              <Route path="appointments" element={<ModuleRoute module="appointments"><AppointmentsPage /></ModuleRoute>} />
              <Route path="consultations" element={<ModuleRoute module="consultations"><ConsultationsPage /></ModuleRoute>} />
              <Route path="customers" element={<ModuleRoute module="customers"><CustomersPage /></ModuleRoute>} />
              <Route path="customers/:id" element={<ModuleRoute module="customers"><CustomerDetailPage /></ModuleRoute>} />
              <Route path="messages" element={<ModuleRoute module="messages"><MessagesPage /></ModuleRoute>} />
              <Route path="waivers" element={<ModuleRoute module="waivers"><WaiversPage /></ModuleRoute>} />
              <Route path="users" element={<ModuleRoute module="users"><UsersPage /></ModuleRoute>} />
              <Route path="staff" element={<ModuleRoute module="staff"><StaffPage /></ModuleRoute>} />
              <Route path="inventory" element={<ModuleRoute module="inventory"><InventoryPage /></ModuleRoute>} />
              <Route path="gift-cards" element={<ModuleRoute module="giftcards"><GiftCardsPage /></ModuleRoute>} />
              <Route path="finance" element={<ModuleRoute module="finance"><FinancePage /></ModuleRoute>} />
              <Route path="marketing" element={<ModuleRoute module="marketing"><MarketingPage /></ModuleRoute>} />
              <Route path="reviews" element={<ModuleRoute module="reviews"><ReviewsPage /></ModuleRoute>} />
              <Route path="aftercare" element={<ModuleRoute module="aftercare"><AftercarePage /></ModuleRoute>} />
              <Route path="content" element={<ModuleRoute module="content"><ContentPage /></ModuleRoute>} />
              <Route path="analytics" element={<ModuleRoute module="analytics"><AnalyticsPage /></ModuleRoute>} />
              <Route path="settings" element={<ModuleRoute module="settings"><SettingsPage /></ModuleRoute>} />
              <Route path="account" element={<AccountPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
