// Robustheits-Prüfung aller Simulationen im Browser (vor dem Versand an Lehrkräfte).
//
// Aufruf (vorher `npx astro build` und `npx astro preview --port 4401`):
//   node scripts/pruefen/sim-robustheit.cjs 4401 views.json [Parallelität] [Ausgabe.json]
// views.json: Ergebnis von ansichten-fotografieren.cjs (eine Zeile je Ansicht mit url).
//
// Je Ansicht:
//  1. normal laden (1100 px) – Skriptfehler und console.error sammeln
//  2. „Abspielen“ drücken, falls vorhanden, 1,5 s laufen lassen
//  3. alle Schieberegler auf Minimum, dann alle auf Maximum (über die Adresse)
//  4. bei 390 px Breite laden – waagerechtes Scrollen der Seite melden
// Überall: Ergebnis- und Seitentext auf NaN, Infinity, undefined, null, [object prüfen.
// Ergebnis: Liste der Auffälligkeiten als JSON, je Eintrag { id, url, kind, detail }.
const { chromium } = require('playwright');
const fs = require('fs');

const [port, list, N, outFile] = process.argv.slice(2);
const views = JSON.parse(fs.readFileSync(list, 'utf8'));
const base = `http://localhost:${port}`;
const issues = [];
const BAD = /\bNaN\b|Infinity|\bundefined\b|\[object |(?<![A-Za-z])null(?![A-Za-z])/;

function add(id, url, kind, detail) {
  issues.push({ id, url, kind, detail: String(detail).slice(0, 300) });
}

async function textCheck(p, id, url, step) {
  const t = await p.evaluate(() => {
    const root = document.querySelector('[data-sim-root]');
    if (!root) return '';
    // Nur sichtbarer Text (keine Eingabefelder, keine versteckten Hinweise)
    return root.innerText;
  });
  const m = t.match(BAD);
  if (m) {
    const i = t.indexOf(m[0]);
    add(id, url, 'text', `${step}: …${t.slice(Math.max(0, i - 60), i + 40).replace(/\s+/g, ' ')}…`);
  }
}

async function load(p, url) {
  await p.goto(base + url, { waitUntil: 'load', timeout: 30000 });
  await p.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
  await p.waitForTimeout(400);
}

async function worker(b, q) {
  const ctx = await b.newContext({ viewport: { width: 1100, height: 900 } });
  const p = await ctx.newPage();
  let cur = null;
  p.on('pageerror', (e) => cur && add(cur.id, cur.url, 'pageerror', e.message));
  p.on('console', (m) => {
    if (cur && m.type() === 'error' && !/Failed to load resource/.test(m.text())) add(cur.id, cur.url, 'console', m.text());
  });
  const mob = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })).newPage();
  while (q.length) {
    const v = q.shift();
    cur = v;
    try {
      await load(p, v.url);
      await textCheck(p, v.id, v.url, 'Start');
      // Abspielen
      const play = p.locator('[data-sim-root] button', { hasText: /Abspielen|Start/ }).first();
      if (await play.count()) {
        await play.click({ timeout: 2000 }).catch(() => {});
        await p.waitForTimeout(1500);
        await textCheck(p, v.id, v.url, 'nach Abspielen');
      }
      // Regler-Grenzen
      const ranges = await p.evaluate(() =>
        [...document.querySelectorAll('[data-sim-root] input[type=range]')]
          .filter((r) => r.offsetParent)
          .map((r) => ({ key: r.id.split('-').pop(), min: r.min, max: r.max })),
      );
      for (const side of ['min', 'max']) {
        if (!ranges.length) break;
        const qs = ranges.map((r) => `${r.key}=${encodeURIComponent(r[side])}`).join('&');
        const u = v.url + (v.url.includes('?') ? '&' : '?') + qs;
        cur = { id: v.id, url: u };
        await load(p, u);
        await textCheck(p, v.id, u, `alle Regler ${side}`);
      }
      cur = v;
      // Handy-Breite
      await mob.goto(base + v.url, { waitUntil: 'load', timeout: 30000 });
      await mob.waitForTimeout(500);
      const ov = await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (ov > 2) add(v.id, v.url, 'overflow-390', `${ov}px zu breit`);
    } catch (e) {
      add(v.id, v.url, 'ladefehler', e.message.split('\n')[0]);
    }
  }
}

(async () => {
  const b = await chromium.launch();
  const q = [...views];
  await Promise.all(Array.from({ length: Number(N || 6) }, () => worker(b, q)));
  await b.close();
  fs.writeFileSync(outFile || 'robustheit.json', JSON.stringify(issues, null, 1));
  console.log('fertig', views.length, 'Ansichten,', issues.length, 'Auffälligkeiten');
})();
