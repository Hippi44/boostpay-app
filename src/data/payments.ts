import type { PaymentMethod, Promo, SavedCard } from '@/types';

export const paymentMethods: PaymentMethod[] = [
  {
    id: 'sbp',
    title: 'СБП',
    description: 'Оплата по QR-коду через приложение банка. Без комиссии.',
    fee: 0,
    recommended: true,
  },
  {
    id: 'card',
    title: 'Банковская карта',
    description: 'Visa, Mastercard, МИР. Зачисление мгновенно.',
    fee: 0,
  },
  {
    id: 'yoomoney',
    title: 'ЮMoney',
    description: 'Кошелёк ЮMoney и привязанные к нему карты.',
    fee: 2,
  },
  {
    id: 'crypto',
    title: 'Криптовалюта',
    description: 'USDT, BTC, ETH. Курс фиксируется на 15 минут.',
    fee: 0,
  },
];

export const paymentMethodById = new Map(paymentMethods.map((m) => [m.id, m]));

/** Демо-промокоды, проверяются при оформлении заказа. */
export const promos: Promo[] = [
  { code: 'BOOST10', percent: 10, description: 'Скидка 10% на первый заказ' },
  { code: 'WELCOME15', percent: 15, description: 'Скидка 15% для новых клиентов' },
  { code: 'SUMMER5', percent: 5, description: 'Летняя скидка 5%' },
];

/** Карты демо-пользователя для раздела «Способы оплаты». */
export const demoCards: SavedCard[] = [
  {
    id: 'card-1',
    brand: 'mir',
    last4: '4827',
    expMonth: '09',
    expYear: '27',
    holder: 'ALEKSEY IVANOV',
    isDefault: true,
  },
  {
    id: 'card-2',
    brand: 'visa',
    last4: '1193',
    expMonth: '04',
    expYear: '26',
    holder: 'ALEKSEY IVANOV',
    isDefault: false,
  },
];
