/** Diagramme, Pfeile, Balken und gedrehte Körper. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { line, measure, text, type View } from './common';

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

/** Obere Grenze einer Achse: 1, 2, 2,5 oder 5 mal Zehnerpotenz, mindestens `x`. */
export function niceCeil(x: number): number {
  if (!(x > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(x));
  for (const f of [1, 2, 2.5, 4, 5, 10]) if (f * p >= x * 0.999999) return Math.round(f * p * 1e9) / 1e9;
  return 10 * p;
}

/** Teilstriche 0, Hälfte, Ende. */
export const ticks = (max: number): number[] => [0, max / 2, max];

/** Achsen mit Gitter; y-Achsenname mit Abstand über der obersten Zahl, x-Achsenname unter den Zahlen. */
export function axes(v: View, r: Rect, s: AxesSpec): Axes {
  const g = v.g;
  const xMin = s.xMin ?? 0;
  const left = Math.max(...s.yTicks.map((t) => measure(v, s.format(t), 12))) + 8;
  const plot: Rect = { x: r.x + left, y: r.y + 26, w: r.w - left - 14, h: Math.max(20, r.h - 26 - 34) };
  const X = (x: number) => plot.x + ((x - xMin) / (s.xMax - xMin)) * plot.w;
  const Y = (y: number) => plot.y + ((s.yMax - y) / (s.yMax - s.yMin)) * plot.h;
  g.save();
  g.lineWidth = 1;
  for (const t of s.yTicks) {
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
  line(v, s.yLabel, r.x, r.y + 12, r.w, { size: 12, color: v.th.muted, weight: 700 });
  text(v, s.xLabel, plot.x + plot.w, plot.y + plot.h + 31, { size: 12, color: v.th.muted, weight: 700, align: 'right' });
  return { X, Y, plot };
}

export function curve(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, width = 2.5, dash: number[] = [], steps = 120): void {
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
    if (i) g.lineTo(a.X(x), a.Y(f(x)));
    else g.moveTo(a.X(x), a.Y(f(x)));
  }
  g.stroke();
  g.restore();
}

/** Fläche unter der Kurve zwischen x0 und x1. */
export function area(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, steps = 80): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y, a.plot.w, a.plot.h);
  g.clip();
  g.beginPath();
  g.moveTo(a.X(x0), a.Y(0));
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    g.lineTo(a.X(x), a.Y(f(x)));
  }
  g.lineTo(a.X(x1), a.Y(0));
  g.closePath();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.35 : 0.24);
  g.fill();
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

/**
 * Gebogener Pfeil als Zeichen für eine Drehung; `dir` = +1 gegen den Uhrzeigersinn
 * (mathematisch positiv), −1 im Uhrzeigersinn.
 */
export function turnArrow(v: View, x: number, y: number, r: number, dir: number, color: string, width = 2.5): void {
  if (!dir) return;
  const g = v.g;
  const from = dir > 0 ? 0.4 : -0.4 - 1.7;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, -from - 1.7, -from);
  g.stroke();
  g.restore();
  // Spitze am Ende in Laufrichtung (Bildschirmkoordinaten: y nach unten)
  const end = dir > 0 ? -from - 1.7 : -from;
  const px = x + r * Math.cos(end);
  const py = y + r * Math.sin(end);
  const tang = end + (dir > 0 ? -Math.PI / 2 : Math.PI / 2);
  arrow(v, px - Math.cos(tang) * 9, py - Math.sin(tang) * 9, px + Math.cos(tang) * 3, py + Math.sin(tang) * 3, color, width);
}

export interface Bar {
  label: string;
  value: number;
  /** Fertiger Wert als Text. */
  text: string;
  color: string;
}

/**
 * Waagrechte Balken mit Name, Balken und Wert. Negative Werte laufen von der Nulllinie
 * nach links. Gibt die belegte Höhe zurück.
 */
export function bars(v: View, r: Rect, head: string, list: readonly Bar[], scale?: number): number {
  const size = 12;
  line(v, head, r.x, r.y + 12, r.w, { size: 12.5, weight: 700, color: v.th.muted });
  const rowH = Math.max(15, Math.min(27, (r.h - 18) / Math.max(1, list.length)));
  const lw = Math.min(r.w * 0.45, Math.max(...list.map((b) => measure(v, b.label, size))) + 8);
  const vw = Math.max(...list.map((b) => measure(v, b.text, size, 700))) + 6;
  const x0 = r.x + lw;
  const w = Math.max(20, r.w - lw - vw);
  const max = scale ?? Math.max(1e-9, ...list.map((b) => Math.abs(b.value)));
  const signed = list.some((b) => b.value < 0);
  const zero = signed ? x0 + w / 2 : x0;
  const unit = (signed ? w / 2 : w) / max;
  const g = v.g;
  list.forEach((b, i) => {
    const y = r.y + 18 + i * rowH;
    line(v, b.label, r.x, y + rowH / 2 + 4, lw - 6, { size, color: v.th.muted });
    const len = Math.max(-w, Math.min(w, b.value * unit));
    g.save();
    roundRect(g, Math.min(zero, zero + len), y + 2, Math.max(1.5, Math.abs(len)), rowH - 5, 3);
    g.fillStyle = withAlpha(b.color, v.th.dark ? 0.8 : 0.7);
    g.fill();
    g.restore();
    text(v, b.text, r.x + r.w, y + rowH / 2 + 4, { size, weight: 700, align: 'right' });
  });
  segment(v, zero, r.y + 18, zero, r.y + 18 + rowH * list.length, withAlpha(v.th.text, 0.45), 1);
  return 18 + rowH * list.length;
}

/** Runde Scheibe mit Speichen, um `angle` gedreht (Draufsicht). */
export function disc(v: View, x: number, y: number, r: number, angle: number, color: string, spokes = 4): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.35 : 0.22);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.stroke();
  g.lineWidth = 1.5;
  g.beginPath();
  for (let i = 0; i < spokes; i++) {
    const a = -angle + (i * Math.PI * 2) / spokes;
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.stroke();
  g.restore();
  // Markierung, an der man die Drehung verfolgt
  dot(v, x + Math.cos(-angle) * r * 0.78, y + Math.sin(-angle) * r * 0.78, color, Math.max(3, r * 0.09));
  dot(v, x, y, v.th.text, Math.max(2.5, r * 0.06));
}
