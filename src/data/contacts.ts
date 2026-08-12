/**
 * Единственное место с контактами и реквизитами магазина.
 * Меняешь значения здесь — они подхватываются в футере, на странице поддержки
 * и в текстах FAQ. По коду больше ничего править не нужно.
 */
export const contacts = {
  brand: 'boostpay',
  /** Домен без протокола — используется в текстах и ссылках */
  domain: 'boostpay.store',
  email: 'support@boostpay.store',
  /** Ник в Telegram вместе с собакой */
  telegram: '@boostpay_support',
  telegramUrl: 'https://t.me/boostpay_support',
  telegramChannel: 'https://t.me/boostpay_shop',
  vk: 'https://vk.com/boostpay',
  discord: 'https://discord.gg/boostpay',
  /** Режим работы поддержки */
  hours: 'Ежедневно, 24/7',
  replyTime: 'Отвечаем за 2–5 минут',
  /** Год запуска — от него считается строка копирайта */
  since: 2026,
} as const;

/** «© 2026 boostpay» или «© 2026–2028 boostpay», когда пройдёт время. */
export const copyrightYears = (): string => {
  const now = new Date().getFullYear();
  return now > contacts.since ? `${contacts.since}–${now}` : String(contacts.since);
};
