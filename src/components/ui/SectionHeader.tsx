import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  /** Ссылка «Смотреть все →» справа от заголовка. */
  linkTo?: string;
  linkLabel?: string;
  aside?: ReactNode;
  center?: boolean;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  linkTo,
  linkLabel = 'Смотреть все',
  aside,
  center,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn(styles.header, center && styles.center, className)}>
      <div className={styles.text}>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {aside}

      {linkTo && (
        <Link to={linkTo} className={styles.link}>
          {linkLabel}
          <ArrowRight size={16} aria-hidden />
        </Link>
      )}
    </div>
  );
}
