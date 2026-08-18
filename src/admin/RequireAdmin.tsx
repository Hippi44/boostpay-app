import type { ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldX } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import styles from './AdminLayout.module.css';

/**
 * Защита маршрутов /admin.
 * Гость → страница входа администратора. Пользователь без роли admin → отказ.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'admin') {
    const switchToAdmin = async () => {
      await logout();
      toast.info('Вы вышли из аккаунта покупателя');
      navigate('/admin/login', { replace: true });
    };

    return (
      <div className={styles.denied}>
        <div className={styles.deniedCard}>
          <span className={styles.deniedIcon} aria-hidden>
            <ShieldX size={24} />
          </span>
          <h1 className={styles.deniedTitle}>Доступ запрещён</h1>
          <p className={styles.deniedText}>
            Вы вошли как покупатель ({user.email}). Админ-панель доступна только
            администраторам магазина.
          </p>
          <div className={styles.deniedActions}>
            <Button onClick={switchToAdmin}>Войти как администратор</Button>
            <Button variant="secondary" to="/">
              Вернуться в магазин
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}