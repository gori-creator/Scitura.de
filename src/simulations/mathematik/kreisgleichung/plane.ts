/**
 * Koordinatensystem für die Kreisansichten: beide Achsen immer gleich
 * skaliert, damit Kreise rund bleiben. Der Ausschnitt wird in wenigen Stufen
 * gewählt, damit er beim Ziehen nicht zittert.
 */
import type { Plot, Rect } from '../../../sim-core';
import type { View } from './common';
import type { Circle } from './model';

export interface Plane {
  plot: Plot;
  /** Bereich auf der Zeichenfläche (Funktion der Größe, vom Plot abgefragt). */
  rect: Rect;
}

export const LEVELS = [6, 8, 10, 12, 16, 20, 28, 40] as const;

export interface Bounds {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export function boundsOf(circles: readonly Circle[], points: readonly (readonly [number, number])[]): Bounds {
  const b: Bounds = { x0: -3, x1: 3, y0: -3, y1: 3 };
  for (const c of circles) {
    b.x0 = Math.min(b.x0, c.a - c.r);
    b.x1 = Math.max(b.x1, c.a + c.r);
    b.y0 = Math.min(b.y0, c.b - c.r);
    b.y1 = Math.max(b.y1, c.b + c.r);
  }
  for (const [x, y] of points) {
    b.x0 = Math.min(b.x0, x);
    b.x1 = Math.max(b.x1, x);
    b.y0 = Math.min(b.y0, y);
    b.y1 = Math.max(b.y1, y);
  }
  return b;
}

/** Halbe Kantenlänge (Stufe), mit der alle Objekte in das Rechteck passen. */
export function levelFor(b: Bounds, rect: Rect): number {
  const half = Math.max(Math.abs(b.x0), Math.abs(b.x1), 0) + 0.6;
  const halfY = Math.max(Math.abs(b.y0), Math.abs(b.y1), 0) + 0.6;
  const ratio = rect.h / Math.max(1, rect.w);
  // Sichtbar sind ±l in x-Richtung und ±l·ratio in y-Richtung
  const need = Math.max(half, halfY / Math.max(0.1, ratio));
  return LEVELS.find((l) => l >= need - 1e-9) ?? LEVELS[LEVELS.length - 1]!;
}

/**
 * Gitter und Achsen zeichnen, darin `draw` ausführen. In der Mitte liegt
 * (0 | cy).
 * Ziehpunkte zeichnet der Plot selbst.
 */
export function drawPlane(v: View, pl: Plane, rect: Rect, bounds: Bounds, draw: () => void, cy = 0): void {
  pl.rect = rect;
  pl.plot.resize();
  const l = levelFor({ ...bounds, y0: bounds.y0 - cy, y1: bounds.y1 - cy }, rect);
  const ratio = rect.h / Math.max(1, rect.w);
  pl.plot.setRange([-l, l], [cy - l * ratio, cy + l * ratio]);
  pl.plot.setAxes({ x: { label: 'x', minStep: 1 }, y: { label: 'y', minStep: 1 } });
  pl.plot.begin();
  pl.plot.grid({ minor: false });
  pl.plot.axes();
  draw();
  pl.plot.end();
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.grid;
  g.globalAlpha = 0.9;
  g.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
  g.restore();
}

const LABEL = 14;

/** Buchstabe neben einen Punkt setzen (weicht anderen Beschriftungen aus). */
export function name(pl: Plane, x: number, y: number, label: string, color: string, offset: readonly [number, number] = [9, -9]): void {
  pl.plot.text(x, y, label, { color, size: LABEL, weight: 'bold', math: true, offset: [offset[0], offset[1]], align: offset[0] < 0 ? 'right' : 'left', avoid: 30 });
}
/** Punkt mit Buchstabe. */
export function dot(pl: Plane, p: readonly [number, number], label: string, color: string, offset?: readonly [number, number], radius = 4.5): void {
  pl.plot.point(p[0], p[1], { color, radius });
  if (label) name(pl, p[0], p[1], label, color, offset);
}
export function ring(pl: Plane, c: Circle, color: string, o: { dash?: number[]; width?: number; fill?: number } = {}): void {
  if (!(c.r > 0)) return;
  if (o.fill) pl.plot.circle(c.a, c.b, c.r, { fill: color, alpha: o.fill });
  pl.plot.circle(c.a, c.b, c.r, { stroke: color, width: o.width ?? 2.6, dash: o.dash });
}
