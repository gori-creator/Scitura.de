/**
 * Kleines Liniendiagramm mit Gitter, Achsenzahlen und Achsennamen; wahlweise
 * logarithmische Achsen. Beschriftet wird nur an den Achsen (Legende separat),
 * damit keine Schrift auf den Linien liegt.
 */
import { niceStepSize } from './scale';
import { measure, text, type View } from './common';
import { withAlpha, type Rect } from '../../../sim-core';

export interface Series {
  pts: readonly (readonly [number, number])[];
  color: string;
  width?: number;
  dash?: number[];
  dots?: number;
  /** Punkte ohne Verbindungslinie */
  noLine?: boolean;
}

export interface ChartSpec {
  x: readonly [number, number];
  y: readonly [number, number];
  xLabel: string;
  yLabel: string;
  logX?: boolean;
  logY?: boolean;
  series: readonly Series[];
  /** Waagerechte Hilfslinie */
  hline?: { y: number; color: string };
  /** Senkrechte Marke (z. B. „jetzt“) */
  vline?: { x: number; color: string };
  /** Gleicher Maßstab auf beiden Achsen */
  equal?: boolean;
}

export interface Scale {
  px: (x: number) => number;
  py: (y: number) => number;
  plot: Rect;
}

const supers = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Zehnerpotenz als „10⁻³“. */
export const pow10 = (e: number): string => `10${e < 0 ? '⁻' : ''}${[...String(Math.abs(e))].map((d) => supers[Number(d)]).join('')}`;

export function ticks(min: number, max: number, log: boolean, count: number): number[] {
  if (log) {
    const lo = Math.ceil(Math.log10(min) - 1e-9);
    const hi = Math.floor(Math.log10(max) + 1e-9);
    const every = Math.max(1, Math.ceil((hi - lo + 1) / Math.max(2, count)));
    const out: number[] = [];
    for (let e = lo; e <= hi; e += every) out.push(10 ** e);
    return out;
  }
  const s = niceStepSize((max - min) / Math.max(1, count));
  const out: number[] = [];
  for (let k = Math.ceil(min / s - 1e-9); k * s <= max + s * 1e-6; k++) out.push(Number((k * s).toPrecision(12)));
  return out;
}

export function drawChart(v: View, r: Rect, c: ChartSpec): Scale {
  const g = v.g;
  const lx = c.logX ?? false;
  const ly = c.logY ?? false;
  const label = (t: number, log: boolean) => (log ? pow10(Math.round(Math.log10(t))) : v.fmt.num(t, 4));
  const yt = ticks(c.y[0], c.y[1], ly, Math.max(2, Math.round(r.h / 45)));
  const left = Math.max(30, ...yt.map((t) => measure(v, label(t, ly), 11.5) + 10));
  const plot: Rect = { x: r.x + left, y: r.y + 18, w: r.w - left - 10, h: r.h - 18 - 34 };
  let [x0, x1] = c.x;
  let [y0, y1] = c.y;
  if (c.equal) {
    const s = Math.min(plot.w / (x1 - x0), plot.h / (y1 - y0));
    x1 = x0 + plot.w / s;
    y1 = y0 + plot.h / s;
  }
  const tr = (a: number, log: boolean) => (log ? Math.log10(Math.max(a, 1e-30)) : a);
  const px = (x: number) => plot.x + ((tr(x, lx) - tr(x0, lx)) / (tr(x1, lx) - tr(x0, lx))) * plot.w;
  const py = (y: number) => plot.y + plot.h - ((tr(y, ly) - tr(y0, ly)) / (tr(y1, ly) - tr(y0, ly))) * plot.h;
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = v.th.grid;
  const xt = ticks(x0, x1, lx, Math.max(2, Math.round(plot.w / 70)));
  for (const t of xt) {
    g.beginPath();
    g.moveTo(px(t), plot.y);
    g.lineTo(px(t), plot.y + plot.h);
    g.stroke();
    text(v, label(t, lx), px(t), plot.y + plot.h + 14, { size: 11.5, align: 'center', color: v.th.muted });
  }
  for (const t of c.equal ? ticks(y0, y1, ly, Math.max(2, Math.round(plot.h / 45))) : yt) {
    g.beginPath();
    g.moveTo(plot.x, py(t));
    g.lineTo(plot.x + plot.w, py(t));
    g.stroke();
    text(v, label(t, ly), plot.x - 6, py(t), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.restore();
  text(v, c.yLabel, r.x + 2, r.y + 11, { size: 12, weight: 600 });
  text(v, c.xLabel, plot.x + plot.w, plot.y + plot.h + 31, { size: 12, weight: 600, align: 'right' });

  g.save();
  g.beginPath();
  g.rect(plot.x - 1, plot.y - 4, plot.w + 6, plot.h + 8);
  g.clip();
  if (c.hline) line(g, plot.x, py(c.hline.y), plot.x + plot.w, py(c.hline.y), withAlpha(c.hline.color, 0.8), [3, 4]);
  if (c.vline) line(g, px(c.vline.x), plot.y, px(c.vline.x), plot.y + plot.h, withAlpha(c.vline.color, 0.7), [2, 3]);
  for (const s of c.series) {
    g.strokeStyle = g.fillStyle = s.color;
    g.lineWidth = s.width ?? 2;
    g.lineJoin = 'round';
    g.setLineDash(s.dash ?? []);
    if (!s.noLine) {
      g.beginPath();
      let pen = false;
      for (const [x, y] of s.pts) {
        if (!Number.isFinite(y)) {
          pen = false;
          continue;
        }
        // Weit außerhalb liegende Werte begrenzen (aufschaukelnde Verfahren)
        const Y = Math.max(-1e5, Math.min(1e5, py(y)));
        if (pen) g.lineTo(px(x), Y);
        else g.moveTo(px(x), Y);
        pen = true;
      }
      g.stroke();
    }
    g.setLineDash([]);
    if (s.dots)
      for (const [x, y] of s.pts) {
        if (!Number.isFinite(y)) continue;
        g.beginPath();
        g.arc(px(x), py(y), s.dots, 0, Math.PI * 2);
        g.fill();
      }
  }
  g.restore();
  return { px, py, plot };
}

function line(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, dash: number[]): void {
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.setLineDash([]);
}

/** Pfeil von a nach b (Kraftpfeile, Bewegungsrichtung). */
export function arrow(g: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, color: string, width = 3): void {
  const len = Math.hypot(bx - ax, by - ay);
  if (len < 2) return;
  const w = Math.atan2(by - ay, bx - ax);
  const head = Math.min(11, len);
  g.save();
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx - head * 0.8 * Math.cos(w), by - head * 0.8 * Math.sin(w));
  g.stroke();
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(bx - head * Math.cos(w - 0.45), by - head * Math.sin(w - 0.45));
  g.lineTo(bx - head * Math.cos(w + 0.45), by - head * Math.sin(w + 0.45));
  g.closePath();
  g.fill();
  g.restore();
}
