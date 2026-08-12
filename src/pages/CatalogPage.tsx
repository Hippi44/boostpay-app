import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { PackageSearch, SlidersHorizontal } from 'lucide-react';
import type { ProductView } from '@/types';
import { getCategoriesSync, queryCatalog, type SortKey } from '@/api/catalog';
import { categoryBySlug } from '@/data/categories';
import { gameBySlug } from '@/data/games';
import { plural } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCards } from '@/components/ui/Skeleton';
import { ProductCard } from '@/components/catalog/ProductCard';
import { CategoryCard } from '@/components/catalog/CategoryCard';
import { CatalogFilters } from '@/components/catalog/CatalogFilters';
import styles from './CatalogPage.module.css';

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'popular', label: 'Сначала популярные' },
  { value: 'price-asc', label: 'Сначала дешёвые' },
  { value: 'price-desc', label: 'Сначала дорогие' },
  { value: 'new', label: 'Сначала новинки' },
];

export function CatalogPage() {
  const { categorySlug, gameSlug } = useParams();
  const [params, setParams] = useSearchParams();

  const search = params.get('q') ?? '';
  const sort = (params.get('sort') as SortKey | null) ?? 'popular';
  const gameFilter = gameSlug ?? params.get('game') ?? undefined;

  const [products, setProducts] = useState<ProductView[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = categorySlug ? categoryBySlug.get(categorySlug) : undefined;
  const game = gameFilter ? gameBySlug.get(gameFilter) : undefined;
  const categories = useMemo(() => getCategoriesSync(), []);

  useEffect(() => {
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
  }, [categorySlug, gameFilter, search, sort]);

  const patchParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  const title = game?.title ?? category?.title ?? (search ? `Поиск: ${search}` : 'Все товары');
  const subtitle = game?.description ?? category?.description ?? 'Каталог цифровых товаров';

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>

          <div className={styles.controls}>
            <Button
              variant="secondary"
              size="sm"
              className={styles.filtersToggle}
              iconLeft={<SlidersHorizontal size={15} />}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              Фильтры
            </Button>
            <Select
              options={sortOptions}
              value={sort}
              wrapperClassName={styles.sort}
              aria-label="Сортировка"
              onChange={(event) => patchParams({ sort: event.target.value })}
            />
          </div>
        </header>

        {!categorySlug && !gameSlug && !search && (
          <section className={styles.categories}>
            {categories.map((item) => (
              <CategoryCard key={item.id} category={item} />
            ))}
          </section>
        )}

        <div className={styles.layout}>
          <CatalogFilters
            className={cn(styles.sidebar, filtersOpen && styles.sidebarOpen)}
            categorySlug={categorySlug}
            gameSlug={gameFilter}
            search={search}
            onSearchChange={(value) => patchParams({ q: value || null })}
            onGameChange={(value) => patchParams({ game: value })}
          />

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
                description="Попробуйте изменить запрос или сбросить фильтры."
                action={
                  <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
                    Сбросить фильтры
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
