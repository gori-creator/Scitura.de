/**
 * Diagramme: Säulen mit Vergleichsmarken und Kurven mit Flächen. Beschriftungen
 * stehen in der Legende über dem Diagramm, nie auf den Säulen oder Linien.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';

export interface LegendKey {
  label: string;
  color: string;
  style: 'bar' | 'line' | 'dot' | 'dash';
}

/** Legende; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, keys: readonly LegendKey[]): number {
  let cx = x;
  let cy = y + 9;
  const g = v.g;
  for (const k of keys) {
    const tw = measure(v, k.label, 12) + 24;
    if (cx > x && cx + tw > x + w) {
      cx = x;
      cy += 17;
    }
    g.save();
    g.strokeStyle = g.fillStyle = k.color;
    g.lineWidth = 2.5;
    if (k.style === 'bar') {
      g.globalAlpha = 0.6;
      g.fillRect(cx + 2, cy - 6, 11, 11);
    } else if (k.style === 'dot') {
      g.beginPath();
      g.arc(cx + 8, cy, 4, 0, Math.PI * 2);
      g.fill();
    } else {
      if (k.style === 'dash') g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + 15, cy);
      g.stroke();
    }
    g.restore();
    text(v, k.label, cx + 19, cy, { size: 12, base: 'middle' });
    cx += tw + 10;
  }
  return cy - y + 10;
}

const niceStep = (max: number, count: number): number => {
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw - 1e-12)!;
};

export interface Bars {
  /** Anteile 0 … 1 */
  values: readonly number[];
  /** Vergleichswerte als Punkte */
  marks?: readonly number[];
  /** hervorgehobene Trefferzahl */
  hi?: number;
  /** erste Trefferzahl auf der Achse */
  start?: number;
  xLabel: string;
  yLabel: string;
  color?: string;
  markColor?: string;
}

export function barChart(v: View, r: Rect, b: Bars): void {
  const g = v.g;
  const top = Math.max(0.0001, ...b.values, ...(b.marks ?? [])) * 1.08;
  const step = niceStep(100 * top, r.h < 130 ? 3 : 4);
  const yMax = Math.max(step, Math.ceil((100 * top) / step) * step);
  const plot = { x: r.x + 34, y: r.y + 18, w: r.w - 40, h: r.h - 18 - 32 };
  if (plot.h < 24) return;
  const py = (p: number) => plot.y + plot.h - ((100 * p) / yMax) * plot.h;
  text(v, b.yLabel, r.x + 2, r.y + 10, { size: 12, color: v.th.muted });
  g.save();
  g.lineWidth = 1;
  for (let t = 0; t <= yMax + 1e-9; t += step) {
    g.strokeStyle = t === 0 ? v.th.axis : v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, py(t / 100));
    g.lineTo(plot.x + plot.w, py(t / 100));
    g.stroke();
    text(v, v.fmt.num(t, 2), plot.x - 5, py(t / 100), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  const n = b.values.length;
  const slot = plot.w / n;
  const start = b.start ?? 0;
  const col = b.color ?? v.th.series[0]!;
  const hiCol = v.th.series[1]!;
  const every = Math.max(1, Math.ceil(17 / slot));
  b.values.forEach((p, i) => {
    const k = start + i;
    const hi = k === b.hi;
    const w = Math.max(1.5, slot * 0.68);
    const x = plot.x + i * slot + (slot - w) / 2;
    g.fillStyle = hi ? withAlpha(hiCol, 0.85) : withAlpha(col, 0.42);
    g.fillRect(x, py(p), w, plot.y + plot.h - py(p));
    g.strokeStyle = hi ? hiCol : col;
    g.strokeRect(x, py(p), w, plot.y + plot.h - py(p));
    if (i % every === 0 || hi) text(v, String(k), plot.x + i * slot + slot / 2, plot.y + plot.h + 14, { size: 11.5, align: 'center', color: hi ? v.th.text : v.th.muted, weight: hi ? 700 : 400 });
  });
  (b.marks ?? []).forEach((p, i) => {
    g.fillStyle = b.markColor ?? v.th.series[3]!;
    g.strokeStyle = v.th.bg;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(plot.x + i * slot + slot / 2, py(p), Math.min(4.2, Math.max(2.4, slot * 0.22)), 0, Math.PI * 2);
    g.fill();
    g.stroke();
  });
  g.restore();
  text(v, b.xLabel, plot.x + plot.w, plot.y + plot.h + 29, { size: 12, align: 'right', color: v.th.muted });
}

export interface Curve {
  x: [number, number];
  yMax: number;
  xLabel: string;
  yLabel: string;
  curves: { f: (x: number) => number; color: string; dash?: boolean; from?: number }[];
  areas?: { f: (x: number) => number; from: number; to: number; color: string }[];
  /** senkrechte Hilfslinien mit Zahl unter der Achse */
  marks?: { x: number; color: string; dash?: boolean }[];
  dots?: { x: number; y: number; color: string }[];
}

export function curveChart(v: View, r: Rect, c: Curve): void {
  const g = v.g;
  const plot = { x: r.x + 36, y: r.y + 18, w: r.w - 46, h: r.h - 18 - 32 };
  if (plot.h < 24) return;
  const [x0, x1] = c.x;
  const step = niceStep(c.yMax, r.h < 150 ? 3 : 4);
  const yMax = Math.max(step, Math.ceil(c.yMax / step - 1e-9) * step);
  const px = (x: number) => plot.x + ((x - x0) / (x1 - x0)) * plot.w;
  const py = (y: number) => plot.y + plot.h - (y / yMax) * plot.h;
  text(v, c.yLabel, r.x + 2, r.y + 10, { size: 12, color: v.th.muted });
  g.save();
  g.lineWidth = 1;
  for (let t = 0; t <= yMax + 1e-9; t += step) {
    g.strokeStyle = t === 0 ? v.th.axis : v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, py(t));
    g.lineTo(plot.x + plot.w, py(t));
    g.stroke();
    text(v, v.fmt.num(t, 2), plot.x - 5, py(t), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  const xs = niceStep(x1 - x0, Math.max(3, Math.floor(plot.w / 55)));
  for (let t = Math.ceil(x0 / xs) * xs; t <= x1 + 1e-9; t += xs) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(px(t), plot.y);
    g.lineTo(px(t), plot.y + plot.h);
    g.stroke();
    text(v, v.fmt.num(t, 2), px(t), plot.y + plot.h + 14, { size: 11.5, align: 'center', color: v.th.muted });
  }
  g.beginPath();
  g.rect(plot.x, plot.y - 2, plot.w, plot.h + 2);
  g.clip();
  const samples = 140;
  for (const a of c.areas ?? []) {
    const from = Math.max(x0, a.from);
    const to = Math.min(x1, a.to);
    if (to <= from) continue;
    g.beginPath();
    g.moveTo(px(from), py(0));
    for (let i = 0; i <= samples; i++) {
      const x = from + ((to - from) * i) / samples;
      g.lineTo(px(x), py(a.f(x)));
    }
    g.lineTo(px(to), py(0));
    g.closePath();
    g.fillStyle = withAlpha(a.color, 0.38);
    g.fill();
  }
  for (const l of c.marks ?? []) {
    g.strokeStyle = l.color;
    g.lineWidth = 1.6;
    g.setLineDash(l.dash ? [5, 4] : []);
    g.beginPath();
    g.moveTo(px(l.x), plot.y);
    g.lineTo(px(l.x), plot.y + plot.h);
    g.stroke();
  }
  for (const cur of c.curves) {
    g.strokeStyle = cur.color;
    g.lineWidth = 2.5;
    g.setLineDash(cur.dash ? [6, 5] : []);
    g.beginPath();
    const from = Math.max(x0, cur.from ?? x0);
    for (let i = 0; i <= samples; i++) {
      const x = from + ((x1 - from) * i) / samples;
      if (i) g.lineTo(px(x), py(cur.f(x)));
      else g.moveTo(px(x), py(cur.f(x)));
    }
    g.stroke();
  }
  g.setLineDash([]);
  for (const d of c.dots ?? []) {
    g.fillStyle = d.color;
    g.beginPath();
    g.arc(px(d.x), py(d.y), 4.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  text(v, c.xLabel, plot.x + plot.w, plot.y + plot.h + 29, { size: 12, align: 'right', color: v.th.muted });
}
