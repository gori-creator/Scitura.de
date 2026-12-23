/** Zeichenbausteine: Energiebänder, Pfeile, Teilchen und ein kleines Diagramm mit Achsen. */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { line, text, type View } from './common';

export interface Pt {
  x: number;
  y: number;
}

/** Punkt auf einer Bézierkurve (kubisch). */
export function bezier(a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}

export type Curve = readonly [Pt, Pt, Pt, Pt];

export const straight = (a: Pt, d: Pt): Curve => [a, { x: a.x + (d.x - a.x) / 3, y: a.y + (d.y - a.y) / 3 }, { x: a.x + ((d.x - a.x) * 2) / 3, y: a.y + ((d.y - a.y) * 2) / 3 }, d];

/** Energieband: Kurve in der Dicke `width`, Spitze am Ende. */
export function band(v: View, c: Curve, width: number, color: string, head = true): void {
  const g = v.g;
  const [a, b, cc, d] = c;
  const w = Math.max(1.5, width);
  g.save();
  g.lineCap = 'butt';
  g.strokeStyle = withAlpha(color, v.th.dark ? 0.55 : 0.45);
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.bezierCurveTo(b.x, b.y, cc.x, cc.y, d.x, d.y);
  g.stroke();
  if (head) {
    const angle = Math.atan2(d.y - cc.y, d.x - cc.x);
    const len = Math.min(16, 6 + w * 0.3);
    const tip = { x: d.x + Math.cos(angle) * len, y: d.y + Math.sin(angle) * len };
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(tip.x, tip.y);
    g.lineTo(d.x - Math.sin(angle) * (w / 2 + 3), d.y + Math.cos(angle) * (w / 2 + 3));
    g.lineTo(d.x + Math.sin(angle) * (w / 2 + 3), d.y - Math.cos(angle) * (w / 2 + 3));
    g.closePath();
    g.fill();
  }
  g.restore();
}

/** Laufende Energieportionen in einem Band; ihre Zahl je Länge ist überall gleich. */
export function particles(v: View, c: Curve, width: number, color: string, offset = 0): void {
  if (width < 3) return;
  const g = v.g;
  const [a, b, cc, d] = c;
  const rows = Math.max(1, Math.floor(width / 11));
  const count = 7;
  g.save();
  g.fillStyle = color;
  for (let row = 0; row < rows; row++) {
    const off = rows === 1 ? 0 : (row / (rows - 1) - 0.5) * (width - 8);
    for (let i = 0; i < count; i++) {
      const t = (((i + (row % 2) * 0.5) / count + v.flow * 0.22 + offset) % 1 + 1) % 1;
      const p = bezier(a, b, cc, d, t);
      const q = bezier(a, b, cc, d, Math.min(1, t + 0.02));
      const ang = Math.atan2(q.y - p.y, q.x - p.x);
      g.beginPath();
      g.arc(p.x - Math.sin(ang) * off, p.y + Math.cos(ang) * off, 2.3, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Dünner Pfeil von a nach b. */
export function arrow(v: View, a: Pt, b: Pt, color: string, width = 2.5, head = 9): void {
  const g = v.g;
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x - Math.cos(angle) * head * 0.7, b.y - Math.sin(angle) * head * 0.7);
  g.stroke();
  drawArrowHead(g, b.x, b.y, angle, head, color);
  g.restore();
}

export interface Axes {
  X: (x: number) => number;
  Y: (y: number) => number;
  plot: Rect;
}

export interface AxesSpec {
  x: [number, number];
  y: [number, number];
  xLabel: string;
  yLabel: string;
  xTicks?: number;
  yTicks?: number;
  digitsX?: number;
  digitsY?: number;
}

/** Kleines Koordinatensystem mit Zahlen an den Achsen; Beschriftungen außerhalb der Zeichenfläche. */
export function axes(v: View, r: Rect, s: AxesSpec): Axes {
  const g = v.g;
  const plot: Rect = { x: r.x + 40, y: r.y + 18, w: r.w - 50, h: r.h - 18 - 34 };
  const X = (x: number) => plot.x + ((x - s.x[0]) / (s.x[1] - s.x[0])) * plot.w;
  const Y = (y: number) => plot.y + plot.h - ((y - s.y[0]) / (s.y[1] - s.y[0])) * plot.h;
  const xs = ticks(s.x[0], s.x[1], s.xTicks ?? 5, s.digitsX);
  const ys = ticks(s.y[0], s.y[1], s.yTicks ?? 5, s.digitsY);
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  g.beginPath();
  for (const x of xs) {
    g.moveTo(X(x), plot.y);
    g.lineTo(X(x), plot.y + plot.h);
  }
  for (const y of ys) {
    g.moveTo(plot.x, Y(y));
    g.lineTo(plot.x + plot.w, Y(y));
  }
  g.stroke();
  g.strokeStyle = v.th.axis;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.restore();
  for (const x of xs) text(v, v.fmt.num(x, s.digitsX ?? 1), X(x), plot.y + plot.h + 14, { size: 12, align: 'center', color: v.th.muted });
  for (const y of ys) text(v, v.fmt.num(y, s.digitsY ?? 1), plot.x - 5, Y(y) + 4, { size: 12, align: 'right', color: v.th.muted });
  text(v, s.yLabel, r.x + 2, r.y + 12, { size: 12, weight: 600, color: v.th.muted });
  line(v, s.xLabel, plot.x + plot.w, r.y + r.h - 3, plot.w, { size: 12, weight: 600, align: 'right', color: v.th.muted });
  return { X, Y, plot };
}

/** „Schöne“ Teilstriche (1, 2, 5 mal Zehnerpotenz). */
export function ticks(min: number, max: number, count: number, digits = 6): number[] {
  const raw = (max - min) / Math.max(1, count);
  if (!(raw > 0)) return [min];
  const mag = 10 ** Math.floor(Math.log10(raw));
  // nur Schritte, die mit den angezeigten Nachkommastellen genau darstellbar sind
  const fits = (x: number) => Math.abs(x * 10 ** digits - Math.round(x * 10 ** digits)) < 1e-6;
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= raw && fits(m)) ?? 10 * mag;
  const out: number[] = [];
  for (let x = Math.ceil(min / step - 1e-9) * step; x <= max + step * 1e-6; x += step) out.push(Math.round(x * 1e6) / 1e6);
  return out;
}

/** Linienzug in Diagrammkoordinaten. */
export function polyline(v: View, a: Axes, pts: readonly { x: number; y: number }[], color: string, width = 2.5, dash: number[] = [], close = false): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(a.X(p.x), a.Y(p.y)) : g.moveTo(a.X(p.x), a.Y(p.y))));
  if (close) g.closePath();
  g.stroke();
  g.restore();
}

export function area(v: View, a: Axes, pts: readonly { x: number; y: number }[], color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.22 : 0.14);
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(a.X(p.x), a.Y(p.y)) : g.moveTo(a.X(p.x), a.Y(p.y))));
  g.closePath();
  g.fill();
  g.restore();
}

export function dot(v: View, x: number, y: number, color: string, r = 5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = v.th.bg;
  g.stroke();
  g.restore();
}

/** Nummer in einem Kreis (für Punkte im Diagramm); `dx`/`dy` halten sie von der Kurve fern. */
export function mark(v: View, x: number, y: number, label: string, dx: number, dy: number): void {
  dot(v, x, y, v.th.text, 3);
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x + dx, y + dy, 9, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, label, x + dx, y + dy + 4, { size: 12, weight: 700, align: 'center' });
}
