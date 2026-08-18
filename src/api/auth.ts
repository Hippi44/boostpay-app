import type { User } from '@/types';
import { STORAGE_KEYS, delay, storage, uid } from '@/lib/storage';

/**
 * Mock-авторизация на localStorage. Пароли хранятся отдельно от профиля и
 * никогда не попадают в объект User, который отдаётся в UI.
 * При переходе на реальный бэкенд меняются только тела функций.
 */

interface StoredUser extends User {
  password: string;
}

const readUsers = (): StoredUser[] => storage.get<StoredUser[]>(STORAGE_KEYS.users, []);
const writeUsers = (users: StoredUser[]) => storage.set(STORAGE_KEYS.users, users);

const strip = ({ password: _password, ...user }: StoredUser): User => ({
  ...user,
  role: user.role ?? 'customer',
});

const publicId = () => String(Math.floor(100000 + Math.random() * 900000));

/** Демо-аккаунт из макета — чтобы кабинет было чем наполнить сразу. */
export const DEMO_CREDENTIALS = { email: 'demo@boostpay.store', password: 'demo1234' };

/**
 * Тестовый администратор для MVP. Это НЕ production security — клиентская
 * проверка роли защищает только интерфейс, а не данные.
 */
export const ADMIN_CREDENTIALS = { email: 'admin@boostpay.local', password: 'admin1234' };
export const ADMIN_PUBLIC_ID = '123945';

const demoUser = (): StoredUser => ({
  id: 'user-demo',
  publicId: '568293',
  name: 'Алексей',
  email: DEMO_CREDENTIALS.email,
  password: DEMO_CREDENTIALS.password,
  phone: '+7 (912) 345-67-89',
  telegram: '@alexey',
  avatar: null,
  createdAt: '2026-01-14T09:20:00.000Z',
  role: 'customer',
});

const adminUser = (): StoredUser => ({
  id: 'user-admin',
  publicId: ADMIN_PUBLIC_ID,
  name: 'Администратор',
  email: ADMIN_CREDENTIALS.email,
  password: ADMIN_CREDENTIALS.password,
  phone: '',
  telegram: '',
  avatar: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  role: 'admin',
});

/** Создаёт демо-аккаунт и администратора при первом запуске. */
export const seedUsers = (): void => {
  const users = readUsers();
  let changed = false;
  if (!users.some((u) => u.id === 'user-demo')) {
    users.unshift(demoUser());
    changed = true;
  }
  const adminIndex = users.findIndex((u) => u.id === 'user-admin');
  if (adminIndex === -1) {
    users.push(adminUser());
    changed = true;
  } else if (
    users[adminIndex].publicId !== ADMIN_PUBLIC_ID ||
    users[adminIndex].role !== 'admin'
  ) {
    users[adminIndex] = {
      ...users[adminIndex],
      publicId: ADMIN_PUBLIC_ID,
      role: 'admin',
    };
    changed = true;
  }
  if (changed) writeUsers(users);
};

export class AuthError extends Error {
  field?: 'email' | 'password' | 'name';
  constructor(message: string, field?: AuthError['field']) {
    super(message);
    this.name = 'AuthError';
    this.field = field;
  }
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const register = async (input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> => {
  await delay(600);
  const email = normalizeEmail(input.email);
  const users = readUsers();

  if (users.some((u) => normalizeEmail(u.email) === email)) {
    throw new AuthError('Пользователь с такой почтой уже зарегистрирован', 'email');
  }
  if (input.password.length < 6) {
    throw new AuthError('Пароль должен быть не короче 6 символов', 'password');
  }

  const user: StoredUser = {
    id: uid('user'),
    publicId: publicId(),
    name: input.name.trim(),
    email,
    password: input.password,
    phone: '',
    telegram: '',
    avatar: null,
    createdAt: new Date().toISOString(),
    role: 'customer',
  };

  writeUsers([...users, user]);
  storage.set(STORAGE_KEYS.session, user.id);
  return strip(user);
};

export const login = async (input: { email: string; password: string }): Promise<User> => {
  await delay(600);
  const email = normalizeEmail(input.email);
  const user = readUsers().find((u) => normalizeEmail(u.email) === email);

  if (!user) throw new AuthError('Аккаунт с такой почтой не найден', 'email');
  if (user.password !== input.password) throw new AuthError('Неверный пароль', 'password');

  storage.set(STORAGE_KEYS.session, user.id);
  return strip(user);
};

export const logout = async (): Promise<void> => {
  await delay(150);
  storage.remove(STORAGE_KEYS.session);
};

/** Восстановление сессии при загрузке приложения. */
export const getCurrentUser = (): User | null => {
  const id = storage.get<string | null>(STORAGE_KEYS.session, null);
  if (!id) return null;
  const user = readUsers().find((u) => u.id === id);
  return user ? strip(user) : null;
};

export const updateProfile = async (
  userId: string,
  patch: Partial<Pick<User, 'name' | 'email' | 'phone' | 'telegram' | 'avatar'>>,
): Promise<User> => {
  await delay(500);
  const users = readUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('Пользователь не найден');

  if (patch.email) {
    const email = normalizeEmail(patch.email);
    if (users.some((u) => u.id !== userId && normalizeEmail(u.email) === email)) {
      throw new AuthError('Эта почта занята другим аккаунтом', 'email');
    }
    patch = { ...patch, email };
  }

  const updated: StoredUser = { ...users[index], ...patch };
  users[index] = updated;
  writeUsers(users);
  return strip(updated);
};

export const changePassword = async (
  userId: string,
  current: string,
  next: string,
): Promise<void> => {
  await delay(500);
  const users = readUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('Пользователь не найден');
  if (users[index].password !== current) {
    throw new AuthError('Текущий пароль указан неверно', 'password');
  }
  if (next.length < 6) {
    throw new AuthError('Новый пароль должен быть не короче 6 символов', 'password');
  }
  users[index] = { ...users[index], password: next };
  writeUsers(users);
};

/* --- Admin: пользователи -------------------------------------------------- */

/** Все пользователи без паролей — для раздела «Пользователи» в админке. */
export const getAllUsers = async (): Promise<User[]> => {
  await delay(250);
  return readUsers()
    .map(strip)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const getUserById = (id: string): User | null => {
  const user = readUsers().find((u) => u.id === id);
  return user ? strip(user) : null;
};
