/** Kleines Liniendiagramm mit Achsen und Namen der Kurven (Ansichten „Fast sortierte Daten“ und „Aufwand“). */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';

export interface Curve {
  name: string;
  color: string;
  dash: readonly number[];
  points: readonly (readonly [number, number])[];
}
export interface ChartSpec {
  title: string;
  axis: string;
  xMin: number;
  xMax: number;
  yMax: number;
  xTicks: readonly number[];
  yTicks: readonly number[];
  curves: readonly Curve[];
  /** Senkrechte Linie beim aktuellen Wert, dazu Punkte auf den Kurven. */
  at: number;
  dots: readonly { y: number; color: string }[];
  /** Verdeckte Aufgabe: nur Achsen zeigen. */
  hidden: boolean;
}

export function drawChart(v: View, r: Rect, s: ChartSpec): void {
  heading(v, s.title, r.x, r.y + 10);
  const g = v.g;
  const plot: Rect = { x: r.x + 34, y: r.y + 24, w: r.w - 42, h: r.h - 24 - 56 };
  const px = (x: number) => plot.x + ((x - s.xMin) / Math.max(1, s.xMax - s.xMin)) * plot.w;
  const py = (k: number) => plot.y + plot.h - (k / Math.max(1, s.yMax)) * plot.h;
  g.save();
  g.lineWidth = 1;
  for (const k of s.yTicks) {
    g.strokeStyle = withAlpha(v.th.text, k ? 0.12 : 0.4);
    g.beginPath();
    g.moveTo(plot.x, py(k));
    g.lineTo(plot.x + plot.w, py(k));
    g.stroke();
    text(v, String(k), plot.x - 6, py(k), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.restore();
  for (const x of s.xTicks) text(v, String(x), px(x), plot.y + plot.h + 15, { size: 11.5, align: 'center', color: v.th.muted });
  text(v, s.axis, plot.x + plot.w / 2, plot.y + plot.h + 31, { size: 12, align: 'center', color: v.th.muted });
  g.save();
  if (!s.hidden)
    for (const c of s.curves) {
      g.strokeStyle = c.color;
      g.lineWidth = 2.4;
      g.setLineDash([...c.dash]);
      g.beginPath();
      c.points.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y))));
      g.stroke();
    }
  g.setLineDash([3, 3]);
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(px(s.at), plot.y);
  g.lineTo(px(s.at), plot.y + plot.h);
  g.stroke();
  g.setLineDash([]);
  if (!s.hidden)
    for (const d of s.dots) {
      g.beginPath();
      g.arc(px(s.at), py(d.y), 5, 0, Math.PI * 2);
      g.fillStyle = d.color;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 1.5;
      g.stroke();
    }
  g.restore();
  // Namen der Kurven mit Linienmuster
  let x = r.x;
  const y = r.y + r.h - 7;
  for (const c of s.curves) {
    g.save();
    g.strokeStyle = c.color;
    g.lineWidth = 2.4;
    g.setLineDash([...c.dash]);
    g.beginPath();
    g.moveTo(x, y - 4);
    g.lineTo(x + 20, y - 4);
    g.stroke();
    g.font = `400 12px ${v.th.font}`;
    const w = g.measureText(c.name).width;
    g.restore();
    text(v, c.name, x + 24, y, { size: 12 });
    x += w + 36;
  }
}
