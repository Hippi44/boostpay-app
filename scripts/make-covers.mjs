/**
 * Генератор заглушек-обложек: public/covers/<slug>.svg
 *
 * Пока нет реального арта, каждая игра получает аккуратную SVG-обложку
 * с названием на градиенте. Чтобы поставить свою картинку, достаточно
 * положить файл с тем же именем (можно .png — тогда поправить `cover`
 * в src/data/games.ts).
 *
 * Запуск: node scripts/make-covers.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'public/covers');

/** Пары цветов подобраны под фирменную палитру. */
const palettes = [
  ['#7c3aed', '#c026d3'],
  ['#6366f1', '#8b5cf6'],
  ['#0ea5e9', '#6366f1'],
  ['#f59e0b', '#ef4444'],
  ['#10b981', '#0ea5e9'],
  ['#ec4899', '#8b5cf6'],
  ['#f43f5e', '#f59e0b'],
  ['#8b5cf6', '#22d3ee'],
];

const games = [
  ['tiles-survive', 'Tiles Survive'],
  ['brawl-stars', 'Brawl Stars'],
  ['pubg-mobile', 'PUBG Mobile'],
  ['genshin-impact', 'Genshin Impact'],
  ['steam', 'Steam'],
  ['valorant', 'Valorant'],
  ['fortnite', 'Fortnite'],
  ['roblox', 'Roblox'],
  ['playstation', 'PlayStation'],
  ['xbox', 'Xbox'],
  ['mobile-legends', 'Mobile Legends'],
  ['free-fire', 'Free Fire'],
  ['clash-royale', 'Clash Royale'],
  ['standoff-2', 'Standoff 2'],
  ['minecraft', 'Minecraft'],
  ['telegram', 'Telegram'],
  ['discord', 'Discord'],
  ['spotify', 'Spotify'],
  ['netflix', 'Netflix'],
  ['chatgpt', 'ChatGPT'],
  ['twitch', 'Twitch'],
  ['app-store', 'App Store'],
];

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Заголовок в две строки, чтобы длинные названия не вылезали за обложку. */
const wrap = (title) => {
  const words = title.split(' ');
  if (words.length === 1) return [title];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
};

const cover = (slug, title, index) => {
  const [from, to] = palettes[index % palettes.length];
  const lines = wrap(title);
  const fontSize = title.length > 14 ? 40 : 48;
  const startY = lines.length === 1 ? 232 : 210;

  const text = lines
    .map(
      (line, i) =>
        `    <text x="200" y="${startY + i * (fontSize + 8)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${fontSize}" font-weight="800" fill="#ffffff" letter-spacing="-1">${escape(
          line.toUpperCase(),
        )}</text>`,
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300" role="img" aria-label="${escape(title)}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.3" r="0.7">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="300" fill="url(#g)"/>
  <rect width="400" height="300" fill="url(#glow)"/>
  <g fill="#ffffff" opacity="0.13">
    <circle cx="52" cy="252" r="86"/>
    <circle cx="352" cy="48" r="64"/>
  </g>
  <g opacity="0.9">
${text}
  </g>
  <rect x="0" y="0" width="400" height="300" fill="#000000" opacity="0.06"/>
</svg>
`;
};

mkdirSync(outDir, { recursive: true });
games.forEach(([slug, title], index) => {
  writeFileSync(resolve(outDir, `${slug}.svg`), cover(slug, title, index), 'utf8');
});

console.log(`Готово: ${games.length} обложек в public/covers/`);
