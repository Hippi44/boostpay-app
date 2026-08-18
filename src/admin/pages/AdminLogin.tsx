import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AtSign, Lock } from 'lucide-react';
import { ADMIN_CREDENTIALS, AuthError } from '@/api/auth';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from '../AdminLogin.module.css';

export function AdminLoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/admin';

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [key]: event.target.value }));
      setError('');
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Укажите почту и пароль');
      return;
    }

    setLoading(true);
    try {
      const user = await login({ email: form.email, password: form.password });
      if (user.role !== 'admin') {
        setError('У этого аккаунта нет прав администратора');
        return;
      }
      toast.success(`Добро пожаловать, ${user.name}!`);
      navigate(from, { replace: true });
    } catch (error) {
      setError(error instanceof AuthError ? error.message : 'Не удалось выполнить вход');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden>
            B
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>BoostPay</span>
            <span className={styles.brandSub}>Admin panel</span>
          </span>
        </div>

        <h1 className={styles.title}>Вход для администратора</h1>
        <p className={styles.subtitle}>
          Только пользователи с ролью администратора могут открыть панель управления.
        </p>

        <form className={styles.form} onSubmit={submit} noValidate>
          <Input
            label="Почта"
            type="email"
            placeholder="admin@boostpay.local"
            autoComplete="email"
            iconLeft={<AtSign size={16} />}
            {...field('email')}
          />
          <Input
            label="Пароль"
            type="password"
            placeholder="Введите пароль"
            autoComplete="current-password"
            iconLeft={<Lock size={16} />}
            {...field('password')}
          />

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <Button type="submit" block size="lg" loading={loading}>
            Войти в админку
          </Button>
        </form>

        <div className={styles.demo}>
          Тестовый администратор для MVP:
          <br />
          <b>{ADMIN_CREDENTIALS.email}</b> · {ADMIN_CREDENTIALS.password}
          <br />
          <button
            type="button"
            className={styles.demoFill}
            onClick={() => setForm({ ...ADMIN_CREDENTIALS })}
          >
            Подставить данные
          </button>
        </div>

        <div className={styles.links}>
          <Link to="/">← Вернуться в магазин</Link>
          <Link to="/account/orders">Личный кабинет</Link>
        </div>

        <p className={styles.note}>
          Это фронтенд-MVP: проверка роли выполняется на клиенте и не является защитой
          коммерческих данных.
        </p>
      </div>
    </div>
  );
}