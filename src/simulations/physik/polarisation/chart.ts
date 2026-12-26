/** Kleine Diagramme: Achsenkreuz mit Teilstrichen, Kurven, Punkte, Balken. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, legend, measure, path, segment, text, type View } from './common';

export interface Axes {
  plot: Rect;
  X: (x: number) => number;
  Y: (y: number) => number;
}

export interface AxisSpec {
  min: number;
  max: number;
  label: string;
  /** Teilstriche; ohne Angabe runde Werte. */
  ticks?: number[];
  /** logarithmisch (nur x) */
  log?: boolean;
  format?: (x: number) => string;
}

/** Runde Teilstriche zwischen min und max. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = (raw / mag > 5 ? 10 : raw / mag > 2 ? 5 : raw / mag > 1 ? 2 : 1) * mag;
  const out: number[] = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) out.push(Math.round(k * step * 1e9) / 1e9);
  return out;
}

export interface LegendItem {
  label: string;
  color: string;
  dash?: boolean;
}

export function axes(v: View, r: Rect, x: AxisSpec, y: AxisSpec, keys: readonly LegendItem[] = []): Axes {
  box(v, r);
  // Legende neben dem Achsentitel; passt sie nicht, darunter (die Zeichenfläche rückt nach unten)
  let head = 24;
  if (keys.length) {
    const need = keys.reduce((sum, k) => sum + 32 + measure(v, k.label, 12), 0);
    const lx = r.x + 20 + measure(v, y.label, 12, 700);
    if (lx + need - 12 <= r.x + r.w - 6) legend(v, lx, r.y + 4, need, keys);
    else head = 22 + legend(v, r.x + 8, r.y + 21, r.w - 16, keys) + 6;
  }
  const plot: Rect = { x: r.x + 44, y: r.y + head, w: r.w - 56, h: r.h - head - 34 };
  const lx = (u: number) => (x.log ? Math.log10(u) : u);
  const X = (u: number) => plot.x + ((lx(u) - lx(x.min)) / (lx(x.max) - lx(x.min))) * plot.w;
  const Y = (u: number) => plot.y + plot.h - ((u - y.min) / (y.max - y.min)) * plot.h;
  const grid = withAlpha(v.th.text, 0.12);
  const plain = (u: number) => v.fmt.num(u, 3).replace('-', '−');
  const fx = x.format ?? plain;
  const fy = y.format ?? plain;
  // Bei wenig Höhe nur die äußeren Werte und Null beschriften
  let yt = y.ticks ?? niceTicks(y.min, y.max, plot.h < 90 ? 2 : 4);
  if (plot.h < 70) yt = yt.filter((t) => t === 0 || t === yt[0] || t === yt[yt.length - 1]);
  for (const t of yt) {
    segment(v, plot.x, Y(t), plot.x + plot.w, Y(t), grid, 1);
    text(v, fy(t), plot.x - 5, Y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  }
  let last = -Infinity;
  for (const t of x.ticks ?? niceTicks(x.min, x.max, plot.w < 230 ? 4 : 6)) {
    segment(v, X(t), plot.y, X(t), plot.y + plot.h, grid, 1);
    if (X(t) - last < 36) continue;
    last = X(t);
    text(v, fx(t), Math.min(X(t), r.x + r.w - 14), plot.y + plot.h + 14, { size: 12, color: v.th.muted, align: 'center' });
  }
  segment(v, plot.x, plot.y + plot.h, plot.x + plot.w, plot.y + plot.h, withAlpha(v.th.text, 0.5), 1.2);
  segment(v, plot.x, plot.y, plot.x, plot.y + plot.h, withAlpha(v.th.text, 0.5), 1.2);
  text(v, y.label, r.x + 8, r.y + 16, { size: 12, weight: 700 });
  text(v, x.label, r.x + r.w - 8, r.y + r.h - 6, { size: 12, weight: 700, align: 'right' });
  return { plot, X, Y };
}

/** Funktion als Kurve, auf die Zeichenfläche beschnitten. */
export function curve(v: View, a: Axes, f: (x: number) => number, x0: number, x1: number, color: string, width = 2.4, dash: number[] = [], log = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y - 1, a.plot.w, a.plot.h + 2);
  g.clip();
  const pts: [number, number][] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const u = log ? x0 * (x1 / x0) ** (i / steps) : x0 + ((x1 - x0) * i) / steps;
    pts.push([a.X(u), a.Y(f(u))]);
  }
  path(v, pts, color, width, false, dash);
  g.restore();
}

export function dot(v: View, x: number, y: number, color: string, r = 5): void {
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
