/** Kleines Diagramm mit Achsen, Kurven und Punkten. */
import { type Rect, withAlpha } from '../../../sim-core';
import { dot, measure, nf, segment, text, type View } from './common';

export interface Axes {
  X: (x: number) => number;
  Y: (y: number) => number;
  plot: Rect;
}

export interface AxesSpec {
  xMax: number;
  yMax: number;
  xTicks: readonly number[];
  yTicks: readonly number[];
  xLabel: string;
  yLabel: string;
}

/** Achsen mit Gitter; y-Achsenname über der Achse, x-Achsenname unter den Zahlen. */
export function axes(v: View, r: Rect, s: AxesSpec): Axes {
  const left = Math.max(...s.yTicks.map((t) => measure(v, nf(v, t, 1), 12))) + 9;
  const plot: Rect = { x: r.x + left, y: r.y + 22, w: r.w - left - 10, h: Math.max(20, r.h - 22 - 35) };
  const X = (x: number) => plot.x + (x / s.xMax) * plot.w;
  const Y = (y: number) => plot.y + ((s.yMax - y) / s.yMax) * plot.h;
  // Bei wenig Höhe nur die äußeren Werte und die Null beschriften
  const tight = s.yTicks.length > 1 && Math.abs(Y(s.yTicks[1]!) - Y(s.yTicks[0]!)) < 14;
  const yTicks = tight ? s.yTicks.filter((t, i) => i === 0 || i === s.yTicks.length - 1 || t === 0) : s.yTicks;
  for (const t of yTicks) {
    segment(v, plot.x, Y(t), plot.x + plot.w, Y(t), withAlpha(v.th.text, t === 0 ? 0.55 : 0.12), 1);
    text(v, nf(v, t, 1), plot.x - 5, Y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  }
  let lastRight = -Infinity;
  for (const t of s.xTicks) {
    segment(v, X(t), plot.y, X(t), plot.y + plot.h, withAlpha(v.th.text, t === 0 ? 0.55 : 0.12), 1);
    const label = nf(v, t, 1);
    const w = measure(v, label, 12);
    const cx = Math.min(X(t), r.x + r.w - w / 2);
    if (cx - w / 2 < lastRight + 6) continue;
    lastRight = cx + w / 2;
    text(v, label, cx, plot.y + plot.h + 15, { size: 12, color: v.th.muted, align: 'center' });
  }
  text(v, s.yLabel, r.x + 2, r.y + 12, { size: 12, color: v.th.muted, weight: 700 });
  text(v, s.xLabel, plot.x + plot.w, plot.y + plot.h + 31, { size: 12, color: v.th.muted, weight: 700, align: 'right' });
  return { X, Y, plot };
}

export function curve(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, width = 3, dash: number[] = [], steps = 120): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y - 2, a.plot.w + 2, a.plot.h + 4);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    if (i) g.lineTo(a.X(x), a.Y(f(x)));
    else g.moveTo(a.X(x), a.Y(f(x)));
  }
  g.stroke();
  g.restore();
}

/** Aktueller Punkt mit Hilfslinien; verdeckt: nichts (der Wert ließe sich sonst ablesen). */
export function point(v: View, a: Axes, x: number, y: number, color: string): void {
  if (v.hidden) return;
  segment(v, a.X(x), a.Y(y), a.X(x), a.plot.y + a.plot.h, withAlpha(color, 0.6), 1, [4, 3]);
  segment(v, a.plot.x, a.Y(y), a.X(x), a.Y(y), withAlpha(color, 0.6), 1, [4, 3]);
  dot(v, a.X(x), a.Y(y), color, 5.5);
}

/** Runde Teilstriche von 0 bis max (höchstens etwa `count` Stück). */
export function ticks(max: number, count = 5): number[] {
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = (raw / mag > 5 ? 10 : raw / mag > 2 ? 5 : raw / mag > 1 ? 2 : 1) * mag;
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => Math.round(i * step * 1e6) / 1e6);
}

export interface Bar {
  label: string;
  value: number;
  text: string;
  color: string;
}

/** Waagerechte Balken mit Name und Wert darüber; `scale` = Anteil der vollen Länge (0 … 1). */
export function hbars(v: View, r: Rect, bars: readonly Bar[], scale: (value: number) => number, maxRow = 48): number {
  const rowH = Math.min(maxRow, r.h / bars.length);
  const bh = Math.max(5, Math.min(14, rowH - 20));
  bars.forEach((b, i) => {
    const y = r.y + i * rowH;
    text(v, b.label, r.x, y + 12, { size: 12.5, color: v.th.muted });
    text(v, b.text, r.x + r.w, y + 12, { size: 12.5, weight: 700, align: 'right' });
    v.g.fillStyle = withAlpha(v.th.text, 0.07);
    v.g.fillRect(r.x, y + 17, r.w, bh);
    v.g.fillStyle = b.color;
    v.g.fillRect(r.x, y + 17, Math.max(0, Math.min(1, scale(b.value))) * r.w, bh);
  });
  return rowH * bars.length;
}
