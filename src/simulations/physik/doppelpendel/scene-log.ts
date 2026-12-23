/** Ansicht „Ordnung und Chaos“, zweites Beispiel: logistische Abbildung x → r·x·(1 − x). */
import { offscreenCanvas, withAlpha, type Rect } from '../../../sim-core';
import { badColor, chips, frame, fx, hotColor, mainColor, table, text, type Message, type Tv, type View } from './common';
import { bifurcation, logisticLyapunov, logisticPeriod, logisticSeries } from './model';
import { axes, legend, path, ticks, unknown } from './parts';
import { mapChips } from './scene-karte';
import { photos } from './tiles';

export const R_MIN = 2.5;
export const R_MAX = 4;
/** Startunterschied der zweiten Folge. */
export const X_DELTA = 1e-6;
export const STEPS = 50;

export interface LogState {
  r: number;
  x0: number;
  hidden: boolean;
}

export interface LogNumbers {
  lambda: number;
  period: number | null;
  /** Erster Schritt, bei dem sich die Folgen um mehr als 0,1 unterscheiden. */
  split: number | null;
}

let numberCache: { key: string; value: LogNumbers } | null = null;

export function logNumbers(r: number, x0: number): LogNumbers {
  const key = `${r}|${x0}`;
  if (numberCache && numberCache.key === key) return numberCache.value;
  const lambda = logisticLyapunov(r, x0, 50_000);
  const a = logisticSeries(r, x0, 200);
  const b = logisticSeries(r, x0 + X_DELTA, 200);
  const split = a.findIndex((x, i) => Math.abs(x - b[i]!) > 0.1);
  const value = { lambda, period: logisticPeriod(r), split: split < 0 ? null : split };
  numberCache = { key, value };
  return value;
}

export function logMessage(t: Tv, s: LogState): Message {
  const n = logNumbers(s.r, s.x0);
  const vars = { r: fx(t, s.r, 3), p: n.period ?? 0, n: n.split ?? 0 };
  if (s.hidden) return { tone: 'info', text: t.tr('lHidden', vars) };
  if (n.lambda > 0.005) return { tone: 'no', text: t.tr(n.split === null ? 'lChaosShort' : 'lChaos', vars) };
  return { tone: 'ok', text: t.tr(n.period === 1 ? 'lFixed' : n.period === null ? 'lOrder' : 'lPeriod', vars) };
}

export function logRows(t: Tv, s: LogState): string[][] {
  const n = logNumbers(s.r, s.x0);
  const q = (x: string) => (s.hidden ? '?' : x);
  return [
    ['r', fx(t, s.r, 3)],
    [t.tr('lLambda'), q(fx(t, Math.abs(n.lambda) < 0.0005 ? 0 : n.lambda, 3))],
    [t.tr('lPeriodRow'), q(n.period === null ? t.tr('lNoPeriod') : String(n.period))],
    [t.tr('lSplit'), q(n.split === null ? t.tr('lNever') : String(n.split))],
  ];
}

let image: { key: string; canvas: HTMLCanvasElement } | null = null;

function diagram(v: View, w: number, h: number): HTMLCanvasElement {
  const key = `${w}|${h}|${v.th.dark}|${v.th.series[0]}`;
  if (image && image.key === key) return image.canvas;
  const { canvas, g } = offscreenCanvas(w, h, 2);
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.55 : 0.4);
  for (const col of bifurcation(R_MIN, R_MAX, Math.round(w), 140)) {
    const x = ((col.r - R_MIN) / (R_MAX - R_MIN)) * (w - 1);
    for (const value of col.xs) g.fillRect(x, h - 1 - value * (h - 2), 1, 1);
  }
  image = { key, canvas };
  return canvas;
}

export function drawLog(v: View, r: Rect, s: LogState): void {
  const a = frame(v, r, v.tr('tLog'), logMessage(v, s));
  const chipH = chips(v, a.x, a.y, a.w, mapChips(v, 'log'), 2, v.compact ? 28 : 32);
  const top = a.y + chipH + 6;
  const h = a.bottom - top;
  const rows = logRows(v, s);
  const rowH = v.compact ? 18 : 21;
  const tableH = rowH * (rows.length + 1) + 3;
  const leftW = v.compact ? a.w : a.w * 0.56;
  const bifH = v.compact ? Math.max(120, h * 0.4) : h;
  const bif = axes(v, { x: a.x, y: top, w: leftW, h: bifH }, [R_MIN, R_MAX], [0, 1], {
    xTicks: [2.5, 3, 3.5, 4],
    yTicks: ticks(0, 1, 5),
    head: v.tr('lBifHead'),
    xName: 'r',
  });
  const w = Math.round(bif.area.w);
  const hh = Math.round(bif.area.h);
  v.g.drawImage(diagram(v, w, hh), bif.area.x, bif.area.y, w, hh);
  path(v, bif, [[s.r, 0], [s.r, 1]], { color: badColor(v), width: 2 });
  v.hit(`rmap:${bif.area.x}:${bif.area.w}`, bif.area);

  const rx = v.compact ? a.x : a.x + leftW + 12;
  const rw = v.compact ? a.w : a.w - leftW - 12;
  const sy = v.compact ? top + bifH + 4 : top;
  const legendH = 19;
  const seriesH = Math.max(90, a.bottom - sy - tableH - 8);
  const ax = axes(v, { x: rx, y: sy, w: rw, h: seriesH - legendH }, [0, STEPS], [0, 1], {
    xTicks: ticks(0, STEPS, 5),
    yTicks: [0, 0.5, 1],
    head: v.tr('lSeriesHead'),
    xName: 'n',
  });
  const one = logisticSeries(s.r, s.x0, STEPS).map((x, i) => [i, x] as [number, number]);
  const two = logisticSeries(s.r, s.x0 + X_DELTA, STEPS).map((x, i) => [i, x] as [number, number]);
  if (s.hidden) unknown(v, ax);
  else {
    path(v, ax, two, { color: hotColor(v), width: 2.6 });
    path(v, ax, one, { color: mainColor(v), width: 1.4 });
  }
  legend(v, rx + 6, sy + seriesH - legendH + 2, rw - 12, [
    { label: v.tr('lStart1'), color: mainColor(v) },
    { label: v.tr('lStart2'), color: hotColor(v) },
  ]);
  table(v, rx, sy + seriesH + 6, rw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1.8, 1], rowH });
  if (!v.compact) text(v, v.tr('lFormula'), rx + rw, top + 13, { size: 12, align: 'right', color: v.th.muted });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['kaninchen', 'abakus', 'laptop', 'wuerfel', 'kugel', 'winkel']);
}
