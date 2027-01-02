/** Ansichten: Stockwerke, Licht am Boden, Laub wird Erde, Baum und Pilz, Forst oder Mischwald. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, cover, curve, fit, frame, handle, ink, label, loc, paragraph, photo, photoRow, plate, row, slider, split, T, type PanelView } from '../../../sim-core/bio';
import { BAGS, flowers, groundLight, growth, LAYERS, leafArea, LEAF_MAX, LEAVES, N, remaining, spread, spruces, startOf, YEARS, type Bag, type Layer, type Leaf, type Tree } from './model';
import { BAG_NAMES, BAG_WHO, DWELLERS, LAYER_HEIGHT, LAYER_NAMES, LEAF_NAMES, MONTHS, TREE_NAMES } from './names';
import type { TaskFigure } from './tasks';
import { beechCrown, centred, clipBox, disc, forest, layerRect, netBag, spruce } from './draw';

const TAU = Math.PI * 2;
const SOIL = ['#6b4c35', '#8f6e4d'] as const;
const pct = (v: PanelView, x: number): string => `${v.fmt.num(x * 100, x < 0.1 ? 1 : 0)} %`;

/* ---------- Stockwerke ---------- */
export interface Drag {
  at: { x: number; y: number } | null;
}
export function drawLayers(v: PanelView, r: Rect, i: number, state: string, right: number, drag: Drag, place: (k: Layer) => void, redraw: () => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.62, 0.62);
  const green = v.th.series[2]!;
  const red = v.th.series[1]!;
  card(v, a, green);
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Wer lebt in welchem Stockwerk?', 'Who lives in which layer?') : T(v, `${right} von ${DWELLERS.length} richtig`, `${right} of ${DWELLERS.length} correct`), green);
  const z: Rect = { x: a.x + 8, y: y0, w: a.w - 16, h: a.y + a.h - y0 - 8 };
  clipBox(v, z, () => {
    forest(v, z, { tree: 'buche', leaf: 0.95, month: 6, flowers: 0, light: 0.34 });
    for (const k of LAYERS.slice(1)) {
      const q = layerRect(z, k);
      g.strokeStyle = withAlpha('#ffffff', 0.75);
      g.lineWidth = 1.5;
      g.setLineDash([7, 6]);
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.lineTo(q.x + q.w, q.y);
      g.stroke();
      g.setLineDash([]);
    }
  });
  const answer = (j: number): Layer | null => LAYERS.find((k) => k === state[j]) ?? null;
  const pw = f.narrow ? 114 : 120;
  for (const k of LAYERS) {
    const q = layerRect(z, k);
    v.hit(`zu-${k}`, q, loc(v, LAYER_NAMES[k]));
    // eingeordnete Lebewesen, liegen über der Tippfläche des Stockwerks
    const here = DWELLERS.map((_, j) => j).filter((j) => answer(j) === k);
    const room = q.w - pw - 16;
    const s = Math.min(k === 'b' ? q.h * 0.44 : q.h - 3, f.narrow ? 52 : 74);
    const step = Math.min(s + 6, room / Math.max(1, here.length));
    here.forEach((j, n) => {
      const d = DWELLERS[j]!;
      const c: Rect = { x: q.x + pw + 12 + n * step, y: k === 'b' ? q.y + q.h * (n % 2 ? 0.5 : 0.08) : q.y + q.h - s - 1, w: s, h: s };
      const ok = d.at.includes(k);
      const mark = v.hide ? v.th.series[0]! : ok ? green : red;
      roundRect(g, c.x, c.y, c.w, c.h, 9);
      g.fillStyle = withAlpha(ink(v), 0.8);
      g.fill();
      g.strokeStyle = mark;
      g.lineWidth = j === i ? 3 : 1.8;
      g.stroke();
      photo(v, d.pic, { x: c.x + 3, y: c.y + 3, w: c.w - 6, h: c.h - 6 });
      v.hit(`wer-${j + 1}`, c, loc(v, d.name));
    });
    const ph = f.narrow || q.h < 44 ? 25 : 40;
    const p: Rect = { x: q.x + 7, y: q.y + (q.h - ph) / 2, w: pw, h: ph };
    roundRect(g, p.x, p.y, p.w, p.h, 9);
    g.fillStyle = withAlpha(ink(v), 0.9);
    g.fill();
    g.strokeStyle = answer(i) === k ? v.th.series[0]! : withAlpha(v.th.text, 0.25);
    g.lineWidth = answer(i) === k ? 2.5 : 1.2;
    g.stroke();
    label(v, loc(v, LAYER_NAMES[k]), p.x + 9, p.y + (ph > 30 ? 13 : ph / 2), { size: f.narrow ? 13 : 13.5, weight: 650 });
    if (ph > 30) label(v, loc(v, LAYER_HEIGHT[k]), p.x + 9, p.y + 29, { size: 12, color: v.th.muted });
  }

  const d = DWELLERS[i]!;
  const got = answer(i);
  const ok = !!got && d.at.includes(got);
  const c = v.th.series[3]!;
  card(v, b, c);
  const y1 = cardTitle(v, b, loc(v, d.name), c);
  const say = f.narrow ? 74 : 138;
  // Hinweis und Rückmeldung
  const q: Rect = f.narrow ? { x: b.x + 10, y: y1, w: b.w * 0.4, h: b.y + b.h - y1 - 12 } : { x: b.x + 14, y: y1, w: b.w - 28, h: b.y + b.h - say - y1 - 6 };
  const tx = f.narrow ? q.x + q.w + 10 : b.x + 14;
  const tw = b.x + b.w - 14 - tx;
  let ty = f.narrow ? y1 : b.y + b.h - say;
  centred(v, d.pic, q);
  ty += paragraph(v, loc(v, d.clue), tx, ty, tw, { size: 15, weight: 600, maxH: f.narrow ? 64 : 44 }) + 6;
  const tip = !got
    ? T(v, 'Ziehe das Bild in ein Stockwerk.', 'Drag the picture into a layer.')
    : v.hide
      ? T(v, 'Gemerkt. Begründe deine Wahl.', 'Noted. Give reasons for your choice.')
      : ok
        ? `✓ ${loc(v, d.why)}`
        : T(v, 'Dort findest du es selten. Lies den Hinweis noch einmal.', 'You rarely find it there. Read the hint again.');
  paragraph(v, tip, tx, ty, tw, { size: 14.5, maxH: b.y + b.h - ty - 8, color: !got || v.hide ? v.th.muted : ok ? green : red });
  // ziehen
  if (drag.at) {
    const s = f.narrow ? 74 : 104;
    for (const k of LAYERS) {
      const l = layerRect(z, k);
      if (drag.at.y >= l.y && drag.at.y < l.y + l.h && drag.at.x >= l.x && drag.at.x <= l.x + l.w) {
        g.fillStyle = withAlpha(v.th.series[0]!, 0.3);
        g.fillRect(l.x, l.y, l.w, l.h);
      }
    }
    photo(v, d.pic, { x: drag.at.x - s / 2, y: drag.at.y - s / 2, w: s, h: s });
  }
  v.grab(
    'ding',
    q,
    (x, y) => {
      drag.at = { x, y };
      redraw();
    },
    () => {
      const p = drag.at;
      drag.at = null;
      redraw();
      const k = p && LAYERS.find((l) => ((m) => p.x >= m.x && p.x <= m.x + m.w && p.y >= m.y && p.y < m.y + m.h)(layerRect(z, l)));
      if (k) place(k);
    },
  );
}

/* ---------- Licht am Boden ---------- */
export function drawLight(v: PanelView, r: Rect, month: number, tree: Tree, set: (x: { mon?: number }) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.56);
  const gold = v.th.series[3]!;
  const green = v.th.series[2]!;
  const light = groundLight(tree, month);
  const fl = flowers(tree, month);
  card(v, a, green);
  let y = cardTitle(v, a, `${loc(v, TREE_NAMES[tree])}, ${loc(v, MONTHS[month - 1]!)}`, green);
  y += chipRow(v, a.x + 10, y, a.w - 20, (['buche', 'fichte'] as const).map((k) => ({ id: `art-${k}`, name: TREE_NAMES[k], on: k === tree, color: green })), 2) + 8;
  const z: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - y - 8 };
  clipBox(v, z, () => forest(v, z, { tree, leaf: tree === 'buche' ? leafArea(tree, month) / LEAF_MAX : 1, month, flowers: fl, light }));
  // Foto aus der passenden Zeit
  const pic = tree === 'fichte' ? 'fichtenforst' : month === 4 ? 'wald-fruehling' : month >= 5 && month <= 9 ? 'wald-sommer' : null;
  if (pic) {
    const w = f.narrow ? 112 : 168;
    const q: Rect = { x: z.x + z.w - w - 8, y: z.y + 8, w, h: w * 0.72 };
    roundRect(v.g, q.x - 3, q.y - 3, q.w + 6, q.h + 6, 11);
    v.g.fillStyle = ink(v);
    v.g.fill();
    cover(v, pic, q, 9);
  }
  // Lichtmesser am Boden
  plate(v, { x: z.x + 8, y: z.y + z.h * 0.68, w: f.narrow ? 132 : 150, h: 28 }, `${T(v, 'Licht am Boden', 'Light on ground')}: ${v.hide ? '?' : pct(v, light)}`, gold, f.narrow ? 12 : 13.5, true);

  const ex = f.narrow ? 62 : 92;
  const ax = chart(v, b, { title: v.hide ? T(v, 'Wann ist es am Boden am hellsten?', 'When is the ground brightest?') : T(v, 'Licht am Boden im Jahr', 'Light on the ground over the year'), accent: gold, x0: 1, x1: 12, y1: 60, xTicks: [1, 3, 5, 7, 9, 11], yTicks: [0, 20, 40, 60], xText: (m) => loc(v, MONTHS[m - 1]!).slice(0, 3), xLabel: '', yLabel: T(v, '% vom Licht über dem Wald', '% of the light above the forest'), extraBottom: ex });
  if (!v.hide) {
    curve(v, ax, 12, (m) => groundLight(tree === 'buche' ? 'fichte' : 'buche', m) * 100, v.th.muted, { x0: 1, width: 2, dash: [5, 5] });
    curve(v, ax, 12, (m) => groundLight(tree, m) * 100, gold, { x0: 1, width: 3.5, fill: true });
    handle(v, ax, month, light * 100, gold);
  } else handle(v, ax, month, null, gold);
  v.grab('monat', { x: ax.left - 12, y: ax.top - 10, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 34 }, (px) => set({ mon: Math.min(12, Math.max(1, Math.round(ax.invX(px)))) }));
  const say = v.hide
    ? T(v, 'Ziehe durch das Jahr. Beobachte Blätter und Blüten.', 'Drag through the year. Watch leaves and flowers.')
    : tree === 'fichte'
      ? T(v, 'Fichten behalten ihre Nadeln. Im dichten Forst bleibt es das ganze Jahr dunkel, Kräuter fehlen fast ganz.', 'Spruces keep their needles. In a dense plantation it stays dark all year and herbs are almost missing.')
      : fl > 0.3 && light > 0.1
        ? T(v, 'Die Bäume haben noch wenig Laub. Buschwindröschen nutzen das Licht und blühen jetzt.', 'The trees still have few leaves. Wood anemones use the light and flower now.')
        : fl > 0.3
          ? T(v, 'Das Laub ist jetzt ausgetrieben, am Boden wird es dunkel. Die letzten Buschwindröschen verblühen.', 'The leaves have opened now and the ground gets dark. The last wood anemones fade.')
          : light < 0.1 && month < 10
            ? T(v, 'Das dichte Laub fängt fast alles Licht ab. Die Frühblüher haben ihre Blätter schon eingezogen.', 'The dense leaves catch almost all light. The spring flowers have already drawn in their leaves.')
            : month >= 9 && month < 12
              ? T(v, 'Das Laub fällt. Am Boden wird es wieder heller, aber auch kälter.', 'The leaves fall. The ground gets brighter again, but also colder.')
              : T(v, 'Ohne Laub ist es am Boden recht hell, aber zu kalt zum Wachsen.', 'Without leaves the ground is quite bright, but too cold for growth.');
  paragraph(v, say, b.x + 14, ax.bottom + 30, b.w - 28, { size: 14.5, maxH: ex + 6 });
}

/* ---------- Laub wird Erde ---------- */
const BAG_PICS: Record<Bag, readonly string[]> = { grob: ['regenwurm', 'kellerassel', 'pilze'], fein: ['pilze'], steril: [] };
export function drawLitter(v: PanelView, r: Rect, leaf: Leaf, years: number, set: (x: { jahr: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.6);
  const brown = v.th.series[3]!;
  const colors = [v.th.series[2]!, v.th.series[0]!, v.th.series[1]!];
  card(v, a, brown);
  let y = cardTitle(v, a, T(v, `Laub im Netz: ${loc(v, LEAF_NAMES[leaf])}`, `Leaves in a net: ${loc(v, LEAF_NAMES[leaf])}`), brown);
  y += chipRow(v, a.x + 10, y, a.w - 20, LEAVES.map((k) => ({ id: `laub-${k}`, name: LEAF_NAMES[k], on: k === leaf, color: brown })), 3) + 8;
  const low = f.narrow ? 70 : 84;
  const z: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - y - low };
  clipBox(v, z, () => {
    g.fillStyle = v.th.dark ? '#2c3f35' : '#dfead7';
    g.fillRect(z.x, z.y, z.w, z.h);
    const s = g.createLinearGradient(0, z.y + z.h * 0.72, 0, z.y + z.h);
    s.addColorStop(0, SOIL[0]);
    s.addColorStop(1, SOIL[1]);
    g.fillStyle = s;
    g.fillRect(z.x, z.y + z.h * 0.72, z.w, z.h);
  });
  const w = z.w / 3;
  BAGS.forEach((k, n) => {
    const x = z.x + n * w;
    const bag: Rect = { x: x + w * 0.1, y: z.y + 30, w: w * 0.8, h: z.h - 40 };
    netBag(v, bag, leaf, remaining(leaf, k, years), k === 'grob' ? 17 : 6, 5 + n);
    if (k === 'steril') {
      // dichte Hülle
      g.strokeStyle = withAlpha(colors[2]!, 0.7);
      g.lineWidth = 2;
      g.setLineDash([3, 4]);
      roundRect(g, bag.x - 4, bag.y - 2, bag.w + 8, bag.h + 6, 12);
      g.stroke();
      g.setLineDash([]);
    }
    plate(v, { x: x + 4, y: z.y + 4, w: w - 8, h: 24 }, loc(v, BAG_NAMES[k]), colors[n]!, 13, true);
    // wer hineinkommt
    const ly = a.y + a.h - low + 6;
    const pics = BAG_PICS[k];
    const s = Math.min((w - 10) / 3, f.narrow ? 36 : 54);
    pics.forEach((p, j) => centred(v, p, { x: x + w / 2 - (pics.length * s) / 2 + j * s, y: ly, w: s - 3, h: s - 3 }));
    if (!pics.length) label(v, '–', x + w / 2, ly + s / 2, { size: 22, align: 'center', color: v.th.muted });
    // auf dem Handy passt „Tiere, Pilze, Bakterien“ nur in zwei Zeilen
    const who = loc(v, BAG_WHO[k]);
    const cut = f.narrow && who.split(' ').length > 2 ? who.lastIndexOf(' ') : who.length;
    [who.slice(0, cut), who.slice(cut + 1)].filter(Boolean).forEach((t, j) => label(v, t, x + w / 2, a.y + a.h - 24 + j * 14, { size: fit(v, t, 12.5, w - 12), align: 'center', color: v.th.muted }));
  });

  const lh = f.narrow ? 76 : 84;
  const ax = chart(v, b, { title: v.hide ? T(v, 'Wo verschwindet das Laub am schnellsten?', 'Where do the leaves vanish fastest?') : T(v, 'So viel Laub ist übrig', 'This much is left'), accent: brown, x1: YEARS, y1: 100, xTicks: [0, 1, 2, 3], yTicks: [0, 50, 100], xLabel: '', yLabel: '%', extraBottom: lh });
  label(v, T(v, 'Jahre', 'years'), ax.right, ax.bottom + 30, { size: 12, align: 'right', color: v.th.muted });
  if (!v.hide) BAGS.forEach((k, n) => curve(v, ax, YEARS, (t) => remaining(leaf, k, t) * 100, colors[n]!, { width: 3 }));
  handle(v, ax, years, v.hide ? null : remaining(leaf, 'grob', years) * 100, colors[0]!);
  v.grab('jahr', { x: ax.left - 12, y: ax.top - 10, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 34 }, (px) => set({ jahr: Math.min(YEARS, Math.max(0, Math.round(ax.invX(px) * 4) / 4)) }));
  BAGS.forEach((k, n) => row(v, b.x + 14, ax.bottom + 50 + n * 23, b.w - 28, colors[n]!, loc(v, BAG_NAMES[k]), v.hide ? '?' : `${v.fmt.num(remaining(leaf, k, years) * 10, 1)} ${T(v, 'g von 10 g', 'g of 10 g')}`));
}

/* ---------- Baum und Pilz ---------- */
export function drawPartner(v: PanelView, r: Rect, linked: boolean, dry: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.53);
  const sugar = v.th.series[3]!;
  const water = v.th.series[0]!;
  const min = v.th.series[4]!;
  const green = v.th.series[2]!;
  card(v, a, green);
  let y = cardTitle(v, a, linked ? T(v, 'Baum und Steinpilz sind verbunden', 'Tree and mushroom are connected') : T(v, 'Die Verbindung ist getrennt', 'The connection is cut'), linked ? green : v.th.series[1]!);
  y += chipRow(v, a.x + 10, y, a.w - 20, [
    { id: 'pa', name: linked ? { de: 'Verbindung trennen', en: 'Cut the connection' } : { de: 'Wieder verbinden', en: 'Connect again' }, on: linked, color: green },
    { id: 'trocken', name: dry ? { de: 'Boden ist trocken', en: 'Soil is dry' } : { de: 'Boden ist feucht', en: 'Soil is moist' }, on: !dry, color: water },
  ], 2) + 8;
  const lg = 30;
  const z: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - y - lg };
  const gy = z.y + z.h * 0.43;
  const tx = z.x + z.w * 0.24;
  const px = z.x + z.w * 0.78;
  const t = v.still ? 0.3 : v.time;
  const R = Math.min(z.w * 0.19, z.h * 0.165);
  const lens = { x: z.x + z.w * 0.52, y: z.y + z.h - R - 20 };
  // Weg durch den Boden vom Baum zum Pilz
  const path = (q: number, off: number) => ({ x: tx + 14 + (px - tx - 14) * q, y: gy + 8 + Math.sin(q * Math.PI) * z.h * (0.36 + off) });
  clipBox(v, z, () => {
    const sky = g.createLinearGradient(0, z.y, 0, gy);
    sky.addColorStop(0, v.th.dark ? '#27465f' : '#cfe8f7');
    sky.addColorStop(1, v.th.dark ? '#33564a' : '#e8f3e0');
    g.fillStyle = sky;
    g.fillRect(z.x, z.y, z.w, z.h);
    const s = g.createLinearGradient(0, gy, 0, z.y + z.h);
    s.addColorStop(0, dry ? '#a58561' : '#5b402d');
    s.addColorStop(1, dry ? '#c0a27c' : '#7d5d41');
    g.fillStyle = s;
    g.fillRect(z.x, gy, z.w, z.h);
    for (let i = 0; i < 40; i++) {
      const q = (i * 0.618) % 1;
      g.beginPath();
      g.ellipse(z.x + q * z.w, gy + 10 + ((i * 0.377) % 1) * (z.h * 0.5), 2 + (i % 4), 1.6 + (i % 3), i, 0, TAU);
      g.fillStyle = withAlpha(dry ? '#8a6c4b' : '#b79a7b', 0.55);
      g.fill();
    }
    if (dry) {
      g.strokeStyle = withAlpha('#6a4e35', 0.8);
      g.lineWidth = 1.8;
      for (let i = 0; i < 7; i++) {
        const x = z.x + ((i + 0.5) / 7) * z.w;
        g.beginPath();
        g.moveTo(x, gy);
        g.lineTo(x + 5, gy + 9);
        g.lineTo(x - 2, gy + 18 + (i % 3) * 5);
        g.stroke();
      }
    }
    // Baum
    const th = gy - z.y;
    g.fillStyle = '#8b908a';
    g.beginPath();
    g.moveTo(tx - 6, z.y + th * 0.3);
    g.quadraticCurveTo(tx - 7, gy - 12, tx - 15, gy + 3);
    g.lineTo(tx + 15, gy + 3);
    g.quadraticCurveTo(tx + 7, gy - 12, tx + 6, z.y + th * 0.3);
    g.fill();
    beechCrown(g, tx, z.y + 4, Math.min(z.w * 0.42, th * 1.25), th * 0.74, 31, linked || !dry ? 0.95 : 0.55, linked ? ['#3f7f35', '#4f9440', '#2f6b2c', '#63a54c'] : ['#8fa04a', '#a9b25a', '#7e9341', '#c0b45a']);
    // Wurzeln
    g.strokeStyle = '#b69a78';
    g.lineCap = 'round';
    for (let k = -3; k <= 3; k++) {
      g.lineWidth = 6 - Math.abs(k);
      g.beginPath();
      g.moveTo(tx + k * 3, gy);
      g.bezierCurveTo(tx + k * 8, gy + z.h * 0.12, tx + k * 16, gy + z.h * 0.1, tx + k * z.w * 0.05, gy + z.h * (0.3 - Math.abs(k) * 0.035));
      g.stroke();
    }
    // Pilzgeflecht
    g.strokeStyle = withAlpha('#fbf6e6', linked ? 0.95 : 0.55);
    for (let k = 0; k < 13; k++) {
      const off = -0.3 + k * 0.011;
      g.lineWidth = 1.3;
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const q = i / 40;
        if (!linked && q < 0.62) continue;
        const p = path(q, off);
        const jx = Math.sin(q * 30 + k * 2) * 3;
        if (i === 0 || (!linked && (i - 1) / 40 < 0.62)) g.moveTo(p.x, p.y + jx);
        else g.lineTo(p.x, p.y + jx);
      }
      g.stroke();
    }
    // Stoffe wandern
    if (linked)
      for (let i = 0; i < 18; i++) {
        const kind = i % 3;
        const q = (((i * 0.211 + t * 0.09) % 1) + 1) % 1;
        const p = path(kind === 0 ? q : 1 - q, -0.28 + kind * 0.055);
        disc(g, p.x, p.y, 5.5, withAlpha('#1d140c', 0.5));
        disc(g, p.x, p.y, 4.4, [sugar, water, min][kind]!);
      }
  });
  photo(v, 'steinpilz', { x: px - z.w * 0.14, y: z.y + (gy - z.y) * 0.36, w: z.w * 0.28, h: (gy - z.y) * 0.64 + 5 });
  // Lupe: Wurzelspitze mit Pilzmantel
  g.save();
  g.beginPath();
  g.arc(lens.x, lens.y, R, 0, TAU);
  g.fillStyle = dry ? '#b6976f' : '#4a3424';
  g.fill();
  g.clip();
  g.strokeStyle = '#d8c09c';
  g.lineCap = 'round';
  g.lineWidth = R * 0.5;
  g.beginPath();
  g.moveTo(lens.x - R * 1.2, lens.y - R * 0.5);
  g.quadraticCurveTo(lens.x - R * 0.2, lens.y - R * 0.3, lens.x + R * 0.35, lens.y + R * 0.1);
  g.stroke();
  if (linked) {
    for (let k = 0; k < 46; k++) {
      const q = k / 45;
      const side = k % 2 ? 1 : -1;
      const bx = lens.x - R * 1.1 + q * R * 1.6;
      const by = lens.y - R * 0.48 + q * q * R * 0.62 + side * R * 0.28;
      g.strokeStyle = '#fffaf0';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + R * 0.1, by + side * R * 0.2, bx + R * (0.16 + 0.12 * Math.sin(k)), by + side * R * (0.38 + 0.3 * Math.abs(Math.sin(k * 1.7))));
      g.stroke();
    }
    g.strokeStyle = '#fff6df';
    g.lineWidth = 3.5;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(lens.x - R * 1.2, lens.y - R * 0.5 + side * R * 0.27);
      g.quadraticCurveTo(lens.x - R * 0.2, lens.y - R * 0.3 + side * R * 0.27, lens.x + R * 0.38, lens.y + R * 0.1 + side * R * 0.26);
      g.stroke();
    }
    g.beginPath();
    g.arc(lens.x + R * 0.36, lens.y + R * 0.1, R * 0.27, -1.3, 1.5);
    g.stroke();
  }
  g.restore();
  g.beginPath();
  g.arc(lens.x, lens.y, R, 0, TAU);
  g.strokeStyle = v.th.dark ? '#dfe7ef' : '#33475b';
  g.lineWidth = 3;
  g.stroke();
  if (!v.hide) plate(v, { x: lens.x - 76, y: lens.y + R - 8, w: 152, h: 24 }, linked ? T(v, 'Pilz umhüllt Wurzel', 'fungus wraps the root') : T(v, 'Wurzel allein', 'root alone'), linked ? green : v.th.series[1]!, 13);
  // Legende
  const items: [string, string][] = [
    [sugar, T(v, 'Zucker', 'sugar')],
    [water, T(v, 'Wasser', 'water')],
    [min, T(v, 'Mineralstoffe', 'minerals')],
  ];
  items.forEach(([c, s], i) => {
    const x = a.x + 18 + (i * (a.w - 24)) / 3;
    disc(g, x, a.y + a.h - 15, 5, c);
    label(v, s, x + 10, a.y + a.h - 15, { size: 13 });
  });

  card(v, b, green);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Welche Buche wächst besser?', 'Which beech grows better?') : T(v, 'Junge Buchen nach 3 Jahren', 'Young beeches after 3 years'), green);
  const say = f.narrow ? 74 : 142;
  const q: Rect = { x: b.x + 12, y: y1, w: b.w - 24, h: b.y + b.h - say - y1 - 4 };
  const base = q.y + q.h - 46;
  clipBox(v, q, () => {
    g.fillStyle = v.th.dark ? '#25404f' : '#e3f0f8';
    g.fillRect(q.x, q.y, q.w, q.h);
    g.fillStyle = dry ? '#b39470' : '#6b4c35';
    g.fillRect(q.x, base, q.w, q.h);
    ([true, false] as const).forEach((mit, i) => {
      const x = q.x + q.w * (i ? 0.74 : 0.26);
      const h = (base - q.y - 16) * 0.86 * (v.hide ? 0.6 : growth(mit, dry));
      g.strokeStyle = '#85796a';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, base + 2);
      g.lineTo(x, base - h * 0.85);
      g.stroke();
      beechCrown(g, x, base - h, h * 0.62, h * 0.72, 50 + i, 0.5, ['#4f9440', '#63a54c', '#3f7f35', '#7bb85c']);
      if (linked === mit) {
        g.fillStyle = withAlpha(green, 0.25);
        g.fillRect(q.x + (i ? q.w / 2 : 0), base + 24, q.w / 2, 22);
      }
      label(v, mit ? T(v, 'mit Pilz', 'with fungus') : T(v, 'ohne Pilz', 'without fungus'), x, base + 35, { size: 14, weight: 700, align: 'center', color: '#ffffff' });
      label(v, v.hide ? '?' : `${Math.round(growth(mit, dry) * 60)} cm`, x, base + 14, { size: 14, weight: 650, align: 'center', color: '#ffffff' });
    });
  });
  const text = v.hide
    ? T(v, 'Was gibt der Baum? Was gibt der Pilz?', 'What does the tree give? What does the fungus give?')
    : dry
      ? T(v, 'Die feinen Pilzfäden erreichen Wasser, an das die Wurzel nicht kommt. Der Vorteil wird bei Trockenheit größer. Höhen: Modellwerte.', 'The fine threads reach water that the root cannot reach. The advantage grows in dry soil. Heights: model values.')
      : T(v, 'Der Baum gibt Zucker ab. Der Pilz liefert Wasser und Mineralstoffe. Beide haben einen Vorteil. Höhen: Modellwerte.', 'The tree gives sugar. The fungus supplies water and minerals. Both benefit. Heights: model values.');
  paragraph(v, text, b.x + 14, b.y + b.h - say + 4, b.w - 28, { size: 14.5, maxH: say - 12 });
}

/* ---------- Forst oder Mischwald ---------- */
export function drawStand(v: PanelView, r: Rect, share: number, seed: number, start: number, step: number, set: (x: { p?: number }) => void): { hit: number; spruce: number } {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.64);
  const green = v.th.series[2]!;
  const red = v.th.series[1]!;
  const trees = spruces(share, seed);
  const from = startOf(trees, start, seed);
  const d = spread(trees, from);
  const ill = (i: number): boolean => step > 0 && d[i]! >= 0 && d[i]! < step;
  const hit = d.filter((_, i) => ill(i)).length;
  const all = trees.filter(Boolean).length;
  card(v, a, green);
  const y = cardTitle(v, a, share === 100 ? T(v, 'Forst nur aus Fichten', 'Plantation of spruce only') : share >= 80 ? T(v, `Fast nur Fichten: ${share} von 100`, `Almost only spruce: ${share} of 100`) : T(v, `Mischwald: ${share} von 100 sind Fichten`, `Mixed forest: ${share} of 100 are spruces`), green);
  const sh = 52;
  const s = Math.min((a.w - 20) / N, (a.y + a.h - sh - y) / N);
  const x0 = a.x + (a.w - s * N) / 2;
  clipBox(v, { x: x0, y, w: s * N, h: s * N }, () => {
    g.fillStyle = v.th.dark ? '#2c3a2a' : '#c9d9b0';
    g.fillRect(x0, y, s * N, s * N);
  });
  trees.forEach((isSpruce, i) => {
    const cx = x0 + ((i % N) + 0.5) * s;
    const cy = y + (Math.floor(i / N) + 0.5) * s;
    gridTree(v, isSpruce, cx, cy, s, ill(i));
    if (!isSpruce) return;
    if (step > 0 && d[i] === step - 1) {
      const img = v.image('borkenkaefer');
      const w = s * 0.62;
      if (img) g.drawImage(img, cx - w / 2, cy - w * 0.35, w, w);
      mark(v, cx, cy, s);
    }
    if (i === from && step === 0) mark(v, cx, cy, s);
    v.hit(`baum-${i}`, { x: cx - s / 2, y: cy - s / 2, w: s, h: s }, T(v, `Fichte ${i + 1}`, `Spruce ${i + 1}`));
  });
  slider(v, { x: a.x + 14, y: a.y + a.h - sh + 6, w: a.w - 28, h: 40 }, { id: 'p', text: T(v, 'Anteil Fichten', 'Share of spruce'), value: `${share} %`, min: 10, max: 100, x: share, color: green, set: (x) => set({ p: Math.round(x / 10) * 10 }) });

  const end = step > 0 && !d.some((q) => q >= step);
  const many = hit / all > 0.5;
  card(v, b, red);
  const title = step === 0 ? T(v, 'Borkenkäfer', 'Bark beetle') : v.hide ? T(v, 'Wie weit kommen die Käfer?', 'How far do the beetles get?') : end ? T(v, `${hit} von ${all} Fichten befallen`, `${hit} of ${all} spruces infested`) : T(v, 'Die Käfer breiten sich aus', 'The beetles are spreading');
  const y1 = cardTitle(v, b, title, red);
  const low = f.narrow ? 72 : 172;
  const pic: Rect = f.narrow ? { x: b.x + 10, y: y1, w: b.w * 0.42, h: b.y + b.h - y1 - 10 } : { x: b.x + 12, y: y1, w: b.w - 24, h: b.y + b.h - low - y1 - 4 };
  if (step === 0) centred(v, 'borkenkaefer', { x: pic.x + 8, y: pic.y + 4, w: pic.w - 16, h: pic.h - 8 });
  else if (v.hide || !end) cover(v, share > 70 ? 'fichtenforst' : 'buchenwald', pic);
  else cover(v, many ? 'fichten-tot' : share > 70 ? 'fichtenforst' : 'buchenwald', pic);
  const tx = f.narrow ? pic.x + pic.w + 12 : b.x + 14;
  const tw = b.x + b.w - 12 - tx;
  let ty = f.narrow ? y1 + 6 : b.y + b.h - low + 12;
  row(v, tx, ty, tw, '#3b7450', T(v, 'Fichten', 'spruces'), String(all));
  row(v, tx, ty + 24, tw, red, T(v, 'befallen', 'infested'), v.hide ? '?' : String(hit));
  ty += 42;
  const text = v.hide
    ? T(v, 'Vergleiche viele und wenige Fichten.', 'Compare many and few spruces.')
    : step === 0
      ? T(v, 'Tippe eine Fichte an. Dort beginnen die Käfer. Im Modell kommen sie nur zur Fichte direkt daneben.', 'Tap a spruce. The beetles start there. In the model they only reach the spruce right next to it.')
      : !end
        ? T(v, 'Buchen und andere Laubbäume befällt dieser Käfer nicht.', 'This beetle does not attack beeches and other broad-leaved trees.')
        : many
          ? T(v, 'Fast jede Fichte hat eine Fichte als Nachbarn. So gibt es kaum ein Hindernis.', 'Almost every spruce has a spruce as its neighbour. There is hardly any obstacle.')
          : T(v, 'Andere Bäume stehen dazwischen und halten die Käfer auf. Der Wald bleibt erhalten.', 'Other trees stand in between and stop the beetles. The forest remains.');
  paragraph(v, text, tx, ty, tw, { size: 14.5, maxH: b.y + b.h - ty - 8 });
  return { hit, spruce: all };
}

/** ein Baum im Raster */
function gridTree(v: PanelView, isSpruce: boolean, cx: number, cy: number, s: number, sick: boolean): void {
  const g = v.g;
  if (isSpruce) {
    spruce(g, cx, cy - s * 0.47, cy + s * 0.44, s * 0.72, sick ? '#a8603a' : '#3b7450', sick ? '#8a4a2c' : '#2a5a3c');
    return;
  }
  g.fillStyle = '#85796a';
  g.fillRect(cx - s * 0.05, cy, s * 0.1, s * 0.44);
  for (const [dx, dy, q, c] of [[-0.17, 0, 0.19, '#7cb84f'], [0.17, 0, 0.19, '#6aa844'], [0, -0.17, 0.22, '#93cb63'], [0, 0.05, 0.19, '#82bf55']] as const) disc(g, cx + dx * s, cy + dy * s, q * s, c);
}
function mark(v: PanelView, cx: number, cy: number, s: number): void {
  v.g.strokeStyle = v.th.series[1]!;
  v.g.lineWidth = 2.5;
  roundRect(v.g, cx - s / 2 + 1, cy - s / 2 + 1, s - 2, s - 2, 6);
  v.g.stroke();
}
export function drawTaskPic(v: PanelView, r: Rect, fig: TaskFigure): void {
  if ('pics' in fig) return photoRow(v, r, fig.pics);
  const s = Math.min((r.w - 24) / fig.size, (r.h - 24) / fig.size);
  const x0 = r.x + (r.w - s * fig.size) / 2;
  const y0 = r.y + (r.h - s * fig.size) / 2;
  const box: Rect = { x: x0, y: y0, w: s * fig.size, h: s * fig.size };
  clipBox(v, box, () => {
    v.g.fillStyle = v.th.dark ? '#2c3a2a' : '#c9d9b0';
    v.g.fillRect(box.x, box.y, box.w, box.h);
  });
  fig.trees.forEach((t, i) => {
    const cx = x0 + ((i % fig.size) + 0.5) * s;
    const cy = y0 + (Math.floor(i / fig.size) + 0.5) * s;
    gridTree(v, t, cx, cy, s, false);
    if (i === fig.start) mark(v, cx, cy, s);
  });
}
