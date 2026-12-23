/** Diagramm mit Achsen und Zahlen außerhalb der Zeichenfläche; Punkte, Linien, Fehlerquadrate. */
import { withAlpha, type Rect } from '../../../sim-core';
import { errorColor, measure, text, type View } from './common';
import type { Point } from './model';

export interface PlotOptions {
  x: readonly [number, number];
  y: readonly [number, number];
  /** Achsennamen (stehen oberhalb bzw. unterhalb der Fläche). */
  xName?: string;
  yName?: string;
}

export interface Plot {
  r: Rect;
  area: Rect;
  px: (x: number) => number;
  py: (y: number) => number;
  invX: (px: number) => number;
  invY: (py: number) => number;
}

/** „Schöne“ Teilung mit 1, 2 oder 5 mal Zehnerpotenz. */
export function ticks(lo: number, hi: number, count: number): number[] {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const raw = span / Math.max(1, count);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((f) => f * pow).find((s) => s >= raw * 0.999)!;
  const out: number[] = [];
  for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + step * 1e-9; k++) out.push(Math.round(k * step * 1e6) / 1e6);
  return out;
}

export function axes(v: View, r: Rect, o: PlotOptions): Plot {
  const g = v.g;
  const th = v.th;
  const yt = ticks(o.y[0], o.y[1], Math.max(2, Math.floor((r.h - 40) / 30)));
  const left = Math.max(...yt.map((y) => measure(v, v.fmt.num(y, 1), 12))) + 8;
  const top = o.yName ? 18 : 6;
  const bottom = o.xName ? 32 : 18;
  const area: Rect = { x: r.x + left, y: r.y + top, w: Math.max(10, r.w - left - 10), h: Math.max(10, r.h - top - bottom) };
  const px = (x: number) => area.x + ((x - o.x[0]) / (o.x[1] - o.x[0])) * area.w;
  const py = (y: number) => area.y + area.h - ((y - o.y[0]) / (o.y[1] - o.y[0])) * area.h;
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.04 : 0.02);
  g.fillRect(area.x, area.y, area.w, area.h);
  g.strokeStyle = withAlpha(th.text, 0.1);
  g.lineWidth = 1;
  const xt = ticks(o.x[0], o.x[1], Math.max(2, Math.floor(area.w / 38)));
  g.beginPath();
  for (const x of xt) {
    g.moveTo(px(x), area.y);
    g.lineTo(px(x), area.y + area.h);
  }
  for (const y of yt) {
    g.moveTo(area.x, py(y));
    g.lineTo(area.x + area.w, py(y));
  }
  g.stroke();
  g.strokeStyle = withAlpha(th.text, 0.5);
  g.beginPath();
  g.moveTo(area.x, area.y);
  g.lineTo(area.x, area.y + area.h);
  g.lineTo(area.x + area.w, area.y + area.h);
  g.stroke();
  g.restore();
  for (const x of xt) text(v, v.fmt.num(x, 1), px(x), area.y + area.h + 14, { size: 12, align: 'center', color: th.muted });
  for (const y of yt) text(v, v.fmt.num(y, 1), area.x - 5, py(y), { size: 12, align: 'right', base: 'middle', color: th.muted });
  if (o.xName) text(v, `${o.xName} →`, area.x + area.w, r.y + r.h - 2, { size: 12, weight: 600, align: 'right', color: th.muted });
  if (o.yName) text(v, `↑ ${o.yName}`, r.x, r.y + 12, { size: 12, weight: 600, color: th.muted });
  return {
    r,
    area,
    px,
    py,
    invX: (p) => o.x[0] + ((p - area.x) / area.w) * (o.x[1] - o.x[0]),
    invY: (p) => o.y[0] + ((area.y + area.h - p) / area.h) * (o.y[1] - o.y[0]),
  };
}

export function clipped(v: View, p: Plot, draw: () => void): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(p.area.x, p.area.y, p.area.w, p.area.h);
  g.clip();
  draw();
  g.restore();
}

/** Funktion als Linienzug (auf die Fläche beschnitten). */
export function curve(v: View, p: Plot, f: (x: number) => number, color: string, o: { width?: number; dash?: number[] } = {}): void {
  clipped(v, p, () => {
    const g = v.g;
    g.strokeStyle = color;
    g.lineWidth = o.width ?? 2.6;
    g.setLineDash(o.dash ?? []);
    g.lineJoin = 'round';
    g.beginPath();
    const n = Math.max(40, Math.round(p.area.w / 2));
    const lim = p.area.h * 4;
    for (let i = 0; i <= n; i++) {
      const px = p.area.x + (i / n) * p.area.w;
      const py = Math.max(p.area.y - lim, Math.min(p.area.y + p.area.h + lim, p.py(f(p.invX(px)))));
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.stroke();
  });
}

export type Marker = 'dot' | 'ring' | 'diamond' | 'square';

export function marker(v: View, x: number, y: number, kind: Marker, color: string, r = 5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  if (kind === 'diamond') {
    g.moveTo(x, y - r * 1.4);
    g.lineTo(x + r * 1.4, y);
    g.lineTo(x, y + r * 1.4);
    g.lineTo(x - r * 1.4, y);
    g.closePath();
  } else if (kind === 'square') g.rect(x - r, y - r, r * 2, r * 2);
  else g.arc(x, y, r, 0, Math.PI * 2);
  if (kind === 'ring' || kind === 'square') {
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2.2;
  } else {
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 1.2;
  }
  g.stroke();
  g.restore();
}

export function points(v: View, p: Plot, list: readonly Point[], kind: Marker, color: string, r = 5): void {
  clipped(v, p, () => list.forEach(([x, y]) => marker(v, p.px(x), p.py(y), kind, color, r)));
}

/** Senkrechte Abstände zur Funktion, auf Wunsch mit Quadrat über der Abweichung. */
export function errors(v: View, p: Plot, list: readonly Point[], f: (x: number) => number, squares: boolean): void {
  clipped(v, p, () => {
    const g = v.g;
    const col = errorColor(v);
    for (const [x, y] of list) {
      const x0 = p.px(x);
      const y0 = p.py(y);
      const y1 = p.py(f(x));
      const side = Math.abs(y1 - y0);
      if (squares && side > 0.5) {
        // Das Quadrat liegt zur Seite mit mehr Platz
        const left = x0 + side > p.area.x + p.area.w;
        g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.13);
        g.strokeStyle = withAlpha(col, 0.65);
        g.lineWidth = 1;
        g.fillRect(left ? x0 - side : x0, Math.min(y0, y1), side, side);
        g.strokeRect(left ? x0 - side : x0, Math.min(y0, y1), side, side);
      }
      g.strokeStyle = col;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0, y1);
      g.stroke();
    }
  });
}
