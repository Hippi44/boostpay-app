import { cn } from '@/lib/cn';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
}

/** Плейсхолдер на время загрузки — форма задаётся размерами. */
export function Skeleton({ width, height = 16, radius, className }: SkeletonProps) {
  return (
    <span
      className={cn(styles.skeleton, className)}
      style={{ width, height, borderRadius: radius }}
      aria-hidden
    />
  );
}

/** Набор скелетонов под сетку карточек товара. */
export function SkeletonCards({ count = 5, className }: { count?: number; className?: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn(styles.card, className)}>
          <Skeleton height={148} radius={15} />
          <Skeleton width="42%" height={11} />
          <Skeleton width="78%" height={16} />
          <Skeleton width="48%" height={13} />
          <Skeleton width="36%" height={22} />
        </div>
      ))}
    </>
  );
}
