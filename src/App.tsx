import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OrdersProvider } from './context/OrdersContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { ToastProvider } from './context/ToastContext';
import { Layout } from './components/layout/Layout';
import { RequireAuth } from './components/auth/RequireAuth';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { SupportPage } from './pages/SupportPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AccountPage } from './pages/account/AccountPage';
import { OrdersTab } from './pages/account/OrdersTab';
import { ProfileTab } from './pages/account/ProfileTab';
import { FavoritesTab } from './pages/account/FavoritesTab';
import { RequireAdmin } from './admin/RequireAdmin';
import { AdminLayout } from './admin/AdminLayout';
import { AdminLoginPage } from './admin/pages/AdminLogin';
import { AdminDashboard } from './admin/pages/AdminDashboard';
import { AdminGames } from './admin/pages/AdminGames';
import { AdminProducts } from './admin/pages/AdminProducts';
import { AdminOrders } from './admin/pages/AdminOrders';
import { AdminUsers } from './admin/pages/AdminUsers';
import { AdminSettings } from './admin/pages/AdminSettings';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <OrdersProvider>
          <FavoritesProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="catalog" element={<CatalogPage />} />
                <Route path="catalog/:categorySlug" element={<CatalogPage />} />
                <Route path="game/:gameSlug" element={<CatalogPage />} />
                <Route path="product/:productSlug" element={<ProductPage />} />
                <Route path="support" element={<SupportPage />} />

                <Route
                  path="account"
                  element={
                    <RequireAuth>
                      <AccountPage />
                    </RequireAuth>
                  }
                >
                  <Route index element={<Navigate to="/account/orders" replace />} />
                  <Route path="orders" element={<OrdersTab />} />
                  <Route path="profile" element={<ProfileTab />} />
                  <Route path="favorites" element={<FavoritesTab />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <AdminLayout />
                  </RequireAdmin>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="games" element={<AdminGames />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Routes>
          </FavoritesProvider>
        </OrdersProvider>
      </AuthProvider>
    </ToastProvider>
  );
}