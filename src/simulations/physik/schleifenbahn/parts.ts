/**
 * Bausteine der Bilder: Diagramm mit Achsen (Skalenzahlen außerhalb, Überschrift mit Abstand),
 * Kurven, Legende. Beschriftungen stehen neben Linien, nie darauf.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, dot, line, measure, segment, text, type View } from './common';

export interface Axes {
  /** Zeichenfläche ohne Achsenbeschriftung. */
  area: Rect;
  x: (v: number) => number;
  y: (v: number) => number;
}

export interface AxesOptions {
  xTicks: readonly number[];
  yTicks: readonly number[];
  fx?: (v: number) => string;
  fy?: (v: number) => string;
  /** Überschrift links über dem Diagramm. */
  head?: string;
  /** Beschriftung unter der x-Achse rechts. */
  xName?: string;
  /** Feste Breite für die Zahlen links (damit zwei Diagramme fluchten). */
  left?: number;
}

/** Diagramm mit Gitter. Die Überschrift hat Abstand zum obersten Skalenwert. */
export function axes(v: View, r: Rect, xd: readonly [number, number], yd: readonly [number, number], o: AxesOptions): Axes {
  const fx = o.fx ?? ((t: number) => v.fmt.num(t, 2));
  const fy = o.fy ?? ((t: number) => v.fmt.num(t, 2));
  const left = o.left ?? Math.max(24, ...o.yTicks.map((t) => measure(v, fy(t), 12) + 9));
  const top = o.head ? 26 : 8;
  const area: Rect = { x: r.x + left, y: r.y + top, w: Math.max(20, r.w - left - 8), h: Math.max(20, r.h - top - 18) };
  const x = (t: number) => area.x + ((t - xd[0]) / (xd[1] - xd[0])) * area.w;
  const y = (t: number) => area.y + area.h - ((t - yd[0]) / (yd[1] - yd[0])) * area.h;
  box(v, area);
  const grid = withAlpha(v.th.text, 0.13);
  let lastY = Number.POSITIVE_INFINITY;
  for (const t of o.yTicks) {
    const yy = y(t);
    segment(v, area.x, yy, area.x + area.w, yy, t === 0 ? withAlpha(v.th.text, 0.45) : grid, 1);
    if (lastY - yy < 16) continue;
    lastY = yy;
    text(v, fy(t), area.x - 5, yy + 4, { size: 12, align: 'right', color: v.th.muted });
  }
  const name = o.xName ?? '';
  const nameW = name ? measure(v, name, 12) + 8 : 0;
  let lastX = Number.NEGATIVE_INFINITY;
  for (const t of o.xTicks) {
    segment(v, x(t), area.y + area.h, x(t), area.y + area.h + 4, withAlpha(v.th.text, 0.45), 1);
    const s = fx(t);
    const half = measure(v, s, 12) / 2;
    const cx = Math.max(x(t), area.x + half - 4);
    if (cx + half > area.x + area.w + (nameW ? 2 - nameW : 8) || cx - half < lastX + 6) continue;
    lastX = cx + half;
    text(v, s, cx, area.y + area.h + 16, { size: 12, align: 'center', color: v.th.muted });
  }
  if (name) text(v, name, area.x + area.w, area.y + area.h + 16, { size: 12, align: 'right', color: v.th.muted });
  if (o.head) line(v, o.head, r.x + 2, r.y + 13, r.w - 4, { size: 13, weight: 700 });
  return { area, x, y };
}

export interface PathOptions {
  color: string;
  width?: number;
  dash?: number[];
  /** Punkte statt Linie. */
  dots?: number;
}

/** Linienzug aus Wertepaaren, auf die Zeichenfläche beschnitten. */
export function path(v: View, a: Axes, pts: readonly (readonly [number, number])[], o: PathOptions): void {
  if (!pts.length) return;
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.area.x - 2, a.area.y - 3, a.area.w + 4, a.area.h + 6);
  g.clip();
  if (o.dots) {
    for (const [px, py] of pts) dot(v, a.x(px), a.y(py), o.dots, o.color);
  } else {
    g.beginPath();
    let open = false;
    for (const [px, py] of pts) {
      if (!Number.isFinite(py)) {
        open = false;
        continue;
      }
      if (open) g.lineTo(a.x(px), a.y(py));
      else g.moveTo(a.x(px), a.y(py));
      open = true;
    }
    g.strokeStyle = o.color;
    g.lineWidth = o.width ?? 2;
    g.lineJoin = 'round';
    g.setLineDash(o.dash ?? []);
    g.stroke();
  }
  g.restore();
}

export interface Legend {
  label: string;
  color: string;
  dash?: number[];
}

/** Legende in Zeilen mit Strichprobe; gibt die belegte Höhe zurück. */
/** Höhe, die `legend` bei dieser Breite braucht (die Einträge brechen um). */
export function legendHeight(v: View, w: number, list: readonly Legend[]): number {
  let cx = 0;
  let lines = 1;
  for (const item of list) {
    const tw = measure(v, item.label, 12) + 30;
    if (cx > 0 && cx + tw > w) {
      cx = 0;
      lines += 1;
    }
    cx += tw + 8;
  }
  return lines * 17;
}

export function legend(v: View, x: number, y: number, w: number, list: readonly Legend[]): number {
  let cx = x;
  let cy = y;
  for (const item of list) {
    const tw = measure(v, item.label, 12) + 30;
    if (cx > x && cx + tw > x + w) {
      cx = x;
      cy += 17;
    }
    segment(v, cx, cy + 8, cx + 18, cy + 8, item.color, 3, item.dash ?? []);
    text(v, item.label, cx + 23, cy + 12, { size: 12, color: v.th.muted });
    cx += tw + 8;
  }
  return cy - y + 17;
}

/** Sinnvolle Skalenstriche von lo bis hi in höchstens `max` Schritten. */
export function ticks(lo: number, hi: number, max = 6): number[] {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const raw = span / max;
  const p = 10 ** Math.floor(Math.log10(raw));
  const stepSize = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw - 1e-12) ?? 10 * p;
  const out: number[] = [];
  for (let t = Math.ceil(lo / stepSize - 1e-9) * stepSize; t <= hi + stepSize * 1e-6; t += stepSize) out.push(Math.abs(t) < 1e-12 ? 0 : t);
  return out;
}

/** Verdeckte Aufgabe: statt der Kurven steht ein Fragezeichen im Diagramm. */
export function unknown(v: View, a: Axes): void {
  text(v, '?', a.area.x + a.area.w / 2, a.area.y + a.area.h / 2, { size: 28, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
}

/* ---------------- Weltraum ---------------- */

/** Pfeilspitze an (x, y) in Richtung (dx, dy). */
export function arrowHead(v: View, x: number, y: number, dx: number, dy: number, color: string, size = 8): void {
  const a = Math.atan2(dy, dx);
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x + Math.cos(a) * size * 0.6, y + Math.sin(a) * size * 0.6);
  g.lineTo(x + Math.cos(a + 2.5) * size, y + Math.sin(a + 2.5) * size);
  g.lineTo(x + Math.cos(a - 2.5) * size, y + Math.sin(a - 2.5) * size);
  g.closePath();
  g.fill();
  g.restore();
}

/** Fester Pseudozufall für die Hintergrundsterne (ohne Math.random, damit Bilder reproduzierbar sind). */
export function hash(i: number): number {
  const x = Math.sin(i * 51.73 + 3.1) * 43758.5453;
  return x - Math.floor(x);
}

export function stars(v: View, r: Rect, count: number, seed = 0): void {
  for (let i = 0; i < count; i++) dot(v, r.x + hash(i + seed) * r.w, r.y + hash(i + seed + 401) * r.h, 0.7 + 1.1 * hash(i + seed + 977), withAlpha(v.th.text, 0.22));
}

export interface Orbits {
  cx: number;
  cy: number;
  /** Pixel je AE. */
  s: number;
  px: (q: readonly [number, number, number]) => [number, number];
}

/** Abbildung Draufsicht: x nach rechts, y nach oben; `reach` AE passen bis zum Rand. */
export function orbitMap(r: Rect, reach: number, margin = 12): Orbits {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.max(4, Math.min(r.w, r.h) / 2 - margin) / reach;
  return { cx, cy, s, px: (q) => [cx + q[0] * s, cy - q[1] * s] };
}

export function ring(v: View, x: number, y: number, radius: number, color: string, width = 1, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** Bahnkreis mit Pfeil, der den Umlaufsinn (gegen den Uhrzeiger) zeigt, beim Winkel `at` in Grad. */
export function orbitRing(v: View, map: Orbits, a: number, at: number, color: string): void {
  ring(v, map.cx, map.cy, a * map.s, withAlpha(color, 0.55), 1.3);
  const w = (at * Math.PI) / 180;
  const x = map.cx + a * map.s * Math.cos(w);
  const y = map.cy - a * map.s * Math.sin(w);
  arrowHead(v, x, y, -Math.sin(w), -Math.cos(w), color, 7);
}

/** Sonne mit Strahlenkranz. */
export function sunDisc(v: View, x: number, y: number, r = 8): void {
  dot(v, x, y, r * 1.7, withAlpha(v.th.series[3]!, 0.25));
  dot(v, x, y, r, v.th.series[3]!);
}

export function square(v: View, x: number, y: number, half: number, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.strokeRect(x - half, y - half, 2 * half, 2 * half);
  g.restore();
}
