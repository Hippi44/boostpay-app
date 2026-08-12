import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Headphones, Menu, Package, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/context/OrdersContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { getCategoriesSync } from '@/api/catalog';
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

  // Меню закрывается при переходе — иначе оно перекрывает новую страницу.
  useEffect(() => setMobileOpen(false), [location.pathname]);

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

        {mobileOpen && (
          <div className={styles.mobile}>
            <div className="container">
              <SearchBar
                className={styles.mobileSearch}
                onNavigate={() => setMobileOpen(false)}
              />

              <p className={styles.mobileTitle}>Категории</p>
              <ul className={styles.mobileList}>
                {getCategoriesSync().map((category) => (
                  <li key={category.id}>
                    <Link to={`/catalog/${category.slug}`} className={styles.mobileLink}>
                      {category.title}
                    </Link>
                  </li>
                ))}
              </ul>

              <p className={styles.mobileTitle}>Разделы</p>
              <ul className={styles.mobileList}>
                <li>
                  <Link to="/catalog" className={styles.mobileLink}>
                    Все товары
                  </Link>
                </li>
                <li>
                  <Link to="/support" className={styles.mobileLink}>
                    Поддержка
                  </Link>
                </li>
                <li>
                  <Link to={user ? '/account/orders' : '/'} className={styles.mobileLink}>
                    Личный кабинет
                  </Link>
                </li>
              </ul>

              {!user && (
                <Button block className={styles.mobileLogin} onClick={() => setAuthOpen(true)}>
                  Войти или зарегистрироваться
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
