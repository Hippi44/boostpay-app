/** Форматирование цены: 3300 → «3 300 ₽» */
export const formatPrice = (value: number): string =>
  `${Math.round(value).toLocaleString('ru-RU').replace(/ /g, ' ')} ₽`;

/** Число с разделителями разрядов: 10000 → «10 000» */
export const formatNumber = (value: number): string =>
  value.toLocaleString('ru-RU').replace(/ /g, ' ');

const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

/** Дата заказа как в макете: «12 мая, 14:32» */
export const formatOrderDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${time}`;
};

/** Полная дата: «12 мая 2026 г., 14:32» */
export const formatFullDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} г., ${time}`;
};

/** Относительное время: «2 дня назад» */
export const formatRelative = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'только что';
  if (mins < 60) return `${mins} ${plural(mins, 'минуту', 'минуты', 'минут')} назад`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${plural(hours, 'час', 'часа', 'часов')} назад`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${plural(days, 'день', 'дня', 'дней')} назад`;
  const months = Math.floor(days / 30);
  return `${months} ${plural(months, 'месяц', 'месяца', 'месяцев')} назад`;
};

/** Склонение по числу: plural(5, 'товар', 'товара', 'товаров') → 'товаров' */
export const plural = (n: number, one: string, few: string, many: string): string => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
};

/** Округление количества товаров вниз до «450+» */
export const formatCount = (n: number): string => {
  if (n < 10) return String(n);
  const step = n >= 100 ? 50 : 10;
  return `${Math.floor(n / step) * step}+`;
};

/** Маска номера карты при вводе: «4276 1234 5678 9012» */
export const formatCardNumber = (value: string): string =>
  value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

/** Маска срока действия: «09/27» */
export const formatCardExpiry = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

/** Телефон: «+7 (912) 345-67-89» */
export const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, '').replace(/^8/, '7').slice(0, 11);
  if (!digits) return '';
  const rest = digits.startsWith('7') ? digits.slice(1) : digits;
  const parts = [rest.slice(0, 3), rest.slice(3, 6), rest.slice(6, 8), rest.slice(8, 10)];
  let out = '+7';
  if (parts[0]) out += ` (${parts[0]}`;
  if (parts[0].length === 3) out += ')';
  if (parts[1]) out += ` ${parts[1]}`;
  if (parts[2]) out += `-${parts[2]}`;
  if (parts[3]) out += `-${parts[3]}`;
  return out;
};

/** Первая буква имени для аватара-заглушки */
export const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
