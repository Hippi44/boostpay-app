import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Package, ShoppingCart, Users } from 'lucide-react';
import type { Order, Product, User } from '@/types';
import { getGames, getProducts } from '@/api/catalogStore';
import { getAllOrders, ORDER_STATUS_LABEL } from '@/api/orders';
import { getAllUsers } from '@/api/auth';
import { useToast } from '@/context/ToastContext';
import { formatNumber, formatOrderDate, formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/admin/components/StatCard';
import { Skeleton } from '@/components/ui/Skeleton';
import shared from '@/admin/adminShared.module.css';
import styles from './AdminDashboard.module.css';

const statusTone = {
  completed: 'success',
  processing: 'warning',
  cancelled: 'neutral',
} as const;

export function AdminDashboard() {
  const toast = useToast();
  const [games, setGames] = useState<Awaited<ReturnType<typeof getGames>>>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([getGames(), getProducts(), getAllOrders(), getAllUsers()])
      .then(([g, p, o, u]) => {
        if (!alive) return;
        setGames(g);
        setProducts(p);
        setOrders(o);
        setUsers(u);
      })
      .catch(() => {
        if (alive) toast.error('Не удалось загрузить данные дашборда');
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
        <div className={styles.stats}>
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} height={96} radius="var(--radius-lg)" />
          ))}
        </div>
      </div>
    );
  }

  const activeProducts = products.filter((p) => p.isActive);
  const recentOrders = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const popular = [...activeProducts].sort((a, b) => b.sold - a.sold).slice(0, 5);

  return (
    <div className={shared.page}>
      <header className={shared.toolbar}>
        <div>
          <h1 className={shared.toolbarTitle}>Dashboard</h1>
          <p className={shared.toolbarSubtitle}>Обзор магазина на основе реальных данных</p>
        </div>
      </header>

      <div className={styles.stats}>
        <StatCard
          label="Всего игр"
          value={games.length}
          hint={`${games.filter((g) => g.isActive).length} активных`}
          icon={<Gamepad2 size={20} aria-hidden />}
        />
        <StatCard
          label="Активных товаров"
          value={activeProducts.length}
          hint={`${products.length} всего`}
          icon={<Package size={20} aria-hidden />}
        />
        <StatCard
          label="Всего заказов"
          value={orders.length}
          hint={`${orders.filter((o) => o.status === 'processing').length} в обработке`}
          icon={<ShoppingCart size={20} aria-hidden />}
        />
        <StatCard
          label="Пользователей"
          value={users.length}
          hint={`${users.filter((u) => u.role === 'admin').length} администраторов`}
          icon={<Users size={20} aria-hidden />}
        />
      </div>

      <div className={styles.columns}>
        <section className={shared.card}>
          <header className={shared.cardHead}>
            <h2 className={shared.cardTitle}>Последние заказы</h2>
          </header>
          {recentOrders.length ? (
            <>
              <div className={styles.list}>
                {recentOrders.map((order) => (
                  <div key={order.id} className={styles.listItem}>
                    <img className={styles.listThumb} src={order.cover} alt="" loading="lazy" />
                    <div className={styles.listMain}>
                      <p className={styles.listTitle}>
                        {order.number} · {order.productTitle}
                      </p>
                      <p className={styles.listSub}>
                        {order.gameTitle} · {formatOrderDate(order.createdAt)}
                      </p>
                    </div>
                    <div className={styles.listSide}>
                      <Badge tone={statusTone[order.status]}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                      <span className={styles.listPrice}>{formatPrice(order.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/admin/orders" className={styles.linkAll}>
                Все заказы →
              </Link>
            </>
          ) : (
            <p className={shared.cardBody}>Заказов пока нет</p>
          )}
        </section>

        <section className={shared.card}>
          <header className={shared.cardHead}>
            <h2 className={shared.cardTitle}>Популярные товары</h2>
          </header>
          {popular.length ? (
            <>
              <div className={styles.list}>
                {popular.map((product) => {
                  const game = games.find((g) => g.id === product.gameId);
                  return (
                    <div key={product.id} className={styles.listItem}>
                      <img
                        className={styles.listThumb}
                        src={product.image ?? game?.cover ?? ''}
                        alt=""
                      />
                      <div className={styles.listMain}>
                        <p className={styles.listTitle}>{product.title}</p>
                        <p className={styles.listSub}>{game?.title ?? '—'}</p>
                      </div>
                      <div className={styles.listSide}>
                        <span className={styles.listPrice}>{formatPrice(product.price)}</span>
                        <span className={styles.listSub}>
                          {formatNumber(product.sold)} продаж
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link to="/admin/products" className={styles.linkAll}>
                Все товары →
              </Link>
            </>
          ) : (
            <p className={shared.cardBody}>Товаров пока нет</p>
          )}
        </section>
      </div>
    </div>
  );
}