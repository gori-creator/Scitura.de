/** Einfaches Achsenkreuz für Kurven und Messwerte. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';

export interface Axes {
  area: Rect;
  px: (x: number) => number;
  py: (y: number) => number;
}
export interface AxisSpec {
  x: readonly [number, number];
  y: readonly [number, number];
  xTicks: readonly number[];
  yTicks: readonly number[];
  xText: (x: number) => string;
  yText: (y: number) => string;
  xLabel: string;
  yLabel: string;
}
/** Zeichnet Gitter und Beschriftung; gibt die Umrechnung in Bildpunkte zurück. */
export function drawAxes(v: View, r: Rect, a: AxisSpec): Axes {
  const area: Rect = { x: r.x + 40, y: r.y + 25, w: Math.max(20, r.w - 52), h: Math.max(20, r.h - 61) };
  const px = (x: number) => area.x + ((x - a.x[0]) / (a.x[1] - a.x[0])) * area.w;
  const py = (y: number) => area.y + area.h - ((y - a.y[0]) / (a.y[1] - a.y[0])) * area.h;
  const g = v.g;
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.13);
  g.beginPath();
  for (const x of a.xTicks) {
    g.moveTo(px(x), area.y);
    g.lineTo(px(x), area.y + area.h);
  }
  for (const y of a.yTicks) {
    g.moveTo(area.x, py(y));
    g.lineTo(area.x + area.w, py(y));
  }
  g.stroke();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.beginPath();
  g.moveTo(area.x, area.y);
  g.lineTo(area.x, area.y + area.h);
  g.lineTo(area.x + area.w, area.y + area.h);
  g.stroke();
  g.restore();
  for (const x of a.xTicks) text(v, a.xText(x), px(x), area.y + area.h + 15, { size: 11.5, align: 'center', color: v.th.muted });
  for (const y of a.yTicks) text(v, a.yText(y), area.x - 11, py(y), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  text(v, a.yLabel, r.x, r.y + 11, { size: 12, weight: 600, color: v.th.muted });
  text(v, a.xLabel, area.x + area.w, area.y + area.h + 31, { size: 12, weight: 600, align: 'right', color: v.th.muted });
  return { area, px, py };
}
/** Runde Marken im Abstand `step` von lo bis hi. */
export const ticks = (lo: number, hi: number, step: number): number[] => Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, k) => lo + k * step);
/** Linienzug durch Punkte in Achsenwerten. */
export function drawLine(v: View, a: Axes, pts: readonly (readonly [number, number])[], color: string, width = 2.2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(a.px(x), a.py(y)) : g.moveTo(a.px(x), a.py(y))));
  g.stroke();
  g.restore();
}
export function drawDot(v: View, x: number, y: number, r: number, color: string, ring = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  if (ring) {
    g.beginPath();
    g.arc(x, y, r + 4, 0, Math.PI * 2);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
}
/** Schmale Tippstreifen über einem Bereich: Streifen k trägt die Kennung `<id>k`. */
export function strips(v: View, r: Rect, n: number, id: (k: number) => string): void {
  const w = r.w / n;
  for (let k = 0; k < n; k++) v.hit(id(k), { x: r.x + k * w, y: r.y, w, h: r.h });
}
