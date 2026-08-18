import type { Category, Game, Product } from '@/types';
import { categories as seedCategories } from '@/data/categories';
import { games as seedGames } from '@/data/games';
import { products as seedProducts } from '@/data/products';
import { STORAGE_KEYS, storage, uid } from '@/lib/storage';

/**
 * Слой хранения каталога в localStorage.
 *
 * STATIC SEED DATA → localStorage → catalog API → storefront + admin
 *
 * При первом запуске каталог копируется из `src/data/*` в localStorage
 * (с флагом isActive), дальше и магазин, и админка читают только оттуда.
 * Если каталог уже есть — он не перезаписывается.
 */

export interface CatalogData {
  categories: Category[];
  games: Game[];
  products: Product[];
}

const seed = (): CatalogData => ({
  categories: seedCategories.map((c) => ({ ...c })),
  games: seedGames.map((g) => ({ ...g, isActive: true })),
  products: seedProducts.map((p) => ({ ...p, isActive: true })),
});

/**
 * Чинит устаревшие пути обложек из старого localStorage: до перехода на
 * subpath-base (GitHub Pages) пути хранились без префикса BASE_URL.
 * Внешние URL и data-URI не трогаем.
 */
export const normalizeAssetUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (/^(https?:|data:)/i.test(url)) return url;
  const base = import.meta.env.BASE_URL;
  const clean = url.replace(/^\.?\//, '');
  if (clean.startsWith(base.replace(/^\//, ''))) return url;
  return `${base}${clean}`;
};

/** Нормализует данные из localStorage на случай старых версий без isActive и без base в путях. */
const normalize = (data: CatalogData): CatalogData => ({
  categories: data.categories.map((c) => ({ ...c })),
  games: data.games.map((g) => ({
    ...g,
    cover: normalizeAssetUrl(g.cover) ?? g.cover,
    isActive: g.isActive ?? true,
  })),
  products: data.products.map((p) => ({
    ...p,
    image: normalizeAssetUrl(p.image),
    isActive: p.isActive ?? true,
  })),
});

/** Каталог из localStorage; если его ещё нет — сеет и сохраняет. */
export const getCatalogData = (): CatalogData => {
  const stored = storage.get<CatalogData | null>(STORAGE_KEYS.catalog, null);
  if (stored) return normalize(stored);
  const initial = seed();
  storage.set(STORAGE_KEYS.catalog, initial);
  return initial;
};

export const saveCatalogData = (data: CatalogData): void => {
  storage.set(STORAGE_KEYS.catalog, data);
};

/** Явный seed — вызывается при старте приложения, чтобы магазин сразу читал localStorage. */
export const seedCatalog = (): void => {
  getCatalogData();
};

/* --- Синхронные выборки -------------------------------------------------- */

export const getCategories = (): Category[] => getCatalogData().categories;

export const getGames = (): Game[] => getCatalogData().games;

export const getProducts = (): Product[] => getCatalogData().products;

export const getGameById = (id: string): Game | null =>
  getCatalogData().games.find((g) => g.id === id) ?? null;

export const getGameBySlug = (slug: string): Game | null =>
  getCatalogData().games.find((g) => g.slug === slug) ?? null;

export const getCategoryById = (id: string): Category | null =>
  getCatalogData().categories.find((c) => c.id === id) ?? null;

export const getCategoryBySlug = (slug: string): Category | null =>
  getCatalogData().categories.find((c) => c.slug === slug) ?? null;

/* --- Вспомогательное ----------------------------------------------------- */

/** Транслитерация заголовка в slug: «Tiles Survive» → «tiles-survive». */
export const slugify = (value: string): string =>
  translit(value.trim().toLowerCase())
    .replace(/ё/g, 'e')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const translit = (text: string): string => {
  const map: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
    к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
    ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e',
    ю: 'yu', я: 'ya',
  };
  return text
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
};

/* --- CRUD: игры ----------------------------------------------------------- */

export const createGame = (input: Omit<Game, 'id'>): Game => {
  const data = getCatalogData();
  const game: Game = { ...input, id: uid('game') };
  saveCatalogData({ ...data, games: [...data.games, game] });
  return game;
};

export const updateGame = (id: string, patch: Partial<Game>): Game => {
  const data = getCatalogData();
  const index = data.games.findIndex((g) => g.id === id);
  if (index === -1) throw new Error('Игра не найдена');
  const updated: Game = { ...data.games[index], ...patch };
  data.games[index] = updated;
  saveCatalogData(data);
  return updated;
};

/** Физическое удаление игры. Используется только когда у игры нет товаров. */
export const deleteGame = (id: string): void => {
  const data = getCatalogData();
  if (data.products.some((p) => p.gameId === id)) {
    throw new Error('У игры есть товары — её нельзя удалить');
  }
  saveCatalogData({ ...data, games: data.games.filter((g) => g.id !== id) });
};

export const toggleGame = (id: string, isActive: boolean): Game =>
  updateGame(id, { isActive });

/** Количество товаров игры (с учётом отключённых — это данные для админа). */
export const countGameProducts = (gameId: string): number =>
  getCatalogData().products.filter((p) => p.gameId === gameId).length;

/* --- CRUD: товары --------------------------------------------------------- */

export const createProduct = (input: Omit<Product, 'id' | 'createdAt'>): Product => {
  const data = getCatalogData();
  const product: Product = {
    ...input,
    id: uid('prod'),
    createdAt: new Date().toISOString(),
  };
  saveCatalogData({ ...data, products: [product, ...data.products] });
  return product;
};

export const updateProduct = (id: string, patch: Partial<Product>): Product => {
  const data = getCatalogData();
  const index = data.products.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Товар не найден');
  const updated: Product = { ...data.products[index], ...patch };
  data.products[index] = updated;
  saveCatalogData(data);
  return updated;
};

export const deleteProduct = (id: string): void => {
  const data = getCatalogData();
  saveCatalogData({ ...data, products: data.products.filter((p) => p.id !== id) });
};

export const toggleProduct = (id: string, isActive: boolean): Product =>
  updateProduct(id, { isActive });

/* --- Проверки уникальности ------------------------------------------------ */

export const isGameSlugTaken = (slug: string, exceptId?: string): boolean =>
  getGames().some((g) => g.slug === slug && g.id !== exceptId);

export const isProductSlugTaken = (slug: string, exceptId?: string): boolean =>
  getProducts().some((p) => p.slug === slug && p.id !== exceptId);