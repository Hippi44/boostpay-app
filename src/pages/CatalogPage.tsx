import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import type { Game, ProductView } from '@/types';
import {
  getAllGamesSync,
  getCategoriesSync,
  getCategoryBySlugSync,
  getGameBySlugSync,
  getGamesByCategorySync,
  queryCatalog,
  type SortKey,
} from '@/api/catalog';
import { plural } from '@/lib/format';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCards } from '@/components/ui/Skeleton';
import { ProductCard } from '@/components/catalog/ProductCard';
import { CategoryCard } from '@/components/catalog/CategoryCard';
import { GameCard } from '@/components/catalog/GameCard';
import styles from './CatalogPage.module.css';

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'popular', label: 'Сначала популярные' },
  { value: 'price-asc', label: 'Сначала дешёвые' },
  { value: 'price-desc', label: 'Сначала дорогие' },
  { value: 'new', label: 'Сначала новинки' },
];

/**
 * Структура каталога по шагам: раздел → выбор игры → цены.
 * - `/catalog` — все категории и все игры на одной странице;
 * - `/catalog/:categorySlug` — игры раздела (сначала выбираешь игру);
 * - `/game/:gameSlug` — товары (цены) выбранной игры.
 */
export function CatalogPage() {
  const { categorySlug, gameSlug } = useParams();
  const [params, setParams] = useSearchParams();

  const search = params.get('q') ?? '';
  const sort = (params.get('sort') as SortKey | null) ?? 'popular';
  const gameFilter = gameSlug ?? params.get('game') ?? undefined;

  const [products, setProducts] = useState<ProductView[]>([]);
  const [loading, setLoading] = useState(true);

  const category = categorySlug ? getCategoryBySlugSync(categorySlug) : undefined;
  const game = gameFilter ? getGameBySlugSync(gameFilter) : undefined;
  const categories = useMemo(() => getCategoriesSync(), []);
  const allGames = useMemo(() => getAllGamesSync(), []);

  /** Игры раздела для шага выбора. */
  const games = useMemo<Game[]>(
    () => (categorySlug ? getGamesByCategorySync(categorySlug) : []),
    [categorySlug],
  );

  /** Куда ведёт кнопка «Назад» со страницы товаров игры. */
  const backToSlug = game ? categories.find((c) => c.id === game.categoryIds[0])?.slug : undefined;

  /** Показ товаров: страница игры или результаты поиска. */
  const isProductsView = Boolean(game || search);

  /** Куда ведёт кнопка «Назад в каталог» над заголовком. */
  const backPath = isProductsView ? (backToSlug ? `/catalog/${backToSlug}` : '/catalog') : '/catalog';

  useEffect(() => {
    if (!isProductsView) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    queryCatalog({ categorySlug, gameSlug: gameFilter, search, sort }).then((list) => {
      if (!alive) return;
      setProducts(list);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [categorySlug, gameFilter, search, sort, isProductsView]);

  const patchParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  const title =
    game?.title ?? category?.title ?? (search ? `Поиск: ${search}` : 'Каталог');
  const subtitle = game?.description ?? category?.description ?? 'Цифровые товары и пополнения';

  return (
    <div className={styles.page}>
      <div className="container">
        {(isProductsView || categorySlug) && (
          <Link to={backPath} className={styles.back}>
            <ArrowLeft size={15} aria-hidden />
            Назад в каталог
          </Link>
        )}

        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>

          {isProductsView && (
            <div className={styles.controls}>
              <Select
                options={sortOptions}
                value={sort}
                wrapperClassName={styles.sort}
                aria-label="Сортировка"
                onChange={(event) => patchParams({ sort: event.target.value })}
              />
            </div>
          )}
        </header>

        {isProductsView ? (
          <div className={styles.results}>
            {!loading && (
              <p className={styles.count}>
                {products.length} {plural(products.length, 'товар', 'товара', 'товаров')}
              </p>
            )}

            {loading ? (
              <div className={styles.grid}>
                <SkeletonCards count={8} />
              </div>
            ) : products.length ? (
              <div className={styles.grid}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<PackageSearch size={26} />}
                title="Ничего не нашлось"
                description="Попробуйте изменить запрос."
                action={
                  <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
                    Сбросить
                  </Button>
                }
              />
            )}
          </div>
        ) : categorySlug ? (
          <section className={styles.gamesSection} aria-label="Выбор игры">
            <p className={styles.hint}>Выберите игру — и мы покажем цены на неё</p>

            {games.length ? (
              <div className={styles.games}>
                {games.map((item) => (
                  <GameCard key={item.id} game={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<PackageSearch size={26} />}
                title="Здесь пока пусто"
                description="В этом разделе ещё нет доступных игр."
              />
            )}
          </section>
        ) : (
          <>
            <section className={styles.section}>
              <SectionHeader title="Все категории" />
              <div className={styles.categories}>
                {categories.map((item) => (
                  <CategoryCard key={item.id} category={item} />
                ))}
              </div>
            </section>

            <section className={styles.section}>
              <SectionHeader title="Все игры" />
              <div className={styles.allGames}>
                {allGames.map((item) => (
                  <GameCard key={item.id} game={item} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}