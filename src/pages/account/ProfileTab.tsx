import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatFullDate } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from './ProfileTab.module.css';

export function ProfileTab() {
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    telegram: user?.telegram ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ current: '', next: '', repeat: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  if (!user) return null;

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (event: { target: { value: string } }) =>
      setForm((prev) => ({ ...prev, [key]: event.target.value })),
  });

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setProfileError(null);
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Данные сохранены');
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Не удалось сохранить данные');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    if (passwords.next !== passwords.repeat) {
      setPasswordError('Новые пароли не совпадают');
      return;
    }
    setPasswordSaving(true);
    try {
      await changePassword(passwords.current, passwords.next);
      setPasswords({ current: '', next: '', repeat: '' });
      toast.success('Пароль обновлён');
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Не удалось изменить пароль');
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <section>
      <h1 className={styles.title}>Профиль</h1>
      <p className={styles.subtitle}>
        ID: {user.publicId} · с нами с {formatFullDate(user.createdAt)}
      </p>

      <form className={styles.form} onSubmit={saveProfile}>
        <div className={styles.grid}>
          <Input label="Имя" autoComplete="name" {...field('name')} />
          <Input label="E-mail" type="email" autoComplete="email" {...field('email')} />
          <Input label="Телефон" autoComplete="tel" {...field('phone')} />
          <Input label="Telegram" placeholder="@username" {...field('telegram')} />
        </div>

        {profileError && <p className={styles.error}>{profileError}</p>}

        <Button type="submit" loading={saving}>
          Сохранить изменения
        </Button>
      </form>

      <form className={styles.form} onSubmit={savePassword}>
        <h2 className={styles.blockTitle}>Смена пароля</h2>

        <div className={styles.grid}>
          <Input
            label="Текущий пароль"
            type="password"
            autoComplete="current-password"
            value={passwords.current}
            onChange={(event) => setPasswords((prev) => ({ ...prev, current: event.target.value }))}
          />
          <Input
            label="Новый пароль"
            type="password"
            autoComplete="new-password"
            hint="Минимум 6 символов"
            value={passwords.next}
            onChange={(event) => setPasswords((prev) => ({ ...prev, next: event.target.value }))}
          />
          <Input
            label="Повторите новый пароль"
            type="password"
            autoComplete="new-password"
            value={passwords.repeat}
            onChange={(event) => setPasswords((prev) => ({ ...prev, repeat: event.target.value }))}
          />
        </div>

        {passwordError && <p className={styles.error}>{passwordError}</p>}

        <Button type="submit" variant="secondary" loading={passwordSaving}>
          Изменить пароль
        </Button>
      </form>
    </section>
  );
}
