// @ts-check
/**
 * Astro-Integration: legt die englische Fehlerseite als `en/404.html` ab.
 * Astro behandelt nur die 404-Seite im Wurzelverzeichnis besonders; mit
 * `build.format: 'directory'` entstünde sonst `en/404/index.html`. Der Server
 * liefert für unbekannte Adressen unter /en/ `/en/404.html` aus (ErrorDocument in
 * `dist/en/.htaccess`, geschrieben in .github/workflows/strato.yml).
 * Muss vor der Service-Worker-Integration laufen (die alle Dateien auflistet).
 */
import { rename, rmdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export default function notFound() {
  return {
    name: 'not-found-en',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        await rename(`${root}en/404/index.html`, `${root}en/404.html`);
        await rmdir(`${root}en/404`);
        logger.info('englische Fehlerseite: en/404.html');
      },
    },
  };
}
