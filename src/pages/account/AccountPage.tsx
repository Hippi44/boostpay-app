import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CreditCard, Heart, LogOut, ShoppingBag, User as UserIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { initials } from '@/lib/format';
import { cn } from '@/lib/cn';
import styles from './AccountPage.module.css';

const nav: Array<{ to: string; label: string; icon: LucideIcon }> = [
  { to: '/account/orders', label: 'Заказы', icon: ShoppingBag },
  { to: '/account/profile', label: 'Профиль', icon: UserIcon },
  { to: '/account/payments', label: 'Способы оплаты', icon: CreditCard },
  { to: '/account/favorites', label: 'Избранное', icon: Heart },
];

export function AccountPage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    toast.info('Вы вышли из аккаунта');
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <div className={styles.user}>
              <span className={styles.avatar} aria-hidden>
                {user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}
              </span>
              <span className={styles.userName}>{user.name}</span>
              <span className={styles.userId}>ID: {user.publicId}</span>
            </div>

            <nav className={styles.nav}>
              {nav.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => cn(styles.navItem, isActive && styles.navItemActive)}
                >
                  <Icon size={17} aria-hidden />
                  {label}
                </NavLink>
              ))}

              <button type="button" className={styles.navItem} onClick={handleLogout}>
                <LogOut size={17} aria-hidden />
                Выйти
              </button>
            </nav>
          </aside>

          <div className={styles.content}>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
