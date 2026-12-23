/** Diagramme, Pfeile und Schaltzeichen (deutsche Norm: Widerstand als Rechteck). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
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
  const plot: Rect = { x: r.x + left, y: r.y + 18, w: r.w - left - 8, h: r.h - 18 - 33 };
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

/** Fläche zwischen Kurve und Nulllinie; negative Teile zusätzlich schraffiert. */
export function area(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, neg: string, steps = 160): void {
  const g = v.g;
  g.save();
  const dx = (x1 - x0) / steps;
  for (let i = 0; i < steps; i++) {
    const x = x0 + dx * (i + 0.5);
    const y = f(x);
    const px = a.X(x0 + dx * i);
    const w = a.X(x0 + dx * (i + 1)) - px + 0.4;
    g.fillStyle = withAlpha(y >= 0 ? color : neg, v.th.dark ? 0.34 : 0.25);
    const top = a.Y(Math.max(0, y));
    g.fillRect(px, top, w, a.Y(Math.min(0, y)) - top);
    if (y < 0 && i % 5 === 0) {
      g.strokeStyle = withAlpha(neg, 0.9);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px, a.Y(0));
      g.lineTo(px, a.Y(y));
      g.stroke();
    }
  }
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
 * Beschriftung in der Nähe eines Punktes so setzen, dass sie keine andere überdeckt.
 * `used` sammelt die belegten Rechtecke.
 */
export function placeLabel(v: View, label: string, x: number, y: number, dirX: number, dirY: number, color: string, used: Rect[], clip: Rect): void {
  const size = 13;
  const w = measure(v, label, size, 700) + 4;
  const h = 16;
  const len = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const tries: [number, number][] = [];
  for (const d of [12, 22, 34]) {
    for (const rot of [0, 1, -1, 2, -2, 3]) {
      const a = Math.atan2(uy, ux) + (rot * Math.PI) / 4;
      tries.push([x + Math.cos(a) * (d + (w / 2 - 8) * Math.abs(Math.cos(a))), y + Math.sin(a) * d]);
    }
  }
  const free = ([cx, cy]: [number, number]) => {
    const r: Rect = { x: cx - w / 2, y: cy - h / 2, w, h };
    if (r.x < clip.x || r.y < clip.y || r.x + r.w > clip.x + clip.w || r.y + r.h > clip.y + clip.h) return false;
    return used.every((u) => r.x > u.x + u.w || u.x > r.x + r.w || r.y > u.y + u.h || u.y > r.y + r.h);
  };
  const [cx, cy] = tries.find(free) ?? tries[0]!;
  used.push({ x: cx - w / 2, y: cy - h / 2, w, h });
  text(v, label, cx, cy + 1, { size, weight: 700, color, align: 'center', base: 'middle' });
}

/* ---------------- Schaltzeichen ---------------- */

export type Symbol = 'R' | 'L' | 'C' | 'Q' | 'M' | 'lamp';

/**
 * Schaltzeichen nach DIN EN 60617 in waagerechter Lage, Mitte (x, y):
 * Widerstand als leeres Rechteck, Spule als gefülltes Rechteck, Kondensator als zwei Platten,
 * Wechselspannungsquelle als Kreis mit Sinuslinie. `vertical` dreht um 90°.
 */
export function symbol(v: View, kind: Symbol, x: number, y: number, vertical = false, color = v.th.text): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  if (vertical) g.rotate(Math.PI / 2);
  g.strokeStyle = color;
  g.fillStyle = v.th.bg;
  g.lineWidth = 2;
  if (kind === 'R' || kind === 'L') {
    roundRect(g, -18, -8, 36, 16, 1);
    if (kind === 'L') g.fillStyle = color;
    g.fill();
    g.stroke();
  } else if (kind === 'C') {
    g.fillRect(-5, -13, 10, 26);
    g.beginPath();
    g.moveTo(-5, -13);
    g.lineTo(-5, 13);
    g.moveTo(5, -13);
    g.lineTo(5, 13);
    g.stroke();
  } else {
    g.beginPath();
    g.arc(0, 0, 14, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    if (kind === 'Q') {
      if (vertical) g.rotate(-Math.PI / 2);
      for (let i = 0; i <= 20; i++) {
        const sx = -8 + i * 0.8;
        const sy = -Math.sin((i / 20) * Math.PI * 2) * 5;
        if (i) g.lineTo(sx, sy);
        else g.moveTo(sx, sy);
      }
    } else if (kind === 'lamp') {
      g.moveTo(-10, -10);
      g.lineTo(10, 10);
      g.moveTo(10, -10);
      g.lineTo(-10, 10);
    }
    g.stroke();
    if (kind === 'M') {
      if (vertical) g.rotate(-Math.PI / 2);
      g.fillStyle = color;
      g.font = `700 13px ${v.th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('M', 0, 1);
    }
  }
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

/** Stromrichtung im Draht: kleiner Pfeil, Länge nach dem Momentanwert (−1 … 1). */
export function currentArrow(v: View, x: number, y: number, amount: number, color: string, max = 26): void {
  const d = Math.max(-1, Math.min(1, amount)) * max;
  if (Math.abs(d) > 3) arrow(v, x - d / 2, y, x + d / 2, y, color, 3.5);
  else dot(v, x, y, color, 3);
}
