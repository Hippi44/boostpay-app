import type { Category, Game, Product, ProductView } from '@/types';
import { delay } from '@/lib/storage';
import {
  getCategories as storeGetCategories,
  getCategoryById,
  getCategoryBySlug as storeGetCategoryBySlug,
  getGameById,
  getGameBySlug as storeGetGameBySlug,
  getGames as storeGetGames,
  getProducts as storeGetProducts,
} from './catalogStore';

/**
 * Каталог для публичного магазина. Источник данных — localStorage
 * (`catalogStore`), куда при первом запуске попадают статические seed-данные.
 * Все выборки отдают только активные игры и товары.
 */

/** Собирает товар вместе с игрой и категориями — форма, удобная для UI. */
export const toView = (product: Product): ProductView => {
  const game = getGameById(product.gameId);
  if (!game) throw new Error(`Игра не найдена для товара ${product.id}`);
  return {
    ...product,
    game,
    categories: game.categoryIds
      .map((id) => getCategoryById(id))
      .filter((c): c is Category => Boolean(c)),
    cover: product.image ?? game.cover,
  };
};

const activeProducts = (): Product[] => storeGetProducts().filter((p) => p.isActive);

const views = (): ProductView[] =>
  activeProducts()
    .map(toView)
    .filter((v) => v.game.isActive);

export const getCategories = async (): Promise<Category[]> => {
  await delay(120);
  return [...storeGetCategories()].sort((a, b) => a.order - b.order);
};

export const getCategoriesSync = (): Category[] =>
  [...storeGetCategories()].sort((a, b) => a.order - b.order);

export const getGames = async (): Promise<Game[]> => {
  await delay(120);
  return storeGetGames().filter((g) => g.isActive);
};

/** Сколько активных товаров в категории — для подписи на карточке категории. */
export const countByCategory = (categoryId: string): number =>
  views().filter((p) => p.game.categoryIds.includes(categoryId)).length;

export const getProducts = async (): Promise<ProductView[]> => {
  await delay(180);
  return views();
};

/** Популярные товары для главной — по одному лучшему предложению на игру. */
export const getPopularProducts = async (limit = 10): Promise<ProductView[]> => {
  await delay(180);
  const popularGames = storeGetGames().filter((g) => g.popular && g.isActive);
  const result: ProductView[] = [];
  for (const game of popularGames) {
    const best = activeProducts()
      .filter((p) => p.gameId === game.id)
      .sort((a, b) => b.sold - a.sold)[0];
    if (best) result.push(toView(best));
  }
  return result.sort((a, b) => b.sold - a.sold).slice(0, limit);
};

export const getProductBySlug = async (slug: string): Promise<ProductView | null> => {
  await delay(150);
  const product = activeProducts().find((p) => p.slug === slug);
  if (!product) return null;
  const view = toView(product);
  return view.game.isActive ? view : null;
};

/** Полный товар (включая отключённые) — для истории заказов и избранного. */
export const getProductById = (id: string): ProductView | null => {
  const product = storeGetProducts().find((p) => p.id === id);
  return product ? toView(product) : null;
};

/** Активные игры категории — для страницы раздела («сначала выбираешь игру»). */
export const getGamesByCategorySync = (categorySlug: string): Game[] => {
  const category = storeGetCategoryBySlug(categorySlug);
  if (!category) return [];
  return storeGetGames().filter((g) => g.isActive && g.categoryIds.includes(category.id));
};

/** Все активные игры всех категорий — для страницы «Все категории». */
export const getAllGamesSync = (): Game[] => storeGetGames().filter((g) => g.isActive);

/** Сколько активных товаров у игры — подпись на карточке игры. */
export const countByGame = (gameId: string): number =>
  activeProducts().filter((p) => p.gameId === gameId).length;

/** Минимальная цена активных товаров игры — «от X ₽» на карточке игры. */
export const minPriceByGame = (gameId: string): number | null => {
  const prices = activeProducts()
    .filter((p) => p.gameId === gameId)
    .map((p) => p.variablePrice?.min ?? p.price);
  return prices.length ? Math.min(...prices) : null;
};

export const getGameBySlug = async (slug: string): Promise<Game | null> => {
  await delay(120);
  const game = getGameBySlugSync(slug);
  return game?.isActive ? game : null;
};

export const getCategoryBySlug = async (slug: string): Promise<Category | null> => {
  await delay(120);
  return getCategoryBySlugSync(slug);
};

/** Синхронные lookup-функции для страниц магазина (заголовки, меню). */
export const getGameBySlugSync = (slug: string): Game | null => {
  const game = storeGetGameBySlug(slug);
  return game?.isActive ? game : null;
};

export const getCategoryBySlugSync = (slug: string): Category | null =>
  storeGetCategoryBySlug(slug);

/** Товары игры — для страницы товара («другие предложения»). */
export const getProductsByGame = async (gameId: string): Promise<ProductView[]> => {
  await delay(150);
  const game = getGameById(gameId);
  if (!game || !game.isActive) return [];
  return activeProducts()
    .filter((p) => p.gameId === gameId)
    .map(toView)
    .sort((a, b) => a.price - b.price);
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
  const category = categorySlug ? storeGetCategoryBySlug(categorySlug) : undefined;
  const game = gameSlug ? storeGetGameBySlug(gameSlug) : undefined;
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
    games: storeGetGames()
      .filter((g) => g.isActive && g.categoryIds.includes(category.id)),
  }));