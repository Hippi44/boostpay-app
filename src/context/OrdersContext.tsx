import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Order } from '@/types';
import {
  createOrder as apiCreateOrder,
  getOrderStats,
  getOrders,
  type CreateOrderInput,
} from '@/api/orders';
import { useAuth } from './AuthContext';

type NewOrder = Omit<CreateOrderInput, 'userId'>;

interface OrdersContextValue {
  orders: Order[];
  loading: boolean;
  stats: ReturnType<typeof getOrderStats>;
  createOrder: (input: NewOrder) => Promise<Order>;
  refresh: () => Promise<void>;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    setLoading(true);
    try {
      setOrders(await getOrders(user.id));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createOrder = useCallback(
    async (input: NewOrder) => {
      if (!user) throw new Error('Требуется авторизация');
      const order = await apiCreateOrder({ ...input, userId: user.id });
      setOrders((list) => [order, ...list]);
      return order;
    },
    [user],
  );

  const value = useMemo<OrdersContextValue>(
    () => ({ orders, loading, stats: getOrderStats(orders), createOrder, refresh }),
    [orders, loading, createOrder, refresh],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export const useOrders = (): OrdersContextValue => {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders должен использоваться внутри OrdersProvider');
  return ctx;
};
