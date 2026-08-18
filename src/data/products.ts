import type { Product, PurchaseField } from '@/types';
import { codeFields, gameServerFields, gameTopUpFields, serviceFields } from './fields';

interface Opts {
  oldPrice?: number;
  badge?: string;
  sold?: number;
  delivery?: string;
  fields?: PurchaseField[];
  variablePrice?: Product['variablePrice'];
  description?: string;
}

let seq = 0;

const p = (gameSlug: string, slug: string, title: string, price: number, o: Opts = {}): Product => {
  seq += 1;
  return {
    id: `prod-${slug}`,
    slug,
    gameId: `game-${gameSlug}`,
    title,
    description:
      o.description ??
      `${title} — быстрое и безопасное пополнение. Заказ обрабатывается автоматически сразу после оплаты.`,
    price,
    oldPrice: o.oldPrice,
    image: null,
    badge: o.badge,
    deliveryTime: o.delivery ?? '1–5 минут',
    sold: o.sold ?? 100 + ((seq * 137) % 900),
    inStock: true,
    fields: o.fields ?? gameTopUpFields,
    variablePrice: o.variablePrice,
    createdAt: `2026-0${(seq % 7) + 1}-1${seq % 10}T10:00:00.000Z`,
    isActive: true,
  };
};

export const products: Product[] = [
  // --- Tiles Survive -------------------------------------------------------
  p('tiles-survive', 'tiles-survive-10000', '10 000 путевых точек', 3300, {
    oldPrice: 3900,
    badge: 'ХИТ',
    sold: 1284,
    description:
      '10 000 путевых точек для Tiles Survive. Точки зачисляются на аккаунт по ID игрока и позволяют открывать новые уровни, ускорять постройки и получать редкие ресурсы.',
  }),
  p('tiles-survive', 'tiles-survive-5000', '5 000 путевых точек', 1750, { oldPrice: 1990 }),
  p('tiles-survive', 'tiles-survive-2000', '2 000 путевых точек', 750),
  p('tiles-survive', 'tiles-survive-500', '500 путевых точек', 200),

  // --- Brawl Stars ---------------------------------------------------------
  p('brawl-stars', 'brawl-stars-360', '360 кристаллов', 990, {
    badge: 'ПОПУЛЯРНО',
    sold: 2140,
    description:
      '360 кристаллов Brawl Stars. Кристаллы используются для покупки скинов, наборов бойцов и Brawl Pass.',
  }),
  p('brawl-stars', 'brawl-stars-950', '950 кристаллов', 2450, { oldPrice: 2790 }),
  p('brawl-stars', 'brawl-stars-2000', '2 000 кристаллов', 4900),
  p('brawl-stars', 'brawl-stars-pass', 'Brawl Pass', 590),

  // --- PUBG Mobile ---------------------------------------------------------
  p('pubg-mobile', 'pubg-60uc', '60 UC', 120, {
    sold: 3420,
    description:
      '60 Unknown Cash для PUBG Mobile. UC нужны для покупки образов, ящиков и Royale Pass.',
  }),
  p('pubg-mobile', 'pubg-325uc', '325 UC', 590),
  p('pubg-mobile', 'pubg-660uc', '660 UC', 1150, { oldPrice: 1290 }),
  p('pubg-mobile', 'pubg-1800uc', '1 800 UC', 2990),
  p('pubg-mobile', 'pubg-3850uc', '3 850 UC', 5990, { oldPrice: 6500 }),

  // --- Genshin Impact ------------------------------------------------------
  p('genshin-impact', 'genshin-6480', '6 480 кристаллов', 4990, {
    sold: 890,
    fields: gameServerFields,
    description:
      '6 480 Кристаллов Сотворения для Genshin Impact. Зачисление по UID и серверу, указанным при оформлении.',
  }),
  p('genshin-impact', 'genshin-3280', '3 280 кристаллов', 2590, { fields: gameServerFields }),
  p('genshin-impact', 'genshin-1090', '1 090 кристаллов', 890, { fields: gameServerFields }),
  p('genshin-impact', 'genshin-330', '330 кристаллов', 290, { fields: gameServerFields }),
  p('genshin-impact', 'genshin-welkin', 'Благословение полой луны', 490, {
    fields: gameServerFields,
  }),

  // --- Steam ---------------------------------------------------------------
  p('steam', 'steam-wallet', 'Пополнение кошелька', 100, {
    sold: 5310,
    delivery: '1–10 минут',
    fields: serviceFields,
    variablePrice: { min: 100, max: 15000, presets: [500, 1000, 2500, 5000] },
    description:
      'Пополнение кошелька Steam на любую сумму от 100 ₽. Средства зачисляются на баланс аккаунта и доступны для покупки игр, внутриигровых предметов и подарков.',
  }),
  p('steam', 'steam-gift-1000', 'Steam подарочный сертификат', 1090, { fields: codeFields }),

  // --- Valorant ------------------------------------------------------------
  p('valorant', 'valorant-5150', '5 150 VP', 4750, {
    sold: 640,
    fields: serviceFields,
    description: '5 150 Valorant Points для покупки скинов оружия и боевого пропуска.',
  }),
  p('valorant', 'valorant-2050', '2 050 VP', 1750, { fields: serviceFields }),
  p('valorant', 'valorant-1000', '1 000 VP', 890, { fields: serviceFields }),

  // --- Fortnite ------------------------------------------------------------
  p('fortnite', 'fortnite-1000', '1 000 В-баксов', 690, {
    badge: 'NEW',
    sold: 1520,
    description: '1 000 В-баксов для покупки скинов, эмоций и боевого пропуска в Fortnite.',
  }),
  p('fortnite', 'fortnite-2800', '2 800 В-баксов', 1790, { oldPrice: 1990 }),
  p('fortnite', 'fortnite-5000', '5 000 В-баксов', 2990),
  p('fortnite', 'fortnite-13500', '13 500 В-баксов', 6990),

  // --- Roblox --------------------------------------------------------------
  p('roblox', 'roblox-400', '400 робуксов', 450, { fields: serviceFields, sold: 1830 }),
  p('roblox', 'roblox-800', '800 робуксов', 890, { fields: serviceFields }),
  p('roblox', 'roblox-1700', '1 700 робуксов', 1690, { fields: serviceFields }),
  p('roblox', 'roblox-4500', '4 500 робуксов', 3990, { fields: serviceFields, oldPrice: 4490 }),

  // --- PlayStation ---------------------------------------------------------
  p('playstation', 'ps-plus-12', '12 месяцев', 4199, {
    sold: 720,
    delivery: '5–15 минут',
    fields: codeFields,
    description:
      'PlayStation Plus Essential на 12 месяцев: онлайн-игра, ежемесячные игры и облачные сохранения. Код активации приходит на почту и в личный кабинет.',
  }),
  p('playstation', 'ps-plus-extra-12', 'Extra, 12 месяцев', 6499, { fields: codeFields }),
  p('playstation', 'psn-wallet', 'Пополнение кошелька PSN', 500, {
    fields: serviceFields,
    variablePrice: { min: 500, max: 15000, presets: [1000, 2500, 5000] },
  }),

  // --- Xbox ----------------------------------------------------------------
  p('xbox', 'xbox-gp-1', 'Game Pass Ultimate, 1 месяц', 990, { fields: codeFields }),
  p('xbox', 'xbox-gp-3', 'Game Pass Ultimate, 3 месяца', 2490, {
    fields: codeFields,
    oldPrice: 2970,
  }),
  p('xbox', 'xbox-gift-1000', 'Подарочная карта 1 000 ₽', 1150, { fields: codeFields }),

  // --- Mobile Legends ------------------------------------------------------
  p('mobile-legends', 'ml-706', '706 алмазов', 990, { sold: 430 }),
  p('mobile-legends', 'ml-355', '355 алмазов', 520),
  p('mobile-legends', 'ml-172', '172 алмаза', 260),

  // --- Free Fire -----------------------------------------------------------
  p('free-fire', 'ff-1080', '1 080 алмазов', 990),
  p('free-fire', 'ff-520', '520 алмазов', 490),
  p('free-fire', 'ff-elite-pass', 'Elite Pass', 450),

  // --- Clash Royale --------------------------------------------------------
  p('clash-royale', 'cr-1200', '1 200 гемов', 1490),
  p('clash-royale', 'cr-500', '500 гемов', 690),

  // --- Standoff 2 ----------------------------------------------------------
  p('standoff-2', 'so2-5000', '5 000 золота', 1290, { fields: serviceFields }),
  p('standoff-2', 'so2-1500', '1 500 золота', 450, { fields: serviceFields }),

  // --- Minecraft -----------------------------------------------------------
  p('minecraft', 'minecraft-java', 'Лицензия Java + Bedrock', 2790, {
    fields: codeFields,
    delivery: '5–20 минут',
  }),
  p('minecraft', 'minecraft-coins-1720', '1 720 Minecoins', 890, { fields: codeFields }),

  // --- Telegram ------------------------------------------------------------
  p('telegram', 'tg-premium-3', 'Premium, 3 месяца', 1290, {
    sold: 2210,
    delivery: '1–3 минуты',
    fields: [
      {
        name: 'username',
        label: 'Username в Telegram',
        placeholder: '@username',
        type: 'text',
        hint: 'Профиль должен быть открыт для подарков',
        required: true,
      },
    ],
    description:
      'Telegram Premium на 3 месяца: увеличенные лимиты, эксклюзивные стикеры и реакции, отсутствие рекламы. Подписка выдаётся подарком на указанный username.',
  }),
  p('telegram', 'tg-premium-12', 'Premium, 12 месяцев', 3990, {
    oldPrice: 4590,
    fields: [
      {
        name: 'username',
        label: 'Username в Telegram',
        placeholder: '@username',
        type: 'text',
        required: true,
      },
    ],
  }),
  p('telegram', 'tg-stars-500', '500 Stars', 890, {
    fields: [
      {
        name: 'username',
        label: 'Username в Telegram',
        placeholder: '@username',
        type: 'text',
        required: true,
      },
    ],
  }),

  // --- Discord -------------------------------------------------------------
  p('discord', 'discord-nitro-1', 'Nitro, 1 месяц', 690, { fields: serviceFields }),
  p('discord', 'discord-nitro-12', 'Nitro, 12 месяцев', 6490, {
    fields: serviceFields,
    oldPrice: 7290,
  }),

  // --- Spotify -------------------------------------------------------------
  p('spotify', 'spotify-3', 'Premium, 3 месяца', 1190, { fields: serviceFields }),
  p('spotify', 'spotify-12', 'Premium, 12 месяцев', 3990, { fields: serviceFields }),

  // --- Netflix -------------------------------------------------------------
  p('netflix', 'netflix-standard', 'Standard, 1 месяц', 1290, { fields: codeFields }),
  p('netflix', 'netflix-premium', 'Premium, 1 месяц', 1890, { fields: codeFields }),

  // --- ChatGPT -------------------------------------------------------------
  p('chatgpt', 'chatgpt-plus', 'Plus, 1 месяц', 2490, {
    badge: 'NEW',
    delivery: '10–30 минут',
    fields: serviceFields,
    description:
      'ChatGPT Plus на 1 месяц: доступ к продвинутым моделям, приоритетная скорость ответа и повышенные лимиты.',
  }),

  // --- Twitch --------------------------------------------------------------
  p('twitch', 'twitch-bits-1000', '1 000 битов', 890, { fields: serviceFields }),

  // --- App Store & iTunes --------------------------------------------------
  p('app-store', 'appstore-1000', 'Подарочная карта 1 000 ₽', 1190, { fields: codeFields }),
  p('app-store', 'appstore-2500', 'Подарочная карта 2 500 ₽', 2790, { fields: codeFields }),
];
