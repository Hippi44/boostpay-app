import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '@/types';
import { categoryIcons } from '@/lib/icons';
import { countByCategory } from '@/api/catalog';
import { formatCount, plural } from '@/lib/format';
import { cn } from '@/lib/cn';
import styles from './CategoryCard.module.css';

interface CategoryCardProps {
  category: Category;
  /** Крупная карточка с описанием — для страницы «Все категории». */
  large?: boolean;
  className?: string;
}

/**
 * Карточка категории. Пока `category.image` пустой, рисуется градиентный фон
 * с иконкой. Как только в данных появится путь к картинке
 * (`image: '/categories/games.png'`), она подставится сюда без правок кода.
 */
export function CategoryCard({ category, large, className }: CategoryCardProps) {
  const Icon = categoryIcons[category.icon];
  const count = countByCategory(category.id);

  return (
    <Link
      to={`/catalog/${category.slug}`}
      className={cn(styles.card, large && styles.large, className)}
      style={
        {
          '--c-from': category.accent[0],
          '--c-to': category.accent[1],
        } as CSSProperties
      }
    >
      <span className={styles.media}>
        {category.image ? (
          <img className={styles.image} src={category.image} alt="" loading="lazy" />
        ) : (
          <span className={styles.fallback} aria-hidden>
            <Icon size={large ? 34 : 30} strokeWidth={1.7} />
          </span>
        )}
      </span>

      <span className={styles.body}>
        <span className={styles.title}>{category.title}</span>
        <span className={styles.count}>
          {formatCount(count)} {plural(count, 'товар', 'товара', 'товаров')}
        </span>
        {large && <span className={styles.description}>{category.description}</span>}
      </span>
    </Link>
  );
}
