import { useEffect, useState } from 'react';
import { Eye, ShoppingCart } from 'lucide-react';
import type { Order, OrderStatus } from '@/types';
import { getAllOrders, ORDER_STATUS_LABEL, updateOrderStatus } from '@/api/orders';
import { getUserById } from '@/api/auth';
import { paymentMethodById } from '@/data/payments';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { AdminTable } from '@/admin/components/AdminTable';
import { formatFullDate, formatOrderDate, formatPrice } from '@/lib/format';
import shared from '@/admin/adminShared.module.css';
import styles from './AdminOrders.module.css';

const statusTone = {
  completed: 'success',
  processing: 'warning',
  cancelled: 'neutral',
} as const;

const statusOptions = (Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map((status) => ({
  value: status,
  label: ORDER_STATUS_LABEL[status],
}));

export function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setOrders(await getAllOrders());
    } catch {
      toast.error('Не удалось загрузить заказы');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [toast]);

  const changeStatus = async (order: Order, next: OrderStatus) => {
    if (next === order.status) return;
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, next);
      toast.success('Заказ обновлён');
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Не удалось обновить заказ');
    } finally {
      setUpdatingId(null);
    }
  };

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

  return (
    <div className={shared.page}>
      <header className={shared.toolbar}>
        <div>
          <h1 className={shared.toolbarTitle}>Заказы</h1>
          <p className={shared.toolbarSubtitle}>
            {orders.length} заказов · {orders.filter((o) => o.status === 'processing').length} в
            обработке
          </p>
        </div>
      </header>

      <section className={shared.card}>
        <AdminTable<Order>
          rows={orders}
          rowKey={(order) => order.id}
          emptyTitle="Заказов пока нет"
          emptyDescription="Новые заказы появятся здесь после оформления покупок в магазине."
          emptyAction={<Button to="/" variant="secondary" iconLeft={<ShoppingCart size={16} />}>Открыть магазин</Button>}
          columns={[
            {
              key: 'number',
              title: 'Номер',
              render: (order) => (
                <div style={{ whiteSpace: 'nowrap' }}>
                  <p style={{ fontWeight: 600 }}>{order.number}</p>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
              ),
            },
            {
              key: 'user',
              title: 'Пользователь',
              render: (order) => {
                const user = getUserById(order.userId);
                return (
                  <div className={styles.userCell}>
                    <b>{user?.name ?? 'Удалённый пользователь'}</b>
                    <span>{user?.email ?? order.userId}</span>
                  </div>
                );
              },
            },
            {
              key: 'product',
              title: 'Товар',
              render: (order) => (
                <div className={styles.productCell}>
                  <b>{order.productTitle}</b>
                  <span>{order.gameTitle}</span>
                </div>
              ),
            },
            {
              key: 'price',
              title: 'Цена',
              render: (order) => (
                <span style={{ whiteSpace: 'nowrap' }}>{formatPrice(order.price)}</span>
              ),
            },
            {
              key: 'total',
              title: 'Сумма',
              render: (order) => (
                <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {formatPrice(order.total)}
                </span>
              ),
            },
            {
              key: 'payment',
              title: 'Оплата',
              render: (order) => (
                <span style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                  {paymentMethodById.get(order.paymentMethod)?.title ?? order.paymentMethod}
                </span>
              ),
            },
            {
              key: 'status',
              title: 'Статус',
              className: styles.statusCell,
              render: (order) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                  <Badge tone={statusTone[order.status]} dot>
                    {ORDER_STATUS_LABEL[order.status]}
                  </Badge>
                  <Select
                    wrapperClassName={styles.statusSelect}
                    aria-label={`Статус заказа ${order.number}`}
                    options={statusOptions}
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(event) => changeStatus(order, event.target.value as OrderStatus)}
                  />
                </div>
              ),
            },
            {
              key: 'actions',
              title: 'Действия',
              render: (order) => (
                <div className={shared.rowActions}>
                  <button
                    type="button"
                    className={shared.iconButton}
                    aria-label="Просмотреть заказ"
                    title="Просмотреть заказ"
                    onClick={() => setDetail(order)}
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
        title={detail ? `Заказ ${detail.number}` : ''}
        subtitle={detail ? formatFullDate(detail.createdAt) : ''}
      >
        {detail && (
          <>
            <div className={styles.orderDetails}>
              <img src={detail.cover} alt="" />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{detail.gameTitle}</p>
                <p style={{ fontSize: 17, fontWeight: 700 }}>{detail.productTitle}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  <Badge tone={statusTone[detail.status]} dot>
                    {ORDER_STATUS_LABEL[detail.status]}
                  </Badge>
                  <Badge tone="info">
                    {paymentMethodById.get(detail.paymentMethod)?.title ?? detail.paymentMethod}
                  </Badge>
                </div>
              </div>
            </div>

            <div className={shared.details}>
              <div className={shared.detailsSection}>
                <p className={styles.detailsTitle}>Заказ</p>
                <dl className={shared.details}>
                  <div>
                    <dt>Номер</dt>
                    <dd>{detail.number}</dd>
                  </div>
                  <div>
                    <dt>Количество</dt>
                    <dd>{detail.quantity}</dd>
                  </div>
                  <div>
                    <dt>Цена за единицу</dt>
                    <dd>{formatPrice(detail.price)}</dd>
                  </div>
                  <div>
                    <dt>Итого</dt>
                    <dd>{formatPrice(detail.total)}</dd>
                  </div>
                  <div>
                    <dt>Промокод</dt>
                    <dd>{detail.promoCode ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>Скидка</dt>
                    <dd>{detail.discount ? formatPrice(detail.discount) : '—'}</dd>
                  </div>
                  <div>
                    <dt>Код доставки</dt>
                    <dd>{detail.deliveryCode ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>Дата</dt>
                    <dd>{formatFullDate(detail.createdAt)}</dd>
                  </div>
                </dl>
              </div>

              <div className={shared.detailsSection}>
                <p className={styles.detailsTitle}>Покупатель</p>
                {(() => {
                  const user = getUserById(detail.userId);
                  return user ? (
                    <dl className={shared.details}>
                      <div>
                        <dt>Имя</dt>
                        <dd>{user.name}</dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd>{user.email}</dd>
                      </div>
                      <div>
                        <dt>Телефон</dt>
                        <dd>{user.phone || '—'}</dd>
                      </div>
                      <div>
                        <dt>Telegram</dt>
                        <dd>{user.telegram || '—'}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                      Пользователь {detail.userId} не найден
                    </p>
                  );
                })()}
              </div>

              <div className={shared.detailsSection}>
                <p className={styles.detailsTitle}>Поля покупателя</p>
                <dl className={shared.details}>
                  {Object.entries(detail.fields).map(([name, value]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                  {Object.keys(detail.fields).length === 0 && (
                    <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Не заполнены</p>
                  )}
                </dl>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}