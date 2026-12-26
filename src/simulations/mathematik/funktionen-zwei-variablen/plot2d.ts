/** Kleines Schaubild mit Überschrift über den Achsen: Kurven, Tangenten, markierte Punkte. */
import { withAlpha, type Rect } from '../../../sim-core';
import { fitSize, text, type View } from './common';
import { axisLabels, dot } from './map';
import type { Box2, Pt } from './model';

export interface Curve {
  f: (x: number) => number;
  color: string;
  dash?: boolean;
  width?: number;
}
export interface GraphSpec {
  title: string;
  x: readonly [number, number];
  /** Fehlt der Bereich, wird er aus den Kurven bestimmt */
  y?: readonly [number, number];
  curves: readonly Curve[];
  points?: readonly { p: Pt; color: string; hollow?: boolean }[];
  /** Senkrechte Hilfslinie */
  at?: number;
  names: readonly [string, string];
}

export function rangeOf(curves: readonly Curve[], a: number, b: number): [number, number] {
  let lo = 0;
  let hi = 0;
  for (const c of curves)
    for (let i = 0; i <= 80; i++) {
      const y = c.f(a + ((b - a) * i) / 80);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
  const pad = Math.max(0.2, (hi - lo) * 0.08);
  return [lo - pad, hi + pad];
}

export function drawGraph(v: View, r: Rect, s: GraphSpec): void {
  const g = v.g;
  text(v, s.title, r.x + r.w / 2, r.y + 13, { size: fitSize(v, s.title, r.w - 8, 13, 700), weight: 700, align: 'center' });
  const [x0, x1] = s.x;
  const [y0, y1] = s.y ?? rangeOf(s.curves.filter((c) => !c.dash), x0, x1);
  const plot: Rect = { x: r.x + 36, y: r.y + 30, w: Math.max(30, r.w - 46), h: Math.max(30, r.h - 62) };
  const box: Box2 = { x0, x1, y0, y1 };
  const px = (x: number, y: number): Pt => [plot.x + ((x - x0) / (x1 - x0)) * plot.w, plot.y + plot.h - ((y - y0) / (y1 - y0)) * plot.h];
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.28);
  g.lineWidth = 1;
  g.beginPath();
  if (y0 < 0 && y1 > 0) {
    g.moveTo(plot.x, px(0, 0)[1]);
    g.lineTo(plot.x + plot.w, px(0, 0)[1]);
  }
  if (s.at !== undefined) {
    g.setLineDash([3, 3]);
    g.moveTo(px(s.at, 0)[0], plot.y);
    g.lineTo(px(s.at, 0)[0], plot.y + plot.h);
  }
  g.stroke();
  g.beginPath();
  g.rect(plot.x, plot.y, plot.w, plot.h);
  g.clip();
  for (const c of s.curves) {
    g.strokeStyle = c.color;
    g.lineWidth = c.width ?? 2.5;
    g.setLineDash(c.dash ? [6, 4] : []);
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const x = x0 + ((x1 - x0) * i) / 120;
      const [a, b] = px(x, c.f(x));
      if (i) g.lineTo(a, b);
      else g.moveTo(a, b);
    }
    g.stroke();
  }
  g.restore();
  for (const p of s.points ?? []) dot(v, px(p.p[0], p.p[1]), p.color, 5.5, p.hollow);
  axisLabels(v, plot, box, s.names);
}
