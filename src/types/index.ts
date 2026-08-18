/* ==========================================================================
   Доменные типы boostpay
   Структура рассчитана на подключение реального бэкенда и админки:
   Category → Game → Product → Order
   ========================================================================== */

export type IconName =
  | 'gamepad'
  | 'wallet'
  | 'crown'
  | 'coins'
  | 'gift'
  | 'zap'
  | 'monitor'
  | 'globe';

export interface Category {
  id: string;
  slug: string;
  title: string;
  /** Короткое описание для страницы категории */
  description: string;
  icon: IconName;
  /** Путь к изображению карточки. Пусто → рисуется градиентный фолбэк с иконкой. */
  image: string | null;
  /** Пара цветов для градиента-фолбэка */
  accent: [string, string];
  /** Порядок вывода в каталоге */
  order: number;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  categoryIds: string[];
  /** Обложка (SVG/PNG). Заменяется на реальный арт без правок кода. */
  cover: string;
  description: string;
  /** Плашка на обложке: «ХИТ», «ПОПУЛЯРНО», «NEW» */
  badge?: string;
  popular: boolean;
  /** Отключённая игра скрыта из публичного каталога вместе со своими товарами. */
  isActive: boolean;
}

/** Поле, которое покупатель заполняет при оплате (ID игрока, email, логин). */
export interface PurchaseField {
  name: string;
  label: string;
  placeholder: string;
  type: 'text' | 'email' | 'tel';
  hint?: string;
  required: boolean;
}

export interface Product {
  id: string;
  slug: string;
  gameId: string;
  /** Название товара: «10 000 путевых точек» */
  title: string;
  description: string;
  price: number;
  /** Цена до скидки — для зачёркивания */
  oldPrice?: number;
  /** Своё изображение товара; если пусто — берётся обложка игры */
  image: string | null;
  badge?: string;
  /** Время выдачи: «1–3 минуты» */
  deliveryTime: string;
  /** Продано штук — соцдоказательство */
  sold: number;
  inStock: boolean;
  /** Поля для оформления; если пусто — берутся поля игры по умолчанию */
  fields: PurchaseField[];
  /**
   * Товар с суммой на выбор (пополнение кошелька). Цена равна выбранной сумме,
   * в карточке выводится «от {min} ₽».
   */
  variablePrice?: { min: number; max: number; presets: number[] };
  createdAt: string;
  /** Отключённый товар скрыт из публичного каталога. */
  isActive: boolean;
}

/** Товар вместе с раскрытой игрой и категориями — то, что рисует UI. */
export interface ProductView extends Product {
  game: Game;
  categories: Category[];
  cover: string;
}

export type OrderStatus = 'completed' | 'processing' | 'cancelled';

export interface Order {
  id: string;
  /** Человекочитаемый номер: BP-284913 */
  number: string;
  userId: string;
  productId: string;
  /** Снимок данных товара на момент покупки */
  gameTitle: string;
  productTitle: string;
  cover: string;
  price: number;
  quantity: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: PaymentMethodId;
  /** Заполненные поля покупателя */
  fields: Record<string, string>;
  /** Выданный код/ключ — показывается в выполненном заказе */
  deliveryCode?: string;
  promoCode?: string;
  discount?: number;
}

export type PaymentMethodId = 'sbp' | 'card' | 'yoomoney' | 'crypto';

export interface PaymentMethod {
  id: PaymentMethodId;
  title: string;
  description: string;
  /** Комиссия в процентах */
  fee: number;
  recommended?: boolean;
}

/** Сохранённая карта в разделе «Способы оплаты» */
export interface SavedCard {
  id: string;
  brand: 'visa' | 'mastercard' | 'mir';
  last4: string;
  expMonth: string;
  expYear: string;
  holder: string;
  isDefault: boolean;
}

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  /** Публичный ID из макета: 568293 */
  publicId: string;
  name: string;
  email: string;
  phone: string;
  telegram: string;
  avatar: string | null;
  createdAt: string;
  role: UserRole;
}

export interface Review {
  id: string;
  author: string;
  avatar: string | null;
  rating: number;
  text: string;
  date: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/** Промокод — проверяется при оплате */
export interface Promo {
  code: string;
  /** Скидка в процентах */
  percent: number;
  description: string;
}
