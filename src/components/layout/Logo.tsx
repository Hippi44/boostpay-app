import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { cn } from '@/lib/cn';
import styles from './Logo.module.css';

interface LogoProps {
  /** Компактный вариант — только значок, для мобильной шапки не используется. */
  size?: 'sm' | 'md';
  className?: string;
}

export function Logo({ size = 'md', className }: LogoProps) {
  return (
    <Link to="/" className={cn(styles.logo, styles[size], className)} aria-label="boostpay">
      <span className={styles.mark} aria-hidden>
        <Zap size={size === 'sm' ? 15 : 17} strokeWidth={2.6} />
      </span>
      <span className={styles.word}>
        boost<span className={styles.accent}>pay</span>
      </span>
    </Link>
  );
}
