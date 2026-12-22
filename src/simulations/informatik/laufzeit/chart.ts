/** Kleines Diagramm: Achsen mit Zahlen, Kurven mit Strichart und Zeichen, Bereich ab n₀. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import type { Growth } from './growth';

/** Farbe, Strichart und Zeichen je Klasse (Farbe steht nie allein). */
export const STYLE: Record<Growth, { series: number; dash: number[]; mark: string }> = {
  eins: { series: 5, dash: [2, 4], mark: '●' },
  log: { series: 2, dash: [8, 4], mark: '▲' },
  n: { series: 0, dash: [], mark: '■' },
  nlog: { series: 4, dash: [10, 3, 2, 3], mark: '◆' },
  n2: { series: 3, dash: [], mark: '▼' },
  '2n': { series: 1, dash: [5, 3], mark: '★' },
};

/** Runde Schrittweite (1, 2, 5 · 10ᵏ), mindestens `raw`. */
export function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5].find((m) => m * p >= raw * 0.9999) ?? 10) * p;
}

export interface Frame {
  plot: Rect;
  xMax: number;
  yMax: number;
  log: boolean;
  X: (n: number) => number;
  Y: (value: number) => number;
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const power = (k: number): string => '10' + (k < 0 ? '⁻' : '') + [...String(Math.abs(k))].map((d) => SUP[Number(d)]).join('');
/** Große Zahlen kurz: unter `limit` ausgeschrieben, sonst „3,2 · 10¹⁶“. */
export function big(v: Pick<View, 'fmt'>, x: number, decimals = 0, limit = 1e9): string {
  if (!Number.isFinite(x)) return '∞';
  if (x < limit) return v.fmt.num(x, decimals);
  let k = Math.floor(Math.log10(x) + 1e-12);
  let m = Math.round((x / 10 ** k) * 10) / 10;
  if (m >= 10) [m, k] = [1, k + 1];
  return m === 1 ? power(k) : `${v.fmt.num(m, 1)} · ${power(k)}`;
}

/** Achsen zeichnen. Bei `log` beginnt die y-Achse bei 1 und zeigt Zehnerpotenzen. */
export function axes(v: View, r: Rect, xMax: number, yMax: number, log: boolean, xName: string, yName: string): Frame {
  const g = v.g;
  const left = v.compact ? 42 : 52;
  const plot: Rect = { x: r.x + left, y: r.y + 38, w: r.w - left - 12, h: r.h - 70 };
  const decades = Math.max(1, Math.ceil(Math.log10(Math.max(10, yMax)) - 1e-9));
  const step = niceStep(yMax / 4);
  const top = log ? 10 ** decades : Math.ceil(yMax / step - 1e-9) * step;
  const X = (n: number) => plot.x + (n / xMax) * plot.w;
  const Y = (value: number) => plot.y + plot.h * (1 - (log ? Math.log10(Math.max(1, value)) / decades : value / top));
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.lineWidth = 1;
  const row = (value: number, label: string, base: boolean) => {
    g.strokeStyle = base ? v.th.axis : v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, Y(value));
    g.lineTo(plot.x + plot.w, Y(value));
    g.stroke();
    text(v, label, plot.x - 5, Y(value), { size: 11.5, color: v.th.muted, align: 'right', base: 'middle' });
  };
  if (log) {
    const every = Math.max(1, Math.ceil(decades / 6));
    for (let k = 0; k <= decades; k += every) row(10 ** k, k < 4 ? v.fmt.num(10 ** k) : power(k), k === 0);
  } else for (let val = 0; val <= top * 1.0001; val += step) row(val, big(v, val, 1, 1e6), val === 0);
  const xs = niceStep(xMax / (v.compact ? 4 : 5));
  for (let n = 0; n <= xMax * 1.0001; n += xs) text(v, v.fmt.num(n), X(n), plot.y + plot.h + 14, { size: 11.5, color: v.th.muted, align: 'center' });
  text(v, xName, plot.x + plot.w, plot.y + plot.h + 28, { size: 12, align: 'right' });
  text(v, yName, r.x + 8, r.y + 15, { size: 12 });
  g.restore();
  return { plot, xMax, yMax: top, log, X, Y };
}

/** Kurve von n = 1 bis zum Rand, oben abgeschnitten. */
export function curve(v: View, f: Frame, fn: (n: number) => number, o: { color: string; dash?: number[]; width?: number; alpha?: number; mark?: string }): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(f.plot.x, f.plot.y - 1, f.plot.w + 1, f.plot.h + 3);
  g.clip();
  g.globalAlpha = o.alpha ?? 1;
  g.strokeStyle = o.color;
  g.lineWidth = o.width ?? 2;
  g.setLineDash(o.dash ?? []);
  g.beginPath();
  const pts = 160;
  for (let i = 0; i <= pts; i++) {
    const n = 1 + ((f.xMax - 1) * i) / pts;
    // Weit über dem Rand reicht ein Punkt knapp darüber (2ⁿ wird sonst unendlich)
    const y = Math.max(f.plot.y - 400, f.Y(Math.min(fn(n), 1e300)));
    if (i) g.lineTo(f.X(n), y);
    else g.moveTo(f.X(n), y);
  }
  g.stroke();
  g.restore();
  if (o.mark) {
    // Zeichen dort, wo die Kurve den Rahmen verlässt, sonst am rechten Rand
    let n = f.xMax * 0.97;
    while (n > 1 && fn(n) > f.yMax * (f.log ? 0.6 : 0.95)) n -= f.xMax / 200;
    n = Math.max(1, n);
    // Ein Zeichen sitzt auf der Kurve, ein Name steht links darüber
    const name = o.mark.length > 1;
    text(v, o.mark, f.X(n) - (name ? 8 : 0), Math.max(f.plot.y + 8, f.Y(fn(n)) - (name ? 12 : 0)), { size: 14, weight: 700, align: name ? 'right' : 'center', base: 'middle', color: o.color });
  }
}

/** Senkrechte Hilfslinie mit Beschriftung. */
export function marker(v: View, f: Frame, n: number, label: string): void {
  const g = v.g;
  const x = f.X(n);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.5;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(x, f.plot.y);
  g.lineTo(x, f.plot.y + f.plot.h);
  g.stroke();
  g.restore();
  const share = (x - f.plot.x) / f.plot.w;
  text(v, label, x, f.plot.y - 6, { size: 12, weight: 700, align: share > 0.85 ? 'right' : share < 0.3 ? 'left' : 'center' });
}
