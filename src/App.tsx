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
import { PaymentsTab } from './pages/account/PaymentsTab';
import { FavoritesTab } from './pages/account/FavoritesTab';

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
                  <Route path="payments" element={<PaymentsTab />} />
                  <Route path="favorites" element={<FavoritesTab />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </FavoritesProvider>
        </OrdersProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
