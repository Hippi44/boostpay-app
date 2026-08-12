import type { Category } from '@/types';

/**
 * Категории каталога. Поле `image` пустое — карточка рисует градиентный
 * фолбэк с иконкой. Чтобы поставить свой арт, достаточно положить файл
 * в `public/categories/` и указать путь: image: '/categories/games.png'.
 */
export const categories: Category[] = [
  {
    id: 'cat-games',
    slug: 'games',
    title: 'Игры',
    description:
      'Пополнение игровых аккаунтов и внутриигровые покупки для популярных мобильных и ПК-игр.',
    icon: 'gamepad',
    image: null,
    accent: ['#8b5cf6', '#6366f1'],
    order: 1,
  },
  {
    id: 'cat-topup',
    slug: 'topup',
    title: 'Пополнение',
    description: 'Пополнение кошельков и балансов сервисов: Steam, PlayStation, Xbox и другие.',
    icon: 'wallet',
    image: null,
    accent: ['#a855f7', '#7c3aed'],
    order: 2,
  },
  {
    id: 'cat-subs',
    slug: 'subscriptions',
    title: 'Подписки',
    description: 'Игровые и медиа-подписки: PS Plus, Game Pass, Spotify, Netflix, ChatGPT.',
    icon: 'crown',
    image: null,
    accent: ['#f59e0b', '#d97706'],
    order: 3,
  },
  {
    id: 'cat-currency',
    slug: 'currency',
    title: 'Игровая валюта',
    description: 'В-баксы, UC, кристаллы, робуксы и другая внутриигровая валюта по выгодному курсу.',
    icon: 'coins',
    image: null,
    accent: ['#fbbf24', '#f59e0b'],
    order: 4,
  },
  {
    id: 'cat-giftcards',
    slug: 'gift-cards',
    title: 'Подарочные карты',
    description: 'Подарочные карты и цифровые сертификаты магазинов и сервисов.',
    icon: 'gift',
    image: null,
    accent: ['#ec4899', '#db2777'],
    order: 5,
  },
  {
    id: 'cat-services',
    slug: 'services',
    title: 'Другие сервисы',
    description: 'ИИ-сервисы, VPN, ускорители соединения, стриминг и прочие цифровые товары.',
    icon: 'zap',
    image: null,
    accent: ['#8b5cf6', '#c084fc'],
    order: 6,
  },
];

export const categoryById = new Map(categories.map((c) => [c.id, c]));
export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
