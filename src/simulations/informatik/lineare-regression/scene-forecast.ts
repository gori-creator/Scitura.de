/** Ansicht „Vorhersage“: Datenbereich, Ausreißer, Zusammenhang und Ursache. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bestColor, big, dataColor, errorColor, legend, line, lineText, ownColor, t, table, text, type Message, type Tv, type View } from './common';
import { glassesByTemp, iceByTemp, icePairs, type DataSet } from './data';
import { bestLine, correlation, mse, predict, residuals, type Point } from './model';
import { axes, clipped, curve, errors, marker, points, type Plot } from './plot';
import { drawTile, photos } from './tiles';
import { header } from './header';

export type Case = 'bereich' | 'ausreisser' | 'ursache';

export interface ForecastState {
  fall: Case;
  set: DataSet;
  xv: number;
  outlier: Point;
  withOutlier: boolean;
  /** Gemeinsame Ursache zeigen. */
  cause: boolean;
  hidden: boolean;
}

export const dataRange = (pts: readonly Point[]): [number, number] => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))];

export function outlierPoints(s: Pick<ForecastState, 'set' | 'outlier' | 'withOutlier'>): Point[] {
  return s.withOutlier ? [...s.set.points, s.outlier] : [...s.set.points];
}

/** Zusammenhang der Abweichungen, wenn die Temperatur herausgerechnet ist. */
export function partialCorrelation(): number {
  const a = residuals(iceByTemp, bestLine(iceByTemp));
  const b = residuals(glassesByTemp, bestLine(glassesByTemp));
  return correlation(a.map((x, i) => [x, b[i]!] as const));
}

export function forecastMessage(v: Tv, s: ForecastState): Message {
  const f = v.fmt;
  if (s.fall === 'ursache') {
    if (s.hidden) return { text: v.tr('causeHidden'), tone: 'info' };
    return s.cause ? { text: v.tr('causeShown', { p: f.num(partialCorrelation(), 2) }), tone: 'ok' } : { text: v.tr('causeOpen', { r: f.num(correlation(icePairs), 2) }), tone: 'info' };
  }
  if (s.fall === 'ausreisser') {
    if (s.hidden) return { text: v.tr('outHidden'), tone: 'info' };
    if (!s.withOutlier) return { text: v.tr('outOff'), tone: 'info' };
    return { text: v.tr('outMsg', { a: f.num(bestLine(s.set.points).m, 2), b: f.num(bestLine(outlierPoints(s)).m, 2) }), tone: 'no' };
  }
  if (s.hidden) return { text: v.tr('forecastHidden'), tone: 'info' };
  const y = predict(bestLine(s.set.points), s.xv);
  const [a, b] = dataRange(s.set.points);
  const vars = { a: f.num(a), b: f.num(b), u: t(v, s.set.xUnit) };
  if (Math.round(y) < 0) return { text: v.tr('negative', { y: f.num(y, 0), u: t(v, s.set.yUnit) }), tone: 'no' };
  return s.xv >= a && s.xv <= b ? { text: v.tr('inside', vars), tone: 'ok' } : { text: v.tr('outside', vars), tone: 'no' };
}

/** Achsenbereich, der Daten und Vorhersage enthält. */
export function forecastView(set: DataSet, xv: number): { x: [number, number]; y: [number, number] } {
  const y = predict(bestLine(set.points), xv);
  const pad = (lo: number, hi: number): [number, number] => {
    const d = (hi - lo) * 0.06;
    return [lo - d, hi + d];
  };
  return {
    x: pad(Math.min(set.view.x[0], xv), Math.max(set.view.x[1], xv)),
    y: pad(Math.min(set.view.y[0], y, 0), Math.max(set.view.y[1], y)),
  };
}

function range(v: View, p: Plot, a: number, b: number): void {
  clipped(v, p, () => {
    v.g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.16 : 0.09);
    v.g.fillRect(p.px(a), p.area.y, p.px(b) - p.px(a), p.area.h);
  });
}

export function drawForecast(v: View, r: Rect, s: ForecastState): { plot: Plot | null } {
  const photo = s.fall === 'ursache' ? 'sonnenbrille' : s.set.photo;
  let y = header(v, r, v.tr('tForecast'), photo);
  y += banner(v, r.x + 8, y, r.w - 16, forecastMessage(v, s)) + 8;
  if (s.fall === 'ursache') {
    drawCause(v, r, y, s);
    return { plot: null };
  }
  const wide = !v.compact;
  const bottom = r.y + r.h - 6;
  const sideW = wide ? 250 : r.w - 16;
  const plotW = wide ? r.w - sideW - 24 : r.w - 16;
  const plotH = wide ? bottom - y - 26 : Math.min(300, (bottom - y) * 0.62);
  const best = bestLine(s.set.points);
  const out = s.fall === 'ausreisser';
  const view = out
    ? {
        x: [Math.min(s.set.view.x[0], s.outlier[0]) - 0.5, Math.max(s.set.view.x[1], s.outlier[0]) + 0.5] as [number, number],
        y: [Math.min(s.set.view.y[0], s.withOutlier ? s.outlier[1] - 5 : Infinity), Math.max(s.set.view.y[1], s.withOutlier ? s.outlier[1] + 5 : -Infinity)] as [number, number],
      }
    : forecastView(s.set, s.xv);
  const p = axes(v, { x: r.x + 8, y, w: plotW, h: plotH }, { x: view.x, y: view.y, xName: t(v, s.set.xName), yName: t(v, s.set.yName) });
  const tx = wide ? r.x + plotW + 16 : r.x + 8;
  let ty = wide ? y : y + plotH + 24;
  if (out) {
    const all = outlierPoints(s);
    const now = bestLine(all);
    if (!s.hidden && s.withOutlier) errors(v, p, all, (x) => predict(now, x), false);
    curve(v, p, (x) => predict(best, x), bestColor(v), { dash: [7, 4] });
    if (s.withOutlier && !s.hidden) curve(v, p, (x) => predict(now, x), ownColor(v));
    points(v, p, s.set.points, 'dot', dataColor(v));
    if (s.withOutlier) points(v, p, [s.outlier], 'diamond', errorColor(v), 6);
    legend(v, r.x + 12, y + plotH + 6, plotW - 8, [
      { label: v.tr('withoutOut'), color: bestColor(v), kind: 'dash' },
      { label: v.tr('withOut'), color: ownColor(v), kind: 'line' },
      { label: v.tr('outlier'), color: errorColor(v), kind: 'dot' },
    ]);
    if (!wide) ty += 14;
    const row = (label: string, pts: readonly Point[], l: { m: number; b: number }) => [label, v.fmt.num(l.m, 2), v.fmt.num(l.b, 1), big(v, mse(pts, l))];
    const rows = [row(v.tr('withoutOut'), s.set.points, best)];
    if (s.withOutlier && !s.hidden) rows.push(row(v.tr('withOut'), all, now));
    ty += table(v, { x: tx, y: ty, w: sideW, h: 0 }, [
      { head: '', share: 2.7 },
      { head: 'm', share: 1 },
      { head: 'b', share: 1 },
      { head: v.tr('colMse'), share: 1.1 },
    ], rows, { rowH: 20 });
    photos(v, { x: tx, y: ty + 10, w: sideW, h: bottom - ty - 10 }, [s.set.photo, 'taschenrechner'], 200);
    return { plot: p };
  }
  const [a, b] = dataRange(s.set.points);
  range(v, p, a, b);
  curve(v, p, (x) => predict(best, x), bestColor(v));
  points(v, p, s.set.points, 'dot', dataColor(v));
  const yv = predict(best, s.xv);
  if (!s.hidden) {
    const inside = s.xv >= a && s.xv <= b;
    const col = inside ? ownColor(v) : errorColor(v);
    clipped(v, p, () => {
      const g = v.g;
      g.strokeStyle = col;
      g.lineWidth = 1.5;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(p.px(s.xv), p.area.y + p.area.h);
      g.lineTo(p.px(s.xv), p.py(yv));
      g.lineTo(p.area.x, p.py(yv));
      g.stroke();
    });
    clipped(v, p, () => marker(v, p.px(s.xv), p.py(yv), 'diamond', col, 6));
  }
  legend(v, r.x + 12, y + plotH + 6, plotW - 8, [
    { label: v.tr('dataRange'), color: ownColor(v), kind: 'fill' },
    { label: v.tr('bestLineLabel'), color: bestColor(v), kind: 'line' },
    { label: v.tr('dataLabel'), color: dataColor(v), kind: 'dot' },
  ]);
  if (!wide) ty += 14;
  line(v, lineText(v, best.m, best.b, 2), tx, ty + 14, sideW, { size: 14, weight: 700, color: bestColor(v) });
  text(v, v.tr('forecastAt', { x: v.fmt.num(s.xv, 1), u: t(v, s.set.xUnit) }), tx, ty + 34, { size: 13, color: v.th.muted });
  line(v, v.tr('forecastValue', { y: s.hidden ? '?' : v.fmt.num(yv, 0), u: t(v, s.set.yUnit) }), tx, ty + 56, sideW, { size: 17, weight: 700 });
  ty += 68;
  photos(v, { x: tx, y: ty, w: sideW, h: bottom - ty }, [s.set.photo, 'taschenrechner'], 220);
  return { plot: p };
}

/** Sonnenbrillen, Eiskugeln und die Temperatur als gemeinsame Ursache. */
function drawCause(v: View, r: Rect, y: number, s: ForecastState): void {
  const wide = !v.compact;
  const bottom = r.y + r.h - 6;
  const scatter = (rr: Rect, pts: readonly Point[], xr: [number, number], yr: [number, number], xName: string, yName: string, title: string, kind: 'dot' | 'ring') => {
    line(v, title, rr.x, rr.y + 13, rr.w, { size: 13, weight: 700 });
    const p = axes(v, { x: rr.x, y: rr.y + 17, w: rr.w, h: rr.h - 17 }, { x: xr, y: yr, xName, yName });
    const l = bestLine(pts);
    if (!s.hidden) curve(v, p, (x) => predict(l, x), bestColor(v));
    points(v, p, pts, kind, dataColor(v), 4);
  };
  const main: Rect = wide
    ? { x: r.x + 8, y, w: s.cause ? r.w * 0.4 : r.w * 0.6, h: bottom - y }
    : { x: r.x + 8, y, w: r.w - 16, h: s.cause ? (bottom - y) * 0.4 : (bottom - y) * 0.68 };
  scatter(main, icePairs, [45, 150], [0, 35], v.tr('scoops'), v.tr('glasses'), v.tr('causeHead'), 'dot');
  if (!s.cause) {
    const rest: Rect = wide ? { x: main.x + main.w + 16, y, w: r.x + r.w - main.x - main.w - 24, h: bottom - y } : { x: r.x + 8, y: main.y + main.h + 8, w: r.w - 16, h: bottom - main.y - main.h - 8 };
    photos(v, rest, ['eisbecher', 'sonnenbrille'], 220);
    return;
  }
  const bx = wide ? main.x + main.w + 14 : r.x + 8;
  const bw = wide ? r.x + r.w - bx - 8 : r.w - 16;
  const by = wide ? y : main.y + main.h + 8;
  // Ursachenbild: Wärme führt zu beidem
  const diagramH = wide ? 96 : 76;
  causeDiagram(v, { x: bx, y: by, w: bw, h: diagramH });
  const sy = by + diagramH + 8;
  const h = bottom - sy;
  const half = (bw - 10) / 2;
  scatter({ x: bx, y: sy, w: half, h }, iceByTemp, [12, 31], [40, 150], '°C', v.tr('scoops'), v.tr('vsTemp'), 'dot');
  scatter({ x: bx + half + 10, y: sy, w: half, h }, glassesByTemp, [12, 31], [0, 35], '°C', v.tr('glasses'), v.tr('vsTemp'), 'ring');
}

function causeDiagram(v: View, r: Rect): void {
  const g = v.g;
  const w = (r.w - 16) / 3;
  const top: Rect = { x: r.x + r.w / 2 - w / 2 - 20, y: r.y, w: w + 40, h: 28 };
  const lower: Rect[] = [
    { x: r.x, y: r.y + r.h - 30, w: w + 16, h: 28 },
    { x: r.x + r.w - w - 16, y: r.y + r.h - 30, w: w + 16, h: 28 },
  ];
  const boxed = (b: Rect, label: string, photo: string) => {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.strokeRect(b.x, b.y, b.w, b.h);
    g.restore();
    drawTile(v, { x: b.x + 2, y: b.y + 1, w: 30, h: b.h - 2 }, photo);
    line(v, label, b.x + 36 + (b.w - 40) / 2, b.y + 19, b.w - 40, { size: 12.5, weight: 700, align: 'center' });
  };
  boxed(top, v.tr('warm'), 'sonne');
  boxed(lower[0]!, v.tr('scoops'), 'eistuete');
  boxed(lower[1]!, v.tr('glasses'), 'sonnenbrille');
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  for (const b of lower) {
    const x0 = top.x + top.w / 2 + (b.x < top.x ? -12 : 12);
    const y0 = top.y + top.h + 1;
    const x1 = b.x + b.w / 2;
    const y1 = b.y - 2;
    const a = Math.atan2(y1 - y0, x1 - x0);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    for (const side of [-0.5, 0.5]) {
      g.moveTo(x1, y1);
      g.lineTo(x1 - 8 * Math.cos(a + side), y1 - 8 * Math.sin(a + side));
    }
    g.stroke();
  }
  g.restore();
}
