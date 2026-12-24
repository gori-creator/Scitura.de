/**
 * Koordinatensystem aller Ansichten: beide Achsen haben immer dieselbe
 * Einheit, damit Kreise rund und Winkel unverzerrt bleiben. Dazu kleine
 * Diagramme x(t), y(t) oder r(φ) mit eigenen Achsen.
 */
import type { Plot, Rect } from '../../../sim-core';
import { measure, panel, text, type View } from './common';
import type { Pt } from './model';

export interface Plane {
  plot: Plot;
  /** Bereich auf der Zeichenfläche (Funktion der Größe, vom Plot abgefragt). */
  rect: Rect;
}

export interface Bounds {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Kleinster Rahmen um die Punkte, mit Mindestgröße. */
export function boundsOf(points: readonly (Pt | null)[], min = 1): Bounds {
  const b: Bounds = { x0: -min, x1: min, y0: -min, y1: min };
  for (const p of points) {
    if (!p) continue;
    b.x0 = Math.min(b.x0, p[0]);
    b.x1 = Math.max(b.x1, p[0]);
    b.y0 = Math.min(b.y0, p[1]);
    b.y1 = Math.max(b.y1, p[1]);
  }
  return b;
}

/**
 * Sichtbarer Ausschnitt: alle Punkte passen mit Rand hinein, eine Einheit ist in
 * beiden Richtungen gleich lang.
 */
export function viewRange(b: Bounds, rect: Rect): { x: [number, number]; y: [number, number] } {
  const bx = Math.max(1e-6, b.x1 - b.x0);
  const by = Math.max(1e-6, b.y1 - b.y0);
  const s = Math.min((rect.w - 44) / bx, (rect.h - 52) / by);
  const cx = (b.x0 + b.x1) / 2;
  const cy = (b.y0 + b.y1) / 2;
  const hx = rect.w / 2 / Math.max(1e-6, s);
  const hy = rect.h / 2 / Math.max(1e-6, s);
  return { x: [cx - hx, cx + hx], y: [cy - hy, cy + hy] };
}

export interface PlaneOptions {
  xLabel?: string;
  yLabel?: string;
  /** Ohne Gitter und Achsen (eigenes Raster) */
  bare?: boolean;
}

/** Streifen am oberen Rand ohne Achsenzahlen, damit der Achsenname frei steht. */
export const topStrip = (r: Rect): Rect[] => [{ x: r.x, y: r.y, w: r.w, h: 28 }];

export function drawPlane(v: View, pl: Plane, rect: Rect, bounds: Bounds, draw: () => void, o: PlaneOptions = {}): void {
  pl.rect = rect;
  pl.plot.resize();
  const range = viewRange(bounds, rect);
  pl.plot.setRange(range.x, range.y);
  const unit = (range.x[1] - range.x[0]) / Math.max(1, rect.w);
  // Kleine Ausschnitte bekommen Zehntelschritte, große mindestens ganze
  const minStep = unit * 40 > 0.9 ? 1 : 0.5;
  pl.plot.setAxes({ x: { label: o.xLabel ?? 'x', minStep }, y: { label: o.yLabel ?? 'y', minStep } });
  pl.plot.begin();
  if (!o.bare) {
    pl.plot.grid({ minor: false });
    pl.plot.axes({ blocked: topStrip(rect) });
  }
  draw();
  pl.plot.end();
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.grid;
  g.globalAlpha = 0.9;
  g.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
  g.restore();
}

/** Höhe, die ein breites Bild bei dieser Breite wirklich braucht. */
export function neededHeight(b: Bounds, width: number): number {
  return Math.ceil(((b.y1 - b.y0) / Math.max(1e-6, b.x1 - b.x0)) * (width - 44) + 64);
}

/** Linienzug mit Lücken (null trennt die Abschnitte). */
export function path(pl: Plane, pts: readonly (Pt | null)[], color: string, width: number, o: { alpha?: number; dash?: number[] } = {}): void {
  let seg: Pt[] = [];
  const flush = () => {
    if (seg.length > 1) pl.plot.polyline(seg, { color, width, alpha: o.alpha, dash: o.dash });
    seg = [];
  };
  for (const q of pts) {
    if (q) seg.push(q);
    else flush();
  }
  flush();
}

/** `n + 1` Werte von f zwischen t0 und t1. */
export function sample<T>(f: (t: number) => T, t0: number, t1: number, n = 400): T[] {
  return Array.from({ length: n + 1 }, (_, i) => f(t0 + ((t1 - t0) * i) / n));
}

/** Punktname neben einen Punkt setzen (weicht anderen Beschriftungen aus). */
export function name(pl: Plane, p: Pt, label: string, color: string, offset: readonly [number, number] = [10, -10]): void {
  pl.plot.text(p[0], p[1], label, { color, size: 14, weight: 'bold', offset: [offset[0], offset[1]], align: offset[0] < 0 ? 'right' : 'left', avoid: 34 });
}

export function dot(pl: Plane, p: Pt, label: string, color: string, offset?: readonly [number, number], radius = 5): void {
  pl.plot.point(p[0], p[1], { color, radius });
  if (label) name(pl, p, label, color, offset);
}

/* ---------------- Kleine Diagramme ---------------- */

/** Passende Schrittweite für etwa `n` Teilstriche. */
export function niceStep(span: number, n: number): number {
  const raw = span / Math.max(1, n);
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

export interface Curve {
  f: (t: number) => number;
  color: string;
  dash?: boolean;
}

export interface GraphSpec {
  /** Überschrift über dem Diagramm, z. B. „x(t)“ */
  title: string;
  t0: number;
  t1: number;
  y0: number;
  y1: number;
  curves: readonly Curve[];
  /** Aktueller Wert von t (senkrechte Linie) */
  at?: number;
  /** Beschriftung der t-Achse */
  tLabel: string;
  /** Teilstriche der t-Achse als Text */
  tTicks?: readonly (readonly [number, string])[];
}

/** Diagramm mit Titel, zwei bis drei Zahlen je Achse und Markierung. */
export function graph(v: View, r: Rect, s: GraphSpec): void {
  const g = v.g;
  panel(v, r, 0.035);
  text(v, s.title, r.x + 8, r.y + 15, { size: 13, weight: 700 });
  const left = r.x + 34;
  const right = r.x + r.w - 38;
  const top = r.y + 22;
  const bottom = r.y + r.h - 20;
  if (bottom - top < 24 || right - left < 40) return;
  const X = (t: number) => left + ((t - s.t0) / (s.t1 - s.t0)) * (right - left);
  const Y = (y: number) => bottom - ((y - s.y0) / (s.y1 - s.y0)) * (bottom - top);
  const step = niceStep(s.y1 - s.y0, Math.max(3, Math.floor((bottom - top) / 18)));
  g.save();
  g.lineWidth = 1;
  for (let y = Math.ceil(s.y0 / step) * step; y <= s.y1 + 1e-9; y += step) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(left, Y(y));
    g.lineTo(right, Y(y));
    g.stroke();
    text(v, v.fmt.num(Math.abs(y) < 1e-9 ? 0 : y, 2), left - 5, Y(y), { size: 11, color: v.th.muted, align: 'right', base: 'middle' });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(left, Y(clampY(0, s)));
  g.lineTo(right, Y(clampY(0, s)));
  g.stroke();
  const ticks = s.tTicks ?? [
    [s.t0, v.fmt.num(s.t0, 2)],
    [s.t1, v.fmt.num(s.t1, 2)],
  ];
  ticks.forEach(([t, label]) => {
    const x = X(t);
    g.strokeStyle = v.th.axis;
    g.beginPath();
    g.moveTo(x, bottom);
    g.lineTo(x, bottom + 4);
    g.stroke();
    const w = measure(v, label, 11);
    text(v, label, Math.max(left + w / 2 - 6, x), bottom + 15, { size: 11, color: v.th.muted, align: 'center' });
  });
  text(v, s.tLabel, r.x + r.w - 6, bottom + 15, { size: 11, color: v.th.muted, align: 'right' });
  g.beginPath();
  g.rect(left, top - 2, right - left, bottom - top + 4);
  g.clip();
  for (const c of s.curves) {
    g.strokeStyle = c.color;
    g.lineWidth = 2.2;
    g.setLineDash(c.dash ? [5, 4] : []);
    g.beginPath();
    let pen = false;
    for (let i = 0; i <= 240; i++) {
      const t = s.t0 + ((s.t1 - s.t0) * i) / 240;
      const y = c.f(t);
      if (!Number.isFinite(y)) {
        pen = false;
        continue;
      }
      if (pen) g.lineTo(X(t), Y(y));
      else g.moveTo(X(t), Y(y));
      pen = true;
    }
    g.stroke();
  }
  g.setLineDash([]);
  if (s.at !== undefined) {
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(X(s.at), top);
    g.lineTo(X(s.at), bottom);
    g.stroke();
    g.setLineDash([]);
    for (const c of s.curves) {
      const y = c.f(s.at);
      if (!Number.isFinite(y)) continue;
      g.fillStyle = c.color;
      g.beginPath();
      g.arc(X(s.at), Y(y), 4, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

const clampY = (y: number, s: GraphSpec) => Math.max(s.y0, Math.min(s.y1, y));
