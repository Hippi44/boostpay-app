import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Растянуть на всю ширину контейнера. */
  block?: boolean;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children?: ReactNode;
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    /** Внутренний маршрут — кнопка рендерится как <Link>. */
    to?: string;
    /** Внешняя ссылка — кнопка рендерится как <a>. */
    href?: string;
  };

const classes = (p: CommonProps) =>
  cn(
    styles.button,
    styles[p.variant ?? 'primary'],
    styles[p.size ?? 'md'],
    p.block && styles.block,
    p.loading && styles.loading,
    p.className,
  );

const content = (p: CommonProps) => (
  <>
    {p.loading && <span className={styles.spinner} aria-hidden />}
    {p.iconLeft && <span className={styles.icon}>{p.iconLeft}</span>}
    {p.children != null && <span className={styles.label}>{p.children}</span>}
    {p.iconRight && <span className={styles.icon}>{p.iconRight}</span>}
  </>
);

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, block, loading, iconLeft, iconRight, className, children, to, href, ...rest },
  ref,
) {
  const shared = { variant, size, block, loading, iconLeft, iconRight, className, children };

  if (to) {
    return (
      <Link to={to} className={classes(shared)} aria-disabled={rest.disabled || undefined}>
        {content(shared)}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes(shared)}>
        {content(shared)}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      className={classes(shared)}
      disabled={rest.disabled || loading}
    >
      {content(shared)}
    </button>
  );
});
