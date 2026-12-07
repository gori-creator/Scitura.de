/**
 * Kleines Diagramm in einer Box: Achsen mit Teilung, Linien, Punkte, Bänder.
 * Bewusst einfach (kein Zoomen), damit es in Karten und schmale Layouts passt.
 */

import { subText, withAlpha } from '../../../sim-core';
import type { Box, Theme } from './util';

export interface ChartAxes {
  x: [number, number];
  y: [number, number];
  xStep: number;
  yStep: number;
  xLabel: string;
  yLabel: string;
  /** Zahlformat der Achsenzahlen */
  fmtX: (v: number) => string;
  fmtY: (v: number) => string;
}

export interface Chart {
  /** Zeichenfläche innerhalb der Achsen */
  plot: Box;
  axes: ChartAxes;
  X: (v: number) => number;
  Y: (v: number) => number;
  /** Umkehrung für Antippen */
  vAt: (px: number) => number;
}

/** Rahmen, Gitter, Achsenzahlen und -beschriftung. */
export function drawAxes(g: CanvasRenderingContext2D, t: Theme, box: Box, axes: ChartAxes, size = 11): Chart {
  const left = 44;
  const bottom = 30;
  const plot: Box = { x: box.x + left, y: box.y + 8, w: Math.max(40, box.w - left - 10), h: Math.max(40, box.h - bottom - 14) };
  const X = (v: number) => plot.x + ((v - axes.x[0]) / (axes.x[1] - axes.x[0])) * plot.w;
  const Y = (v: number) => plot.y + plot.h - ((v - axes.y[0]) / (axes.y[1] - axes.y[0])) * plot.h;
  const vAt = (px: number) => axes.x[0] + ((px - plot.x) / plot.w) * (axes.x[1] - axes.x[0]);
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.lineWidth = 1;
  // Gitter
  for (let v = Math.ceil(axes.x[0] / axes.xStep) * axes.xStep; v <= axes.x[1] + 1e-9; v += axes.xStep) {
    const x = Math.round(X(v)) + 0.5;
    g.beginPath();
    g.moveTo(x, plot.y);
    g.lineTo(x, plot.y + plot.h);
    g.stroke();
    subText(g, axes.fmtX(v), x, plot.y + plot.h + size + 4, { size, family: t.font, color: t.muted });
  }
  for (let v = Math.ceil(axes.y[0] / axes.yStep - 1e-9) * axes.yStep; v <= axes.y[1] + 1e-9; v += axes.yStep) {
    const y = Math.round(Y(v)) + 0.5;
    g.beginPath();
    g.moveTo(plot.x, y);
    g.lineTo(plot.x + plot.w, y);
    g.stroke();
    subText(g, axes.fmtY(v), plot.x - 6, y + size * 0.35, { size, family: t.font, color: t.muted, align: 'right' });
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.restore();
  subText(g, axes.xLabel, plot.x + plot.w, plot.y + plot.h + size * 2 + 8, { size, family: t.font, weight: 600, color: t.text, align: 'right' });
  subText(g, axes.yLabel, plot.x + 4, plot.y + size, { size, family: t.font, weight: 600, color: t.text, align: 'left', halo: t.bg, haloWidth: 3 });
  return { plot, axes, X, Y, vAt };
}

/** Linienzug durch Punkte (in Weltkoordinaten), auf die Zeichenfläche beschnitten. */
export function drawLine(g: CanvasRenderingContext2D, c: Chart, pts: readonly { x: number; y: number }[], color: string, width = 2.5, dash: number[] = []): void {
  if (pts.length < 2) return;
  g.save();
  g.beginPath();
  g.rect(c.plot.x, c.plot.y - 2, c.plot.w, c.plot.h + 4);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(c.X(p.x), c.Y(p.y)) : g.moveTo(c.X(p.x), c.Y(p.y))));
  g.stroke();
  g.restore();
}

/** Waagrechtes Band zwischen zwei y-Werten (z. B. Umschlagbereich). */
export function drawBand(g: CanvasRenderingContext2D, c: Chart, y0: number, y1: number, color: string, alpha = 0.18): void {
  const a = Math.max(c.plot.y, Math.min(c.Y(y0), c.Y(y1)));
  const b = Math.min(c.plot.y + c.plot.h, Math.max(c.Y(y0), c.Y(y1)));
  if (b <= a) return;
  g.save();
  g.fillStyle = withAlpha(color, alpha);
  g.fillRect(c.plot.x, a, c.plot.w, b - a);
  g.restore();
}

/** Senkrechte Fläche zwischen zwei x-Werten (Bereich der Kurve). */
export function drawSpan(g: CanvasRenderingContext2D, c: Chart, x0: number, x1: number, color: string, alpha = 0.07): void {
  const a = Math.max(c.plot.x, c.X(x0));
  const b = Math.min(c.plot.x + c.plot.w, c.X(x1));
  if (b <= a) return;
  g.save();
  g.fillStyle = withAlpha(color, alpha);
  g.fillRect(a, c.plot.y, b - a, c.plot.h);
  g.restore();
}

/** Punkt mit Rand. */
export function drawDot(g: CanvasRenderingContext2D, t: Theme, c: Chart, x: number, y: number, color: string, r = 4.5): void {
  const px = c.X(x);
  const py = c.Y(y);
  if (px < c.plot.x - 1 || px > c.plot.x + c.plot.w + 1 || py < c.plot.y - 1 || py > c.plot.y + c.plot.h + 1) return;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = t.bg;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(px, py, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}

/** Gestrichelte Hilfslinie von der Kurve zu beiden Achsen. */
export function drawGuides(g: CanvasRenderingContext2D, c: Chart, x: number, y: number, color: string): void {
  g.save();
  g.strokeStyle = withAlpha(color, 0.7);
  g.lineWidth = 1.2;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(c.X(x), c.plot.y + c.plot.h);
  g.lineTo(c.X(x), c.Y(y));
  g.lineTo(c.plot.x, c.Y(y));
  g.stroke();
  g.restore();
}
