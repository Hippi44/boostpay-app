import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';
import type { Game } from '@/types';
import { countByGame, minPriceByGame } from '@/api/catalog';
import { formatPrice, plural } from '@/lib/format';
import { cn } from '@/lib/cn';
import styles from './GameCard.module.css';

interface GameCardProps {
  game: Game;
  className?: string;
}

/**
 * Карточка игры для шага «выбор игры»: обложка, плашка, количество
 * товаров и минимальная цена. Клик ведёт на страницу цен этой игры.
 */
export function GameCard({ game, className }: GameCardProps) {
  const count = countByGame(game.id);
  const minPrice = minPriceByGame(game.id);

  return (
    <Link to={`/game/${game.slug}`} className={cn(styles.card, className)}>
      <span className={styles.media}>
        <img className={styles.cover} src={game.cover} alt={game.title} loading="lazy" />

        {game.badge && (
          <span className={styles.badge}>
            <Zap size={11} aria-hidden />
            {game.badge}
          </span>
        )}
      </span>

      <span className={styles.body}>
        <span className={styles.title}>{game.title}</span>
        <span className={styles.meta}>
          {count > 0 && (
            <span>
              {count} {plural(count, 'товар', 'товара', 'товаров')}
            </span>
          )}
          {count > 0 && minPrice !== null && <span className={styles.dot} aria-hidden />}
          {minPrice !== null && <span className={styles.price}>от {formatPrice(minPrice)}</span>}
        </span>
      </span>

      <span className={styles.arrow} aria-hidden>
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}