import { promos } from '@/data/payments';
import type { PaymentMethodId, Promo, SavedCard } from '@/types';
import { STORAGE_KEYS, delay, storage, uid } from '@/lib/storage';
import { demoCards } from '@/data/payments';

/** Проверка промокода при оформлении заказа. */
export const applyPromo = async (code: string): Promise<Promo> => {
  await delay(500);
  const found = promos.find((p) => p.code.toLowerCase() === code.trim().toLowerCase());
  if (!found) throw new Error('Промокод не найден или истёк');
  return found;
};

export interface PayInput {
  method: PaymentMethodId;
  amount: number;
}

/**
 * Имитация платёжного шлюза. Реальная интеграция подключается здесь:
 * создание платежа → редирект/виджет → вебхук о зачислении.
 */
export const pay = async ({ method, amount }: PayInput): Promise<{ transactionId: string }> => {
  await delay(method === 'crypto' ? 1600 : 1200);
  if (amount <= 0) throw new Error('Некорректная сумма платежа');
  return { transactionId: uid('tx') };
};

/** Комиссия способа оплаты в рублях. */
export const feeFor = (fee: number, amount: number): number => Math.round((amount * fee) / 100);

// --- Сохранённые карты ------------------------------------------------------

const readCards = (userId: string): SavedCard[] =>
  storage.get<Record<string, SavedCard[]>>(STORAGE_KEYS.cards, {})[userId] ?? [];

const writeCards = (userId: string, cards: SavedCard[]) => {
  const all = storage.get<Record<string, SavedCard[]>>(STORAGE_KEYS.cards, {});
  storage.set(STORAGE_KEYS.cards, { ...all, [userId]: cards });
};

export const seedCards = (): void => {
  const all = storage.get<Record<string, SavedCard[]>>(STORAGE_KEYS.cards, {});
  if (!all['user-demo']) writeCards('user-demo', demoCards);
};

export const getCards = async (userId: string): Promise<SavedCard[]> => {
  await delay(250);
  return readCards(userId);
};

const brandFromNumber = (digits: string): SavedCard['brand'] => {
  if (digits.startsWith('4')) return 'visa';
  if (digits.startsWith('2')) return 'mir';
  return 'mastercard';
};

export const addCard = async (
  userId: string,
  input: { number: string; expiry: string; holder: string },
): Promise<SavedCard> => {
  await delay(600);
  const digits = input.number.replace(/\D/g, '');
  if (digits.length !== 16) throw new Error('Номер карты должен содержать 16 цифр');

  const [expMonth, expYear] = input.expiry.split('/');
  if (!expMonth || !expYear || Number(expMonth) < 1 || Number(expMonth) > 12) {
    throw new Error('Укажите срок действия в формате ММ/ГГ');
  }
  if (!input.holder.trim()) throw new Error('Укажите имя владельца карты');

  const cards = readCards(userId);
  const card: SavedCard = {
    id: uid('card'),
    brand: brandFromNumber(digits),
    last4: digits.slice(-4),
    expMonth,
    expYear,
    holder: input.holder.trim().toUpperCase(),
    isDefault: cards.length === 0,
  };
  writeCards(userId, [...cards, card]);
  return card;
};

export const removeCard = async (userId: string, cardId: string): Promise<SavedCard[]> => {
  await delay(300);
  const rest = readCards(userId).filter((c) => c.id !== cardId);
  if (rest.length && !rest.some((c) => c.isDefault)) rest[0].isDefault = true;
  writeCards(userId, rest);
  return rest;
};

export const setDefaultCard = async (userId: string, cardId: string): Promise<SavedCard[]> => {
  await delay(250);
  const cards = readCards(userId).map((c) => ({ ...c, isDefault: c.id === cardId }));
  writeCards(userId, cards);
  return cards;
};
