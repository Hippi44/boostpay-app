import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import { getCatalogMenu } from '@/api/catalog';
import { categoryIcons } from '@/lib/icons';
import { cn } from '@/lib/cn';
import { useClickOutside } from '@/hooks/useClickOutside';
import styles from './CatalogMenu.module.css';

/** Кнопка «Каталог» из шапки с меню категорий и игр внутри. */
export function CatalogMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const groups = useMemo(() => getCatalogMenu(), []);

  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div className={styles.root} ref={ref}>
      <button
        type="button"
        className={cn(styles.trigger, open && styles.triggerOpen)}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <LayoutGrid size={17} aria-hidden />
        <span className={styles.triggerLabel}>Каталог</span>
        <ChevronDown size={15} className={cn(styles.chevron, open && styles.chevronUp)} aria-hidden />
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.grid}>
            {groups.map(({ category, games }) => {
              const Icon = categoryIcons[category.icon];
              return (
                <div key={category.id} className={styles.group}>
                  <Link
                    to={`/catalog/${category.slug}`}
                    className={styles.groupTitle}
                    onClick={() => setOpen(false)}
                  >
                    <span className={styles.groupIcon} aria-hidden>
                      <Icon size={15} />
                    </span>
                    {category.title}
                  </Link>

                  <ul className={styles.games}>
                    {games.slice(0, 6).map((game) => (
                      <li key={game.id}>
                        <Link
                          to={`/game/${game.slug}`}
                          className={styles.game}
                          onClick={() => setOpen(false)}
                        >
                          {game.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <Link to="/catalog" className={styles.all} onClick={() => setOpen(false)}>
            Показать все товары
          </Link>
        </div>
      )}
    </div>
  );
}
