import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AtSign, Eye, EyeOff, Lock, User as UserIcon } from 'lucide-react';
import { AuthError, DEMO_CREDENTIALS } from '@/api/auth';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import styles from './AuthModal.module.css';

type Mode = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: Mode;
}

const emptyErrors = { name: '', email: '', password: '', common: '' };

export function AuthModal({ open, onClose, initialMode = 'login' }: AuthModalProps) {
  const { login, register } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState(emptyErrors);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Каждое открытие — чистая форма, чтобы не показывать прошлые ошибки.
  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setForm({ name: '', email: '', password: '' });
      setErrors(emptyErrors);
      setShowPassword(false);
    }
  }, [open, initialMode]);

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [key]: event.target.value }));
      setErrors((prev) => ({ ...prev, [key]: '', common: '' }));
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors(emptyErrors);

    if (mode === 'register' && !form.name.trim()) {
      setErrors({ ...emptyErrors, name: 'Укажите имя' });
      return;
    }
    if (!form.email.trim()) {
      setErrors({ ...emptyErrors, email: 'Укажите почту' });
      return;
    }
    if (!form.password) {
      setErrors({ ...emptyErrors, password: 'Укажите пароль' });
      return;
    }

    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login({ email: form.email, password: form.password })
          : await register(form);

      toast.success(
        mode === 'login' ? `С возвращением, ${user.name}!` : `Аккаунт создан. Добро пожаловать!`,
      );
      onClose();
    } catch (error) {
      if (error instanceof AuthError && error.field) {
        setErrors({ ...emptyErrors, [error.field]: error.message });
      } else {
        setErrors({
          ...emptyErrors,
          common: error instanceof Error ? error.message : 'Не удалось выполнить вход',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={isLogin ? 'Вход в аккаунт' : 'Регистрация'}
      subtitle={
        isLogin
          ? 'Войдите, чтобы видеть историю заказов и покупать быстрее'
          : 'Создайте аккаунт — история заказов и повторные покупки в один клик'
      }
    >
      <div className={styles.switch} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={isLogin}
          className={cn(styles.switchItem, isLogin && styles.switchActive)}
          onClick={() => setMode('login')}
        >
          Вход
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isLogin}
          className={cn(styles.switchItem, !isLogin && styles.switchActive)}
          onClick={() => setMode('register')}
        >
          Регистрация
        </button>
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        {!isLogin && (
          <Input
            label="Имя"
            placeholder="Как к вам обращаться"
            autoComplete="name"
            iconLeft={<UserIcon size={16} />}
            error={errors.name}
            {...field('name')}
          />
        )}

        <Input
          label="Почта"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          iconLeft={<AtSign size={16} />}
          error={errors.email}
          {...field('email')}
        />

        <Input
          label="Пароль"
          type={showPassword ? 'text' : 'password'}
          placeholder={isLogin ? 'Введите пароль' : 'Минимум 6 символов'}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          iconLeft={<Lock size={16} />}
          error={errors.password}
          addonRight={
            <button
              type="button"
              className={styles.peek}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
            >
              {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
            </button>
          }
          {...field('password')}
        />

        {errors.common && (
          <p className={styles.commonError} role="alert">
            {errors.common}
          </p>
        )}

        <Button type="submit" block size="lg" loading={loading}>
          {isLogin ? 'Войти' : 'Создать аккаунт'}
        </Button>
      </form>

      {isLogin && (
        <div className={styles.demo}>
          <p className={styles.demoText}>
            Демо-аккаунт с готовой историей заказов: <b>{DEMO_CREDENTIALS.email}</b>
          </p>
          <button
            type="button"
            className={styles.demoFill}
            onClick={() => {
              setForm({ name: '', ...DEMO_CREDENTIALS });
              setErrors(emptyErrors);
            }}
          >
            Подставить данные
          </button>
        </div>
      )}

      <p className={styles.terms}>
        Продолжая, вы соглашаетесь с пользовательским соглашением и политикой конфиденциальности.
      </p>
    </Modal>
  );
}
