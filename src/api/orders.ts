import type { Order, OrderStatus, PaymentMethodId, ProductView } from '@/types';
import { STORAGE_KEYS, delay, orderNumber, storage, uid } from '@/lib/storage';
import { getProductById } from './catalog';
import { normalizeAssetUrl } from './catalogStore';

/**
 * Заказы. Хранятся в localStorage, у каждого заказа снимок данных товара —
 * так история остаётся корректной, даже если товар изменили или убрали.
 */

/** Чинит устаревшие пути обложек (без base-префикса) у старых заказов. */
const readAll = (): Order[] =>
  storage
    .get<Order[]>(STORAGE_KEYS.orders, [])
    .map((order) => ({ ...order, cover: normalizeAssetUrl(order.cover) ?? order.cover }));
const writeAll = (orders: Order[]) => storage.set(STORAGE_KEYS.orders, orders);

const deliveryCode = () =>
  Array.from({ length: 4 }, () =>
    Math.random().toString(36).slice(2, 6).toUpperCase(),
  ).join('-');

/** Заказы демо-аккаунта — повторяют историю из макета lk.png. */
const demoOrders = (): Order[] => {
  const rows: Array<[string, string, OrderStatus, string, number, PaymentMethodId]> = [
    ['prod-tiles-survive-10000', '2026-08-10T14:32:00', 'completed', 'BP-284913', 3300, 'sbp'],
    ['prod-pubg-60uc', '2026-08-08T19:45:00', 'completed', 'BP-271044', 120, 'card'],
    ['prod-steam-wallet', '2026-08-07T21:16:00', 'completed', 'BP-266870', 500, 'sbp'],
    ['prod-brawl-stars-360', '2026-08-05T17:08:00', 'completed', 'BP-259318', 990, 'yoomoney'],
    ['prod-ps-plus-12', '2026-08-03T11:26:00', 'processing', 'BP-247502', 4199, 'card'],
    ['prod-valorant-5150', '2026-07-30T16:20:00', 'cancelled', 'BP-233961', 4750, 'crypto'],
  ];

  return rows.flatMap(([productId, date, status, number, price, paymentMethod]) => {
    const product = getProductById(productId);
    if (!product) return [];
    const order: Order = {
      id: `order-${number}`,
      number,
      userId: 'user-demo',
      productId,
      gameTitle: product.game.title,
      productTitle: product.title,
      cover: product.cover,
      price,
      quantity: 1,
      total: price,
      status,
      createdAt: new Date(date).toISOString(),
      paymentMethod,
      fields: { playerId: '5219847361', email: 'demo@boostpay.store' },
      deliveryCode: status === 'completed' ? deliveryCode() : undefined,
    };
    return [order];
  });
};

/** Наполняет историю демо-аккаунта при первом запуске. */
export const seedOrders = (): void => {
  const orders = readAll();
  if (!orders.some((o) => o.userId === 'user-demo')) {
    writeAll([...demoOrders(), ...orders]);
  }
};

export const getOrders = async (userId: string): Promise<Order[]> => {
  await delay(300);
  return readAll()
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

/* --- Admin: заказы --------------------------------------------------------- */

/** Все заказы — только для админки. Обычный пользователь видит только свои. */
export const getAllOrders = async (): Promise<Order[]> => {
  await delay(250);
  return [...readAll()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const getOrderByIdAdmin = async (orderId: string): Promise<Order | null> => {
  await delay(150);
  return readAll().find((o) => o.id === orderId) ?? null;
};

/** Смена статуса заказа из админки; сохраняется в localStorage. */
export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus,
): Promise<Order> => {
  await delay(200);
  const orders = readAll();
  const index = orders.findIndex((o) => o.id === orderId);
  if (index === -1) throw new Error('Заказ не найден');
  const updated: Order = { ...orders[index], status };
  orders[index] = updated;
  writeAll(orders);
  return updated;
};

export const getOrder = async (userId: string, orderId: string): Promise<Order | null> => {
  await delay(200);
  return readAll().find((o) => o.id === orderId && o.userId === userId) ?? null;
};

export interface CreateOrderInput {
  userId: string;
  product: ProductView;
  quantity: number;
  unitPrice: number;
  paymentMethod: PaymentMethodId;
  fields: Record<string, string>;
  promoCode?: string;
  discount?: number;
}

/**
 * Создаёт заказ после успешной оплаты. Возвращает заказ уже со статусом:
 * подписки уходят «в обработку», остальное фиксируется как успешная сделка.
 */
export const createOrder = async (input: CreateOrderInput): Promise<Order> => {
  await delay(900);
  const { product, quantity, unitPrice, discount = 0 } = input;
  const subtotal = unitPrice * quantity;
  const total = Math.max(0, Math.round(subtotal - discount));
  const needsManualCheck = product.deliveryTime.includes('30');

  const order: Order = {
    id: uid('order'),
    number: orderNumber(),
    userId: input.userId,
    productId: product.id,
    gameTitle: product.game.title,
    productTitle: product.title,
    cover: product.cover,
    price: unitPrice,
    quantity,
    total,
    status: needsManualCheck ? 'processing' : 'completed',
    createdAt: new Date().toISOString(),
    paymentMethod: input.paymentMethod,
    fields: input.fields,
    deliveryCode: needsManualCheck ? undefined : deliveryCode(),
    promoCode: input.promoCode,
    discount: discount || undefined,
  };

  writeAll([order, ...readAll()]);
  return order;
};

/** Статистика для шапки кабинета. */
export const getOrderStats = (orders: Order[]) => ({
  total: orders.length,
  completed: orders.filter((o) => o.status === 'completed').length,
  processing: orders.filter((o) => o.status === 'processing').length,
  cancelled: orders.filter((o) => o.status === 'cancelled').length,
});

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  completed: 'Выполнен',
  processing: 'В обработке',
  cancelled: 'Отменен',
};
