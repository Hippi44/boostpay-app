import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  base: '/boostpay-app/',
  plugins: [
    react(),
    // В dev Vite дублирует base у URL вида %BASE_URL%… (env-подстановка даёт
    // уже префикс, а devHtmlHook добавляет base ещё раз). Чиним только в serve.
    {
      name: 'fix-dev-base-urls',
      apply: 'serve',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          const base = ctx.server?.config.base;
          if (base && base !== '/') {
            const doubled = base + base.slice(1);
            return html.split(doubled).join(base);
          }
          return html;
        },
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
});
