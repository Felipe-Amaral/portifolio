// @ts-check
import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// `npm run dev`: o Vite não abre o index.html de pastas dentro de public/ (ex.: /laravelrust/ dá 404).
// Na Cloudflare isso já funciona sozinho; este ajuste vale só para o servidor local.
/** @type {import('astro').AstroIntegration} */
const indexDasPastasDoPublic = {
  name: 'index-das-pastas-do-public',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.stack.unshift({
        route: '',
        handle: (req, _res, next) => {
          try {
            const [caminho, query] = (req.url ?? '').split('?');
            const pasta = decodeURIComponent(caminho).replace(/\/+$/, '');
            if (pasta && !/\.[a-z0-9]+$/i.test(pasta) && existsSync(join('public', pasta, 'index.html'))) {
              req.url = `${pasta}/index.html${query ? `?${query}` : ''}`;
            }
          } catch {
            // caminho estranho: segue o fluxo normal
          }
          next();
        },
      });
    },
  },
};

export default defineConfig({
  site: 'https://feliperigler.dev',
  output: 'static',
  integrations: [indexDasPastasDoPublic],
  // Astro 7 passou a remover espaços entre elementos (regra JSX). Mantém o comportamento do v6.
  compressHTML: true,
  build: {
    format: 'directory',
    // CSS sempre em arquivo: a CSP (public/_headers) não libera <style> inline.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Scripts sempre em arquivo: a CSP não libera <script> inline.
      assetsInlineLimit: 0,
    },
  },
});
