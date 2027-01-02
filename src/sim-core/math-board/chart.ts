/**
 * Liniendiagramm mit Gitter, Achsenzahlen und Achsennamen, gefüllten Flächen
 * und Säulen; wahlweise logarithmische Achsen. Beschriftet wird an den Achsen
 * (Legende separat), damit keine Schrift auf den Linien liegt.
 */
import { withAlpha, type Rect } from '../index';
import { measure, text, type View } from './common';

export type Pt = readonly [number, number];
export interface Series {
  pts: readonly Pt[];
  color: string;
  width?: number;
  dash?: number[];
  dots?: number;
  noLine?: boolean;
}
/** Fläche zwischen Kurve und x-Achse. */
export interface Fill {
  pts: readonly Pt[];
  color: string;
  alpha?: number;
}
export interface Bar {
  /** Linker und rechter Rand in x-Einheiten */
  x0: number;
  x1: number;
  y: number;
  color: string;
  alpha?: number;
}

export interface ChartSpec {
  x: readonly [number, number];
  y: readonly [number, number];
  xLabel: string;
  yLabel: string;
  logX?: boolean;
  /** Platz über dem Diagramm für den Achsennamen (px) */
  head?: number;
  /** Logarithmische y-Achse (Zehnerpotenzen) */
  logY?: boolean;
  series: readonly Series[];
  fills?: readonly Fill[];
  /** Waagerechte Streifen (ε-Umgebung) */
  bands?: readonly { y0: number; y1: number; color: string }[];
  bars?: readonly Bar[];
  /** Waagerechte Linien */
  hlines?: readonly { y: number; color: string }[];
  /** Senkrechte Marken */
  vlines?: readonly { x: number; color: string }[];
  /** Eigene Zahlen an der x-Achse */
  xTicks?: readonly { x: number; label: string }[];
}

export interface Scale {
  px: (x: number) => number;
  py: (y: number) => number;
  plot: Rect;
}

export function niceStep(raw: number): number {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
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
  const s = niceStep((max - min) / Math.max(1, count));
  const out: number[] = [];
  for (let k = Math.ceil(min / s - 1e-9); k * s <= max + s * 1e-6; k++) out.push(Number((k * s).toPrecision(12)));
  return out;
}

export function drawChart(v: View, r: Rect, c: ChartSpec): Scale {
  const g = v.g;
  const lx = c.logX ?? false;
  const head = c.head ?? 23;
  const ly = c.logY ?? false;
  const yt = ticks(c.y[0], c.y[1], ly, Math.max(2, Math.round((r.h - 57) / 34)));
  const yLab = (t: number) => (ly ? pow10(Math.round(Math.log10(t))) : v.fmt.num(t, 4));
  const left = Math.max(30, ...yt.map((t) => measure(v, yLab(t), 11.5) + 10));
  const plot: Rect = { x: r.x + left, y: r.y + head, w: r.w - left - 10, h: Math.max(20, r.h - head - 34) };
  const [x0, x1] = c.x;
  const [y0, y1] = c.y;
  const tr = (a: number) => (lx ? Math.log10(Math.max(a, 1e-30)) : a);
  const px = (x: number) => plot.x + ((tr(x) - tr(x0)) / (tr(x1) - tr(x0))) * plot.w;
  const ty = (a: number) => (ly ? Math.log10(Math.max(a, 1e-30)) : a);
  const py = (y: number) => plot.y + plot.h - ((ty(y) - ty(y0)) / (ty(y1) - ty(y0))) * plot.h;
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = v.th.grid;
  const xt = c.xTicks ?? ticks(x0, x1, lx, Math.max(2, Math.round(plot.w / 70))).map((t) => ({ x: t, label: lx ? pow10(Math.round(Math.log10(t))) : v.fmt.num(t, 4) }));
  for (const t of xt) {
    g.beginPath();
    g.moveTo(px(t.x), plot.y);
    g.lineTo(px(t.x), plot.y + plot.h);
    g.stroke();
    text(v, t.label, px(t.x), plot.y + plot.h + 14, { size: 11.5, align: 'center', color: v.th.muted });
  }
  for (const t of yt) {
    g.beginPath();
    g.moveTo(plot.x, py(t));
    g.lineTo(plot.x + plot.w, py(t));
    g.stroke();
    text(v, yLab(t), plot.x - 6, py(t), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  const base = ly ? y0 : Math.max(y0, Math.min(0, y1));
  g.moveTo(plot.x, py(base));
  g.lineTo(plot.x + plot.w, py(base));
  g.stroke();
  g.restore();
  text(v, c.yLabel, r.x + 2, r.y + 10, { size: 12, weight: 600 });
  text(v, c.xLabel, plot.x + plot.w, plot.y + plot.h + 31, { size: 12, weight: 600, align: 'right' });

  // Werte weit außerhalb begrenzen (Polstellen)
  const clampY = (y: number) => Math.max(plot.y - 40, Math.min(plot.y + plot.h + 40, py(y)));
  g.save();
  g.beginPath();
  g.rect(plot.x - 1, plot.y - 1, plot.w + 4, plot.h + 2);
  g.clip();
  for (const b of c.bands ?? []) {
    g.fillStyle = withAlpha(b.color, 0.2);
    const top = clampY(b.y1);
    g.fillRect(plot.x, top, plot.w, clampY(b.y0) - top);
  }
  for (const f of c.fills ?? []) {
    if (f.pts.length < 2) continue;
    g.fillStyle = withAlpha(f.color, f.alpha ?? 0.3);
    g.beginPath();
    g.moveTo(px(f.pts[0]![0]), py(0));
    for (const [x, y] of f.pts) g.lineTo(px(x), clampY(y));
    g.lineTo(px(f.pts[f.pts.length - 1]![0]), py(0));
    g.closePath();
    g.fill();
  }
  for (const b of c.bars ?? []) {
    const top = clampY(b.y);
    g.fillStyle = withAlpha(b.color, b.alpha ?? 0.75);
    g.fillRect(px(b.x0), Math.min(top, py(0)), Math.max(1, px(b.x1) - px(b.x0)), Math.abs(py(0) - top));
  }
  for (const h of c.hlines ?? []) line(g, plot.x, py(h.y), plot.x + plot.w, py(h.y), withAlpha(h.color, 0.9), [6, 4]);
  for (const vl of c.vlines ?? []) line(g, px(vl.x), plot.y, px(vl.x), plot.y + plot.h, withAlpha(vl.color, 0.8), [3, 3]);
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
        if (pen) g.lineTo(px(x), clampY(y));
        else g.moveTo(px(x), clampY(y));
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
  g.lineWidth = 1.6;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.setLineDash([]);
}

/** Stützstellen einer Funktion zwischen a und b. */
export function sample(f: (x: number) => number, a: number, b: number, n = 160): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)] as Pt;
  });
}
/** Stützstellen mit gleichen Abständen im Logarithmus (für Polstellen und lange Intervalle). */
export function sampleLog(f: (x: number) => number, a: number, b: number, n = 160): Pt[] {
  const la = Math.log(a);
  const lb = Math.log(b);
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = Math.exp(la + ((lb - la) * i) / n);
    return [x, f(x)] as Pt;
  });
}
