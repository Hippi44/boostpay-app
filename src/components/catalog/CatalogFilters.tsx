import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { getCatalogMenu } from '@/api/catalog';
import { cn } from '@/lib/cn';
import { Input } from '@/components/ui/Input';
import styles from './CatalogFilters.module.css';

interface CatalogFiltersProps {
  categorySlug?: string;
  gameSlug?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onGameChange: (value: string | null) => void;
  className?: string;
}

/** Боковая панель каталога: поиск, категории и игры внутри категории. */
export function CatalogFilters({
  categorySlug,
  gameSlug,
  search,
  onSearchChange,
  onGameChange,
  className,
}: CatalogFiltersProps) {
  const menu = useMemo(() => getCatalogMenu(), []);
  const current = categorySlug ? menu.find((entry) => entry.category.slug === categorySlug) : null;
  const games = current?.games ?? menu.flatMap((entry) => entry.games);

  return (
    <aside className={cn(styles.sidebar, className)} aria-label="Фильтры каталога">
      <div className={styles.block}>
        <Input
          placeholder="Поиск по каталогу"
          iconLeft={<Search size={15} />}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          addonRight={
            search ? (
              <button
                type="button"
                className={styles.clear}
                onClick={() => onSearchChange('')}
                aria-label="Очистить поиск"
              >
                <X size={14} aria-hidden />
              </button>
            ) : undefined
          }
        />
      </div>

      <div className={styles.block}>
        <p className={styles.blockTitle}>Категории</p>
        <ul className={styles.list}>
          <li>
            <Link to="/catalog" className={cn(styles.item, !categorySlug && styles.itemActive)}>
              Все категории
            </Link>
          </li>
          {menu.map(({ category }) => (
            <li key={category.id}>
              <Link
                to={`/catalog/${category.slug}`}
                className={cn(styles.item, category.slug === categorySlug && styles.itemActive)}
              >
                {category.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.block}>
        <p className={styles.blockTitle}>{current ? 'Игры и сервисы' : 'Популярные игры'}</p>
        <ul className={styles.list}>
          <li>
            <button
              type="button"
              className={cn(styles.item, styles.itemButton, !gameSlug && styles.itemActive)}
              onClick={() => onGameChange(null)}
            >
              Любая игра
            </button>
          </li>
          {games.slice(0, 12).map((game) => (
            <li key={game.id}>
              <button
                type="button"
                className={cn(
                  styles.item,
                  styles.itemButton,
                  game.slug === gameSlug && styles.itemActive,
                )}
                onClick={() => onGameChange(game.slug)}
              >
                {game.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
