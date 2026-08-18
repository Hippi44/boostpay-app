import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Clock3,
  Headphones,
  Heart,
  Mail,
  PackageSearch,
  RefreshCcw,
  ShieldCheck,
  User,
  Zap,
} from 'lucide-react';
import type { ProductView } from '@/types';
import { getProductBySlug, getProductsByGame } from '@/api/catalog';
import { formatNumber, formatPrice, plural } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useFavorites } from '@/context/FavoritesContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductCard } from '@/components/catalog/ProductCard';
import { PurchaseModal } from '@/components/purchase/PurchaseModal';
import styles from './ProductPage.module.css';

const guarantees = [
  {
    icon: <Zap size={18} aria-hidden />,
    title: 'Автоматическая выдача',
    description: 'сразу после оплаты',
  },
  {
    icon: <RefreshCcw size={18} aria-hidden />,
    title: 'Возврат средств',
    description: 'если товар не пришёл',
  },
  {
    icon: <ShieldCheck size={18} aria-hidden />,
    title: 'Без запроса пароля',
    description: 'от игрового аккаунта',
  },
  {
    icon: <Headphones size={18} aria-hidden />,
    title: 'Поддержка 24/7',
    description: 'мы всегда на связи',
  },
];

export function ProductPage() {
  const { productSlug } = useParams();
  const navigate = useNavigate();
  const favorites = useFavorites();
  const toast = useToast();

  const [product, setProduct] = useState<ProductView | null>(null);
  const [related, setRelated] = useState<ProductView[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyOpen, setBuyOpen] = useState(false);

  useEffect(() => {
    if (!productSlug) return;
    let alive = true;
    setLoading(true);
    getProductBySlug(productSlug)
      .then(async (found) => {
        if (!alive) return;
        setProduct(found);
        if (!found) {
          setRelated([]);
          return;
        }

        const gameProducts = await getProductsByGame(found.gameId);
        if (!alive) return;
        setRelated(gameProducts.filter((item) => item.id !== found.id));
      })
      .catch(() => {
        if (!alive) return;
        setProduct(null);
        setRelated([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [productSlug]);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.skeleton}>
            <Skeleton height={330} radius="var(--radius-xl)" />
            <div className={styles.skeletonText}>
              <Skeleton width="40%" height={14} />
              <Skeleton width="80%" height={28} />
              <Skeleton width="100%" height={70} />
              <Skeleton width="50%" height={44} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className={styles.page}>
        <div className="container">
          <EmptyState
            icon={<PackageSearch size={26} />}
            title="Товар не найден"
            description="Возможно, он больше не продаётся. Посмотрите каталог — там есть похожие."
            action={<Button to="/catalog">В каталог</Button>}
          />
        </div>
      </div>
    );
  }

  const isFavorite = favorites.has(product.id);
  const priceLabel = product.variablePrice
    ? `от ${formatPrice(product.variablePrice.min)}`
    : formatPrice(product.price);

  /** «Назад» — туда, откуда пришли; если страница открыта напрямую — к товарам игры. */
  const handleBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(`/game/${product.game.slug}`, { replace: true });
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <button type="button" className={styles.back} onClick={handleBack}>
          <ArrowLeft size={15} aria-hidden />
          Назад
        </button>

        <nav className={styles.crumbs} aria-label="Навигация">
          <Link to="/">Главная</Link>
          <ChevronRight size={13} aria-hidden />
          <Link to="/catalog">Каталог</Link>
          <ChevronRight size={13} aria-hidden />
          <Link to={`/game/${product.game.slug}`}>{product.game.title}</Link>
          <ChevronRight size={13} aria-hidden />
          <span className={styles.crumbCurrent}>{product.title}</span>
        </nav>

        <div className={styles.layout}>
          <div className={styles.media}>
            <img className={styles.cover} src={product.cover} alt={product.game.title} />
            {product.badge && (
              <span className={styles.badge}>
                <Zap size={13} aria-hidden />
                {product.badge}
              </span>
            )}

            <div className={styles.mediaOverlay}>
              <span className={styles.mediaBadgeLabel}>БЕЗОПАСНО</span>
              <p className={styles.mediaBadgeHint}>Официальное пополнение без передачи данных</p>
            </div>
          </div>

          <div className={styles.info}>
            <div className={styles.tags}>
              <Link to={`/game/${product.game.slug}`} className={styles.game}>
                {product.game.title}
              </Link>
              {product.inStock ? (
                <Badge tone="success" dot>
                  В наличии
                </Badge>
              ) : (
                <Badge tone="neutral">Нет в наличии</Badge>
              )}
            </div>

            <h1 className={styles.title}>{product.title}</h1>

            <div className={styles.stats}>
              <span className={styles.stat}>
                <Clock3 size={14} aria-hidden />
                {product.deliveryTime}
              </span>
              <span className={styles.stat}>
                {formatNumber(product.sold)} {plural(product.sold, 'продажа', 'продажи', 'продаж')}
              </span>
            </div>

            <p className={styles.description}>{product.description}</p>

            <div className={styles.buyBox}>
              <div className={styles.buyBoxHead}>
                <span className={styles.buyBoxLabel}>Сумма пополнения</span>
                <span className={styles.buyBoxChip}>Любая сумма от 100 ₽</span>
              </div>

              <div className={styles.prices}>
                <span className={styles.price}>{priceLabel}</span>
                {product.oldPrice && (
                  <span className={styles.oldPrice}>{formatPrice(product.oldPrice)}</span>
                )}
              </div>

              <div className={styles.buyActions}>
                <Button
                  size="lg"
                  iconLeft={<Zap size={17} />}
                  onClick={() => setBuyOpen(true)}
                  disabled={!product.inStock}
                >
                  {product.inStock ? 'Купить сейчас' : 'Нет в наличии'}
                </Button>
                <button
                  type="button"
                  className={cn(styles.favorite, isFavorite && styles.favoriteActive)}
                  aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
                  aria-pressed={isFavorite}
                  onClick={() => {
                    const added = favorites.toggle(product.id);
                    toast.info(added ? 'Добавлено в избранное' : 'Удалено из избранного');
                  }}
                >
                  <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden />
                </button>
              </div>

              <p className={styles.secure}>
                <ShieldCheck size={14} aria-hidden />
                Безопасная оплата · Выдача {product.deliveryTime.toLowerCase()}
              </p>
            </div>

            <ul className={styles.features}>
              {guarantees.map((item) => (
                <li key={item.title} className={styles.feature}>
                  <span className={styles.featureIcon}>{item.icon}</span>
                  <span className={styles.featureText}>
                    <b>{item.title}</b>
                    <span>{item.description}</span>
                  </span>
                </li>
              ))}
            </ul>

            <section className={styles.fieldsNote}>
              <h2 className={styles.fieldsTitle}>Что понадобится для выдачи</h2>
              <div className={styles.fieldsGrid}>
                {product.fields.map((field) => (
                  <div key={field.name} className={styles.fieldCard}>
                    <span className={styles.fieldIcon}>
                      {field.name === 'email' ? <Mail size={18} aria-hidden /> : <User size={18} aria-hidden />}
                    </span>
                    <div>
                      <b>{field.label}</b>
                      {field.hint && <p className={styles.fieldHint}>{field.hint}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {related.length > 0 && (
          <section className={styles.related} aria-labelledby="related-products-title">
            <div className={styles.relatedHead}>
              <div>
                <span className={styles.relatedEyebrow}>{product.game.title}</span>
                <h2 id="related-products-title" className={styles.relatedTitle}>
                  Другие предложения
                </h2>
              </div>
              <Link to={`/game/${product.game.slug}`} className={styles.relatedLink}>
                Смотреть все
                <ChevronRight size={16} aria-hidden />
              </Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.slice(0, 4).map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <PurchaseModal product={product} open={buyOpen} onClose={() => setBuyOpen(false)} />
    </div>
  );
}
