// Fotografiert jede Ansicht (erste Auswahl „Ansicht“ der Simulation) aller angegebenen Seiten.
//
// Aufruf (vorher `npx astro build` und `npx astro preview --port 4401`):
//   node scripts/pruefen/ansichten-fotografieren.cjs 4401 urls.txt [Parallelität] [Ausgabeordner]
// Breite: Umgebungsvariable WIDTH (Standard 1100), z. B. WIDTH=390 für das Handy-Format
// urls.txt: eine Seitenadresse pro Zeile, z. B. /de/mathematik/analysis/rotationskoerper/
// Adressen aller Simulationen:  scripts/pruefen/sim-adressen.sh > urls.txt
// Ergebnis: <Ausgabeordner>/shots/<slug>--<ansicht>.png und views.json; danach
//   python3 scripts/pruefen/kontaktbogen.py <Ausgabeordner>/shots
// Hinweis: Bilder nur über `resourceType() === 'image'` blockieren (im Dev-Modus sind Bilder
// JS-Module; URL-Sperren zerbrechen dort das Skript). Hell/Dunkel stellt die Seite selbst über
// `data-theme` ein, `colorScheme` von Playwright reicht dafür nicht.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [port, list, N, outArg] = process.argv.slice(2);
const out = outArg || '.';
const urls = fs.readFileSync(list, 'utf8').trim().split('\n');
fs.mkdirSync(path.join(out, 'shots'), { recursive: true });
const views = [];

async function shot(p, f) {
  await p.waitForTimeout(600);
  const box = await p.evaluate(() => {
    const cs = [...document.querySelectorAll('[data-sim-root] canvas')].map((c) => c.getBoundingClientRect()).filter((r) => r.width > 40);
    if (!cs.length) return null;
    const x = Math.min(...cs.map((r) => r.left));
    const y = Math.min(...cs.map((r) => r.top)) + scrollY;
    return { x, y, width: Math.max(...cs.map((r) => r.right)) - x, height: Math.max(...cs.map((r) => r.bottom)) + scrollY - y };
  });
  if (box) await p.screenshot({ path: path.join(out, f), clip: box, fullPage: true });
}

async function worker(b, q) {
  const ctx = await b.newContext({ viewport: { width: Number(process.env.WIDTH || 1100), height: 900 } });
  const p = await ctx.newPage();
  while (q.length) {
    const u = q.shift();
    const id = u.split('/').filter(Boolean).pop();
    try {
      await p.goto(`http://localhost:${port}${u}`, { waitUntil: 'load', timeout: 30000 });
      await p.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
      const r = await p.evaluate(() => {
        const s = document.querySelector('[data-sim-root] select');
        return s ? { key: s.id.split('-').pop(), opts: [...s.options].map((o) => [o.value, o.textContent.trim()]) } : null;
      });
      if (!r) {
        views.push({ id, url: u, label: '' });
        await shot(p, `shots/${id}.png`);
      } else
        for (const [v, l] of r.opts) {
          const url = `${u}?${r.key}=${encodeURIComponent(v)}`;
          views.push({ id: `${id}--${v}`, url, label: l });
          await p.goto(`http://localhost:${port}${url}`, { waitUntil: 'load', timeout: 30000 });
          await p.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
          await shot(p, `shots/${id}--${v}.png`);
        }
      console.log('ok', id);
    } catch (e) {
      console.log('FAIL', id, e.message.split('\n')[0]);
    }
  }
}

(async () => {
  const b = await chromium.launch();
  const q = [...urls];
  await Promise.all(Array.from({ length: Number(N || 6) }, () => worker(b, q)));
  fs.writeFileSync(path.join(out, 'views.json'), JSON.stringify(views, null, 1));
  console.log('fertig', views.length);
  await b.close();
})();
