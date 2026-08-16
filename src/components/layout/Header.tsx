import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Headphones,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/context/OrdersContext';
import { useToast } from '@/context/ToastContext';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { getCategoriesSync } from '@/api/catalog';
import { initials } from '@/lib/format';
import { AuthModal } from '@/components/auth/AuthModal';
import { Logo } from './Logo';
import { CatalogMenu } from './CatalogMenu';
import { SearchBar } from './SearchBar';
import { UserMenu } from './UserMenu';
import styles from './Header.module.css';

export function Header() {
  const { user, logout } = useAuth();
  const { orders } = useOrders();
  const toast = useToast();
  const location = useLocation();

  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // На десктопе бургер-меню не существует — принудительно закрываем, если
  // окно стало шире мобильного брейкпоинта (иначе меню зависает на весь экран).
  const isDesktop = useMediaQuery('(min-width: 761px)');

  useEffect(() => {
    if (isDesktop) setMobileOpen(false);
  }, [isDesktop]);

  // Меню закрывается при переходе — иначе оно перекрывает новую страницу.
  useEffect(() => setMobileOpen(false), [location.pathname]);

  // Закрытие по Escape, как у модалок.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('is-locked', mobileOpen);
    return () => document.body.classList.remove('is-locked');
  }, [mobileOpen]);

  const activeOrders = orders.filter((o) => o.status !== 'cancelled').length;

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    toast.info('Вы вышли из аккаунта');
  };

  return (
    <>
      <header className={cn(styles.header, scrolled && styles.scrolled)}>
        <div className={cn('container', styles.inner)}>
          <button
            type="button"
            className={styles.burger}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>

          <Logo />

          <div className={styles.desktopOnly}>
            <CatalogMenu />
          </div>

          <SearchBar className={styles.search} />

          <nav className={styles.nav}>
            <NavLink to="/support" className={styles.navLink}>
              <Headphones size={17} aria-hidden />
              <span>Поддержка</span>
            </NavLink>
          </nav>

          <div className={styles.actions}>
            {/* Корзины нет — оплата идёт из карточки товара, поэтому здесь заказы. */}
            <Link
              to={user ? '/account/orders' : '/support'}
              className={styles.iconButton}
              aria-label="Мои заказы"
              onClick={(event) => {
                if (!user) {
                  event.preventDefault();
                  setAuthOpen(true);
                }
              }}
            >
              <Package size={19} aria-hidden />
              {activeOrders > 0 && <span className={styles.badge}>{activeOrders}</span>}
            </Link>

            {user ? (
              <UserMenu user={user} onLogout={handleLogout} />
            ) : (
              <Button size="sm" className={styles.login} onClick={() => setAuthOpen(true)}>
                Войти
              </Button>
            )}
          </div>
        </div>

        <div className={cn(styles.mobile, mobileOpen && styles.mobileOpen)} aria-hidden={!mobileOpen}>
          <div className="container">
            <SearchBar
              className={styles.mobileSearch}
              onNavigate={() => setMobileOpen(false)}
            />

            <p className={styles.mobileTitle}>Категории</p>
            <ul className={styles.mobileList}>
              {getCategoriesSync().map((category) => (
                <li key={category.id}>
                  <NavLink
                    to={`/catalog/${category.slug}`}
                    className={({ isActive }) =>
                      cn(styles.mobileLink, isActive && styles.mobileLinkActive)
                    }
                  >
                    {category.title}
                  </NavLink>
                </li>
              ))}
            </ul>

            <p className={styles.mobileTitle}>Разделы</p>
            <ul className={styles.mobileList}>
              <li>
                <NavLink
                  to="/catalog"
                  end
                  className={({ isActive }) =>
                    cn(styles.mobileLink, isActive && styles.mobileLinkActive)
                  }
                >
                  <LayoutGrid size={17} aria-hidden />
                  Все товары
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/support"
                  className={({ isActive }) =>
                    cn(styles.mobileLink, isActive && styles.mobileLinkActive)
                  }
                >
                  <Headphones size={17} aria-hidden />
                  Поддержка
                </NavLink>
              </li>
              <li>
                <NavLink
                  to={user ? '/account/orders' : '/account/profile'}
                  className={({ isActive }) =>
                    cn(styles.mobileLink, isActive && styles.mobileLinkActive)
                  }
                >
                  <UserIcon size={17} aria-hidden />
                  Личный кабинет
                </NavLink>
              </li>
            </ul>

            {user ? (
              <div className={styles.mobileUser}>
                <span className={styles.mobileAvatar} aria-hidden>
                  {user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}
                </span>
                <span className={styles.mobileUserText}>
                  <b>{user.name}</b>
                  <span>ID: {user.publicId}</span>
                </span>
                <button type="button" className={styles.mobileLogout} onClick={handleLogout}>
                  <LogOut size={17} aria-hidden />
                  Выйти
                </button>
              </div>
            ) : (
              <Button block className={styles.mobileLogin} onClick={() => setAuthOpen(true)}>
                Войти или зарегистрироваться
              </Button>
            )}
          </div>
        </div>
      </header>

      <div
        className={cn(styles.backdrop, mobileOpen && styles.backdropVisible)}
        onClick={() => setMobileOpen(false)}
        aria-hidden
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
