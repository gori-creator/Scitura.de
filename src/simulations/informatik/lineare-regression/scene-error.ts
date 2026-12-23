/** Ansicht „Fehler sehen“: eigene Gerade, Abweichungen, Fehlerquadrate, Tabelle. */
import type { Rect } from '../../../sim-core';
import { banner, bestColor, big, dataColor, errorColor, legend, line, lineText, ownColor, t, table, text, type LegendItem, type Message, type Tv, type View } from './common';
import type { DataSet } from './data';
import { bestLine, hits, mse, predict, sumSquares, meanOf, residuals, type Line } from './model';
import { axes, curve, errors, points } from './plot';
import { photos } from './tiles';
import { header } from './header';

export interface ErrorState {
  set: DataSet;
  line: Line;
  squares: boolean;
  showBest: boolean;
  hidden: boolean;
}

export function errorMessage(v: Tv, s: ErrorState): Message {
  if (s.hidden) return { text: v.tr('errHidden'), tone: 'info' };
  const pts = s.set.points;
  const best = bestLine(pts);
  const e = mse(pts, s.line);
  const bestE = mse(pts, best);
  const n = hits(pts, s.line);
  // „Besser geht es nicht“ nur, wenn die angezeigte Zahl dieselbe ist
  if (e <= bestE * 1.01) return { text: big(v, e) === big(v, bestE) ? v.tr('errAt', { e: big(v, e) }) : v.tr('errAlmost', { e: big(v, e), b: big(v, bestE) }), tone: 'ok' };
  if (n >= 2 && e > bestE * 3) return { text: v.tr('errMany', { n, f: v.fmt.num(e / bestE, 0) }), tone: 'no' };
  if (e <= bestE * 1.3) return { text: v.tr('errNear', { e: big(v, e), b: big(v, bestE) }), tone: 'ok' };
  const shift = meanOf(residuals(pts, s.line));
  const hint = shift ** 2 > e * 0.5 ? ` ${v.tr(shift < 0 ? 'errHigh' : 'errLow')}` : '';
  return { text: `${v.tr('errFar', { e: big(v, e) })}${hint}`, tone: 'info' };
}

export function errorRows(v: Tv, s: ErrorState): string[][] {
  const f = v.fmt;
  return s.set.points.map(([x, y]) => {
    const yl = predict(s.line, x);
    const d = y - yl;
    // Verdeckt (Aufgabe): Abweichungen und Quadrate sind die Lösung
    return [f.num(x, 1), f.num(y, 1), s.hidden ? '?' : f.num(yl, 1), s.hidden ? '?' : f.num(d, 1), s.hidden ? '?' : big(v, d * d)];
  });
}

export function drawError(v: View, r: Rect, s: ErrorState): void {
  const { set } = s;
  const pts = set.points;
  const best = bestLine(pts);
  let y = header(v, r, v.tr('tError'), set.photo, s.hidden ? v.tr('mseHidden') : `MSE ${big(v, mse(pts, s.line))}`);
  y += banner(v, r.x + 8, y, r.w - 16, errorMessage(v, s)) + 8;
  const wide = !v.compact;
  const tableW = wide ? Math.min(330, r.w * 0.43) : r.w - 16;
  const plotW = wide ? r.w - tableW - 24 : r.w - 16;
  const rowH = wide ? 18 : 15.5;
  const tableH = (pts.length + 2) * rowH + 4;
  const plotH = wide ? r.y + r.h - y - 44 : Math.min(230, Math.max(150, r.y + r.h - y - tableH - 62));
  const p = axes(v, { x: r.x + 8, y, w: plotW, h: plotH }, { x: set.view.x, y: set.view.y, xName: t(v, set.xName), yName: t(v, set.yName) });
  errors(v, p, pts, (x) => predict(s.line, x), s.squares && !s.hidden);
  curve(v, p, (x) => predict(s.line, x), ownColor(v));
  if (s.showBest && !s.hidden) curve(v, p, (x) => predict(best, x), bestColor(v), { dash: [7, 4] });
  points(v, p, pts, 'dot', dataColor(v), wide ? 5.5 : 4.5);
  const items: LegendItem[] = [
    { label: v.tr('myLine'), color: ownColor(v), kind: 'line' },
    { label: v.tr('errorLabel'), color: errorColor(v), kind: 'line' },
  ];
  if (s.squares && !s.hidden) items.push({ label: v.tr('squareLabel'), color: errorColor(v), kind: 'fill' });
  if (s.showBest && !s.hidden) items.push({ label: v.tr('bestLineLabel'), color: bestColor(v), kind: 'dash' });
  const legendH = legend(v, r.x + 12, y + plotH + 6, plotW - 8, items);

  const tx = wide ? r.x + plotW + 16 : r.x + 8;
  let ty = wide ? y : y + plotH + legendH + 10;
  line(v, lineText(v, s.line.m, s.line.b), tx, ty + 14, tableW, { size: 15, weight: 700, color: ownColor(v) });
  ty += 20;
  const cols = [
    { head: 'x', share: 1 },
    { head: 'y', share: 1.1 },
    { head: v.tr('colLine'), share: 1.3 },
    { head: v.tr('colDiff'), share: 1.2 },
    { head: v.tr('colSquare'), share: 1.6 },
  ];
  const bottom = r.y + r.h - 4;
  // Reicht die Höhe nicht für alle Zeilen, werden die Zeilen enger
  const fitH = Math.max(13.5, Math.min(rowH, (bottom - ty - (wide ? 44 : 18)) / (pts.length + 2)));
  ty += table(v, { x: tx, y: ty, w: tableW, h: 0 }, cols, errorRows(v, s), {
    rowH: fitH,
    foot: [v.tr('sum'), '', '', '', s.hidden ? '?' : big(v, sumSquares(pts, s.line))],
  });
  if (!s.hidden && wide) {
    line(v, v.tr('mseLine', { e: big(v, mse(pts, s.line)) }), tx, ty + 17, tableW, { size: 13.5, weight: 700 });
    ty += 22;
    text(v, v.tr('hitsLine', { n: hits(pts, s.line) }), tx, ty + 15, { size: 12.5, color: v.th.muted });
    ty += 20;
  }
  if (!s.hidden && s.showBest) {
    line(v, v.tr('mseBest', { l: lineText(v, best.m, best.b, 2), e: big(v, mse(pts, best)) }), tx, ty + 16, tableW, { size: 12.5, color: bestColor(v), weight: 600 });
    ty += 22;
  }
  photos(v, { x: tx, y: ty + 6, w: tableW, h: bottom - ty - 6 }, [set.photo, 'taschenrechner'], 150);
}
