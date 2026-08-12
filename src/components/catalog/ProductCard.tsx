import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Heart, ShieldCheck, Zap } from 'lucide-react';
import type { ProductView } from '@/types';
import { formatNumber, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useFavorites } from '@/context/FavoritesContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { PurchaseModal } from '@/components/purchase/PurchaseModal';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: ProductView;
  /** Горизонтальная карточка — для списков в кабинете и избранном. */
  compact?: boolean;
  className?: string;
}

export function ProductCard({ product, compact, className }: ProductCardProps) {
  const [buyOpen, setBuyOpen] = useState(false);
  const favorites = useFavorites();
  const toast = useToast();

  const isFavorite = favorites.has(product.id);
  const priceLabel = product.variablePrice
    ? `от ${formatPrice(product.variablePrice.min)}`
    : formatPrice(product.price);

  const toggleFavorite = () => {
    const added = favorites.toggle(product.id);
    toast.info(added ? 'Добавлено в избранное' : 'Удалено из избранного');
  };

  return (
    <>
      <article className={cn(styles.card, compact && styles.compact, className)}>
        <Link to={`/product/${product.slug}`} className={styles.media}>
          <img className={styles.cover} src={product.cover} alt={product.game.title} loading="lazy" />

          {product.badge && (
            <span className={styles.badge}>
              <Zap size={12} aria-hidden />
              {product.badge}
            </span>
          )}

          <button
            type="button"
            className={cn(styles.favorite, isFavorite && styles.favoriteActive)}
            aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
            aria-pressed={isFavorite}
            onClick={(event) => {
              event.preventDefault();
              toggleFavorite();
            }}
          >
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden />
          </button>
        </Link>

        <div className={styles.body}>
          <Link to={`/product/${product.slug}`} className={styles.game}>
            {product.game.title}
          </Link>

          <Link to={`/product/${product.slug}`} className={styles.title}>
            {product.title}
          </Link>

          <p className={styles.meta}>
            <Clock3 size={13} aria-hidden />
            {product.deliveryTime}
            {product.sold > 0 && <span className={styles.sold}>· {formatNumber(product.sold)} продаж</span>}
          </p>

          <div className={styles.footer}>
            <div className={styles.prices}>
              <span className={styles.price}>{priceLabel}</span>
              {product.oldPrice && (
                <span className={styles.oldPrice}>{formatPrice(product.oldPrice)}</span>
              )}
            </div>

            <Button
              size="sm"
              className={styles.buy}
              iconLeft={<Zap size={15} />}
              onClick={() => setBuyOpen(true)}
              disabled={!product.inStock}
            >
              {product.inStock ? 'Купить' : 'Нет в наличии'}
            </Button>
          </div>

          <p className={styles.secure}>
            <ShieldCheck size={13} aria-hidden />
            Безопасная оплата · Выдача {product.deliveryTime.toLowerCase()}
          </p>
        </div>
      </article>

      <PurchaseModal product={product} open={buyOpen} onClose={() => setBuyOpen(false)} />
    </>
  );
}
