import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import type { User } from '@/types';
import { initials } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useClickOutside } from '@/hooks/useClickOutside';
import styles from './UserMenu.module.css';

const links = [
  { to: '/account/profile', label: 'Профиль', icon: UserIcon },
  { to: '/account/orders', label: 'Заказы', icon: Package },
  { to: '/account/favorites', label: 'Избранное', icon: Heart },
] as const;

interface UserMenuProps {
  user: User;
  onLogout: () => void;
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, () => setOpen(false), open);

  const adminLink =
    user.role === 'admin' ? [{ to: '/admin', label: 'Админ-панель', icon: ShieldCheck }] : [];

  return (
    <div className={styles.root} ref={ref}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <span className={styles.avatar} aria-hidden>
          {user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}
        </span>
        <span className={styles.name}>{user.name}</span>
        <ChevronDown size={15} className={cn(styles.chevron, open && styles.chevronUp)} aria-hidden />
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.head}>
            <p className={styles.headName}>{user.name}</p>
            <p className={styles.headId}>ID: {user.publicId}</p>
          </div>

          <nav className={styles.nav}>
            {[...adminLink, ...links].map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className={styles.link} onClick={() => setOpen(false)}>
                <Icon size={16} aria-hidden />
                {label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            className={cn(styles.link, styles.logout)}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <LogOut size={16} aria-hidden />
            Выйти
          </button>
        </div>
      )}
    </div>
  );
}
