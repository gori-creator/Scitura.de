// @ts-check
/**
 * Astro-Integration: erzeugt nach dem Build eine `sw.js` für die Offline-Nutzung.
 * Im Klassenraum ohne (stabiles) WLAN funktionieren alle Seiten und
 * Simulationen, die auf dem Gerät schon einmal geöffnet wurden.
 *
 * Ladezeit (Schulnetze): Vorab gespeichert wird nur ein kleiner Kern (Styles,
 * Website-Symbol, Fehlerseite). Früher lud jedes Gerät beim ersten Besuch
 * die ganze Seite (rund 70 MB) im Hintergrund – bei einer Klasse mit 30
 * Geräten mehrere Gigabyte. Alles andere wird beim ersten Abruf gespeichert.
 *
 * Strategie:
 *  - Seitenaufrufe (HTML) und nachgeladene Teilseiten (fetch mit `Accept: text/html`,
 *    z. B. die Länderansicht der Fachseiten): zuerst Netzwerk, bei Ausfall der Cache
 *    (Query-Parameter wie ?m=2 werden ignoriert, sie steuern nur die Simulation).
 *  - Alles andere (JS, CSS, Schriften, Bilder): zuerst Cache, sonst Netzwerk.
 *  - Abgerufene Dateien liegen in einem dauerhaften Cache, damit besuchte
 *    Seiten auch nach einer neuen Version offline bleiben. Dateien, die es in
 *    der aktuellen Version nicht mehr gibt, werden nach 30 Tagen entfernt.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXCLUDE = [/^sw\.js$/, /\.map$/];
// Kern, der beim Einrichten vorab gespeichert wird (klein, auf jeder Seite gebraucht).
// Formel-Schriften und Symbole folgen beim ersten Abruf.
const CORE = [/\.css$/, /^favicon\.png$/, /^manifest\.webmanifest$/, /^404\.html$/, /^en\/404\.html$/];

/** @param {string} dir @param {string} [prefix] @returns {Promise<string[]>} */
async function walk(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  /** @type {string[]} */
  const files = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...(await walk(path.join(dir, entry.name), rel)));
    else files.push(rel);
  }
  return files.sort();
}

/** @param {string} file */
function toUrl(file) {
  if (file === 'index.html') return './';
  if (file.endsWith('/index.html')) return file.slice(0, -'index.html'.length);
  return file;
}

/** @param {string} version @param {string[]} core @param {string[]} files */
function template(version, core, files) {
  return `/* Automatisch erzeugt von tooling/service-worker.mjs – nicht von Hand bearbeiten. */
const CACHE_PREFIX = 'mint-sim-';
const CACHE = CACHE_PREFIX + ${JSON.stringify(version)};
const RUNTIME = CACHE_PREFIX + 'runtime';
const PRECACHE = ${JSON.stringify(core)};
const FILES = new Set(${JSON.stringify(files)});
const MAX_AGE = 30 * 24 * 3600 * 1000;
const NAV_TIMEOUT = 6000;

/** Fehlerseite für Seiten, die offline nicht gespeichert sind: mit data-offline am <html>, damit sie das erklärt. */
function offlinePage(url) {
  const en = url.pathname.startsWith(new URL('en/', self.registration.scope).pathname);
  return caches.match(new URL(en ? 'en/404.html' : '404.html', self.registration.scope)).then((page) =>
    page
      ? page.text().then(
          (html) =>
            new Response(html.replace('<html', '<html data-offline'), {
              status: 503,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            }),
        )
      : Response.error(),
  );
}

/**
 * Erste Seite eines Geräts: Sie wurde geladen, bevor der Service Worker lief, und liegt deshalb
 * noch nicht im Speicher. Die Seite schickt ihre Adresse und ihre Dateien (BaseLayout), sie werden
 * hier nachgeladen und gespeichert – sonst fehlt offline genau die Seite, mit der man angefangen hat.
 */
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'first-visit' || !Array.isArray(data.urls)) return;
  event.waitUntil(
    caches.open(RUNTIME).then((cache) =>
      Promise.allSettled(
        data.urls.slice(0, 200).map((raw) => {
          const u = new URL(String(raw), self.location.href);
          if (u.origin !== self.location.origin || u.pathname.endsWith('/sw.js')) return undefined;
          const page = data.page && u.href === new URL(String(data.page), self.location.href).href;
          return fetch(u.href).then((response) => {
            if (!response.ok || response.type !== 'basic') return undefined;
            return page ? cache.put(u.origin + u.pathname, response) : caches.match(u.href, { ignoreVary: true }).then((hit) => hit || cache.put(u.href, response));
          });
        }),
      ),
    ),
  );
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(PRECACHE.map((url) => cache.add(new URL(url, self.registration.scope)))),
      )
      .then(() => self.skipWaiting()),
  );
});

/** Entfernt Dateien, die es in dieser Version nicht mehr gibt und die älter als 30 Tage sind. */
function pruneRuntime() {
  const scope = self.registration.scope;
  return caches.open(RUNTIME).then((cache) =>
    cache.keys().then((requests) =>
      Promise.all(
        requests.map((request) => {
          const rel = request.url.startsWith(scope) ? request.url.slice(scope.length).split(/[?#]/)[0] || './' : '';
          if (FILES.has(rel)) return undefined;
          return cache.match(request).then((response) => {
            const date = Date.parse((response && response.headers.get('date')) || '');
            if (!date || Date.now() - date > MAX_AGE) return cache.delete(request);
            return undefined;
          });
        }),
      ),
    ),
  );
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE && key !== RUNTIME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(pruneRuntime)
      .catch(() => {})
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Seiten und nachgeladene Teilseiten (z. B. Länderansicht der Fachseiten, fetch mit Accept: text/html)
  // gleich behandeln: zuerst Netz, damit sie nach einer neuen Version nicht veraltet aus dem Speicher kommen
  if (request.mode === 'navigate' || (request.headers.get('Accept') || '').includes('text/html')) {
    const key = url.origin + url.pathname;
    const fallback = () =>
      caches
        .match(key)
        .then((cached) => cached || offlinePage(url));
    const network = fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(RUNTIME).then((cache) => cache.put(key, copy));
      }
      return response;
    });
    // Langsames Schul-WLAN: Antwortet das Netz nicht in NAV_TIMEOUT ms und liegt die Seite
    // im Speicher, kommt die gespeicherte Fassung (das Netz aktualisiert den Speicher weiter).
    const slow = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT)).then(() =>
      caches.match(key).then((cached) => cached || network),
    );
    event.respondWith(Promise.race([network, slow]).catch(fallback));
    return;
  }

  // ignoreVary: Skripte als Modul fragen mit Origin-Kopf an, nachgeladene Dateien (first-visit) ohne;
  // bei „Vary: Origin“ würde die gespeicherte Datei sonst nicht gefunden
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(RUNTIME).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
`;
}

/** @returns {import('astro').AstroIntegration} */
export default function serviceWorker() {
  return {
    name: 'mint-service-worker',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await walk(root)).filter((f) => !EXCLUDE.some((re) => re.test(f)));
        const hash = createHash('sha256');
        for (const file of files) {
          hash.update(file);
          hash.update(await readFile(path.join(root, file)));
        }
        const version = hash.digest('hex').slice(0, 12);
        const core = files.filter((f) => CORE.some((re) => re.test(f))).map(toUrl);
        await writeFile(path.join(root, 'sw.js'), template(version, core, files.map(toUrl)));
        logger.info(`sw.js erzeugt (${core.length} von ${files.length} Dateien vorab, Version ${version})`);
      },
    },
  };
}
