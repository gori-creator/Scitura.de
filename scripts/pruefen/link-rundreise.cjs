// Prüft geteilte Links: zufällig einstellen → Adresse lesen → Adresse neu öffnen →
// gleiche Ergebnisse und gleiche Einstellungen?
//
// Aufruf (vorher `npx astro build` und `npx astro preview --port 4401`):
//   node scripts/pruefen/link-rundreise.cjs 4401 views.json [Parallelität] [Ausgabe.json]
//
// Verglichen werden die sichtbaren Ergebnisse (Reiter „Ergebnisse“) und die Werte aller
// Regler, Auswahlfelder und Schalter. Ergebnisse, die von der Zeit abhängen (laufende
// Animation, Zufall), können abweichen – solche Funde von Hand ansehen.
const { chromium } = require('playwright');
const fs = require('fs');

const [port, list, N, outFile] = process.argv.slice(2);
const views = JSON.parse(fs.readFileSync(list, 'utf8'));
const base = `http://localhost:${port}`;
const issues = [];
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const snapshot = (p) =>
  p.evaluate(() => {
    const root = document.querySelector('[data-sim-root]');
    const readouts = [...root.querySelectorAll('[data-sim-readouts] .readout')]
      .filter((r) => !r.hidden)
      .map((r) => r.textContent.replace(/\s+/g, ' ').trim());
    const controls = [...root.querySelectorAll('[data-sim-controls] input, [data-sim-controls] select')]
      .filter((e) => e.offsetParent && e.type !== 'text')
      .map((e) => `${e.name || e.id}=${e.type === 'radio' || e.type === 'checkbox' ? (e.checked ? e.value || 'an' : '') : e.value}`)
      .filter((s) => !s.endsWith('='));
    return { readouts, controls };
  });

async function worker(b, q) {
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const p = await ctx.newPage();
  const p2 = await ctx.newPage();
  while (q.length) {
    const v = q.shift();
    try {
      await p.goto(base + v.url, { waitUntil: 'load', timeout: 30000 });
      await p.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
      // Animation anhalten, falls sie läuft (sonst ändern sich Ergebnisse mit der Zeit)
      for (let k = 0; k < 2; k++) {
        const radios = await p.locator('[data-sim-controls] input[type=radio]').evaluateAll((els) => els.map((e, i) => (e.offsetParent ? i : -1)).filter((i) => i >= 0));
        if (radios.length) await p.locator('[data-sim-controls] input[type=radio]').nth(radios[Math.floor(rnd() * radios.length)]).check({ force: true, timeout: 1500 }).catch(() => {});
        await p.evaluate((fr) => {
          let j = 0;
          for (const el of document.querySelectorAll('[data-sim-root] input[type=range]')) {
            if (!el.offsetParent) continue;
            const min = +el.min, max = +el.max, step = +el.step || (max - min) / 100;
            el.value = String(min + Math.round((fr[j++ % fr.length] * (max - min)) / step) * step);
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }, Array.from({ length: 16 }, rnd));
      }
      await p.waitForTimeout(900); // Adresse wird verzögert aktualisiert
      const a = await snapshot(p);
      const url = await p.evaluate(() => location.pathname + location.search);
      await p2.goto(base + url, { waitUntil: 'load', timeout: 30000 });
      await p2.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
      await p2.waitForTimeout(500);
      const c = await snapshot(p2);
      const diffC = a.controls.filter((x, i) => x !== c.controls[i]);
      const diffR = a.readouts.filter((x, i) => x !== c.readouts[i]);
      if (diffC.length || a.controls.length !== c.controls.length)
        issues.push({ id: v.id, url, kind: 'einstellung', detail: `vorher ${diffC.slice(0, 4).join(', ')} | nachher ${c.controls.filter((x) => !a.controls.includes(x)).slice(0, 4).join(', ')}` });
      else if (diffR.length || a.readouts.length !== c.readouts.length)
        issues.push({ id: v.id, url, kind: 'ergebnis', detail: `vorher ${diffR.slice(0, 3).join(' · ')} | nachher ${c.readouts.filter((x) => !a.readouts.includes(x)).slice(0, 3).join(' · ')}` });
    } catch (e) {
      issues.push({ id: v.id, url: v.url, kind: 'ladefehler', detail: e.message.split('\n')[0] });
    }
  }
}

(async () => {
  const b = await chromium.launch();
  const q = [...views];
  await Promise.all(Array.from({ length: Number(N || 6) }, () => worker(b, q)));
  await b.close();
  fs.writeFileSync(outFile || 'rundreise.json', JSON.stringify(issues, null, 1));
  console.log('fertig', views.length, 'Ansichten,', issues.length, 'Auffälligkeiten');
})();
