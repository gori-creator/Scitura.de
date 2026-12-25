/** Diagramme, Pfeile und Leitungen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';

export interface Axes {
  X: (x: number) => number;
  Y: (y: number) => number;
  plot: Rect;
}

export interface AxesSpec {
  xMin?: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xTicks: readonly number[];
  yTicks: readonly number[];
  xLabel: string;
  yLabel: string;
  format: (x: number) => string;
}

/** Achsen mit Gitter; y-Achsenname über der Achse, x-Achsenname unter den Zahlen. */
export function axes(v: View, r: Rect, s: AxesSpec): Axes {
  const g = v.g;
  const xMin = s.xMin ?? 0;
  const left = Math.max(...s.yTicks.map((t) => measure(v, s.format(t), 12))) + 8;
  const plot: Rect = { x: r.x + left, y: r.y + 21, w: r.w - left - 8, h: r.h - 21 - 33 };
  const X = (x: number) => plot.x + ((x - xMin) / (s.xMax - xMin)) * plot.w;
  const Y = (y: number) => plot.y + ((s.yMax - y) / (s.yMax - s.yMin)) * plot.h;
  g.save();
  g.lineWidth = 1;
  // Bei wenig Höhe nur die äußeren Werte und die Null beschriften
  const tight = s.yTicks.length > 1 && Math.abs(Y(s.yTicks[1]!) - Y(s.yTicks[0]!)) < 14;
  const yTicks = tight ? s.yTicks.filter((t, i) => i === 0 || i === s.yTicks.length - 1 || t === 0) : s.yTicks;
  for (const t of yTicks) {
    g.strokeStyle = withAlpha(v.th.text, t === 0 ? 0.55 : 0.12);
    g.beginPath();
    g.moveTo(plot.x, Y(t));
    g.lineTo(plot.x + plot.w, Y(t));
    g.stroke();
    text(v, s.format(t), plot.x - 5, Y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  }
  for (const t of s.xTicks) {
    g.strokeStyle = withAlpha(v.th.text, t === xMin ? 0.55 : 0.12);
    g.beginPath();
    g.moveTo(X(t), plot.y);
    g.lineTo(X(t), plot.y + plot.h);
    g.stroke();
    text(v, s.format(t), X(t), plot.y + plot.h + 15, { size: 12, color: v.th.muted, align: 'center' });
  }
  g.restore();
  text(v, s.yLabel, r.x, r.y + 11, { size: 12, color: v.th.muted, weight: 700 });
  text(v, s.xLabel, plot.x + plot.w, plot.y + plot.h + 30, { size: 12, color: v.th.muted, weight: 700, align: 'right' });
  return { X, Y, plot };
}

export function curve(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, width = 2.5, dash: number[] = [], steps = 160): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y - 1, a.plot.w, a.plot.h + 2);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const y = a.Y(f(x));
    if (i) g.lineTo(a.X(x), y);
    else g.moveTo(a.X(x), y);
  }
  g.stroke();
  g.restore();
}

export function dot(v: View, x: number, y: number, color: string, r = 4.5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

export function segment(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

export function arrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 3, dash: number[] = []): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = Math.min(11, len * 0.5);
  segment(v, x0, y0, x1 - head * 0.6 * Math.cos(a), y1 - head * 0.6 * Math.sin(a), color, width, dash);
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - head * Math.cos(a - 0.42), y1 - head * Math.sin(a - 0.42));
  g.lineTo(x1 - head * Math.cos(a + 0.42), y1 - head * Math.sin(a + 0.42));
  g.closePath();
  g.fill();
  g.restore();
}

/** Leitung als Linienzug. */
export function wire(v: View, pts: readonly (readonly [number, number])[], color = v.th.text, width = 2): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(color, 0.8);
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}


/** Runde Teilstriche von 0 bis max (höchstens etwa `count` Stück). */
export function ticks(max: number, count = 5): number[] {
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = (raw / mag > 5 ? 10 : raw / mag > 2 ? 5 : raw / mag > 1 ? 2 : 1) * mag;
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => Math.round(i * step * 1e6) / 1e6);
}

/** Teilstriche von −max bis max. */
export function symmetricTicks(max: number, count = 2): number[] {
  const up = ticks(max, count).filter((t) => t > 0);
  return [...up.map((t) => -t).reverse(), 0, ...up];
}
