// Prüft alle gebauten Seiten (dist/**/index.html) im Browser.
//
// Aufruf (vorher `npx astro build` und `npx astro preview --port 4401`):
//   node scripts/pruefen/seiten-pruefen.cjs 4401 [Parallelität] [Ausgabe.json] [Filter]
// Filter (optional): nur Adressen, die diesen Text enthalten, z. B. /en/ oder /kurse/.
// Zwischenstände werden laufend in die Ausgabe geschrieben.
//
// Je Seite bei 1360 px und bei 390 px: Skriptfehler, console.error, Bilder, die nicht
// laden (naturalWidth 0), Seite breiter als das Fenster, fehlender <title> oder <h1>,
// sichtbarer Text „undefined“/„NaN“/„[object“, leere Links.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [port, N, outFile, filter] = process.argv.slice(2);
const base = `http://localhost:${port}`;
const issues = [];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name === 'index.html') out.push('/' + path.relative('dist', path.dirname(p)).replace(/\\/g, '/') + (p === 'dist/index.html' ? '' : '/'));
  }
  return out;
}
const pages = walk('dist').map((u) => u.replace(/^\/\/$/, '/')).filter((u) => !filter || u.includes(filter));
let done = 0;

async function check(p, url, w) {
  const errs = [];
  const onErr = (e) => errs.push(e.message);
  const onCon = (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text());
  const bad = [];
  const onResp = (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url().replace(base, '')}`);
  p.on('pageerror', onErr);
  p.on('console', onCon);
  p.on('response', onResp);
  await p.goto(base + url, { waitUntil: 'load', timeout: 30000 });
  // Bilder weiter unten nachladen lassen
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    scrollTo(0, 0);
  });
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const imgs = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc.replace(location.origin, ''));
    const text = document.body.innerText;
    const m = text.match(/\bNaN\b|\bundefined\b|\[object /);
    const emptyLinks = [...document.querySelectorAll('a[href]')].filter((a) => a.offsetParent && !a.textContent.trim() && !a.getAttribute('aria-label') && !a.querySelector('img[alt]:not([alt=""]), svg[aria-label], [aria-label]')).length;
    return {
      over: document.documentElement.scrollWidth - innerWidth,
      imgs,
      title: document.title.trim(),
      h1: document.querySelectorAll('h1').length,
      text: m ? text.slice(Math.max(0, m.index - 50), m.index + 30).replace(/\s+/g, ' ') : null,
      emptyLinks,
    };
  });
  p.off('pageerror', onErr);
  p.off('console', onCon);
  p.off('response', onResp);
  const add = (kind, detail) => issues.push({ url, w, kind, detail: String(detail).slice(0, 300) });
  errs.forEach((e) => add('fehler', e));
  bad.forEach((b) => add('http', b));
  r.imgs.forEach((i) => add('bild', i));
  if (r.over > 2) add('zu-breit', `${r.over}px`);
  if (!r.title) add('titel', 'kein <title>');
  if (r.h1 !== 1 && w === 1360) add('h1', `${r.h1} Überschriften h1`);
  if (r.text) add('text', r.text);
  if (r.emptyLinks) add('leerer-link', `${r.emptyLinks} Links ohne Text/Beschriftung`);
}

(async () => {
  const b = await chromium.launch();
  const q = [...pages];
  await Promise.all(
    Array.from({ length: Number(N || 6) }, async () => {
      const desk = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage();
      const mob = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
      while (q.length) {
        const u = q.shift();
        if (++done % 20 === 0) fs.writeFileSync(outFile || 'seiten.json', JSON.stringify(issues, null, 1));
        for (const [p, w] of [[desk, 1360], [mob, 390]]) {
          try {
            await check(p, u, w);
          } catch (e) {
            issues.push({ url: u, w, kind: 'ladefehler', detail: e.message.split('\n')[0] });
          }
        }
      }
    }),
  );
  await b.close();
  fs.writeFileSync(outFile || 'seiten.json', JSON.stringify(issues, null, 1));
  console.log('fertig', pages.length, 'Seiten,', issues.length, 'Auffälligkeiten');
})();
