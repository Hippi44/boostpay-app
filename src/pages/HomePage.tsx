import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Category, ProductView } from '@/types';
import { getCategories, getPopularProducts } from '@/api/catalog';
import { reviews, faqItems } from '@/data/reviews';
import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SkeletonCards } from '@/components/ui/Skeleton';
import { ProductCard } from '@/components/catalog/ProductCard';
import { CategoryCard } from '@/components/catalog/CategoryCard';
import { Hero } from '@/components/home/Hero';
import { ReviewsSlider } from '@/components/home/ReviewsSlider';
import { Faq } from '@/components/home/Faq';
import styles from './HomePage.module.css';

export function HomePage() {
  const [products, setProducts] = useState<ProductView[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([getPopularProducts(10), getCategories()]).then(([popular, cats]) => {
      if (!alive) return;
      setProducts(popular);
      setCategories(cats);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={styles.page}>
      <div className="container">
        <Hero />

        <section className={styles.section}>
          <SectionHeader title="Популярные товары" linkTo="/catalog" />
          <div className={styles.products}>
            {loading ? (
              <SkeletonCards count={5} />
            ) : (
              products.slice(0, 5).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </section>

        <section className={styles.section}>
          <SectionHeader title="Категории" />
          <div className={styles.categories}>
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
          <div className={styles.categoriesAction}>
            <Button to="/catalog" variant="secondary" iconRight={<ArrowRight size={16} />}>
              Все категории
            </Button>
          </div>
        </section>

        <section className={styles.section}>
          <SectionHeader title="Отзывы наших клиентов" linkTo="/support#reviews" />
          <ReviewsSlider reviews={reviews} />
        </section>

        <section className={styles.section}>
          <Faq items={faqItems} />
        </section>
      </div>
    </div>
  );
}
