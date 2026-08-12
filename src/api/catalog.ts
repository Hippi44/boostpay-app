import { categories, categoryById, categoryBySlug } from '@/data/categories';
import { gameById, gameBySlug, games } from '@/data/games';
import { products } from '@/data/products';
import type { Category, Game, Product, ProductView } from '@/types';
import { delay } from '@/lib/storage';

/**
 * Каталог. Сейчас источник данных — статические файлы из `src/data`.
 * Функции возвращают промисы, поэтому при подключении бэкенда или админки
 * достаточно заменить тело каждой функции на fetch — UI не меняется.
 */

/** Собирает товар вместе с игрой и категориями — форма, удобная для UI. */
export const toView = (product: Product): ProductView => {
  const game = gameById.get(product.gameId);
  if (!game) throw new Error(`Игра не найдена для товара ${product.id}`);
  return {
    ...product,
    game,
    categories: game.categoryIds
      .map((id) => categoryById.get(id))
      .filter((c): c is Category => Boolean(c)),
    cover: product.image ?? game.cover,
  };
};

const views = (): ProductView[] => products.map(toView);

export const getCategories = async (): Promise<Category[]> => {
  await delay(120);
  return [...categories].sort((a, b) => a.order - b.order);
};

export const getCategoriesSync = (): Category[] =>
  [...categories].sort((a, b) => a.order - b.order);

export const getGames = async (): Promise<Game[]> => {
  await delay(120);
  return games;
};

/** Сколько товаров в категории — для подписи на карточке категории. */
export const countByCategory = (categoryId: string): number =>
  products.filter((p) => {
    const game = gameById.get(p.gameId);
    return game?.categoryIds.includes(categoryId);
  }).length;

export const getProducts = async (): Promise<ProductView[]> => {
  await delay(180);
  return views();
};

/** Популярные товары для главной — по одному лучшему предложению на игру. */
export const getPopularProducts = async (limit = 10): Promise<ProductView[]> => {
  await delay(180);
  const popularGames = games.filter((g) => g.popular);
  const result: ProductView[] = [];
  for (const game of popularGames) {
    const best = products
      .filter((p) => p.gameId === game.id)
      .sort((a, b) => b.sold - a.sold)[0];
    if (best) result.push(toView(best));
  }
  return result.sort((a, b) => b.sold - a.sold).slice(0, limit);
};

export const getProductBySlug = async (slug: string): Promise<ProductView | null> => {
  await delay(150);
  const product = products.find((p) => p.slug === slug);
  return product ? toView(product) : null;
};

export const getProductById = (id: string): ProductView | null => {
  const product = products.find((p) => p.id === id);
  return product ? toView(product) : null;
};

export const getGameBySlug = async (slug: string): Promise<Game | null> => {
  await delay(120);
  return gameBySlug.get(slug) ?? null;
};

export const getCategoryBySlug = async (slug: string): Promise<Category | null> => {
  await delay(120);
  return categoryBySlug.get(slug) ?? null;
};

/** Товары игры — для страницы товара («другие предложения»). */
export const getProductsByGame = async (gameId: string): Promise<ProductView[]> => {
  await delay(150);
  return products.filter((p) => p.gameId === gameId).map(toView).sort((a, b) => a.price - b.price);
};

export type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'new';

export interface CatalogQuery {
  categorySlug?: string;
  gameSlug?: string;
  search?: string;
  sort?: SortKey;
  minPrice?: number;
  maxPrice?: number;
}

const sortProducts = (list: ProductView[], sort: SortKey): ProductView[] => {
  const copy = [...list];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'new':
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'popular':
    default:
      return copy.sort((a, b) => b.sold - a.sold);
  }
};

/** Основной запрос каталога: фильтры + поиск + сортировка. */
export const queryCatalog = async (query: CatalogQuery = {}): Promise<ProductView[]> => {
  await delay(200);
  const { categorySlug, gameSlug, search, sort = 'popular', minPrice, maxPrice } = query;
  const category = categorySlug ? categoryBySlug.get(categorySlug) : undefined;
  const game = gameSlug ? gameBySlug.get(gameSlug) : undefined;
  const needle = search?.trim().toLowerCase();

  const filtered = views().filter((p) => {
    if (category && !p.game.categoryIds.includes(category.id)) return false;
    if (game && p.gameId !== game.id) return false;
    if (minPrice !== undefined && p.price < minPrice) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    if (needle) {
      const haystack = `${p.game.title} ${p.title} ${p.description}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  return sortProducts(filtered, sort);
};

/** Быстрый поиск для подсказок в шапке. */
export const searchSuggest = (search: string, limit = 6): ProductView[] => {
  const needle = search.trim().toLowerCase();
  if (needle.length < 2) return [];
  return views()
    .filter((p) => `${p.game.title} ${p.title}`.toLowerCase().includes(needle))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, limit);
};

/** Игры, сгруппированные по категориям — для меню «Каталог». */
export const getCatalogMenu = (): Array<{ category: Category; games: Game[] }> =>
  getCategoriesSync().map((category) => ({
    category,
    games: games.filter((g) => g.categoryIds.includes(category.id)),
  }));
