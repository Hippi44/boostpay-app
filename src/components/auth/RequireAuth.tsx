import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { AuthModal } from './AuthModal';
import styles from './RequireAuth.module.css';

/**
 * Личный кабинет закрыт для гостей. Вместо редиректа показываем приглашение
 * войти — пользователь остаётся на нужном адресе и попадает туда после входа.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  if (user) return <>{children}</>;

  return (
    <div className={styles.gate}>
      <div className="container">
        <EmptyState
          className={styles.card}
          icon={<LockKeyhole size={26} />}
          title="Нужен вход в аккаунт"
          description="Личный кабинет хранит историю заказов, статусы и способы оплаты. Войдите или создайте аккаунт — это займёт минуту."
          action={
            <div className={styles.actions}>
              <Button size="lg" onClick={() => setAuthOpen(true)}>
                Войти
              </Button>
              <Link to="/catalog" className={styles.link}>
                Вернуться в каталог
              </Link>
            </div>
          }
        />
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
