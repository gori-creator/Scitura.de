/** Ansicht „Packung lesen“: Nährwerttabelle je 100 g und je Portion, Zucker in Würfeln. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chipRow, fit, frame, label, loc, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { colaGlass, drawFood, TAU } from './draw';
import { CUBE, G_MAX, G_MIN, isFood, kcalOf, kjOf, PACK, PRODUCTS, scale, type Pack, type Product } from './model';

function picture(v: PanelView, k: Pack, x: number, y: number, s: number): void {
  if (k.pic === 'cola') return colaGlass(v, x, y, s * 1.2);
  const id = k.pic === 'vollkornbrot' ? 'vollkornbrot' : k.pic;
  if (isFood(id)) drawFood(v, id, x, y, s * (id === 'joghurt' ? 0.66 : 0.92));
}

/** Packung mit Sichtfenster */
function packet(v: PanelView, k: Pack, r: Rect): void {
  const g = v.g;
  const c = v.th.series[0]!;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 5;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  const gr = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  gr.addColorStop(0, mixColor(c, '#ffffff', v.th.dark ? 0.25 : 0.55));
  gr.addColorStop(1, mixColor(c, '#ffffff', v.th.dark ? 0.05 : 0.2));
  g.fillStyle = gr;
  g.fill();
  g.restore();
  const win: Rect = { x: r.x + 8, y: r.y + 30, w: r.w - 16, h: r.h - 38 };
  roundRect(g, win.x, win.y, win.w, win.h, 8);
  g.fillStyle = '#ffffff';
  g.fill();
  const s = loc(v, k.name);
  label(v, s, r.x + r.w / 2, r.y + 16, { size: fit(v, s, 15, r.w - 14, 750), weight: 750, align: 'center', color: '#0d1b33' });
  picture(v, k, win.x + win.w / 2, win.y + win.h / 2, Math.min(win.w, win.h) * 0.96);
}

/** Würfelzucker schräg von oben; `part` ≤ 1 zeichnet einen angebrochenen Würfel */
function cube(v: PanelView, x: number, y: number, s: number, part: number): void {
  const g = v.g;
  const a = s * 0.72;
  const h = a * Math.max(0.15, part);
  const top = y + (a - h);
  const d = s * 0.26;
  const face = (pts: readonly (readonly [number, number])[], color: string): void => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = 'rgba(70,80,100,0.45)';
    g.lineWidth = 0.8;
    g.stroke();
  };
  face([[x, top + d], [x + a, top + d], [x + a, top + d + h], [x, top + d + h]], '#eef0f4');
  face([[x, top + d], [x + d, top], [x + a + d, top], [x + a, top + d]], '#ffffff');
  face([[x + a, top + d], [x + a + d, top], [x + a + d, top + h], [x + a, top + d + h]], '#cfd5df');
}

function cubes(v: PanelView, r: Rect, n: number): void {
  const whole = Math.ceil(n - 0.05);
  if (whole <= 0) return;
  let s = 30;
  while (s > 5 && Math.ceil(whole / Math.max(1, Math.floor(r.w / (s * 1.08)))) * s * 1.08 > r.h) s -= 0.5;
  const cols = Math.max(1, Math.floor(r.w / (s * 1.08)));
  for (let i = 0; i < whole; i++) cube(v, r.x + (i % cols) * s * 1.08, r.y + Math.floor(i / cols) * s * 1.08, s, Math.min(1, n - i));
}

export function drawPack(v: PanelView, r: Rect, id: Product, grams: number, set: (g: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.48, 0.46);
  const k = PACK[id];
  const unit = k.liquid ? 'mL' : 'g';
  const accent = v.th.series[0]!;
  const part = scale(k.per100, grams);
  card(v, p, accent);
  let y = cardTitle(v, p, T(v, 'Welche Packung?', 'Which pack?'), accent);
  y += chipRow(v, p.x + 10, y, p.w - 20, PRODUCTS.map((x) => ({ id: `pack-${x}`, name: PACK[x].short, on: x === id, color: accent })), 4) + 10;
  const rest = p.y + p.h - y - 10;
  // Packung links, Zucker rechts daneben (Handy) oder darunter
  const pk: Rect = f.narrow ? { x: p.x + 12, y: y + 2, w: p.w * 0.4, h: rest - 2 } : { x: p.x + p.w * 0.2, y: y + 2, w: p.w * 0.6, h: rest * 0.5 };
  packet(v, k, pk);
  const z: Rect = f.narrow ? { x: pk.x + pk.w + 12, y, w: p.x + p.w - pk.x - pk.w - 24, h: rest } : { x: p.x + 14, y: pk.y + pk.h + 14, w: p.w - 28, h: p.y + p.h - pk.y - pk.h - 24 };
  const count = part.zucker / CUBE;
  const head = T(v, `Zucker in ${v.fmt.num(grams)} ${unit}`, `Sugar in ${v.fmt.num(grams)} ${unit}`);
  label(v, head, z.x, z.y + 8, { size: fit(v, head, 13.5, z.w, 650), weight: 650 });
  if (v.hide) veil(v, { x: z.x, y: z.y + 20, w: z.w, h: z.h - 22 }, T(v, 'Wie viele Würfel?', 'How many cubes?'));
  else {
    const sum = T(v, `${v.fmt.num(part.zucker, 1)} g, etwa ${v.fmt.num(count, 1)} Würfel zu ${CUBE} g`, `${v.fmt.num(part.zucker, 1)} g, about ${v.fmt.num(count, 1)} cubes of ${CUBE} g`);
    const hh = paragraph(v, sum, z.x, z.y + 20, z.w, { size: 13, maxH: 36 });
    cubes(v, { x: z.x, y: z.y + 26 + hh, w: z.w, h: z.h - 30 - hh }, count);
  }

  card(v, q);
  const y0 = cardTitle(v, q, T(v, 'Nährwerttabelle (Richtwerte)', 'Nutrition table (typical values)'), undefined, T(v, 'Nährwerte (Richtwerte)', 'Typical values'));
  const rows: readonly [string, string, string][] = [
    [T(v, 'Energie', 'Energy'), `${v.fmt.num(Math.round(kjOf(k.per100)))} kJ`, `${v.fmt.num(Math.round(kjOf(part)))} kJ`],
    ['', `${v.fmt.num(Math.round(kcalOf(k.per100)))} kcal`, `${v.fmt.num(Math.round(kcalOf(part)))} kcal`],
    ...(
      [
        ['fett', 'Fett', 'Fat'],
        ['kh', 'Kohlenhydrate', 'Carbohydrate'],
        ['zucker', '  davon Zucker', '  of which sugars'],
        ['ballast', 'Ballaststoffe', 'Fibre'],
        ['eiweiss', 'Eiweiß', 'Protein'],
      ] as const
    ).map(([key, de, en]): [string, string, string] => [T(v, de, en), `${v.fmt.num(k.per100[key], 1)} g`, `${v.fmt.num(part[key], 1)} g`]),
  ];
  const x1 = q.x + q.w - 14 - (q.w - 28) * 0.3;
  const x2 = q.x + q.w - 14;
  const foot = 78;
  const rh = Math.min(30, (q.y + q.h - foot - y0 - 24) / rows.length);
  const size = rh < 22 ? 12.5 : 14;
  label(v, T(v, `je 100 ${unit}`, `per 100 ${unit}`), x1, y0 + 8, { size: 12.5, weight: 700, align: 'right' });
  const port = `${v.fmt.num(grams)} ${unit}`;
  label(v, port, x2, y0 + 8, { size: 12.5, weight: 700, align: 'right', color: accent });
  if (v.hide) {
    roundRect(g, x1 + 8, y0 + 20, x2 - x1 - 6, rows.length * rh, 8);
    g.fillStyle = withAlpha(v.th.muted, 0.14);
    g.fill();
  }
  rows.forEach(([name, a, b], i) => {
    const yy = y0 + 20 + i * rh;
    if (i !== 1) {
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(q.x + 14, yy);
      g.lineTo(x2, yy);
      g.stroke();
    }
    const sub = name.startsWith('  ');
    label(v, name.trim(), q.x + (sub ? 28 : 14), yy + rh / 2 + 1, { size, color: sub ? v.th.muted : v.th.text });
    label(v, a, x1, yy + rh / 2 + 1, { size, align: 'right' });
    label(v, v.hide ? '?' : b, x2, yy + rh / 2 + 1, { size, align: 'right', weight: 650 });
  });
  // Regler für die Portion
  const X0 = q.x + 24;
  const X1 = q.x + q.w - 24;
  const sy = q.y + q.h - 38;
  label(v, T(v, `Portion: ${v.fmt.num(grams)} ${unit}`, `Portion: ${v.fmt.num(grams)} ${unit}`), q.x + 14, sy - 24, { size: 13.5, weight: 650 });
  roundRect(g, X0, sy - 4, X1 - X0, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.14);
  g.fill();
  const kx = X0 + ((grams - G_MIN) / (G_MAX - G_MIN)) * (X1 - X0);
  roundRect(g, X0, sy - 4, Math.max(8, kx - X0), 8, 4);
  g.fillStyle = accent;
  g.fill();
  g.beginPath();
  g.arc(kx, sy, 11, 0, TAU);
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 3;
  g.stroke();
  label(v, `${G_MIN} ${unit}`, X0 - 6, sy + 22, { size: 12, color: v.th.muted });
  label(v, `${G_MAX} ${unit}`, X1 + 6, sy + 22, { size: 12, color: v.th.muted, align: 'right' });
  v.grab('g', { x: X0 - 16, y: sy - 18, w: X1 - X0 + 32, h: 36 }, (x) => set(Math.round(Math.max(G_MIN, Math.min(G_MAX, G_MIN + ((x - X0) / (X1 - X0)) * (G_MAX - G_MIN))) / 5) * 5));
}
