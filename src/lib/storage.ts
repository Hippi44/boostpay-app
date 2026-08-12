/**
 * Обёртка над localStorage: безопасно работает при отключённом хранилище
 * (приватный режим, отказ в доступе) и разбирает JSON.
 */

const PREFIX = 'boostpay:';

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* хранилище недоступно — работаем только в памяти */
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* игнорируем */
    }
  },
};

export const STORAGE_KEYS = {
  users: 'users',
  session: 'session',
  orders: 'orders',
  favorites: 'favorites',
  cards: 'cards',
  catalog: 'catalog',
  recent: 'recent-searches',
} as const;

/** Простой генератор id — заменяется на серверный при подключении бэкенда. */
let counter = 0;
export const uid = (prefix = 'id'): string => {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36)}${Math.floor(
    Math.random() * 1e6,
  ).toString(36)}`;
};

/** Номер заказа вида BP-284913 */
export const orderNumber = (): string => `BP-${Math.floor(100000 + Math.random() * 900000)}`;

/** Имитация сетевой задержки, чтобы UI-состояния загрузки были честными. */
export const delay = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
