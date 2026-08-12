import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import styles from './Badge.module.css';

export type BadgeTone = 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  tone?: BadgeTone;
  /** Точка слева — используется в статусах заказов. */
  dot?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'accent', dot, size = 'md', children, className }: BadgeProps) {
  return (
    <span className={cn(styles.badge, styles[tone], styles[size], className)}>
      {dot && <span className={styles.dot} aria-hidden />}
      {children}
    </span>
  );
}
