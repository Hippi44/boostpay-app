import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import styles from './AdminLayout.module.css';

const nav: Array<{ to: string; end?: boolean; label: string; icon: LucideIcon }> = [
  { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/games', label: 'Игры', icon: Gamepad2 },
  { to: '/admin/products', label: 'Товары', icon: Package },
  { to: '/admin/orders', label: 'Заказы', icon: ShoppingCart },
  { to: '/admin/users', label: 'Пользователи', icon: Users },
  { to: '/admin/settings', label: 'Настройки', icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Закрываем мобильное меню при переходе между разделами.
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info('Вы вышли из аккаунта');
    navigate('/');
  };

  return (
    <div className={styles.shell}>
      <aside className={cn(styles.sidebar, menuOpen && styles.sidebarOpen)}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden>
            B
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>BoostPay</span>
            <span className={styles.brandSub}>Admin</span>
          </span>
        </div>

        <nav className={styles.nav}>
          {nav.map(({ to, end, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(styles.navItem, isActive && styles.navItemActive)}
            >
              <Icon size={17} aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Button variant="secondary" size="sm" to="/" iconLeft={<Store size={15} />}>
            Перейти в магазин
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconLeft={<LogOut size={15} />}
            onClick={handleLogout}
          >
            Выйти
          </Button>
        </div>
      </aside>

      {menuOpen && (
        <div className={styles.backdrop} onClick={() => setMenuOpen(false)} aria-hidden />
      )}

      <div className={styles.main}>
        <header className={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <button
              type="button"
              className={styles.burger}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            >
              {menuOpen ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
            </button>
            <span className={styles.headerTitle}>
              BoostPay Admin{user ? ` — ${user.name}` : ''}
            </span>
          </div>

          <div className={styles.headerActions}>
            <Button variant="secondary" size="sm" to="/" iconLeft={<Store size={15} />}>
              <span className="visually-hidden">Перейти в магазин</span>
              Магазин
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<LogOut size={15} />}
              onClick={handleLogout}
            >
              Выйти
            </Button>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}