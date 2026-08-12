import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { Review } from '@/types';
import { initials } from '@/lib/format';
import { cn } from '@/lib/cn';
import styles from './ReviewsSlider.module.css';

interface ReviewsSliderProps {
  reviews: Review[];
}

export function ReviewsSlider({ reviews }: ReviewsSliderProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  // Страницы считаются по фактической ширине трека: работает и на мобильных,
  // где в кадр попадает одна карточка вместо четырёх.
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const total = Math.max(1, Math.round(track.scrollWidth / track.clientWidth));
    setPages(total);
    setPage(Math.min(total - 1, Math.round(track.scrollLeft / track.clientWidth)));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const scrollToPage = (next: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.max(0, Math.min(pages - 1, next));
    track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className={styles.slider}>
      <button
        type="button"
        className={cn(styles.arrow, styles.prev)}
        onClick={() => scrollToPage(page - 1)}
        disabled={page === 0}
        aria-label="Предыдущие отзывы"
      >
        <ChevronLeft size={18} aria-hidden />
      </button>

      <ul className={cn(styles.track, 'no-scrollbar')} ref={trackRef} onScroll={measure}>
        {reviews.map((review) => (
          <li key={review.id} className={styles.card}>
            <div className={styles.head}>
              <span className={styles.avatar} aria-hidden>
                {review.avatar ? <img src={review.avatar} alt="" /> : initials(review.author)}
              </span>
              <div className={styles.headText}>
                <p className={styles.author}>{review.author}</p>
                <p className={styles.stars} aria-label={`Оценка ${review.rating} из 5`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={13}
                      aria-hidden
                      className={index < review.rating ? styles.starOn : styles.starOff}
                    />
                  ))}
                </p>
              </div>
            </div>

            <p className={styles.text}>{review.text}</p>
            <p className={styles.date}>{review.date}</p>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={cn(styles.arrow, styles.next)}
        onClick={() => scrollToPage(page + 1)}
        disabled={page >= pages - 1}
        aria-label="Следующие отзывы"
      >
        <ChevronRight size={18} aria-hidden />
      </button>

      {pages > 1 && (
        <div className={styles.dots}>
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              className={cn(styles.dot, index === page && styles.dotActive)}
              onClick={() => scrollToPage(index)}
              aria-label={`Страница отзывов ${index + 1}`}
              aria-current={index === page || undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
