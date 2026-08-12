import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS, storage } from '@/lib/storage';

interface FavoritesContextValue {
  ids: string[];
  has: (productId: string) => boolean;
  toggle: (productId: string) => boolean;
  remove: (productId: string) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

const read = (): string[] => storage.get<string[]>(STORAGE_KEYS.favorites, []);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(read);

  const write = useCallback((next: string[]) => {
    setIds(next);
    storage.set(STORAGE_KEYS.favorites, next);
  }, []);

  /** Возвращает новое состояние — вызывающий код показывает нужный тост. */
  const toggle = useCallback(
    (productId: string) => {
      const active = ids.includes(productId);
      write(active ? ids.filter((id) => id !== productId) : [...ids, productId]);
      return !active;
    },
    [ids, write],
  );

  const remove = useCallback(
    (productId: string) => {
      write(ids.filter((id) => id !== productId));
    },
    [ids, write],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({ ids, has: (productId) => ids.includes(productId), toggle, remove }),
    [ids, toggle, remove],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = (): FavoritesContextValue => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites должен использоваться внутри FavoritesProvider');
  return ctx;
};
