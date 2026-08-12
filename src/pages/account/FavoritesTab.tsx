import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import { getProductById } from '@/api/catalog';
import { useFavorites } from '@/context/FavoritesContext';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductCard } from '@/components/catalog/ProductCard';
import styles from './FavoritesTab.module.css';

export function FavoritesTab() {
  const { ids } = useFavorites();

  const products = useMemo(
    () => ids.map((id) => getProductById(id)).filter((item) => item !== null),
    [ids],
  );

  return (
    <section>
      <h1 className={styles.title}>Избранное</h1>
      <p className={styles.subtitle}>Товары, которые вы отложили на потом</p>

      {products.length ? (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Heart size={26} />}
          title="Здесь пока пусто"
          description="Нажмите на сердечко у товара в каталоге — он появится здесь."
          action={<Button to="/catalog">В каталог</Button>}
        />
      )}
    </section>
  );
}
