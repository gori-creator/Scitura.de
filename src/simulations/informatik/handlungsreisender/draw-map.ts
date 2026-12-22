/** Karte mit Städten und Strecken, Kästchenreihe, Entfernungstabelle und Balken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, measure, text, type View } from './common';
import { mainColor, warmColor } from './parts';
import { GRID_H, GRID_W, letter, type City, type Matrix } from './tour';

export interface MapGeo {
  x: number;
  y: number;
  cell: number;
}
const PAD = 22;
/** Platz der Karte je nach Bühne (überall gleich, damit das Ziehen passt). */
export const mapRect = (v: Pick<View, 'compact'>, w: number): Rect => (v.compact ? { x: 8, y: 30, w: w - 16, h: 246 } : { x: 8, y: 30, w: 462, h: 318 });
export function mapGeo(r: Rect): MapGeo {
  const cell = Math.min((r.w - 2 * PAD) / (GRID_W - 1), (r.h - 2 * PAD) / (GRID_H - 1));
  return { cell, x: r.x + (r.w - cell * (GRID_W - 1)) / 2, y: r.y + (r.h - cell * (GRID_H - 1)) / 2 };
}
export const toStage = (m: MapGeo, c: City) => ({ x: m.x + c.x * m.cell, y: m.y + c.y * m.cell });
export const toCity = (m: MapGeo, x: number, y: number): City => ({ x: (x - m.x) / m.cell, y: (y - m.y) / m.cell });

export interface Road {
  a: number;
  b: number;
  color: string;
  thick?: number;
  dashed?: boolean;
  label?: string;
}
export interface MapStyle {
  roads: Road[];
  node: (k: number) => { color?: string; full?: boolean; tap?: string };
}
/** Strecken einer Rundreise oder eines Wegs. */
export const roadsOf = (tour: readonly number[], closed: boolean, style: Omit<Road, 'a' | 'b'>, m?: Matrix): Road[] =>
  tour.flatMap((a, i) => {
    if (i === tour.length - 1 && !closed) return [];
    const b = tour[(i + 1) % tour.length]!;
    return a === b ? [] : [{ a, b, ...style, label: m ? String(m[a]![b]!) : undefined }];
  });

export function drawMap(v: View, r: Rect, cities: readonly City[], s: MapStyle): void {
  const g = v.g;
  const geo = mapGeo(r);
  const rad = v.compact ? 14 : 16;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.07 : 0.05);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = withAlpha(v.th.text, 0.2);
  for (let x = 0; x < GRID_W; x++) for (let y = 0; y < GRID_H; y++) g.fillRect(geo.x + x * geo.cell - 0.75, geo.y + y * geo.cell - 0.75, 1.5, 1.5);
  g.restore();
  const at = cities.map((c) => toStage(geo, c));
  s.roads.forEach((e) => {
    const [p, q] = [at[e.a]!, at[e.b]!];
    g.save();
    g.strokeStyle = e.color;
    g.lineWidth = e.thick ?? 3;
    g.lineCap = 'round';
    g.setLineDash(e.dashed ? [7, 6] : []);
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(q.x, q.y);
    g.stroke();
    g.restore();
  });
  // Entfernungen erst nach allen Strecken, damit keine Linie durch eine Zahl geht. Ist die Mitte belegt, rückt die Zahl auf der Strecke weiter.
  const used: Rect[] = at.map((p) => ({ x: p.x - rad, y: p.y - rad, w: 2 * rad, h: 2 * rad }));
  s.roads.forEach((e) => {
    const [p, q] = [at[e.a]!, at[e.b]!];
    if (!e.label || Math.hypot(p.x - q.x, p.y - q.y) < 2 * rad + 34) return;
    const w = measure(v, e.label, 12, 700, true) + 8;
    const spot = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]
      .map((t) => ({ x: p.x + t * (q.x - p.x) - w / 2, y: p.y + t * (q.y - p.y) - 9, w, h: 18 }))
      .find((b) => !used.some((u) => b.x < u.x + u.w && u.x < b.x + b.w && b.y < u.y + u.h && u.y < b.y + b.h));
    if (!spot) return;
    used.push(spot);
    g.save();
    roundRect(g, spot.x, spot.y, w, 18, 4);
    g.fillStyle = v.th.bg;
    g.fill();
    g.restore();
    text(v, e.label, spot.x + w / 2, spot.y + 9.5, { size: 12, weight: 700, mono: true, align: 'center', base: 'middle' });
  });
  at.forEach((p, k) => {
    const st = s.node(k);
    const col = st.color ?? mainColor(v);
    g.save();
    g.beginPath();
    g.arc(p.x, p.y, rad, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = withAlpha(col, st.full ? 0.4 : 0.18);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = st.full ? 3 : 2;
    g.stroke();
    g.restore();
    text(v, letter(k), p.x, p.y + 0.5, { size: 14, weight: 700, align: 'center', base: 'middle' });
    const t = v.compact ? 25 : 27;
    if (st.tap) v.hit(st.tap, { x: p.x - t, y: p.y - t, w: 2 * t, h: 2 * t }, v.tr('city', { a: letter(k) }));
  });
}
/** Reihe von Kästchen, z. B. für die Reihenfolge der Städte. */
export function boxes(v: View, x: number, y: number, w: number, labels: readonly string[], slots: number, color = warmColor(v)): void {
  const g = v.g;
  const bw = Math.min(36, w / slots);
  for (let i = 0; i < slots; i++) {
    const label = labels[i];
    g.save();
    g.beginPath();
    g.rect(x + i * bw + 1, y, bw - 3, 28);
    g.fillStyle = withAlpha(color, label ? (v.th.dark ? 0.3 : 0.16) : 0.02);
    g.fill();
    g.strokeStyle = label ? color : withAlpha(v.th.text, 0.25);
    if (!label) g.setLineDash([3, 3]);
    g.stroke();
    g.restore();
    if (label) text(v, label, x + i * bw + bw / 2 - 0.5, y + 14.5, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle' });
  }
}
/** Tabelle der Entfernungen; gibt die Höhe zurück. */
export function drawMatrix(v: View, x: number, y: number, w: number, m: Matrix): number {
  const n = m.length + 1;
  const cw = Math.min(56, w / n);
  const ch = v.compact ? 25 : 27;
  const g = v.g;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const head = r === 0 || c === 0;
      const label = r === 0 && c === 0 ? 'km' : r === 0 ? letter(c - 1) : c === 0 ? letter(r - 1) : r === c ? '–' : String(m[r - 1]![c - 1]!);
      g.save();
      g.fillStyle = withAlpha(head ? mainColor(v) : v.th.text, head ? (v.th.dark ? 0.24 : 0.12) : 0.03);
      g.fillRect(x + c * cw + 1, y + r * ch + 1, cw - 2, ch - 2);
      g.restore();
      text(v, label, x + (c + 0.5) * cw, y + (r + 0.5) * ch + 0.5, { size: 13, weight: head ? 700 : 400, mono: true, align: 'center', base: 'middle' });
    }
  return n * ch;
}
/** Waagrechte Balken mit Wert, z. B. Längen im Vergleich. */
export function bars(v: View, r: Rect, title: string, rows: readonly { label: string; value: number | null; unit: string; color?: string }[]): void {
  heading(v, title, r.x, r.y + 10);
  const max = Math.max(1, ...rows.map((x) => x.value ?? 0));
  const rh = Math.min(26, (r.h - 16) / rows.length);
  const lw = Math.max(...rows.map((x) => measure(v, x.label, 12.5))) + 10;
  const vw = Math.max(...rows.map((x) => measure(v, `${v.fmt.num(x.value ?? 0, 0)} ${x.unit}`, 12.5, 700))) + 8;
  rows.forEach((row, i) => {
    const y = r.y + 18 + i * rh;
    text(v, row.label, r.x, y + rh / 2, { size: 12.5, base: 'middle' });
    const full = r.w - lw - vw;
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(row.color ?? mainColor(v), v.th.dark ? 0.55 : 0.4);
    if (row.value !== null) g.fillRect(r.x + lw, y + 5, (full * row.value) / max, rh - 10);
    g.restore();
    text(v, row.value === null ? '?' : `${v.fmt.num(row.value, 0)} ${row.unit}`, r.x + r.w, y + rh / 2, { size: 12.5, weight: 700, align: 'right', base: 'middle' });
  });
}
