import { KeyRound, Store } from 'lucide-react';
import { ADMIN_CREDENTIALS } from '@/api/auth';
import { Button } from '@/components/ui/Button';
import shared from '@/admin/adminShared.module.css';

export function AdminSettings() {
  return (
    <div className={shared.page}>
      <header className={shared.toolbar}>
        <div>
          <h1 className={shared.toolbarTitle}>Настройки</h1>
          <p className={shared.toolbarSubtitle}>Базовая информация об админ-панели</p>
        </div>
      </header>

      <section className={shared.card}>
        <header className={shared.cardHead}>
          <h2 className={shared.cardTitle}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <KeyRound size={16} aria-hidden />
              Доступ администратора
            </span>
          </h2>
        </header>
        <div className={shared.cardBody}>
          <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            Тестовый администратор для MVP. Credentials вынесены в{' '}
            <code style={{ color: 'var(--accent-2)' }}>src/api/auth.ts</code> и легко
            заменяются при подключении реального бэкенда.
          </p>
          <dl className={shared.details} style={{ marginTop: 14 }}>
            <div>
              <dt>Email</dt>
              <dd>{ADMIN_CREDENTIALS.email}</dd>
            </div>
            <div>
              <dt>Пароль</dt>
              <dd>{ADMIN_CREDENTIALS.password}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className={shared.card}>
        <header className={shared.cardHead}>
          <h2 className={shared.cardTitle}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Store size={16} aria-hidden />
              Хранение данных
            </span>
          </h2>
        </header>
        <div className={shared.cardBody}>
          <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            Каталог, заказы и пользователи живут в localStorage с префиксом{' '}
            <code style={{ color: 'var(--accent-2)' }}>boostpay:</code>. Изменения в
            админке сразу видны в магазине и переживают перезагрузку страницы.
            При первом запуске каталог наполняется seed-данными из{' '}
            <code style={{ color: 'var(--accent-2)' }}>src/data/*</code>.
          </p>
          <div style={{ marginTop: 16 }}>
            <Button variant="secondary" to="/">
              Перейти в магазин
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}