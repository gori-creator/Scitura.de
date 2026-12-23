/**
 * Bausteine der Bilder: Diagramm mit Achsen, Wände, Kurven und die Energieleiter mit
 * entzerrten Beschriftungen. Beschriftungen stehen neben Linien, nie darauf.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, dot, line, mainColor, measure, segment, text, type View } from './common';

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
}

/** Diagramm mit Gitter; die Überschrift steht über der Fläche, Zahlen außerhalb. */
export function axes(v: View, r: Rect, xd: readonly [number, number], yd: readonly [number, number], o: AxesOptions): Axes {
  const fx = o.fx ?? ((t: number) => v.fmt.num(t, 2));
  const fy = o.fy ?? ((t: number) => v.fmt.num(t, 2));
  const left = Math.max(22, ...o.yTicks.map((t) => measure(v, fy(t), 12) + 8));
  const top = o.head ? 18 : 6;
  const area: Rect = { x: r.x + left, y: r.y + top, w: Math.max(20, r.w - left - 8), h: Math.max(20, r.h - top - 17) };
  const x = (t: number) => area.x + ((t - xd[0]) / (xd[1] - xd[0])) * area.w;
  const y = (t: number) => area.y + area.h - ((t - yd[0]) / (yd[1] - yd[0])) * area.h;
  box(v, area);
  const grid = withAlpha(v.th.text, 0.13);
  for (const t of o.yTicks) {
    segment(v, area.x, y(t), area.x + area.w, y(t), t === 0 ? withAlpha(v.th.text, 0.45) : grid, 1);
    text(v, fy(t), area.x - 5, y(t) + 4, { size: 12, align: 'right', color: v.th.muted });
  }
  const name = o.xName ?? '';
  const nameW = name ? measure(v, name, 12) + 6 : 0;
  for (const t of o.xTicks) {
    segment(v, x(t), area.y + area.h, x(t), area.y + area.h + 4, withAlpha(v.th.text, 0.45), 1);
    const s = fx(t);
    const half = measure(v, s, 12) / 2;
    // Zahlen, die dem Achsennamen zu nahe kommen, weglassen
    if (x(t) + half > area.x + area.w + 8 - nameW) continue;
    text(v, s, Math.max(x(t), area.x + half - 4), area.y + area.h + 15, { size: 12, align: 'center', color: v.th.muted });
  }
  if (name) text(v, name, area.x + area.w, area.y + area.h + 15, { size: 12, align: 'right', color: v.th.muted });
  if (o.head) line(v, o.head, area.x, r.y + 13, area.w, { size: 13, weight: 700 });
  return { area, x, y };
}

export interface CurveOptions {
  color: string;
  width?: number;
  dash?: number[];
  /** Bereich, in dem die Fläche zur Nulllinie gefüllt wird. */
  fill?: { from: number; to: number; color: string };
}

export function curve(v: View, a: Axes, from: number, to: number, f: (x: number) => number, o: CurveOptions): void {
  const g = v.g;
  const steps = 240;
  g.save();
  g.beginPath();
  g.rect(a.area.x - 1, a.area.y - 2, a.area.w + 2, a.area.h + 4);
  g.clip();
  if (o.fill && o.fill.to > o.fill.from) {
    g.beginPath();
    g.moveTo(a.x(o.fill.from), a.y(0));
    for (let i = 0; i <= 100; i++) {
      const t = o.fill.from + ((o.fill.to - o.fill.from) * i) / 100;
      g.lineTo(a.x(t), a.y(f(t)));
    }
    g.lineTo(a.x(o.fill.to), a.y(0));
    g.closePath();
    g.fillStyle = o.fill.color;
    g.fill();
  }
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    if (i) g.lineTo(a.x(t), a.y(f(t)));
    else g.moveTo(a.x(t), a.y(f(t)));
  }
  g.strokeStyle = o.color;
  g.lineWidth = o.width ?? 2.5;
  g.lineJoin = 'round';
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

/** Schraffierte Wand zwischen y0 und y1. */
export function wall(v: View, x: number, y0: number, y1: number, width = 12): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(x, y0, width, y1 - y0);
  g.fillStyle = withAlpha(v.th.text, 0.18);
  g.fill();
  g.clip();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  for (let s = y0 - width; s < y1; s += 7) {
    g.beginPath();
    g.moveTo(x, s + width);
    g.lineTo(x + width, s);
    g.stroke();
  }
  g.restore();
}

/**
 * Beschriftungshöhen so auseinanderschieben, dass zwischen ihnen mindestens `gap` liegt und
 * alle zwischen `top` und `bottom` bleiben. Die Reihenfolge bleibt erhalten.
 */
export function spread(ys: readonly number[], gap: number, top: number, bottom: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const pos = order.map((o) => Math.max(top, Math.min(bottom, o.y)));
  for (let i = 1; i < pos.length; i++) pos[i] = Math.max(pos[i]!, pos[i - 1]! + gap);
  if (pos.length && pos[pos.length - 1]! > bottom) {
    pos[pos.length - 1] = bottom;
    for (let i = pos.length - 2; i >= 0; i--) pos[i] = Math.min(pos[i]!, pos[i + 1]! - gap);
  }
  const out = new Array<number>(ys.length);
  order.forEach((o, k) => (out[o.i] = pos[k]!));
  return out;
}

export interface Level {
  /** Energie (beliebige Einheit) für die maßstäbliche Höhe. */
  e: number;
  label: string;
  id?: string;
  aria?: string;
  active?: boolean;
  dashed?: boolean;
}

export interface LadderResult {
  /** Höhe einer Energie auf der Leiter. */
  y: (e: number) => number;
  x0: number;
  x1: number;
}

/**
 * Maßstäbliche Energieleiter: links die Niveaus zwischen zwei Wänden, rechts die Beschriftungen
 * (entzerrt, mit Führungslinie). `floor` beschriftet den Topfboden.
 */
export function ladder(v: View, r: Rect, levels: readonly Level[], max: number, floor: string): LadderResult {
  const labelW = Math.min(r.w * 0.58, Math.max(measure(v, floor, 12), ...levels.map((l) => measure(v, l.label, 12.5, 700))) + 6);
  const x0 = r.x + 14;
  const x1 = Math.max(x0 + 50, r.x + r.w - labelW - 16);
  const bottom = r.y + r.h - 8;
  const top = r.y + 8;
  const y = (e: number) => bottom - (e / max) * (bottom - top);
  wall(v, x0 - 12, top - 4, bottom, 12);
  wall(v, x1, top - 4, bottom, 12);
  segment(v, x0 - 12, bottom, x1 + 12, bottom, v.th.text, 2);
  const all = [...levels.map((l) => y(l.e)), bottom];
  const ly = spread(all, 15, r.y + 8, r.y + r.h - 6);
  levels.forEach((l, i) => {
    const yy = y(l.e);
    const col = l.active ? v.th.series[1]! : mainColor(v);
    segment(v, x0, yy, x1, yy, l.active ? col : withAlpha(col, 0.75), l.active ? 3 : 1.8, l.dashed ? [5, 4] : []);
    segment(v, x1 + 12, yy, x1 + 18, ly[i]!, withAlpha(v.th.text, 0.35), 1);
    text(v, l.label, x1 + 20, ly[i]! + 4, { size: 12.5, weight: l.active ? 700 : 500, color: l.active ? col : v.th.text });
    if (l.id) v.hit(l.id, { x: x0, y: ly[i]! - 8, w: r.x + r.w - x0, h: 16 }, l.aria ?? l.label);
  });
  segment(v, x1 + 12, bottom, x1 + 18, ly[ly.length - 1]!, withAlpha(v.th.text, 0.35), 1);
  text(v, floor, x1 + 20, ly[ly.length - 1]! + 4, { size: 12, color: v.th.muted });
  return { y, x0, x1 };
}

/** Kleines Teilchen mit Glanzlicht. */
export function ball(v: View, x: number, y: number, r: number, color: string): void {
  dot(v, x, y, r, color);
  dot(v, x - r * 0.3, y - r * 0.3, r * 0.3, withAlpha(v.th.bg, 0.75));
}
