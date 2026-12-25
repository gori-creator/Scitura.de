/** Kleines Diagramm mit Achsen (auch mit negativen Werten), Kurven und Punkten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { dot, measure, nf, segment, text, type View } from './common';

export interface Axes {
  X: (x: number) => number;
  Y: (y: number) => number;
  plot: Rect;
}

export interface AxesSpec {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel: string;
  yLabel: string;
  /** Nachkommastellen der y-Zahlen. */
  yDigits?: number;
  xTicks?: readonly number[];
  yTicks?: readonly number[];
}

/** Runde Teilstriche zwischen min und max (höchstens etwa `count` Stück). */
export function ticks(min: number, max: number, count = 5): number[] {
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = (raw / mag > 5 ? 10 : raw / mag > 2 ? 5 : raw / mag > 1 ? 2 : 1) * mag;
  const out: number[] = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) out.push(Math.round(k * step * 1e6) / 1e6);
  return out;
}

/** Achsen mit Gitter; y-Achsenname über der Achse, x-Achsenname unter den Zahlen. */
export function axes(v: View, r: Rect, s: AxesSpec): Axes {
  const digits = s.yDigits ?? 1;
  const all = s.yTicks ?? ticks(s.yMin, s.yMax, Math.max(2, Math.min(6, Math.floor((r.h - 57) / 26))));
  const left = Math.max(...all.map((t) => measure(v, nf(v, t, digits), 12))) + 9;
  const plot: Rect = { x: r.x + left, y: r.y + 22, w: r.w - left - 10, h: Math.max(20, r.h - 22 - 35) };
  const X = (x: number) => plot.x + ((x - s.xMin) / (s.xMax - s.xMin)) * plot.w;
  const Y = (y: number) => plot.y + ((s.yMax - y) / (s.yMax - s.yMin)) * plot.h;
  // Bei wenig Höhe nur die äußeren Werte und die Null beschriften
  const tight = all.length > 2 && Math.abs(Y(all[1]!) - Y(all[0]!)) < 15;
  const yTicks = tight ? all.filter((t, i) => i === 0 || i === all.length - 1 || t === 0) : all;
  for (const t of yTicks) {
    segment(v, plot.x, Y(t), plot.x + plot.w, Y(t), withAlpha(v.th.text, t === 0 ? 0.55 : 0.12), 1);
    text(v, nf(v, t, digits), plot.x - 5, Y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  }
  let lastRight = -Infinity;
  for (const t of s.xTicks ?? ticks(s.xMin, s.xMax, Math.max(3, Math.min(7, Math.floor(plot.w / 55))))) {
    segment(v, X(t), plot.y, X(t), plot.y + plot.h, withAlpha(v.th.text, t === 0 ? 0.55 : 0.12), 1);
    const label = nf(v, t, 0);
    const w = measure(v, label, 12);
    const cx = Math.max(r.x + w / 2, Math.min(X(t), r.x + r.w - w / 2));
    if (cx - w / 2 < lastRight + 6) continue;
    lastRight = cx + w / 2;
    text(v, label, cx, plot.y + plot.h + 15, { size: 12, color: v.th.muted, align: 'center' });
  }
  segment(v, plot.x, plot.y, plot.x, plot.y + plot.h, withAlpha(v.th.text, 0.45), 1);
  text(v, s.yLabel, r.x + 2, r.y + 12, { size: 12, color: v.th.muted, weight: 700 });
  text(v, s.xLabel, plot.x + plot.w, plot.y + plot.h + 31, { size: 12, color: v.th.muted, weight: 700, align: 'right' });
  return { X, Y, plot };
}

export function curve(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, width = 3, dash: number[] = [], steps = 100): void {
  // Verdeckte Ergebnisse: Aus der Kurve ließe sich die Lösung ablesen
  if (v.hidden) return;
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y - 3, a.plot.w + 2, a.plot.h + 6);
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

/** Aktueller Punkt mit Hilfslinien; bei verdeckten Ergebnissen unsichtbar. */
export function point(v: View, a: Axes, x: number, y: number, color: string): void {
  if (v.hidden) return;
  segment(v, a.X(x), a.Y(y), a.X(x), a.plot.y + a.plot.h, withAlpha(color, 0.6), 1, [4, 3]);
  segment(v, a.plot.x, a.Y(y), a.X(x), a.Y(y), withAlpha(color, 0.6), 1, [4, 3]);
  dot(v, a.X(x), a.Y(y), color, 5.5);
}
