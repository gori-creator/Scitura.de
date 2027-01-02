/** Ansichten: Kescherprobe, See im Jahr, Nährstoffe, Selbstreinigung, Süß oder salzig. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, cover, curve, fit, frame, handle, label, loc, meter, paragraph, photo, photoRow, plate, row, slider, split, T, type PanelView } from '../../../sim-core/bio';
import { algae, ANIMALS, CATCH, CLASSES, classOf, counts, DAYS, DEPTH, even, groundO2, ice, index, lake, light, LIMITS, mixDepth, NEED, river, saltDensity, SAPROBIC, sight, WATERS } from './model';
import { ANIMAL_MARKS, ANIMAL_NAMES, MONTHS, SITES, WATER_NAMES } from './names';

const TAU = Math.PI * 2;
const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const dec = (v: PanelView, x: number, d = 1): string => x.toFixed(d).replace('.', v.lang === 'de' ? ',' : '.');
/** genau auf die Fläche beschnitten, Ecken rund */
function clipBox(v: PanelView, r: Rect, draw: () => void, radius = 10): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  draw();
  v.g.restore();
}
function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
}
function centred(v: PanelView, key: string, r: Rect, turn = 0): void {
  const img = v.image(key);
  if (!img) return;
  const k = Math.min(r.w / img.width, r.h / img.height);
  v.g.save();
  v.g.translate(r.x + r.w / 2, r.y + r.h / 2);
  v.g.rotate(turn);
  v.g.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
  v.g.restore();
}
/** Farben der Güteklassen von Blau bis Rot, wie auf Gewässerkarten */
const CLASS_COLORS = ['#3b82d6', '#5cb3e0', '#3f9d5a', '#a6c64a', '#e8c93a', '#e8933a', '#cf4436'] as const;

/* ---------- Kescherprobe ---------- */
export function drawCatch(v: PanelView, r: Rect, site: number, done: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.47, 0.44);
  const blue = v.th.series[0]!;
  const list = CATCH[site]!;
  const n = counts(site, done);
  const all = list.every((_, i) => done[i] === '1');
  card(v, a, blue);
  let y = cardTitle(v, a, T(v, `Kescherprobe: ${SITES[site]!.de}`, `Net sample: ${SITES[site]!.en}`), blue, loc(v, SITES[site]!));
  y += chipRow(v, a.x + 10, y, a.w - 20, SITES.map((s, i) => ({ id: `ort-${i + 1}`, name: s, on: i === site, color: blue })), f.narrow ? 3 : 3) + 8;
  const z: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - y - 10 };
  // weiße Schale mit Wasser
  roundRect(g, z.x, z.y, z.w, z.h, 22);
  g.fillStyle = v.th.dark ? '#c9d3dc' : '#ffffff';
  g.fill();
  g.strokeStyle = v.th.dark ? '#eef3f7' : '#b9c7d4';
  g.lineWidth = 3;
  g.stroke();
  const q: Rect = { x: z.x + 9, y: z.y + 9, w: z.w - 18, h: z.h - 18 };
  clipBox(
    v,
    q,
    () => {
      const c = ['#d8eef6', '#dcebd9', '#d8d3b4'][site]!;
      const w = g.createRadialGradient(q.x + q.w / 2, q.y + q.h / 2, 20, q.x + q.w / 2, q.y + q.h / 2, q.w * 0.7);
      w.addColorStop(0, c);
      w.addColorStop(1, mixColor(c, '#5f7f86', 0.28));
      g.fillStyle = w;
      g.fillRect(q.x, q.y, q.w, q.h);
      const s = seededRandom(site * 7 + 3);
      for (let i = 0; i < 26; i++) {
        g.beginPath();
        g.ellipse(q.x + s() * q.w, q.y + s() * q.h, 2 + s() * 5, 1.5 + s() * 3, s() * 3, 0, TAU);
        g.fillStyle = withAlpha(['#8a8f86', '#7c8a5a', '#54483a'][site]!, 0.45);
        g.fill();
      }
      g.globalAlpha = 0.9;
      const k = Math.min(q.w * 0.34, q.h * 0.34);
      centred(v, 'kescher', { x: q.x + q.w - k - 2, y: q.y + q.h - k - 2, w: k, h: k });
      g.globalAlpha = 1;
    },
    15,
  );
  const cols = q.w > q.h * 1.5 ? 5 : q.w > q.h ? 4 : 3;
  const rows = Math.ceil((list.length + 1) / cols);
  const cw = q.w / cols;
  const ch = q.h / rows;
  const s = seededRandom(site * 31 + 5);
  const t = v.still ? 0 : v.time;
  list.forEach((k, i) => {
    const jx = (s() - 0.5) * cw * 0.16;
    const jy = (s() - 0.5) * ch * 0.12;
    const turn = (s() - 0.5) * 1.1;
    const c: Rect = { x: q.x + (i % cols) * cw + cw * 0.06 + jx, y: q.y + Math.floor(i / cols) * ch + ch * 0.06 + jy, w: cw * 0.88, h: ch * 0.88 };
    const counted = done[i] === '1';
    g.globalAlpha = counted ? 0.25 : 1;
    centred(v, ANIMALS[k]!, c, turn + (counted ? 0 : Math.sin(t * 1.7 + i * 1.9) * 0.07));
    g.globalAlpha = 1;
    if (counted) label(v, '✓', c.x + c.w / 2, c.y + c.h / 2, { size: 22, weight: 700, align: 'center', color: '#1c6b41' });
    v.hit(`tier-${i}`, { x: q.x + (i % cols) * cw, y: q.y + Math.floor(i / cols) * ch, w: cw, h: ch }, T(v, `Tier ${i + 1}`, `Animal ${i + 1}`));
  });

  // Zählliste
  card(v, b, v.th.series[2]!);
  const S = index(n);
  const title = !S ? T(v, 'Tippe die Tiere in der Schale an', 'Tap the animals in the tray') : v.hide ? T(v, 'Wie sauber ist das Wasser?', 'How clean is the water?') : T(v, `Index ${dec(v, S, 2)}${all ? '' : ' bis jetzt'}`, `Index ${dec(v, S, 2)}${all ? '' : ' so far'}`);
  const y1 = cardTitle(v, b, title, v.th.series[2]!);
  const foot = f.narrow ? 78 : 100;
  const rh = (b.y + b.h - foot - y1 - 20) / 6;
  const X = b.x + 12;
  const R = b.x + b.w - 14;
  const c1 = R - (f.narrow ? 124 : 142);
  const c2 = R - (f.narrow ? 70 : 74);
  label(v, T(v, 'Zeigerwert', 'value'), c1 + 20, y1 + 7, { size: 12, align: 'right', color: v.th.muted });
  label(v, T(v, 'Anzahl', 'count'), c2 + 16, y1 + 7, { size: 12, align: 'right', color: v.th.muted });
  label(v, T(v, 'Produkt', 'product'), R, y1 + 7, { size: 12, align: 'right', color: v.th.muted });
  ANIMALS.forEach((k, i) => {
    const cy = y1 + 20 + (i + 0.5) * rh;
    const on = n[i]! > 0;
    if (on) {
      roundRect(g, b.x + 8, cy - rh / 2 + 1, b.w - 16, rh - 2, 8);
      g.fillStyle = withAlpha(CLASS_COLORS[classOf(SAPROBIC[i]!)]!, v.th.dark ? 0.26 : 0.16);
      g.fill();
    }
    const im = Math.min(rh - 4, 46);
    centred(v, k, { x: X, y: cy - im / 2, w: im, h: im });
    const tx = X + im + 7;
    const room = c1 - 8 - tx;
    const two = rh > 34;
    const name = loc(v, ANIMAL_NAMES[i]!);
    label(v, name, tx, cy - (two ? 8 : 0), { size: fit(v, name, 13.5, room, 650), weight: 650 });
    const m = loc(v, ANIMAL_MARKS[i]!);
    if (two) label(v, m, tx, cy + 9, { size: fit(v, m, 12, room), color: v.th.muted });
    label(v, dec(v, SAPROBIC[i]!), c1 + 20, cy, { size: 14, align: 'right' });
    label(v, on ? String(n[i]) : '–', c2 + 16, cy, { size: 14, align: 'right', weight: 700 });
    label(v, on ? (v.hide ? '?' : dec(v, n[i]! * SAPROBIC[i]!)) : '–', R, cy, { size: 14, align: 'right' });
  });
  // Güteskala
  const by = b.y + b.h - foot + 8;
  const sum = n.reduce((p, q2) => p + q2, 0);
  const line = S ? T(v, `Summe der Produkte : ${sum} Tiere = ${v.hide ? '?' : dec(v, S, 2)}`, `sum of products ÷ ${sum} animals = ${v.hide ? '?' : dec(v, S, 2)}`) : T(v, 'Güteklassen von sauber bis stark belastet', 'quality classes from clean to heavily polluted');
  label(v, line, X, by + 4, { size: fit(v, line, 13.5, b.w - 26) });
  const sx = b.x + 14;
  const sw = b.w - 28;
  const P = (s2: number) => sx + ((s2 - 1) / 3) * sw;
  const sy = by + (f.narrow ? 24 : 32);
  CLASSES.forEach((c, i) => {
    const x0 = P(LIMITS[i]!);
    const x1 = P(LIMITS[i + 1]!);
    g.fillStyle = CLASS_COLORS[i]!;
    g.fillRect(x0, sy, x1 - x0 - 1.5, 16);
    label(v, c, (x0 + x1) / 2, sy + 28, { size: 12, align: 'center', weight: !v.hide && S && classOf(S) === i ? 750 : 450 });
  });
  if (S && !v.hide) {
    const x = P(S);
    g.beginPath();
    g.moveTo(x, sy + 3);
    g.lineTo(x - 7, sy - 9);
    g.lineTo(x + 7, sy - 9);
    g.closePath();
    g.fillStyle = v.th.text;
    g.fill();
  }
}

/* ---------- See im Jahr ---------- */
/** Farbe der Wassertemperatur, 4 °C tiefblau */
const warm = (t: number): string => (t < 12 ? mixColor('#1f4f9c', '#3d9bd1', clampTo((t - 4) / 8, 0, 1)) : mixColor('#3d9bd1', '#f0a35a', clampTo((t - 12) / 10, 0, 1)));
export function drawLake(v: PanelView, r: Rect, month: number, wind: number, z: number, set: (x: { mon?: number; wind?: number; z?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.58);
  const blue = v.th.series[0]!;
  const green = v.th.series[2]!;
  const red = v.th.series[3]!;
  const frozen = ice(month);
  const m = mixDepth(month, wind);
  const full = m >= DEPTH;
  card(v, a, blue);
  const state = frozen ? T(v, 'Eis', 'ice') : full ? T(v, 'alles mischt sich', 'everything mixes') : even(month) ? T(v, 'kaum Wind', 'hardly any wind') : T(v, 'geschichtet', 'layered');
  const y = cardTitle(v, a, `${loc(v, MONTHS[month - 1]!)}${v.hide ? '' : `: ${state}`}`, blue);
  const sh = f.narrow ? 90 : 52;
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - sh - y - 4 };
  const top = q.y + q.h * 0.24;
  const bottom = q.y + q.h - 16;
  const Y = (d: number) => top + (d / DEPTH) * (bottom - top);
  const t = v.still ? 0.4 : v.time;
  /** Ufer und Grund: halbe Breite in der Tiefe d */
  const mid = q.x + q.w / 2;
  const half = (d: number) => q.w * 0.47 * (1 - 0.5 * (d / DEPTH) ** 2.2);
  clipBox(v, q, () => {
    const sky = g.createLinearGradient(0, q.y, 0, top);
    sky.addColorStop(0, v.th.dark ? '#24435f' : '#bfe1f6');
    sky.addColorStop(1, v.th.dark ? '#3b5c6c' : '#eaf5fa');
    g.fillStyle = sky;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.fillStyle = v.th.dark ? '#33503a' : '#9fc389';
    g.beginPath();
    g.moveTo(q.x, top);
    for (let i = 0; i <= 24; i++) g.lineTo(q.x + (i / 24) * q.w, top - 8 - 8 * Math.abs(Math.sin(i * 1.3)) - 4 * Math.sin(i * 2.9));
    g.lineTo(q.x + q.w, top);
    g.fill();
    g.fillStyle = '#8a6b4b';
    g.fillRect(q.x, top - 2, q.w, q.h);
    // Wasser
    g.beginPath();
    g.moveTo(mid - half(0), top);
    for (let d = 0; d <= DEPTH; d++) g.lineTo(mid - half(d), Y(d));
    for (let d = DEPTH; d >= 0; d--) g.lineTo(mid + half(d), Y(d));
    g.closePath();
    g.save();
    g.clip();
    const w = g.createLinearGradient(0, top, 0, bottom);
    for (let i = 0; i <= 20; i++) w.addColorStop(i / 20, v.hide ? '#3d86c0' : warm(lake(month, wind, (i / 20) * DEPTH).t));
    g.fillStyle = w;
    g.fillRect(q.x, top, q.w, q.h);
    // Wirbel in der durchmischten Schicht
    if (!frozen && wind > 0 && !v.hide) {
      const deep = Math.min(DEPTH, m);
      const n = Math.max(2, Math.min(5, Math.round((q.w * 0.8) / (Y(deep) - top + 40))));
      g.strokeStyle = withAlpha('#ffffff', 0.75);
      for (let i = 0; i < n; i++) {
        const cx = mid + ((i + 0.5) / n - 0.5) * q.w * 0.76;
        const rx = (q.w * 0.3) / n;
        const ry = ((Y(deep) - top) / 2) * 0.72;
        const cy = top + (Y(deep) - top) / 2;
        const dir = i % 2 ? 1 : -1;
        g.lineWidth = 1.5;
        g.globalAlpha = 0.45;
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
        for (let k = 0; k < 4; k++) {
          const p = (k / 4) * TAU + dir * t * (0.25 + wind * 0.12);
          disc(g, cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, 3.2, '#ffffff');
        }
      }
    }
    g.restore();
    // Schilf und Eis
    photo(v, 'schilf', { x: q.x + 2, y: top - q.h * 0.2, w: q.w * 0.16, h: q.h * 0.23 });
    photo(v, 'schilf', { x: q.x + q.w - q.w * 0.15, y: top - q.h * 0.17, w: q.w * 0.14, h: q.h * 0.2 });
    if (frozen) {
      g.fillStyle = '#eef8ff';
      g.fillRect(mid - half(0), top - 4, 2 * half(0), 10);
      g.strokeStyle = '#a9cbe0';
      g.lineWidth = 1;
      g.strokeRect(mid - half(0), top - 4, 2 * half(0), 10);
    } else {
      // Wellen
      g.strokeStyle = withAlpha('#ffffff', 0.9);
      g.lineWidth = 2;
      g.beginPath();
      for (let x = mid - half(0); x <= mid + half(0); x += 4) {
        const wy = top + Math.sin(x * 0.07 - t * 3) * wind * 0.45;
        if (x === mid - half(0)) g.moveTo(x, wy);
        else g.lineTo(x, wy);
      }
      g.stroke();
    }
    // Wind
    if (wind > 0)
      for (let i = 0; i < 3; i++) {
        const x = q.x + q.w * (0.25 + i * 0.2) + ((t * wind * 5) % 30);
        const yy = q.y + 16 + i * 9;
        const len = 14 + wind * 4;
        g.strokeStyle = withAlpha(v.th.dark ? '#ffffff' : '#33536b', 0.75);
        g.lineWidth = 2.5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, yy);
        g.lineTo(x + len, yy);
        g.moveTo(x + len - 6, yy - 5);
        g.lineTo(x + len, yy);
        g.lineTo(x + len - 6, yy + 5);
        g.stroke();
      }
    const s = Math.min(q.w * 0.4, 210);
    const fy = Y(v.hide ? 7 : frozen ? 14 : clampTo(full ? 11 : Math.max(3, m * 0.7), 4, 13));
    centred(v, 'hecht', { x: mid - s * 0.62 + Math.sin(t * 0.4) * q.w * 0.08, y: fy - s * 0.25, w: s, h: s * 0.5 });
  });
  for (const d of [0, 10, 20]) label(v, `${d} m`, q.x + 8, Y(d) + (d === 0 ? 14 : -7), { size: 12.5, weight: 650, color: '#ffffff' });
  // Messfühler
  const px = mid + q.w * 0.2;
  const here = lake(month, wind, z);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(px, top - 8);
  g.lineTo(px, Y(z));
  g.stroke();
  disc(g, px, Y(z), 10, '#ffffff');
  disc(g, px, Y(z), 6.5, red);
  plate(v, { x: px + 16, y: clampTo(Y(z) - 14, top, bottom - 28), w: 62, h: 28 }, v.hide ? '? °C' : `${dec(v, here.t)} °C`, red, 13, true);
  v.grab('fuehler', { x: px - 26, y: top - 14, w: 110, h: bottom - top + 22 }, (_, yy) => set({ z: clampTo(Math.round(((yy - top) / (bottom - top)) * DEPTH), 0, DEPTH) }));
  const w1 = f.narrow ? a.w - 28 : (a.w - 46) / 2;
  const s0 = a.y + a.h - sh + 6;
  slider(v, { x: a.x + 14, y: s0, w: w1, h: 40 }, { id: 'mon', text: T(v, 'Monat', 'Month'), value: loc(v, MONTHS[month - 1]!), min: 1, max: 12, x: month, color: blue, set: (x) => set({ mon: Math.round(x) }) });
  slider(v, { x: f.narrow ? a.x + 14 : a.x + 32 + w1, y: f.narrow ? s0 + 40 : s0, w: w1, h: 40 }, { id: 'wind', text: T(v, 'Wind', 'Wind'), value: `${wind} m/s`, min: 0, max: 10, x: wind, color: v.th.series[4]!, set: (x) => set({ wind: Math.round(x) }) });

  // Profil mit der Tiefe nach unten
  card(v, b, red);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Wie ändert es sich mit der Tiefe?', 'How does it change with depth?') : T(v, 'So ist es in der Tiefe', 'This is what it is like at depth'), red);
  const low = f.narrow ? 66 : 132;
  const ax = { l: b.x + 48, r: b.x + b.w - 20, t: y1 + 20, b: b.y + b.h - low - 10 };
  const PX = (x: number) => ax.l + (x / 25) * (ax.r - ax.l);
  const PY = (d: number) => ax.t + (d / DEPTH) * (ax.b - ax.t);
  for (const d of [0, 5, 10, 15, 20]) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(ax.l, PY(d));
    g.lineTo(ax.r, PY(d));
    g.stroke();
    if (!f.narrow || d % 10 === 0) label(v, `${d} m`, ax.l - 7, PY(d), { size: 12, align: 'right', color: v.th.muted });
  }
  for (const x of [0, 5, 10, 15, 20, 25]) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(PX(x), ax.t);
    g.lineTo(PX(x), ax.b);
    g.stroke();
    label(v, String(x), PX(x), ax.t - 10, { size: 12, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(ax.r, ax.t);
  g.lineTo(ax.l, ax.t);
  g.lineTo(ax.l, ax.b);
  g.stroke();
  const line = (get: (d: number) => number, color: string): void => {
    g.strokeStyle = color;
    g.lineWidth = 3.2;
    g.beginPath();
    for (let i = 0; i <= 100; i++) {
      const d = (i / 100) * DEPTH;
      if (i) g.lineTo(PX(get(d)), PY(d));
      else g.moveTo(PX(get(d)), PY(d));
    }
    g.stroke();
  };
  if (!v.hide) {
    line((d) => lake(month, wind, d).o2, green);
    line((d) => lake(month, wind, d).t, red);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.setLineDash([5, 4]);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax.l, PY(z));
  g.lineTo(ax.r, PY(z));
  g.stroke();
  g.setLineDash([]);
  if (!v.hide) {
    disc(g, PX(here.t), PY(z), 6, red);
    disc(g, PX(here.o2), PY(z), 6, green);
  }
  const ry = b.y + b.h - low + 8;
  row(v, b.x + 14, ry, b.w - 28, red, T(v, `Temperatur in ${z} m`, `temperature at ${z} m`), v.hide ? '?' : `${dec(v, here.t)} °C`);
  row(v, b.x + 14, ry + 22, b.w - 28, green, T(v, `Sauerstoff in ${z} m`, `oxygen at ${z} m`), v.hide ? '?' : `${dec(v, here.o2)} mg/L`);
  const say = v.hide
    ? T(v, 'Ziehe den Fühler nach unten.', 'Pull the sensor down.')
    : frozen
      ? T(v, 'Wasser mit 4 °C ist am dichtesten und liegt unten. Der See friert von oben zu, unten überleben die Fische.', 'Water at 4 °C is densest and lies at the bottom. The lake freezes from above, fish survive below.')
      : full
        ? T(v, 'Alles Wasser ist fast gleich dicht. Der Wind mischt bis zum Grund und bringt Sauerstoff hinab.', 'All the water has almost the same density. The wind mixes down to the bottom and brings oxygen down.')
        : even(month)
          ? T(v, 'Oben und unten ist das Wasser fast gleich warm. Ohne Wind mischt es sich aber kaum.', 'The water is almost equally warm at the top and bottom. But without wind it hardly mixes.')
          : T(v, 'Warmes Wasser ist leichter und schwimmt oben. Der Wind mischt nur diese Schicht. Unten wird Sauerstoff knapp.', 'Warm water is lighter and floats on top. The wind only mixes this layer. Oxygen gets scarce below.');
  if (!f.narrow) paragraph(v, say, b.x + 14, ry + 38, b.w - 28, { size: 14.5, maxH: low - 50 });
}

/* ---------- Nährstoffe und Sichttiefe ---------- */
export function drawNutrients(v: PanelView, r: Rect, p: number, z: number, set: (x: { p?: number; zs?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.52);
  const green = v.th.series[2]!;
  const blue = v.th.series[0]!;
  const red = v.th.series[1]!;
  const s = sight(p);
  const al = algae(p);
  const seen = z < s;
  card(v, a, green);
  const y = cardTitle(v, a, seen ? T(v, 'Die Scheibe ist noch zu sehen', 'The disc can still be seen') : T(v, 'Die Scheibe ist verschwunden', 'The disc has vanished'), seen ? green : red);
  const sh = 50;
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - sh - y - 4 };
  const top = q.y + q.h * 0.15;
  const bottom = q.y + q.h - 22;
  const Y = (d: number) => top + 14 + (d / 12) * (bottom - top - 26);
  const t = v.still ? 0.3 : v.time;
  const clear = mixColor('#4aa3cf', '#5f9a2f', Math.min(1, al * 1.25));
  clipBox(v, q, () => {
    g.fillStyle = v.th.dark ? '#3b5c6c' : '#d9eefa';
    g.fillRect(q.x, q.y, q.w, q.h);
    const w = g.createLinearGradient(0, top, 0, bottom);
    w.addColorStop(0, clear);
    w.addColorStop(1, mixColor(clear, '#0d2b33', 0.62));
    g.fillStyle = w;
    g.fillRect(q.x, top, q.w, q.h);
    // Scheibe: wird mit der Tiefe blasser
    const dw = Math.min(q.w * 0.3, 118);
    const dx = q.x + q.w * 0.5;
    const img = v.image('secchi-scheibe');
    g.strokeStyle = '#d9c39a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(dx, q.y);
    g.lineTo(dx, Y(z) - dw * 0.18);
    g.stroke();
    if (img) {
      g.globalAlpha = seen ? clampTo(1.15 - (z / s) ** 1.6, 0.08, 1) : 0;
      // nur die Scheibe, das Seil läuft gezeichnet weiter
      const k = dw / img.width;
      g.drawImage(img, dx - dw / 2, Y(z) - img.height * k * 0.58, dw, img.height * k);
      g.globalAlpha = 1;
    }
    // Algen
    const rnd = seededRandom(9);
    for (let i = 0; i < 260 * al; i++) {
      const x = q.x + rnd() * q.w + Math.sin(t * 0.5 + i) * 4;
      const d = rnd() ** 1.7;
      disc(g, x, top + 4 + d * (bottom - top - 10), 1.6 + rnd() * 2.2, withAlpha(i % 3 ? '#a8d64c' : '#d3ec85', 0.8));
    }
    // abgestorbene Algen sinken
    for (let i = 0; i < 24 * al; i++) {
      const d = (i * 0.137 + t * 0.03) % 1;
      disc(g, q.x + ((i * 0.618) % 1) * q.w, top + d * (bottom - top), 2.2, withAlpha('#8b6b3a', 0.85));
    }
    g.fillStyle = mixColor('#8d7656', '#2a221a', Math.min(1, al * 1.2));
    g.fillRect(q.x, bottom, q.w, q.h);
    g.strokeStyle = withAlpha('#ffffff', 0.85);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(q.x, top);
    g.lineTo(q.x + q.w, top);
    g.stroke();
  });
  for (const d of [0, 4, 8, 12]) {
    g.fillStyle = '#ffffff';
    g.fillRect(q.x + 2, Y(d) - 1, 9, 2);
    label(v, `${d} m`, q.x + 15, Y(d), { size: 12.5, weight: 650, color: '#ffffff' });
  }
  plate(v, { x: q.x + q.w - 104, y: clampTo(Y(z) - 14, top + 4, bottom - 30), w: 96, h: 28 }, `${T(v, 'Tiefe', 'depth')} ${dec(v, z)} m`, blue, 13, true);
  v.grab('scheibe', { x: q.x + q.w * 0.2, y: q.y, w: q.w * 0.8, h: q.h }, (_, yy) => set({ zs: clampTo(Math.round(((yy - Y(0)) / (Y(12) - Y(0))) * 48) / 4, 0, 12) }));
  slider(v, { x: a.x + 14, y: a.y + a.h - sh + 6, w: a.w - 28, h: 40 }, { id: 'p', text: T(v, 'Phosphor im Wasser', 'Phosphorus in the water'), value: `${p} µg/L`, min: 5, max: 100, x: p, color: green, set: (x) => set({ p: Math.round(x / 5) * 5 }) });

  const low = groundO2(p);
  card(v, b, low < 2 ? red : blue);
  const title = v.hide ? T(v, 'Was machen viele Nährstoffe?', 'What do many nutrients do?') : p <= 15 ? T(v, 'Nährstoffarmer See', 'Lake poor in nutrients') : p < 50 ? T(v, 'Mittlerer See', 'Medium lake') : T(v, 'Nährstoffreicher See', 'Lake rich in nutrients');
  const y1 = cardTitle(v, b, title, low < 2 && !v.hide ? red : blue);
  const th = f.narrow ? 176 : 190;
  const pr: Rect = { x: b.x + 12, y: y1, w: b.w - 24, h: b.y + b.h - th - y1 };
  const pw = (pr.w - 8) / 2;
  cover(v, p < 50 ? 'kieselalgen' : 'algenbluete', { x: pr.x, y: pr.y, w: pw, h: pr.h });
  const fish: Rect = { x: pr.x + pw + 8, y: pr.y, w: pw, h: pr.h };
  clipBox(v, fish, () => {
    const d = g.createLinearGradient(0, fish.y, 0, fish.y + fish.h);
    d.addColorStop(0, '#2f6d8e');
    d.addColorStop(1, low < 2 ? '#1d1a18' : '#17394a');
    g.fillStyle = d;
    g.fillRect(fish.x, fish.y, fish.w, fish.h);
  });
  const who = v.hide ? null : low >= 4 ? 'forelle' : low >= 2 ? 'karpfen' : 'schlammroehrenwurm';
  if (who) centred(v, who, { x: fish.x + 10, y: fish.y + 20, w: fish.w - 20, h: fish.h - 24 });
  else label(v, '?', fish.x + fish.w / 2, fish.y + fish.h / 2, { size: 30, align: 'center', color: '#ffffff', weight: 700 });
  label(v, T(v, 'am Grund', 'at the bottom'), fish.x + 8, fish.y + 12, { size: 12.5, weight: 650, color: '#ffffff' });
  const my = b.y + b.h - th + 8;
  meter(v, b.x + 14, my, b.w - 28, T(v, 'Sichttiefe', 'Visibility'), `${dec(v, s)} m`, v.hide ? null : s / 12, blue);
  meter(v, b.x + 14, my + 34, b.w - 28, T(v, 'Algen', 'Algae'), p < 20 ? T(v, 'wenig', 'few') : p < 50 ? T(v, 'mittel', 'medium') : T(v, 'viel', 'many'), v.hide ? null : al / 0.75, green);
  meter(v, b.x + 14, my + 68, b.w - 28, T(v, 'Sauerstoff am Grund', 'Oxygen at the bottom'), `${dec(v, low)} mg/L`, v.hide ? null : low / 10, red);
  const say = v.hide
    ? T(v, 'Lass die Scheibe hinab, bis sie verschwindet.', 'Lower the disc until it vanishes.')
    : p < 50
      ? T(v, 'Wenig Nährstoffe, wenig Algen: Das Licht dringt tief ein und unten bleibt Sauerstoff.', 'Few nutrients, few algae: light reaches far down and oxygen remains below.')
      : T(v, 'Viele Algen sterben und sinken. Bakterien bauen sie ab und verbrauchen den Sauerstoff am Grund.', 'Many algae die and sink. Bacteria decompose them and use up the oxygen at the bottom.');
  paragraph(v, say, b.x + 14, my + 106, b.w - 28, { size: 14.5, maxH: b.y + b.h - my - 112 });
}

/* ---------- Selbstreinigung ---------- */
export function drawRiver(v: PanelView, r: Rect, load: number, x: number, far: number, set: (q: { l?: number; x?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const h1 = Math.round((r.h - 2 * f.pad - f.gap) * (f.narrow ? 0.44 : 0.46));
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: W, h: h1 };
  const b: Rect = { x: a.x, y: a.y + h1 + f.gap, w: W, h: r.h - 2 * f.pad - f.gap - h1 };
  const blue = v.th.series[0]!;
  const red = v.th.series[1]!;
  const green = v.th.series[2]!;
  const o2 = river(load, x);
  const who = o2 >= NEED.forelle ? 'forelle' : o2 >= NEED.karpfen ? 'karpfen' : 'schlammroehrenwurm';
  card(v, a, blue);
  const y = cardTitle(v, a, T(v, 'Fahre mit dem Messboot flussabwärts', 'Take the measuring boat downstream'), blue);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - y - 8 };
  const wy = q.y + q.h * 0.42;
  // gleiche x-Achse wie das Diagramm
  const L0 = b.x + 46;
  const R0 = b.x + b.w - 18;
  const X = (d: number) => L0 + (d / DAYS) * (R0 - L0);
  const t = v.still ? 0.3 : v.time;
  clipBox(v, q, () => {
    const sky = g.createLinearGradient(0, q.y, 0, wy);
    sky.addColorStop(0, v.th.dark ? '#24435f' : '#c4e3f6');
    sky.addColorStop(1, v.th.dark ? '#3d6152' : '#e6f3dd');
    g.fillStyle = sky;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.fillStyle = v.th.dark ? '#3c5b37' : '#9cc283';
    g.beginPath();
    g.moveTo(q.x, wy);
    for (let i = 0; i <= 30; i++) g.lineTo(q.x + (i / 30) * q.w, wy - 10 - 5 * Math.sin(i * 0.8));
    g.lineTo(q.x + q.w, wy);
    g.fill();
    const trees = seededRandom(4);
    for (let i = 0; i < q.w / 42; i++) {
      const tx = q.x + q.w * (0.14 + trees() * 0.86);
      const s = 9 + trees() * 9;
      g.fillStyle = '#7a6248';
      g.fillRect(tx - 1.5, wy - 12 - s * 0.6, 3, s);
      disc(g, tx, wy - 14 - s, s * 0.8, trees() > 0.5 ? '#5f9a4a' : '#74ae56');
    }
    // Wasser: trüb, wo viel Abwasser ist
    for (let i = 0; i < 60; i++) {
      const d = ((i + 0.5) / 60) * (DAYS * 1.1) - DAYS * 0.08;
      const dirt = d < 0 ? 0 : (load / 40) * Math.exp(-0.3 * d);
      g.fillStyle = mixColor('#4aa3cf', '#6b5a35', Math.min(0.85, dirt));
      g.fillRect(q.x + (i / 60) * q.w, wy, q.w / 60 + 1, q.h);
    }
    const fl = seededRandom(12);
    for (let i = 0; i < 46; i++) {
      const p = (fl() + t * 0.025) % 1;
      const d = p * DAYS;
      const n = (load / 40) * Math.exp(-0.3 * d);
      if (fl() < n) disc(g, X(0) + p * (q.x + q.w - X(0)), wy + 10 + fl() * (q.h * 0.5), 2.6, '#4a3a20');
      else {
        g.strokeStyle = withAlpha('#ffffff', 0.4);
        g.lineWidth = 1.5;
        const lx = q.x + p * q.w;
        const ly = wy + 8 + fl() * q.h * 0.5;
        g.beginPath();
        g.moveTo(lx, ly);
        g.lineTo(lx + 14, ly);
        g.stroke();
      }
    }
    // Rohr
    const rx = X(0);
    g.fillStyle = '#8d949b';
    g.fillRect(rx - 34, wy - 16, 36, 14);
    g.fillStyle = '#5d646b';
    g.fillRect(rx - 2, wy - 18, 6, 18);
    if (load > 0) {
      g.fillStyle = '#6b5a35';
      g.fillRect(rx + 4, wy - 12, 5 + load * 0.16, 16);
    }
  });
  // Lebewesen unter dem Boot und Boot
  const bx = X(x);
  const s = Math.min(q.h * 0.42, 92);
  if (!v.hide) centred(v, who, { x: clampTo(bx - s * 0.7, q.x + 4, q.x + q.w - s * 1.4 - 4), y: q.y + q.h - s - 2, w: s * 1.4, h: s });
  const bw = f.narrow ? 62 : 84;
  const cx = clampTo(bx, q.x + bw / 2 + 2, q.x + q.w - bw / 2 - 2);
  const by = wy + 3 + Math.sin(t * 1.6) * 1.5;
  g.fillStyle = '#c74b3c';
  g.beginPath();
  g.moveTo(cx - bw / 2, by - 12);
  g.lineTo(cx + bw / 2, by - 12);
  g.quadraticCurveTo(cx + bw * 0.42, by + 8, cx + bw * 0.3, by + 8);
  g.lineTo(cx - bw * 0.34, by + 8);
  g.quadraticCurveTo(cx - bw * 0.44, by + 6, cx - bw / 2, by - 12);
  g.fill();
  g.fillStyle = '#f5f1e6';
  g.fillRect(cx - bw * 0.24, by - 30, bw * 0.34, 18);
  g.fillStyle = '#6fb0d2';
  g.fillRect(cx - bw * 0.19, by - 26, bw * 0.1, 9);
  g.fillRect(cx - bw * 0.05, by - 26, bw * 0.1, 9);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx + bw * 0.34, by - 12);
  g.lineTo(cx + bw * 0.34, by + 22);
  g.stroke();
  disc(g, cx + bw * 0.34, by + 24, 5, v.th.series[3]!);
  v.grab('boot', q, (px) => set({ x: clampTo(Math.round(((px - L0) / (R0 - L0)) * DAYS * 4) / 4, 0, DAYS) }));

  const ex = f.narrow ? 112 : 56;
  const title = v.hide ? T(v, 'Wo fehlt den Fischen Sauerstoff?', 'Where do fish lack oxygen?') : o2 >= NEED.forelle ? T(v, `${dec(v, o2)} mg/L: genug für Forellen`, `${dec(v, o2)} mg/L: enough for trout`) : o2 >= NEED.karpfen ? T(v, `${dec(v, o2)} mg/L: zu wenig für Forellen`, `${dec(v, o2)} mg/L: too little for trout`) : T(v, `${dec(v, o2)} mg/L: zu wenig für Fische`, `${dec(v, o2)} mg/L: too little for fish`);
  const tone = v.hide ? blue : o2 >= NEED.forelle ? green : red;
  const ax = chart(v, b, { title, accent: tone, x1: DAYS, y1: 10, xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 2, 4, 6, 8, 10], xLabel: '', yLabel: T(v, 'Sauerstoff in mg/L', 'oxygen in mg/L'), extraBottom: ex });
  label(v, T(v, 'Tage Fließzeit', 'days of flow'), ax.right, ax.bottom + 30, { size: 12, align: 'right', color: v.th.muted });
  g.setLineDash([6, 5]);
  for (const [n, k] of [[NEED.forelle, T(v, 'Forelle braucht mehr', 'trout needs more')], [NEED.karpfen, T(v, 'Karpfen braucht mehr', 'carp needs more')]] as const) {
    g.strokeStyle = withAlpha(red, 0.7);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(ax.left, ax.Y(n));
    g.lineTo(ax.right, ax.Y(n));
    g.stroke();
    label(v, k, ax.right - 4 - (!f.narrow && n === NEED.karpfen ? 150 : 0), ax.Y(n) - 8, { size: 12, align: 'right', color: v.th.muted }); // am PC versetzt: Die Linien liegen dicht
  }
  g.setLineDash([]);
  if (!v.hide) {
    if (far > x) curve(v, ax, far, (d) => river(load, d), withAlpha(blue, 0.4), { width: 3 });
    if (x > 0) curve(v, ax, x, (d) => river(load, d), blue, { width: 3.4 });
  }
  handle(v, ax, x, v.hide ? null : o2, tone);
  v.grab('kurve', { x: ax.left - 10, y: ax.top - 8, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 20 }, (px) => set({ x: clampTo(Math.round(ax.invX(px) * 4) / 4, 0, DAYS) }));
  const sy = ax.bottom + 42;
  const sw = f.narrow ? b.w - 28 : b.w * 0.36;
  slider(v, { x: b.x + 14, y: sy, w: sw, h: 40 }, { id: 'l', text: T(v, 'Abwasser', 'Waste water'), value: load === 0 ? T(v, 'keins', 'none') : load <= 12 ? T(v, 'wenig', 'little') : load <= 26 ? T(v, 'viel', 'much') : T(v, 'sehr viel', 'very much'), min: 0, max: 40, x: load, color: red, set: (q2) => set({ l: Math.round(q2 / 2) * 2 }) });
  const say = v.hide
    ? T(v, 'Miss an mehreren Stellen und vergleiche.', 'Measure at several places and compare.')
    : T(v, 'Bakterien bauen das Abwasser ab und verbrauchen Sauerstoff. Aus der Luft kommt neuer dazu.', 'Bacteria break down the waste water and use up oxygen. New oxygen comes in from the air.');
  paragraph(v, say, f.narrow ? b.x + 14 : b.x + 34 + sw, f.narrow ? sy + 46 : sy + 2, f.narrow ? b.w - 28 : b.w - sw - 50, { size: 14.5, maxH: f.narrow ? 56 : 42 });
}

/* ---------- Süß oder salzig ---------- */
export function drawSalt(v: PanelView, r: Rect, s: number, z: number, set: (x: { s?: number; t2?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.5);
  const blue = v.th.series[0]!;
  const colors = [v.th.series[2]!, v.th.series[3]!, blue];
  card(v, a, blue);
  const name = s < 1 ? T(v, 'Süßwasser', 'Fresh water') : s < 20 ? T(v, 'So salzig wie Teile der Ostsee', 'As salty as parts of the Baltic Sea') : s < 33 ? T(v, 'Salziges Wasser', 'Salty water') : s <= 37 ? T(v, 'So salzig wie der Ozean', 'As salty as the ocean') : T(v, 'Salziger als der Ozean', 'Saltier than the ocean');
  const y = cardTitle(v, a, name, blue);
  const q: Rect = { x: a.x + 12, y, w: a.w - 24, h: a.y + a.h - 54 - y };
  const t = v.still ? 0 : v.time;
  const gw = (q.w - 16) / 2;
  ([0, s] as const).forEach((salt, i) => {
    const k: Rect = { x: q.x + i * (gw + 16), y: q.y + 4, w: gw, h: q.h - 8 };
    const level = k.y + k.h * 0.34;
    // Messspindel: taucht in dichterem Wasser weniger tief ein
    const H = k.h * 0.53;
    const rise = ((saltDensity(salt) - 1000) / 31) * k.h * 0.17;
    const cx = k.x + k.w / 2;
    const topY = level - k.h * 0.06 - rise + Math.sin(t * 1.5 + i) * 1.2;
    const foot = Math.min(topY + H, k.y + k.h - 6);
    const neck = topY + k.h * 0.3;
    const br = Math.min(k.w * 0.13, 24);
    // Wasser
    clipBox(v, k, () => {
      g.fillStyle = withAlpha(i ? mixColor('#4aa3cf', '#1f6f8f', s / 40) : '#6fc0e6', 0.5);
      g.fillRect(k.x, level, k.w, k.h);
      const rnd = seededRandom(5);
      if (i) for (let j = 0; j < s * 2.2; j++) disc(g, k.x + 6 + rnd() * (k.w - 12), level + 8 + rnd() * (k.y + k.h - level - 16), 1.7, withAlpha('#ffffff', 0.9));
      g.fillStyle = withAlpha('#ffffff', 0.9);
      g.fillRect(k.x, level - 1, k.w, 2);
    });
    g.fillStyle = withAlpha('#ffffff', 0.92);
    roundRect(g, cx - 5, topY, 10, neck - topY + 8, 5);
    g.fill();
    g.strokeStyle = '#6d7f8f';
    g.lineWidth = 1.5;
    g.stroke();
    for (let j = 0; j < 9; j++) {
      g.fillStyle = j % 4 === 0 ? '#c0392b' : '#4c5f73';
      g.fillRect(cx - 4, topY + 8 + j * (neck - topY - 10) * 0.11, j % 4 === 0 ? 8 : 5, 1.4);
    }
    roundRect(g, cx - br, neck, 2 * br, foot - neck - 4, br);
    g.fillStyle = withAlpha('#ffffff', 0.72);
    g.fill();
    g.strokeStyle = '#4c6375';
    g.lineWidth = 2;
    g.stroke();
    clipBox(
      v,
      { x: cx - br + 2, y: foot - 32, w: 2 * br - 4, h: 26 },
      () => {
        for (let j = 0; j < 22; j++) disc(g, cx - br + 5 + ((j * 7.3) % (2 * br - 8)), foot - 10 - Math.floor(j / 6) * 6, 3, '#4a5560');
      },
      10,
    );
    roundRect(g, k.x, k.y, k.w, k.h, 10);
    g.strokeStyle = v.th.dark ? '#aebccb' : '#7e93a6';
    g.lineWidth = 2.5;
    g.stroke();
    label(v, i ? `${s} g ${T(v, 'Salz je kg', 'salt per kg')}` : T(v, 'ohne Salz', 'no salt'), cx, k.y + 13, { size: 13, weight: 650, align: 'center' });
    plate(v, { x: cx - Math.min(k.w - 12, 116) / 2, y: k.y + k.h - 38, w: Math.min(k.w - 12, 116), h: 26 }, v.hide ? '? kg/L' : `${dec(v, saltDensity(salt) / 1000, 3)} kg/L`, blue, 13, true);
  });
  slider(v, { x: a.x + 14, y: a.y + a.h - 46, w: a.w - 28, h: 40 }, { id: 's', text: T(v, 'Salz im rechten Becken', 'Salt in the right tank'), value: `${s} g/kg`, min: 0, max: 40, x: s, color: blue, set: (x) => set({ s: Math.round(x) }) });

  const ex = f.narrow ? 74 : 142;
  const ax = chart(v, b, { title: v.hide ? T(v, 'Wo kommt das Licht am tiefsten?', 'Where does light get deepest?') : T(v, `Licht in ${z} m Tiefe`, `Light at a depth of ${z} m`), accent: v.th.series[3]!, x1: 50, y1: 100, xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 25, 50, 75, 100], xLabel: '', yLabel: T(v, '% vom Licht an der Oberfläche', '% of the light at the surface'), extraBottom: ex });
  label(v, T(v, 'Tiefe in m', 'depth in m'), ax.right, ax.bottom + 30, { size: 12, align: 'right', color: v.th.muted });
  if (!v.hide) WATERS.forEach((w, i) => curve(v, ax, 50, (d) => light(w, d) * 100, colors[i]!, { width: 3 }));
  handle(v, ax, z, v.hide ? null : light('ozean', z) * 100, blue);
  v.grab('tiefe', { x: ax.left - 10, y: ax.top - 8, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 30 }, (px) => set({ t2: clampTo(Math.round(ax.invX(px)), 0, 50) }));
  const val = (x: number) => (x < 0.005 ? T(v, 'unter 1 %', 'below 1%') : `${Math.round(x * 100)} %`);
  WATERS.forEach((w, i) => row(v, b.x + 14, ax.bottom + 48 + i * 22, b.w - 28, colors[i]!, loc(v, WATER_NAMES[w]), v.hide ? '?' : val(light(w, z))));
  if (!f.narrow) paragraph(v, T(v, 'Algen und Pflanzen brauchen Licht. Sie leben nur, wo genug ankommt.', 'Algae and plants need light. They only live where enough arrives.'), b.x + 14, ax.bottom + 114, b.w - 28, { size: 14.5, maxH: 44 });
}

export function drawTaskPic(v: PanelView, r: Rect, pics: readonly string[]): void {
  photoRow(v, r, pics);
}
