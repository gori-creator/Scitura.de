/**
 * Bausteine der Bilder: Diagramm mit Achsen (Skalenzahlen außerhalb, Überschrift mit Abstand),
 * Kurven, Legende und die Pendelszene. Beschriftungen stehen neben Linien, nie darauf.
 */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { box, dot, line, measure, segment, text, type View } from './common';
import { positions, type Pendulum, type State } from './model';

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

/* ---------------- Pendelszene ---------------- */

export interface Swinger {
  state: State;
  pendulum: Pendulum;
  color: string;
  /** Spur der unteren Masse (Positionen in m, älteste zuerst). */
  trail?: readonly (readonly [number, number])[];
  alpha?: number;
  /** Dünn zeichnen (für viele Pendel). */
  thin?: boolean;
}

export interface SceneMap {
  /** Aufhängepunkt. */
  cx: number;
  cy: number;
  /** Pixel je Meter. */
  s: number;
}

/** Maßstab, bei dem die ausgestreckten Pendel (l1 + l2) in das Rechteck passen. */
export function fitScene(r: Rect, reach: number, margin = 14): SceneMap {
  const radius = Math.max(10, Math.min(r.w, r.h) / 2 - margin);
  return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, s: radius / reach };
}

/** Radius einer Masse in Pixeln (Fläche wächst mit der Masse). */
export const bobRadius = (m: number, thin = false): number => (thin ? 3.5 : Math.max(6, Math.min(17, 9 * Math.cbrt(m))));

/** Kreis, den die untere Masse höchstens erreicht, als Orientierung. */
export function reachCircle(v: View, map: SceneMap, reach: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.setLineDash([4, 5]);
  g.beginPath();
  g.arc(map.cx, map.cy, reach * map.s, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

export function drawSwinger(v: View, map: SceneMap, w: Swinger): void {
  const g = v.g;
  const toPx = (q: readonly [number, number]): [number, number] => [map.cx + q[0] * map.s, map.cy - q[1] * map.s];
  g.save();
  g.globalAlpha = w.alpha ?? 1;
  if (w.trail && w.trail.length > 1) {
    const n = w.trail.length;
    const parts = 8;
    for (let k = 0; k < parts; k++) {
      const from = Math.floor((k * (n - 1)) / parts);
      const to = Math.floor(((k + 1) * (n - 1)) / parts);
      if (to <= from) continue;
      g.beginPath();
      for (let i = from; i <= to; i++) {
        const [x, y] = toPx(w.trail[i]!);
        if (i === from) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokeStyle = withAlpha(w.color, 0.12 + (0.6 * (k + 1)) / parts);
      g.lineWidth = 1.8;
      g.stroke();
    }
  }
  const [p1, p2] = positions(w.state, w.pendulum);
  const a = toPx(p1);
  const b = toPx(p2);
  g.strokeStyle = w.thin ? w.color : withAlpha(v.th.text, 0.75);
  g.lineWidth = w.thin ? 1.4 : 3.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(map.cx, map.cy);
  g.lineTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  const masses = [
    [a, w.pendulum.m1],
    [b, w.pendulum.m2],
  ] as const;
  for (const [q, m] of masses) {
    const rad = bobRadius(m, w.thin);
    if (!w.thin) softShadow(g, v.th.dark, 6, 2);
    dot(v, q[0], q[1], rad, w.color);
    g.shadowColor = 'transparent';
    if (!w.thin) dot(v, q[0] - rad * 0.3, q[1] - rad * 0.3, rad * 0.28, withAlpha(v.th.bg, 0.8));
  }
  g.restore();
}

/** Aufhängung: kleiner Balken mit Lager. */
export function drawMount(v: View, map: SceneMap): void {
  const g = v.g;
  g.save();
  roundRect(g, map.cx - 22, map.cy - 9, 44, 9, 3);
  g.fillStyle = withAlpha(v.th.text, 0.35);
  g.fill();
  g.restore();
  dot(v, map.cx, map.cy, 5, v.th.text);
}

/** Verdeckte Aufgabe: statt der Kurven steht ein Fragezeichen im Diagramm. */
export function unknown(v: View, a: Axes): void {
  text(v, '?', a.area.x + a.area.w / 2, a.area.y + a.area.h / 2, { size: 28, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
}
