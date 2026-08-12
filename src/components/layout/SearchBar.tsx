import { useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { searchSuggest } from '@/api/catalog';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useClickOutside } from '@/hooks/useClickOutside';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  /** Вызывается после перехода — мобильное меню закрывается. */
  onNavigate?: () => void;
}

export function SearchBar({
  className,
  placeholder = 'Поиск товаров...',
  onNavigate,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const suggestions = useMemo(() => searchSuggest(query), [query]);

  useClickOutside(ref, () => setOpen(false), open);

  const go = (to: string) => {
    setOpen(false);
    setQuery('');
    onNavigate?.();
    navigate(to);
  };

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) go(`/catalog?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className={cn(styles.root, className)} ref={ref}>
      <form className={styles.form} onSubmit={submit} role="search">
        <Search size={17} className={styles.icon} aria-hidden />
        <input
          className={styles.input}
          value={query}
          placeholder={placeholder}
          aria-label="Поиск товаров"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
        {query && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => setQuery('')}
            aria-label="Очистить поиск"
          >
            <X size={15} aria-hidden />
          </button>
        )}
      </form>

      {open && query.trim().length >= 2 && (
        <div className={styles.dropdown}>
          {suggestions.length ? (
            <>
              {suggestions.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  className={styles.item}
                  onClick={() => go(`/product/${product.slug}`)}
                >
                  <img className={styles.cover} src={product.cover} alt="" loading="lazy" />
                  <span className={styles.itemText}>
                    <span className={styles.itemGame}>{product.game.title}</span>
                    <span className={styles.itemTitle}>{product.title}</span>
                  </span>
                  <span className={styles.itemPrice}>{formatPrice(product.price)}</span>
                </button>
              ))}
              <button type="button" className={styles.more} onClick={submit}>
                Все результаты по «{query.trim()}»
              </button>
            </>
          ) : (
            <p className={styles.nothing}>Ничего не нашлось. Попробуйте другой запрос.</p>
          )}
        </div>
      )}
    </div>
  );
}
