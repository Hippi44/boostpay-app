import type { PurchaseField } from '@/types';

/** Готовые наборы полей для оформления заказа — переиспользуются товарами. */

export const playerIdField: PurchaseField = {
  name: 'playerId',
  label: 'ID игрока',
  placeholder: 'Например, 5219847361',
  type: 'text',
  hint: 'ID можно найти в профиле внутри игры',
  required: true,
};

export const emailField: PurchaseField = {
  name: 'email',
  label: 'Email для получения кода',
  placeholder: 'you@example.com',
  type: 'email',
  hint: 'Код придёт на почту и появится в личном кабинете',
  required: true,
};

export const loginField: PurchaseField = {
  name: 'login',
  label: 'Логин аккаунта',
  placeholder: 'Ваш логин в сервисе',
  type: 'text',
  required: true,
};

export const nicknameField: PurchaseField = {
  name: 'nickname',
  label: 'Никнейм в игре',
  placeholder: 'Ваш ник',
  type: 'text',
  hint: 'Проверьте написание — от него зависит зачисление',
  required: true,
};

export const serverField: PurchaseField = {
  name: 'server',
  label: 'Сервер',
  placeholder: 'Europe / Asia / America',
  type: 'text',
  required: true,
};

/** Пополнение игры по ID игрока */
export const gameTopUpFields: PurchaseField[] = [playerIdField, emailField];

/** Игры, где нужен ник и сервер */
export const gameServerFields: PurchaseField[] = [nicknameField, serverField, emailField];

/** Пополнение сервиса по логину */
export const serviceFields: PurchaseField[] = [loginField, emailField];

/** Ключи, коды и подарочные карты */
export const codeFields: PurchaseField[] = [emailField];
