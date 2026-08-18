import type { Game } from '@/types';

const cover = (slug: string) => `${import.meta.env.BASE_URL}covers/${slug}.svg`;

const game = (
  slug: string,
  title: string,
  categoryIds: string[],
  description: string,
  opts: { badge?: string; popular?: boolean } = {},
): Game => ({
  id: `game-${slug}`,
  slug,
  title,
  categoryIds,
  cover: cover(slug),
  description,
  badge: opts.badge,
  popular: opts.popular ?? false,
  isActive: true,
});

/**
 * Игры и сервисы. Обложки лежат в `public/covers/<slug>.svg` —
 * заменяются на реальный арт без изменений в коде.
 */
export const games: Game[] = [
  game(
    'tiles-survive',
    'Tiles Survive',
    ['cat-games', 'cat-currency'],
    'Мобильная головоломка-выживание. Пополняем путевые точки и внутриигровые ресурсы по ID игрока.',
    { badge: 'ХИТ', popular: true },
  ),
  game(
    'brawl-stars',
    'Brawl Stars',
    ['cat-games', 'cat-currency'],
    'Динамичные бои 3 на 3 от Supercell. Гемы, Brawl Pass и наборы бойцов.',
    { badge: 'ПОПУЛЯРНО', popular: true },
  ),
  game(
    'pubg-mobile',
    'PUBG Mobile',
    ['cat-games', 'cat-currency'],
    'Королевская битва на мобильных. Пополнение UC для покупки образов и Royale Pass.',
    { popular: true },
  ),
  game(
    'genshin-impact',
    'Genshin Impact',
    ['cat-games', 'cat-currency'],
    'Открытый мир Тейвата. Кристаллы Сотворения, Благословение полой луны и наборы.',
    { popular: true },
  ),
  game(
    'steam',
    'Steam',
    ['cat-topup', 'cat-services'],
    'Пополнение кошелька Steam по логину. Средства доступны сразу после зачисления.',
    { popular: true },
  ),
  game(
    'valorant',
    'Valorant',
    ['cat-games', 'cat-currency'],
    'Тактический шутер от Riot Games. Valorant Points для скинов и боевого пропуска.',
    { popular: true },
  ),
  game(
    'fortnite',
    'Fortnite',
    ['cat-games', 'cat-currency'],
    'В-баксы для покупки скинов, эмоций и боевого пропуска в Fortnite.',
    { badge: 'NEW', popular: true },
  ),
  game(
    'roblox',
    'Roblox',
    ['cat-games', 'cat-currency'],
    'Робуксы для покупок в любых играх платформы Roblox.',
    { popular: true },
  ),
  game(
    'playstation',
    'PlayStation',
    ['cat-subs', 'cat-topup', 'cat-giftcards'],
    'Подписка PlayStation Plus и пополнение кошелька PSN.',
    { popular: true },
  ),
  game(
    'xbox',
    'Xbox',
    ['cat-subs', 'cat-topup', 'cat-giftcards'],
    'Game Pass Ultimate, Xbox Live Gold и подарочные карты Microsoft.',
  ),
  game(
    'mobile-legends',
    'Mobile Legends',
    ['cat-games', 'cat-currency'],
    'MOBA 5 на 5. Алмазы для покупки героев и скинов по ID аккаунта.',
  ),
  game(
    'free-fire',
    'Free Fire',
    ['cat-games', 'cat-currency'],
    'Алмазы Free Fire для скинов, персонажей и Elite Pass.',
  ),
  game(
    'clash-royale',
    'Clash Royale',
    ['cat-games', 'cat-currency'],
    'Гемы и пропуск Clash Royale от Supercell.',
  ),
  game(
    'standoff-2',
    'Standoff 2',
    ['cat-games', 'cat-currency'],
    'Золото Standoff 2 для кейсов и скинов оружия.',
  ),
  game(
    'minecraft',
    'Minecraft',
    ['cat-games', 'cat-giftcards'],
    'Лицензия Minecraft и Minecoins для магазина скинов и миров.',
  ),
  game(
    'telegram',
    'Telegram',
    ['cat-subs', 'cat-services'],
    'Telegram Premium и Stars для подарков и платных функций.',
    { popular: true },
  ),
  game(
    'discord',
    'Discord',
    ['cat-subs', 'cat-services'],
    'Discord Nitro: улучшенное качество стрима, эмодзи и бусты серверов.',
  ),
  game(
    'spotify',
    'Spotify',
    ['cat-subs', 'cat-services'],
    'Подписка Spotify Premium: музыка без рекламы и офлайн-режим.',
  ),
  game(
    'netflix',
    'Netflix',
    ['cat-subs', 'cat-services'],
    'Подписка Netflix на разные тарифы и подарочные карты.',
  ),
  game(
    'chatgpt',
    'ChatGPT',
    ['cat-subs', 'cat-services'],
    'ChatGPT Plus: доступ к продвинутым моделям и повышенным лимитам.',
    { badge: 'NEW' },
  ),
  game(
    'twitch',
    'Twitch',
    ['cat-topup', 'cat-services'],
    'Биты Twitch для поддержки любимых стримеров.',
  ),
  game(
    'app-store',
    'App Store & iTunes',
    ['cat-giftcards', 'cat-topup'],
    'Подарочные карты App Store и iTunes для покупок в экосистеме Apple.',
  ),
];

export const gameById = new Map(games.map((g) => [g.id, g]));
export const gameBySlug = new Map(games.map((g) => [g.slug, g]));
