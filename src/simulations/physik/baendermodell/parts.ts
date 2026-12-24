/**
 * Bausteine für Bänderschemata und Diagramme: Energieachse, Bänder mit Elektronen und
 * Löchern, Diagramm mit linearer oder dekadischer Hochachse.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, dot, mainColor, ring, segment, sup, text, type View } from './common';

/** Fester Zufallswert je Platz (für gleichbleibende Bilder), 0 … 1. */
export function hash(i: number): number {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** Umrechnung Energie → y-Koordinate. */
export function scaleY(lo: number, hi: number, top: number, bottom: number): (E: number) => number {
  return (E) => bottom - ((E - lo) / (hi - lo)) * (bottom - top);
}

/** Pfeil „Energie“ links neben einem Bänderschema. */
export function energyArrow(v: View, x: number, top: number, bottom: number, label: string): void {
  arrow(v, x, bottom, x, top + 2, v.th.muted, 1.6);
  const g = v.g;
  g.save();
  g.translate(x - 8, (top + bottom) / 2);
  g.rotate(-Math.PI / 2);
  text(v, label, 0, 0, { size: 12, weight: 600, align: 'center', color: v.th.muted });
  g.restore();
}

/** Rechteck für ein Band. */
export function bandRect(v: View, x: number, w: number, y0: number, y1: number, color: string, alpha = 0.16): void {
  const g = v.g;
  const top = Math.min(y0, y1);
  const h = Math.abs(y1 - y0);
  g.save();
  g.fillStyle = withAlpha(color, v.th.dark ? alpha + 0.08 : alpha);
  g.fillRect(x, top, w, h);
  g.strokeStyle = color;
  g.lineWidth = 1.4;
  g.strokeRect(x, top, w, h);
  g.restore();
}

/** Plätze eines Bandes als Punkte-Gitter; `fill` sagt je Platz, ob besetzt. */
export function slots(v: View, x: number, w: number, y0: number, y1: number, cols: number, rows: number, fill: (col: number, row: number) => 'full' | 'hole' | 'none', jitter = false): void {
  const top = Math.min(y0, y1);
  const h = Math.abs(y1 - y0);
  const dx = w / cols;
  const dy = h / rows;
  const rad = Math.max(2.2, Math.min(3.6, Math.min(dx, dy) * 0.33));
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const what = fill(i, j);
      if (what === 'none') continue;
      const shift = jitter && v.time ? Math.sin(v.time * 3 + i * 1.7 + j * 0.9) * Math.min(1.6, dx * 0.12) : 0;
      // Zeile 0 liegt unten
      const cx = x + (i + 0.5) * dx + shift;
      const cy = top + h - (j + 0.5) * dy;
      if (what === 'full') dot(v, cx, cy, rad, mainColor(v));
      else ring(v, cx, cy, rad, v.th.series[1]!, 1.6);
    }
  }
}

export interface Axes {
  area: Rect;
  x: (t: number) => number;
  y: (t: number) => number;
}

export interface ChartOptions {
  x: [number, number];
  y: [number, number];
  xTicks: number[];
  yTicks: number[];
  xLabel: string;
  yLabel: string;
  /** y-Werte sind Zehnerexponenten (Beschriftung 10ⁿ). */
  decades?: boolean;
  xFormat?: (t: number) => string;
  yFormat?: (t: number) => string;
}

/** Koordinatensystem mit Gitterlinien; gibt die Umrechnung zurück. */
export function chart(v: View, r: Rect, o: ChartOptions): Axes {
  const yText = (t: number) => (o.decades ? (t === 0 ? '1' : `10${sup(t)}`) : o.yFormat ? o.yFormat(t) : v.fmt.num(t, 2));
  const left = 46;
  const area: Rect = { x: r.x + left, y: r.y + 24, w: r.w - left - 10, h: r.h - 24 - 34 };
  const x = (t: number) => area.x + ((t - o.x[0]) / (o.x[1] - o.x[0])) * area.w;
  const y = (t: number) => area.y + area.h - ((t - o.y[0]) / (o.y[1] - o.y[0])) * area.h;
  const grid = withAlpha(v.th.text, 0.12);
  for (const t of o.yTicks) {
    segment(v, area.x, y(t), area.x + area.w, y(t), grid, 1);
    text(v, yText(t), area.x - 6, y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  }
  for (const t of o.xTicks) {
    segment(v, x(t), area.y, x(t), area.y + area.h, grid, 1);
    text(v, o.xFormat ? o.xFormat(t) : v.fmt.num(t, 0), x(t), area.y + area.h + 15, { size: 12, color: v.th.muted, align: 'center' });
  }
  segment(v, area.x, area.y, area.x, area.y + area.h, v.th.muted, 1.4);
  segment(v, area.x, area.y + area.h, area.x + area.w, area.y + area.h, v.th.muted, 1.4);
  // Achsennamen mit Abstand zur obersten Zahl
  text(v, o.yLabel, r.x + 2, r.y + 11, { size: 12, weight: 600, color: v.th.muted });
  text(v, o.xLabel, area.x + area.w, area.y + area.h + 30, { size: 12, weight: 600, color: v.th.muted, align: 'right' });
  return { area, x, y };
}

/** Kurve innerhalb des Diagramms (außerhalb liegende Teile werden abgeschnitten). */
export function plotLine(v: View, ax: Axes, from: number, to: number, f: (t: number) => number, color: string, width = 2.4, dash: number[] = [], steps = 160): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(ax.area.x, ax.area.y - 1, ax.area.w, ax.area.h + 2);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.lineJoin = 'round';
  g.beginPath();
  let pen = false;
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const val = f(t);
    if (!Number.isFinite(val)) {
      pen = false;
      continue;
    }
    if (pen) g.lineTo(ax.x(t), ax.y(val));
    else g.moveTo(ax.x(t), ax.y(val));
    pen = true;
  }
  g.stroke();
  g.restore();
}

/** Legende in Zeilen mit Linienstück; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, items: readonly { label: string; color: string; dash?: number[] }[]): number {
  let cx = x;
  let cy = y;
  for (const it of items) {
    const width = 23 + measureLabel(v, it.label) + 16;
    if (cx + width > x + w && cx > x) {
      cx = x;
      cy += 18;
    }
    segment(v, cx, cy + 9, cx + 18, cy + 9, it.color, 3, it.dash);
    text(v, it.label, cx + 23, cy + 13, { size: 12, color: v.th.text });
    cx += 23 + Math.max(40, measureLabel(v, it.label)) + 16;
  }
  return cy - y + 18;
}

function measureLabel(v: View, s: string): number {
  v.g.save();
  v.g.font = `12px ${v.th.font}`;
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}
