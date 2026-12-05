// Bedien-Prüfung aller Simulationen im Browser („Affentest“ mit festem Zufall).
//
// Aufruf (vorher `npx astro build` und `npx astro preview --port 4401`):
//   node scripts/pruefen/sim-interaktion.cjs 4401 views.json [Parallelität] [Ausgabe.json]
// views.json: Ergebnis von ansichten-fotografieren.cjs (eine Zeile je Ansicht mit url).
//
// Je Ansicht, einmal am Rechner (1360 px, Maus) und einmal am Handy (390 px, Tippen):
//  1. laden, Skriptfehler und console.error sammeln
//  2. jedes Beispiel unter „Beispiele“ anklicken
//  3. jeden sichtbaren Knopf der Simulation drücken (nicht Teilen/Vollbild)
//  4. Auswahlfelder und Schalter zufällig umstellen, Regler auf Zufallswerte
//  5. im Bild an zufälligen Stellen ziehen und tippen
//  6. Dunkelmodus einschalten
// Nach jedem Schritt: Ergebnis- und Seitentext auf NaN, Infinity, undefined, null,
// [object prüfen; am Ende prüfen, ob das Bild noch etwas zeigt (nicht leer).
// Ergebnis: Liste der Auffälligkeiten als JSON, je Eintrag { id, url, kind, detail }.
const { chromium } = require('playwright');
const fs = require('fs');

const [port, list, N, outFile] = process.argv.slice(2);
const views = JSON.parse(fs.readFileSync(list, 'utf8'));
const base = `http://localhost:${port}`;
const issues = [];
const BAD = /\bNaN\b|Infinity|\bundefined\b|\[object |(?<![A-Za-zäöü] )(?<![A-Za-z])null(?![A-Za-z ])/;
const SKIP_BTN = /Teilen|Share|Vollbild|Full ?screen|Herunterladen|Download|Drucken|Print/i;

// fester Zufall, damit ein Fund wiederholbar ist
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function add(id, url, kind, detail) {
  const d = String(detail).slice(0, 300);
  if (!issues.some((i) => i.id === id && i.kind === kind && i.detail === d)) issues.push({ id, url, kind, detail: d });
}

async function textCheck(p, v, step) {
  const t = await p.evaluate(() => document.querySelector('[data-sim-root]')?.innerText ?? '');
  const m = t.match(BAD);
  if (m) {
    const i = t.indexOf(m[0]);
    add(v.id, v.url, 'text', `${step}: …${t.slice(Math.max(0, i - 60), i + 40).replace(/\s+/g, ' ')}…`);
  }
}

async function visible(p, sel) {
  return p.locator(sel).evaluateAll((els) =>
    els.map((e, i) => (e.offsetParent && !e.disabled ? i : -1)).filter((i) => i >= 0),
  );
}

async function run(p, v, mobile) {
  const tag = mobile ? '390' : '1360';
  await p.goto(base + v.url, { waitUntil: 'load', timeout: 30000 });
  await p.waitForSelector('[data-sim-root] canvas', { timeout: 15000 });
  await p.waitForTimeout(400);
  await textCheck(p, v, `${tag} Start`);

  // Beispiele
  const presetTab = p.locator('[data-sim-tab="presets"]');
  if (await presetTab.count() && await presetTab.isVisible()) {
    await presetTab.click().catch(() => {});
    const more = p.locator('[data-sim-presets-more]');
    if (await more.count() && await more.isVisible()) await more.click().catch(() => {});
    const n = await p.locator('[data-sim-preset-list] button').count();
    for (let i = 0; i < n; i++) {
      const b = p.locator('[data-sim-preset-list] button').nth(i);
      if (!(await b.isVisible())) continue;
      const label = (await b.innerText()).trim().slice(0, 40);
      await b.click({ timeout: 2000 }).catch(() => {});
      await p.waitForTimeout(250);
      await textCheck(p, v, `${tag} Beispiel „${label}“`);
    }
    await p.locator('[data-sim-tab="controls"]').click().catch(() => {});
  }

  // Knöpfe (Aktionen, Abspielen …), je zweimal ein Durchgang
  for (let round = 0; round < 2; round++) {
    const btns = p.locator('[data-sim-root] [data-sim-actions] button, [data-sim-root] [data-sim-anim] button');
    const idx = await btns.evaluateAll((els) => els.map((e, i) => (e.offsetParent && !e.disabled ? i : -1)).filter((i) => i >= 0));
    for (const i of idx) {
      const b = btns.nth(i);
      const label = ((await b.innerText().catch(() => '')) || (await b.getAttribute('aria-label')) || '').trim().slice(0, 40);
      if (SKIP_BTN.test(label)) continue;
      await b.click({ timeout: 1500 }).catch(() => {});
      await p.waitForTimeout(300);
      await textCheck(p, v, `${tag} Knopf „${label}“`);
    }
  }

  // Auswahl und Schalter zufällig
  for (let k = 0; k < 3; k++) {
    const radios = p.locator('[data-sim-controls] input[type=radio]');
    const r = await visible(p, '[data-sim-controls] input[type=radio]');
    if (r.length) await radios.nth(r[Math.floor(rnd() * r.length)]).check({ force: true, timeout: 1500 }).catch(() => {});
    const boxes = await visible(p, '[data-sim-controls] input[type=checkbox]');
    if (boxes.length) await p.locator('[data-sim-controls] input[type=checkbox]').nth(boxes[Math.floor(rnd() * boxes.length)]).click({ force: true, timeout: 1500 }).catch(() => {});
    const selects = await visible(p, '[data-sim-controls] select');
    for (const s of selects) {
      const sel = p.locator('[data-sim-controls] select').nth(s);
      const opts = await sel.locator('option').evaluateAll((o) => o.map((x) => x.value));
      if (opts.length) await sel.selectOption(opts[Math.floor(rnd() * opts.length)]).catch(() => {});
    }
    // Regler auf Zufallswerte (über das Eingabe-Ereignis wie beim Ziehen)
    await p.evaluate((fr) => {
      let j = 0;
      for (const el of document.querySelectorAll('[data-sim-root] input[type=range]')) {
        if (!el.offsetParent) continue;
        const min = +el.min, max = +el.max, step = +el.step || (max - min) / 100;
        el.value = String(min + Math.round((fr[j++ % fr.length] * (max - min)) / step) * step);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, Array.from({ length: 16 }, rnd)).catch(() => {});
    await p.waitForTimeout(250);
    await textCheck(p, v, `${tag} Zufallseinstellung ${k + 1}`);
  }

  // Im Bild ziehen und tippen
  // Nur in den sichtbaren Teil des Bildes unterhalb des festen Seitenkopfs: Ist das Bild höher als das
  // Fenster (390 px), trafen Tipps sonst Logo oder Sprachumschalter (Meldung „seitenwechsel“). Der Kasten
  // wird vor jeder Geste neu gemessen, weil Ziehen die Seite scrollen kann.
  const c = p.locator('[data-sim-stage] canvas').first();
  await c.scrollIntoViewIfNeeded().catch(() => {});
  const area = async () => {
    const b = await c.boundingBox();
    if (!b) return null;
    const vp = p.viewportSize();
    const head = await p.evaluate(() => {
      const h = document.querySelector('header');
      const r = h && getComputedStyle(h).position.match(/fixed|sticky/) ? h.getBoundingClientRect() : null;
      return r ? Math.max(0, r.bottom) : 0;
    });
    const top = Math.max(b.y, head + 4);
    const bottom = Math.min(b.y + b.height, vp.height - 4);
    return bottom - top > 40 ? { x: b.x, y: top, width: b.width, height: bottom - top } : null;
  };
  if (await area()) {
    for (let k = 0; k < 6; k++) {
      const box = await area();
      if (!box) break;
      const x1 = box.x + box.width * (0.1 + 0.8 * rnd()), y1 = box.y + box.height * (0.1 + 0.8 * rnd());
      const x2 = box.x + box.width * (0.1 + 0.8 * rnd()), y2 = box.y + box.height * (0.1 + 0.8 * rnd());
      if (mobile && k % 2) {
        await p.touchscreen.tap(x1, y1).catch(() => {});
      } else {
        await p.mouse.move(x1, y1);
        await p.mouse.down();
        await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 });
        await p.mouse.move(x2, y2, { steps: 4 });
        await p.mouse.up();
      }
      await p.waitForTimeout(120);
    }
    await textCheck(p, v, `${tag} nach Ziehen`);
  }

  // Dunkelmodus
  await p.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
    window.dispatchEvent(new Event('resize'));
  });
  await p.waitForTimeout(400);
  await textCheck(p, v, `${tag} dunkel`);

  // Bild leer? (alle Pixel gleich)
  const blank = await p.evaluate(() => {
    const cv = document.querySelector('[data-sim-stage] canvas');
    if (!cv || !cv.width || !cv.height) return 'kein Canvas';
    try {
      const ctx = cv.getContext('2d');
      if (!ctx) return null;
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      for (let i = 4; i < d.length; i += 4 * 97) if (d[i] !== d[0] || d[i + 1] !== d[1] || d[i + 2] !== d[2] || d[i + 3] !== d[3]) return null;
      return 'Bild ist einfarbig';
    } catch {
      return null;
    }
  });
  if (blank) add(v.id, v.url, 'leer', `${tag}: ${blank}`);

  // Seite zu breit?
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (ov > 2) add(v.id, v.url, `overflow-${tag}`, `${ov}px zu breit nach Bedienung`);
}

async function worker(b, q) {
  const desk = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const mob = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const pages = [await desk.newPage(), await mob.newPage()];
  let cur = null;
  for (const p of pages) {
    p.on('pageerror', (e) => cur && add(cur.id, cur.url, 'pageerror', e.message));
    p.on('console', (m) => {
      if (cur && m.type() === 'error' && !/Failed to load resource/.test(m.text())) add(cur.id, cur.url, 'console', m.text());
    });
    p.on('dialog', (d) => d.dismiss().catch(() => {}));
    p.on('framenavigated', (f) => {
      if (cur && f === p.mainFrame() && !f.url().includes(cur.url.split('?')[0])) add(cur.id, cur.url, 'seitenwechsel', f.url().replace(base, ''));
    });
  }
  while (q.length) {
    const v = q.shift();
    cur = v;
    for (const [i, p] of pages.entries()) {
      try {
        await run(p, v, i === 1);
      } catch (e) {
        add(v.id, v.url, 'ladefehler', `${i ? '390' : '1360'}: ${e.message.split('\n')[0]}`);
      }
    }
  }
}

(async () => {
  const b = await chromium.launch();
  const q = [...views];
  await Promise.all(Array.from({ length: Number(N || 6) }, () => worker(b, q)));
  await b.close();
  fs.writeFileSync(outFile || 'interaktion.json', JSON.stringify(issues, null, 1));
  console.log('fertig', views.length, 'Ansichten,', issues.length, 'Auffälligkeiten');
})();
