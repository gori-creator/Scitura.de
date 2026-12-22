/**
 * Ansicht „Lohnt sich Sortieren?“: Vergleiche insgesamt über der Zahl der
 * Suchen, einmal ohne Sortieren (Linear Search), einmal mit.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, drawAxes, drawDot, drawLine, measure, paragraph, text, type View } from './common';
import { drawTable } from './scene-cost';
import { drawTile } from './tiles';
import { breakEven, maxBinary, meanLinear, sortCost, totalLinear, totalSorted, type SortKind } from './model';

export interface WorthState {
  sort: SortKind;
  n: number;
  k: number;
  hidden: boolean;
  axis: { x: number; w: number; max: number } | null;
}

/** Rechter Rand der k-Achse: runde Zahl, die k und den doppelten Schnittpunkt zeigt. */
export function worthMax(sort: SortKind, n: number, k: number): number {
  const need = Math.max(20, k, 2 * (breakEven(sort, n) ?? 10));
  for (let mag = 10; ; mag *= 10) for (const m of [1, 2, 3, 4, 5, 6, 8]) if (m * mag >= need) return m * mag;
}

export function worthMessage(v: Pick<View, 'tr' | 'fmt'>, s: Pick<WorthState, 'sort' | 'n' | 'k'>): string {
  const be = breakEven(s.sort, s.n);
  const num = (x: number) => v.fmt.num(x, 1);
  if (be === null) return v.tr('wNever', { n: num(s.n) });
  return s.k >= be ? v.tr('wYes', { k: num(s.k), be: num(be), d: num(totalLinear(s.n, s.k) - totalSorted(s.sort, s.n, s.k)) }) : v.tr('wNo', { k: num(s.k), be: num(be) });
}

export function drawWorth(v: View, r: Rect, s: WorthState): void {
  const wide = !v.compact && r.w >= 600;
  const pad = wide ? 12 : 8;
  const lin = v.th.series[3]!;
  const bin = v.th.series[0]!;
  const num = (x: number) => v.fmt.num(x, 1);
  text(v, v.tr('wTitle', { n: num(s.n) }), r.x + pad, r.y + pad + 15, { size: wide ? 17 : 14.5, weight: 700 });
  const top = r.y + pad + 26;
  const chartW = wide ? Math.round(r.w * 0.56) : r.w - 2 * pad;
  const chartH = wide ? r.y + r.h - pad - top : Math.round((r.y + r.h - top) * 0.43);
  const xmax = worthMax(s.sort, s.n, s.k);
  const ymax = Math.max(totalLinear(s.n, xmax), totalSorted(s.sort, s.n, xmax));
  const box: Rect = { x: r.x + pad, y: top, w: chartW, h: chartH };
  const a = drawAxes(v, box, { xmax, ymax, xLabel: v.tr('wAxis'), yLabel: v.tr('wCmp') });
  s.axis = { x: a.plot.x, w: a.plot.w, max: xmax };
  v.hit('axis', { x: a.plot.x, y: a.plot.y, w: a.plot.w, h: a.plot.h + 24 });
  const be = breakEven(s.sort, s.n);
  if (be !== null && !s.hidden) {
    // Bereich, in dem sich Sortieren lohnt
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.16 : 0.1);
    v.g.fillRect(a.X(be), a.plot.y, a.X(xmax) - a.X(be), a.plot.h);
    v.g.restore();
  }
  drawLine(
    v,
    a,
    [
      [0, 0],
      [xmax, totalLinear(s.n, xmax)],
    ],
    lin,
  );
  drawLine(
    v,
    a,
    [
      [0, sortCost(s.sort, s.n)],
      [xmax, totalSorted(s.sort, s.n, xmax)],
    ],
    bin,
    [9, 4],
  );
  v.g.save();
  v.g.strokeStyle = withAlpha(v.th.text, 0.55);
  v.g.lineWidth = 1.5;
  v.g.setLineDash([5, 4]);
  v.g.beginPath();
  v.g.moveTo(a.X(s.k), a.plot.y);
  v.g.lineTo(a.X(s.k), a.plot.y + a.plot.h);
  v.g.stroke();
  v.g.restore();
  if (be !== null && !s.hidden && a.X(xmax) - a.X(be) > 90) {
    // Beschriftung mit Hof, damit die Marke bei k sie nicht durchstreicht
    const label = v.tr('wArea');
    const lw = measure(v, label, 12, 600);
    v.g.save();
    v.g.fillStyle = v.th.bg;
    v.g.fillRect(a.X(xmax) - 10 - lw, a.plot.y + a.plot.h - 23, lw + 8, 18);
    v.g.restore();
    text(v, label, a.X(xmax) - 6, a.plot.y + a.plot.h - 10, { size: 12, weight: 600, align: 'right', color: v.th.series[2]! });
  }
  drawDot(v, a.X(s.k), a.Y(totalLinear(s.n, s.k)), lin, true);
  drawDot(v, a.X(s.k), a.Y(totalSorted(s.sort, s.n, s.k)), bin);

  const info: Rect = wide ? { x: box.x + box.w + 10, y: top, w: r.x + r.w - pad - box.x - box.w - 10, h: r.y + r.h - pad - top } : { x: r.x + pad, y: top + chartH + 4, w: r.w - 2 * pad, h: r.y + r.h - pad - top - chartH - 4 };
  let y = info.y;
  const hide = (t: string) => (s.hidden ? '?' : t);
  y += drawTable(
    v,
    info.x,
    y,
    info.w,
    ['', v.tr('wColLin'), v.tr('wColBin')],
    [
      { cells: [v.tr('wRowSort'), '0', hide(num(sortCost(s.sort, s.n)))] },
      { cells: [v.tr('wRowEach'), hide(num(meanLinear(s.n))), hide(String(maxBinary(s.n)))] },
      { cells: [v.tr(s.k === 1 ? 'wRowK1' : 'wRowK', { k: num(s.k) }), hide(num(totalLinear(s.n, s.k))), hide(num(totalSorted(s.sort, s.n, s.k)))], colors: [undefined, lin, bin] },
    ],
    0.3,
  );
  // Zuordnung der Linien
  y += 6;
  for (const [label, color, square] of [
    [v.tr('wLegLin'), lin, true],
    [v.tr('wLegBin'), bin, false],
  ] as const) {
    drawDot(v, info.x + 7, y + 9, color, square, 4.5);
    text(v, label, info.x + 19, y + 9, { size: 12.5, base: 'middle' });
    y += 19;
  }
  y += 6;
  const msgH = wide ? 78 : 82;
  const yes = be !== null && s.k >= be;
  card(v, { x: info.x, y, w: info.w, h: msgH }, s.hidden ? bin : yes ? v.th.series[2]! : v.th.series[3]!);
  paragraph(v, s.hidden ? v.tr('wHidden') : worthMessage(v, s), info.x + 12, y + 8, info.w - 22, { size: 13.5, maxLines: 4, weight: 500 });
  y += msgH + 10;
  const rest = info.y + info.h - y;
  if (wide && rest >= 90) drawTile(v, { x: info.x, y, w: info.w, h: rest }, s.sort === 'merge' ? 'kartei' : 'lager', v.tr(s.sort === 'merge' ? 'tileKartei' : 'tileLager'));
  else if (!wide && rest >= 36) paragraph(v, v.tr('wNote'), info.x, y, info.w, { size: 12.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(rest / 18)) });
}
