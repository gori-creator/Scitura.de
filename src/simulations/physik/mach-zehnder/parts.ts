/** Diagramm mit Achsen und Kurven. Zahlen und Namen stehen außerhalb der Zeichenfläche. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, line, measure, segment, text, type View } from './common';

export interface Axes {
  area: Rect;
  x: (v: number) => number;
  y: (v: number) => number;
}

export interface AxesOptions {
  xTicks: readonly number[];
  yTicks: readonly number[];
  fx?: (v: number) => string;
  fy?: (v: number) => string;
  /** Überschrift links über dem Diagramm. */
  head?: string;
  /** Name der x-Achse rechts unter den Zahlen. */
  xName?: string;
}

export function axes(v: View, r: Rect, xd: readonly [number, number], yd: readonly [number, number], o: AxesOptions): Axes {
  const fx = o.fx ?? ((t: number) => v.fmt.num(t, 2));
  const fy = o.fy ?? ((t: number) => v.fmt.num(t, 2));
  const left = Math.max(22, ...o.yTicks.map((t) => measure(v, fy(t), 12) + 9));
  // Abstand, damit die Überschrift den obersten Skalenwert nicht berührt
  const top = o.head ? 28 : 8;
  const bottom = o.xName ? 32 : 19;
  const area: Rect = { x: r.x + left, y: r.y + top, w: Math.max(20, r.w - left - 10), h: Math.max(20, r.h - top - bottom) };
  const x = (t: number) => area.x + ((t - xd[0]) / (xd[1] - xd[0])) * area.w;
  const y = (t: number) => area.y + area.h - ((t - yd[0]) / (yd[1] - yd[0])) * area.h;
  box(v, area);
  const grid = withAlpha(v.th.text, 0.13);
  for (const t of o.yTicks) {
    segment(v, area.x, y(t), area.x + area.w, y(t), t === 0 ? withAlpha(v.th.text, 0.45) : grid, 1);
    text(v, fy(t), area.x - 5, y(t) + 4, { size: 12, align: 'right', color: v.th.muted });
  }
  for (const t of o.xTicks) {
    segment(v, x(t), area.y + area.h, x(t), area.y + area.h + 4, withAlpha(v.th.text, 0.45), 1);
    const s = fx(t);
    const half = measure(v, s, 12) / 2;
    text(v, s, Math.min(area.x + area.w - half + 6, Math.max(x(t), area.x + half - 4)), area.y + area.h + 16, { size: 12, align: 'center', color: v.th.muted });
  }
  if (o.xName) text(v, o.xName, area.x + area.w, area.y + area.h + 30, { size: 12, align: 'right', color: v.th.muted });
  if (o.head) line(v, o.head, r.x + 2, r.y + 13, r.w - 4, { size: 13, weight: 700 });
  return { area, x, y };
}

export interface CurveOptions {
  color: string;
  width?: number;
  dash?: number[];
}

export function curve(v: View, a: Axes, from: number, to: number, f: (x: number) => number, o: CurveOptions): void {
  const g = v.g;
  const steps = 240;
  g.save();
  g.beginPath();
  g.rect(a.area.x - 1, a.area.y - 3, a.area.w + 2, a.area.h + 6);
  g.clip();
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    if (i) g.lineTo(a.x(t), a.y(f(t)));
    else g.moveTo(a.x(t), a.y(f(t)));
  }
  g.strokeStyle = o.color;
  g.lineWidth = o.width ?? 2.5;
  g.lineJoin = 'round';
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

export interface LegendItem {
  label: string;
  color: string;
  dash?: number[];
}

/** Legende in Zeilen mit Umbruch; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, items: readonly LegendItem[]): number {
  let cx = x;
  let cy = y;
  for (const it of items) {
    const iw = measure(v, it.label, 12) + 30;
    if (cx > x && cx + iw > x + w) {
      cx = x;
      cy += 17;
    }
    segment(v, cx, cy + 8, cx + 18, cy + 8, it.color, 3, it.dash ?? []);
    text(v, it.label, cx + 23, cy + 12, { size: 12, color: v.th.muted });
    cx += iw + 8;
  }
  return cy - y + 17;
}

/** Waagerechter Balken mit Namen links und Wert rechts. */
export function bar(v: View, r: Rect, label: string, value: number, shown: string, color: string, labelW: number, valueW: number): void {
  const x = r.x + labelW;
  const w = r.w - labelW - valueW;
  line(v, label, r.x, r.y + r.h / 2 + 4, labelW - 6, { size: 12.5 });
  box(v, { x, y: r.y + 2, w, h: r.h - 4 });
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(color, 0.75);
  g.fillRect(x + 1, r.y + 3, Math.max(0, Math.min(1, value)) * (w - 2), r.h - 6);
  g.restore();
  text(v, shown, r.x + r.w, r.y + r.h / 2 + 4, { size: 12.5, weight: 700, align: 'right' });
}
