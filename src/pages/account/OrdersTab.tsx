import { useMemo, useState } from 'react';
import { ChevronRight, Headphones, PackageSearch, RotateCcw } from 'lucide-react';
import type { Order, OrderStatus, ProductView } from '@/types';
import { ORDER_STATUS_LABEL } from '@/api/orders';
import { getProductById } from '@/api/catalog';
import { useOrders } from '@/context/OrdersContext';
import { formatOrderDate, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { PurchaseModal } from '@/components/purchase/PurchaseModal';
import styles from './OrdersTab.module.css';

type Filter = 'all' | OrderStatus;

const tabs: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: 'Все заказы' },
  { value: 'completed', label: 'Выполненные' },
  { value: 'processing', label: 'В обработке' },
  { value: 'cancelled', label: 'Отмененные' },
];

const statusTone = {
  completed: 'success',
  processing: 'warning',
  cancelled: 'neutral',
} as const;

export function OrdersTab() {
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [repeat, setRepeat] = useState<{ product: ProductView; fields: Record<string, string> } | null>(
    null,
  );

  const visible = useMemo(
    () => (filter === 'all' ? orders : orders.filter((order) => order.status === filter)),
    [orders, filter],
  );

  /** Повторная покупка: открываем ту же модалку оплаты с предзаполненными полями. */
  const buyAgain = (order: Order) => {
    const product = getProductById(order.productId);
    if (product) setRepeat({ product, fields: order.fields });
  };

  return (
    <section>
      <h1 className={styles.title}>Заказы</h1>

      <div className={styles.tabs} role="tablist" aria-label="Статус заказа">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filter === tab.value}
            className={cn(styles.tab, filter === tab.value && styles.tabActive)}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.list}>
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} height={84} radius="var(--radius-lg)" />
          ))}
        </div>
      ) : visible.length ? (
        <ul className={styles.list}>
          {visible.map((order) => {
            const expanded = openId === order.id;
            return (
              <li key={order.id} className={cn(styles.item, expanded && styles.itemOpen)}>
                <button
                  type="button"
                  className={styles.row}
                  aria-expanded={expanded}
                  onClick={() => setOpenId(expanded ? null : order.id)}
                >
                  <img className={styles.cover} src={order.cover} alt="" loading="lazy" />

                  <span className={styles.main}>
                    <span className={styles.game}>{order.gameTitle}</span>
                    <span className={styles.product}>{order.productTitle}</span>
                  </span>

                  <span className={styles.meta}>
                    <Badge tone={statusTone[order.status]} dot={order.status === 'processing'}>
                      {ORDER_STATUS_LABEL[order.status]}
                    </Badge>
                    <span className={styles.date}>{formatOrderDate(order.createdAt)}</span>
                    <span className={styles.price}>{formatPrice(order.total)}</span>
                  </span>

                  <ChevronRight size={17} className={styles.chevron} aria-hidden />
                </button>

                {expanded && (
                  <div className={styles.details}>
                    <dl className={styles.detailsGrid}>
                      <div>
                        <dt>Номер заказа</dt>
                        <dd>{order.number}</dd>
                      </div>
                      <div>
                        <dt>Количество</dt>
                        <dd>{order.quantity}</dd>
                      </div>
                      {Object.entries(order.fields).map(([name, value]) => (
                        <div key={name}>
                          <dt>{name}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>

                    {order.deliveryCode && (
                      <p className={styles.code}>
                        <span>Код активации</span>
                        <b>{order.deliveryCode}</b>
                      </p>
                    )}

                    <Button
                      variant="secondary"
                      size="sm"
                      iconLeft={<RotateCcw size={15} />}
                      onClick={() => buyAgain(order)}
                    >
                      Купить снова
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={<PackageSearch size={26} />}
          title="Заказов пока нет"
          description="Выберите товар в каталоге — он появится здесь сразу после оплаты."
          action={<Button to="/catalog">В каталог</Button>}
        />
      )}

      <div className={styles.help}>
        <span className={styles.helpIcon} aria-hidden>
          <Headphones size={18} />
        </span>
        <span className={styles.helpText}>
          <b>Нужна помощь?</b>
          Наша поддержка всегда на связи
        </span>
        <Button variant="ghost" size="sm" to="/support">
          Написать в поддержку
        </Button>
      </div>

      {repeat && (
        <PurchaseModal
          product={repeat.product}
          open
          initialFields={repeat.fields}
          onClose={() => setRepeat(null)}
        />
      )}
    </section>
  );
}
