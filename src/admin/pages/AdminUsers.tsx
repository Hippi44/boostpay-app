import { useEffect, useState } from 'react';
import { Eye, Users as UsersIcon } from 'lucide-react';
import type { Order, User } from '@/types';
import { getAllUsers } from '@/api/auth';
import { getAllOrders, ORDER_STATUS_LABEL } from '@/api/orders';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { AdminTable } from '@/admin/components/AdminTable';
import { formatFullDate, formatOrderDate, formatPrice, initials } from '@/lib/format';
import shared from '@/admin/adminShared.module.css';
import styles from './AdminUsers.module.css';

const statusTone = {
  completed: 'success',
  processing: 'warning',
  cancelled: 'neutral',
} as const;

export function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<User | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([getAllUsers(), getAllOrders()])
      .then(([u, o]) => {
        if (!alive) return;
        setUsers(u);
        setOrders(o);
      })
      .catch(() => {
        if (alive) toast.error('Не удалось загрузить пользователей');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [toast]);

  if (loading) {
    return (
      <div className={shared.page}>
        <Skeleton height={34} width={220} />
        <section className={shared.card}>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[0, 1, 2, 3, 4].map((key) => (
              <Skeleton key={key} height={56} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  const userOrders = (userId: string) =>
    orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className={shared.page}>
      <header className={shared.toolbar}>
        <div>
          <h1 className={shared.toolbarTitle}>Пользователи</h1>
          <p className={shared.toolbarSubtitle}>{users.length} зарегистрированных аккаунтов</p>
        </div>
      </header>

      <section className={shared.card}>
        <AdminTable<User>
          rows={users}
          rowKey={(user) => user.id}
          emptyTitle="Пользователей пока нет"
          emptyDescription="Новые аккаунты появятся здесь после регистрации в магазине."
          emptyAction={<Button to="/" variant="secondary" iconLeft={<UsersIcon size={16} />}>Открыть магазин</Button>}
          columns={[
            {
              key: 'publicId',
              title: 'Public ID',
              render: (user) => <span style={{ fontWeight: 600 }}>{user.publicId}</span>,
            },
            {
              key: 'name',
              title: 'Имя',
              render: (user) => (
                <div className={styles.userCell}>
                  <span className={styles.avatar} aria-hidden>
                    {user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}
                  </span>
                  <div>
                    <p style={{ fontWeight: 600 }}>{user.name}</p>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{user.email}</p>
                  </div>
                </div>
              ),
            },
            {
              key: 'phone',
              title: 'Телефон',
              render: (user) => user.phone || '—',
            },
            {
              key: 'telegram',
              title: 'Telegram',
              render: (user) => user.telegram || '—',
            },
            {
              key: 'createdAt',
              title: 'Регистрация',
              render: (user) => (
                <span style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                  {formatFullDate(user.createdAt)}
                </span>
              ),
            },
            {
              key: 'role',
              title: 'Роль',
              render: (user) =>
                user.role === 'admin' ? (
                  <Badge tone="accent">Админ</Badge>
                ) : (
                  <Badge tone="neutral">Покупатель</Badge>
                ),
            },
            {
              key: 'orders',
              title: 'Заказы',
              render: (user) => userOrders(user.id).length,
            },
            {
              key: 'actions',
              title: 'Действия',
              render: (user) => (
                <div className={shared.rowActions}>
                  <button
                    type="button"
                    className={shared.iconButton}
                    aria-label="Просмотреть пользователя"
                    title="Просмотреть пользователя"
                    onClick={() => setDetail(user)}
                  >
                    <Eye size={15} aria-hidden />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        size="lg"
        title={detail ? detail.name : ''}
        subtitle={detail ? `ID: ${detail.publicId}` : ''}
      >
        {detail && (
          <>
            <div className={styles.detailsSection}>
              <p className={styles.detailsTitle}>Данные аккаунта</p>
              <dl className={shared.details}>
                <div>
                  <dt>Email</dt>
                  <dd>{detail.email}</dd>
                </div>
                <div>
                  <dt>Телефон</dt>
                  <dd>{detail.phone || '—'}</dd>
                </div>
                <div>
                  <dt>Telegram</dt>
                  <dd>{detail.telegram || '—'}</dd>
                </div>
                <div>
                  <dt>Роль</dt>
                  <dd>{detail.role === 'admin' ? 'Администратор' : 'Покупатель'}</dd>
                </div>
                <div>
                  <dt>Дата регистрации</dt>
                  <dd>{formatFullDate(detail.createdAt)}</dd>
                </div>
                <div>
                  <dt>Заказов</dt>
                  <dd>{userOrders(detail.id).length}</dd>
                </div>
              </dl>
            </div>

            <div className={styles.detailsSection}>
              <p className={styles.detailsTitle}>Последние заказы</p>
              {userOrders(detail.id).length ? (
                <div className={styles.ordersList}>
                  {userOrders(detail.id)
                    .slice(0, 5)
                    .map((order) => (
                      <div key={order.id} className={styles.orderRow}>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: 13.5 }}>{order.number}</p>
                          <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                            {order.productTitle} · {formatOrderDate(order.createdAt)}
                          </p>
                        </div>
                        <div className={styles.orderSide}>
                          <Badge tone={statusTone[order.status]}>
                            {ORDER_STATUS_LABEL[order.status]}
                          </Badge>
                          <span style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: 'nowrap' }}>
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                  У пользователя пока нет заказов
                </p>
              )}
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}