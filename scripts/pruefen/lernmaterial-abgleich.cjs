// Abgleich Lernmaterial ↔ Simulation im Browser.
//
// Aufruf (vorher `npx astro build` und `npx astro preview --port 4401`):
//   scripts/pruefen/sim-adressen.sh > urls.txt          (auch /en/… möglich)
//   node scripts/pruefen/lernmaterial-abgleich.cjs 4401 urls.txt [Parallelität] [Ausgabe.json]
//
// Je Seite wird jeder Link im Lernmaterial (`[…](?…)`) wie von einer Lehrkraft
// angeklickt (ohne Neuladen, über den echten Klick-Weg). Danach:
//  - Skriptfehler, NaN/undefined im Ergebnistext → Fehler
//  - Sätze, die einen Wert der Simulation behaupten („die Simulation zeigt 488,6 Hz“,
//    „In der Simulation: …“, „Die Messmarke zeigt …“): jede Zahl darin muss in den
//    Ergebnissen oder im Text der Simulation vorkommen (auf die angegebenen
//    Nachkommastellen gerundet). Sonst Eintrag `zahl-fehlt` zum Nachsehen von Hand –
//    Werte, die nur ins Bild gezeichnet werden, kann das Skript nicht lesen.
// Ergebnis: { issues: [...], stats } als JSON.
const { chromium } = require('playwright');
const fs = require('fs');

const [port, list, N, outFile] = process.argv.slice(2);
const urls = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const base = `http://localhost:${port}`;
const issues = [];
const stats = { seiten: 0, links: 0, behauptungen: 0, gefunden: 0 };
const BAD = /\bNaN\b|Infinity|\bundefined\b|\[object /;
const CLAIM = /Simulation (zeigt|liest|rechnet|meldet|gibt|liefert)|zeigt die Simulation|liest du|In der Simulation:|Messmarke zeigt|\bAnzeige\b|[Ss]imulation (shows|reads|gives)|shows the simulation|In the simulation:|you read off|marker shows/;

function add(o) {
  issues.push(o);
}

/** Zahlen aus Text (deutsch oder englisch), mit Zahl der Nachkommastellen. */
function numbers(text, lang) {
  const t = text
    .replace(/\{,\}/g, ',')
    .replace(/\\,|\\;|\\!|&nbsp;|[   ]/g, ' ')
    .replace(/(\d) (\d{3})(?!\d)/g, '$1$2')
    .replace(/[−–]/g, '-');
  const re = lang === 'de' ? /-?\d+(?:,\d+)?/g : /-?\d+(?:\.\d+)?/g;
  return [...t.matchAll(re)].map((m) => {
    const s = m[0].replace(',', '.');
    const dec = s.includes('.') ? s.split('.')[1].length : 0;
    return { raw: m[0], v: Number(s), dec };
  });
}

function found(claim, pool) {
  return pool.some((n) => {
    const a = Math.abs(claim.v), b = Math.abs(n.v);
    if (a === b) return true;
    const f = 10 ** claim.dec;
    return Math.round(b * f) / f === a;
  });
}

async function page(p, url) {
  const lang = url.startsWith('/en/') ? 'en' : 'de';
  await p.goto(base + url, { waitUntil: 'load', timeout: 30000 });
  await p.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
  await p.waitForTimeout(300);
  stats.seiten++;
  const links = await p.evaluate(() =>
    [...document.querySelectorAll('[data-sim-material] a[href^="?"]')].map((a, i) => {
      const blk = a.closest('details') ?? a.closest('p, li') ?? a.parentElement;
      const head = a.closest('details')?.previousElementSibling;
      let h = blk;
      while (h && !/^H[23]$/.test(h.tagName)) h = h.previousElementSibling;
      // Formeln nur einmal lesen (KaTeX legt MathML und HTML doppelt ab), „Lösung anzeigen“ weglassen
      const c = blk ? blk.cloneNode(true) : null;
      c?.querySelectorAll('.katex-mathml, summary').forEach((e) => e.remove());
      // Text unmittelbar vor dem Link (dort steht meist das Endergebnis)
      const pre = c ? (c.textContent ?? '').split(a.textContent ?? '\u0000')[0].slice(-120) : '';
      return { i, href: a.getAttribute('href'), pre, inDetails: !!a.closest('details'), text: c?.textContent ?? '', where: (h ?? head)?.textContent?.trim().slice(0, 60) ?? '' };
    }),
  );
  for (const l of links) {
    stats.links++;
    const errs = [];
    const onErr = (e) => errs.push(e.message);
    p.on('pageerror', onErr);
    await p.evaluate((i) => document.querySelectorAll('[data-sim-material] a[href^="?"]')[i].click(), l.i);
    await p.waitForTimeout(450);
    p.off('pageerror', onErr);
    // sichtbarer Text, Ergebnisse (auch bei geschlossenem Reiter) und Werte der Eingabefelder
    const simText = await p.evaluate(() => {
      const root = document.querySelector('[data-sim-root]');
      if (!root) return '';
      const rows = [...root.querySelectorAll('[data-sim-readouts] .readout')].filter((r) => !r.hidden).map((r) => r.textContent);
      const inputs = [...root.querySelectorAll('input[type=text], input[type=number]')].map((i) => i.value);
      return [root.innerText, ...rows, ...inputs].join('\n');
    });
    const ctx = { url, href: l.href, where: l.where };
    for (const e of errs) add({ ...ctx, kind: 'pageerror', detail: e });
    const bad = simText.match(BAD);
    if (bad) add({ ...ctx, kind: 'text', detail: simText.slice(Math.max(0, bad.index - 60), bad.index + 30).replace(/\s+/g, ' ') });
    // Wenn der Link die Ergebnisse verdeckt (_hide), werden keine Werte erwartet
    if (/_hide=1/.test(l.href)) continue;
    const pool = numbers(simText, lang);
    // Endergebnis einer Lösung (letzte Zahl vor dem Link) sollte die Simulation zeigen
    if (l.inDetails) {
      const last = numbers(l.pre, lang).filter((n) => n.dec > 0 || Math.abs(n.v) >= 10).pop();
      if (last) {
        stats.endergebnisse = (stats.endergebnisse || 0) + 1;
        if (!found(last, pool)) add({ ...ctx, kind: 'ergebnis-pruefen', detail: `${last.raw} in „…${l.pre.replace(/\s+/g, ' ')}“` });
      }
    }
    // Sätze mit einer Behauptung über die Simulation
    const sentences = l.text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ$])/);
    for (const s of sentences) {
      if (!CLAIM.test(s)) continue;
      const part = s.slice(s.search(CLAIM));
      const claims = numbers(part, lang).filter((n) => n.dec > 0 || Math.abs(n.v) >= 10);
      for (const c of claims) {
        stats.behauptungen++;
        if (found(c, pool)) stats.gefunden++;
        else if (!issues.some((x) => x.url === url && x.href === l.href && x.detail.startsWith(`${c.raw} in`)))
          add({ ...ctx, kind: 'zahl-fehlt', detail: `${c.raw} in „${part.slice(0, 160)}“` });
      }
    }
  }
}

(async () => {
  const b = await chromium.launch();
  const q = [...urls];
  await Promise.all(
    Array.from({ length: Number(N || 6) }, async () => {
      const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } });
      const p = await ctx.newPage();
      while (q.length) {
        const u = q.shift();
        try {
          await page(p, u);
        } catch (e) {
          add({ url: u, kind: 'ladefehler', detail: e.message.split('\n')[0] });
        }
      }
    }),
  );
  await b.close();
  fs.writeFileSync(outFile || 'abgleich.json', JSON.stringify({ stats, issues }, null, 1));
  console.log('fertig', JSON.stringify(stats), issues.length, 'Auffälligkeiten');
})();
