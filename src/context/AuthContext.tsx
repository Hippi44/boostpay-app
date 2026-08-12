import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@/types';
import {
  changePassword as apiChangePassword,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
  updateProfile as apiUpdateProfile,
  getCurrentUser,
} from '@/api/auth';

type ProfilePatch = Partial<Pick<User, 'name' | 'email' | 'phone' | 'telegram' | 'avatar'>>;

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (input: { email: string; password: string }) => Promise<User>;
  register: (input: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<User>;
  changePassword: (current: string, next: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Сессия восстанавливается синхронно, чтобы не мигать состоянием «не вошёл».
  const [user, setUser] = useState<User | null>(() => getCurrentUser());

  const login = useCallback(async (input: { email: string; password: string }) => {
    const next = await apiLogin(input);
    setUser(next);
    return next;
  }, []);

  const register = useCallback(
    async (input: { name: string; email: string; password: string }) => {
      const next = await apiRegister(input);
      setUser(next);
      return next;
    },
    [],
  );

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: ProfilePatch) => {
      if (!user) throw new Error('Требуется авторизация');
      const next = await apiUpdateProfile(user.id, patch);
      setUser(next);
      return next;
    },
    [user],
  );

  const changePassword = useCallback(
    async (current: string, next: string) => {
      if (!user) throw new Error('Требуется авторизация');
      await apiChangePassword(user.id, current, next);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateProfile,
      changePassword,
    }),
    [user, login, register, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
};
