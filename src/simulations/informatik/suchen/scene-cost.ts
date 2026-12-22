/**
 * Ansicht „Vergleiche messen“: Zahl der Vergleiche über n (höchstens und im
 * Mittel) oder je Platz einer kurzen Liste.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, drawAxes, drawDot, drawLine, measure, paragraph, text, type Axes, type View } from './common';
import { drawTile } from './tiles';
import { binaryDepths, maxBinary, meanBinary, meanLinear } from './model';

export interface CostState {
  chart: 'n' | 'platz';
  /** Rechter Rand der n-Achse. */
  xmax: number;
  n: number;
  /** y-Achse nur für Binary Search. */
  zoom: boolean;
  hidden: boolean;
  /** Lage der n-Achse zum Antippen (wird beim Zeichnen gesetzt). */
  axis: { x: number; w: number; max: number } | null;
}

/** Kurve ⌊log₂ n⌋ + 1 als Treppe: Sprünge genau bei den Zweierpotenzen. */
export function stairs(xmax: number): [number, number][] {
  const out: [number, number][] = [[1, 1]];
  for (let p = 2; p <= xmax; p *= 2) {
    const k = maxBinary(p);
    out.push([p, k - 1], [p, k]);
  }
  out.push([xmax, maxBinary(xmax)]);
  return out;
}

function legend(v: View, x: number, y: number, items: { label: string; color: string; dash?: number[]; square?: boolean }[]): number {
  let cy = y;
  for (const it of items) {
    v.g.save();
    v.g.strokeStyle = it.color;
    v.g.lineWidth = 2.5;
    v.g.setLineDash(it.dash ?? []);
    v.g.beginPath();
    v.g.moveTo(x, cy);
    v.g.lineTo(x + 26, cy);
    v.g.stroke();
    v.g.restore();
    drawDot(v, x + 13, cy, it.color, it.square, 4);
    text(v, it.label, x + 33, cy, { size: 12.5, base: 'middle' });
    cy += 19;
  }
  return cy - y;
}

/** Tabelle mit Kopfzeile; Zahlen rechtsbündig in Festschrift. Gibt die Höhe zurück. */
export function drawTable(v: View, x: number, y: number, w: number, head: string[], rows: { cells: string[]; colors?: (string | undefined)[] }[], first = 0.4): number {
  const rowH = v.compact ? 25 : 26;
  const cw = (w * (1 - first)) / (head.length - 1);
  const right = (k: number) => x + w * first + cw * k - 4;
  head.forEach((h, k) => text(v, h, k === 0 ? x : right(k), y + 14, { size: 12, weight: 700, color: v.th.muted, align: k === 0 ? 'left' : 'right' }));
  let cy = y + 22;
  for (const row of rows) {
    v.g.save();
    v.g.strokeStyle = withAlpha(v.th.text, 0.15);
    v.g.beginPath();
    v.g.moveTo(x, cy);
    v.g.lineTo(x + w, cy);
    v.g.stroke();
    v.g.restore();
    row.cells.forEach((c, k) => {
      if (k === 0) {
        let size = 13;
        while (size > 11 && measure(v, c, size) > w * first - 4) size -= 0.5;
        text(v, c, x, cy + rowH / 2, { size, base: 'middle' });
      } else {
        let size = 14.5;
        while (size > 11 && measure(v, c, size, 700, true) > cw - 6) size -= 0.5;
        text(v, c, right(k), cy + rowH / 2, { size, base: 'middle', align: 'right', mono: true, weight: 700, color: row.colors?.[k] });
      }
    });
    cy += rowH;
  }
  return cy - y;
}

function drawPerPlace(v: View, box: Rect, n: number): Axes {
  const depth = binaryDepths(n);
  const a = drawAxes(v, box, { xmax: n, ymax: Math.max(n, 2), xLabel: v.tr('mPlace'), yLabel: v.tr('mCmp') });
  const slot = a.plot.w / n;
  const g = v.g;
  // x-Beschriftung der Achse gilt für die linke Kante des Platzes: Platz i liegt zwischen i und i + 1
  for (let i = 0; i < n; i++) {
    const bw = Math.min(16, slot * 0.38);
    const cx = a.X(i) + slot / 2;
    const bars: [number, number, string][] = [
      [cx - bw, i + 1, v.th.series[3]!],
      [cx, depth[i]!, v.th.series[0]!],
    ];
    bars.forEach(([bx, val, color], k) => {
      g.save();
      g.fillStyle = withAlpha(color, k ? 0.95 : 0.45);
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.fillRect(bx, a.Y(val), bw - 1, a.Y(0) - a.Y(val));
      g.strokeRect(bx, a.Y(val), bw - 1, a.Y(0) - a.Y(val));
      g.restore();
    });
  }
  return a;
}

export function drawCost(v: View, r: Rect, s: CostState): void {
  const wide = !v.compact && r.w >= 600;
  const pad = wide ? 12 : 8;
  const lin = v.th.series[3]!;
  const bin = v.th.series[0]!;
  const num = (k: number, d = 0) => v.fmt.num(k, d);
  text(v, v.tr(s.chart === 'n' ? 'mTitle' : 'mTitlePlace', { n: num(s.n) }), r.x + pad, r.y + pad + 15, { size: wide ? 17 : 15, weight: 700 });
  const top = r.y + pad + 26;
  const chartW = wide ? Math.round(r.w * 0.6) : r.w - 2 * pad;
  const chartH = wide ? r.y + r.h - pad - top : Math.round((r.y + r.h - top) * 0.46);
  const box: Rect = { x: r.x + pad, y: top, w: chartW, h: chartH };
  s.axis = null;

  if (s.chart === 'platz') drawPerPlace(v, box, s.n);
  else {
    const ymax = s.zoom ? maxBinary(s.xmax) + 1 : s.xmax;
    const a = drawAxes(v, box, { xmax: s.xmax, ymax, xLabel: v.tr('mN'), yLabel: v.tr('mCmp') });
    s.axis = { x: a.plot.x, w: a.plot.w, max: s.xmax };
    v.hit('axis', { x: a.plot.x, y: a.plot.y, w: a.plot.w, h: a.plot.h + 24 });
    drawLine(
      v,
      a,
      [
        [0, 0],
        [s.xmax, s.xmax],
      ],
      lin,
    );
    drawLine(
      v,
      a,
      [
        [1, 1],
        [s.xmax, meanLinear(s.xmax)],
      ],
      lin,
      [7, 5],
    );
    drawLine(v, a, stairs(s.xmax), bin);
    // Marke bei n
    const px = a.X(s.n);
    v.g.save();
    v.g.strokeStyle = withAlpha(v.th.text, 0.55);
    v.g.lineWidth = 1.5;
    v.g.setLineDash([5, 4]);
    v.g.beginPath();
    v.g.moveTo(px, a.plot.y);
    v.g.lineTo(px, a.plot.y + a.plot.h);
    v.g.stroke();
    v.g.restore();
    const label = `n = ${num(s.n)}`;
    const lw = measure(v, label, 12.5, 700);
    text(v, label, Math.min(Math.max(px, a.plot.x + lw / 2 + 60), a.plot.x + a.plot.w - lw / 2 + 12), a.plot.y - 5, { size: 12.5, weight: 700, align: 'center' });
    if (s.n <= ymax) drawDot(v, px, a.Y(s.n), lin, true);
    drawDot(v, px, a.Y(maxBinary(s.n)), bin);
  }

  // Zahlen
  const info: Rect = wide ? { x: box.x + box.w + 12, y: top, w: r.x + r.w - pad - box.x - box.w - 12, h: r.y + r.h - pad - top } : { x: r.x + pad, y: top + chartH + 6, w: r.w - 2 * pad, h: r.y + r.h - pad - top - chartH - 6 };
  let y = info.y;
  y += legend(
    v,
    info.x,
    y + 8,
    s.chart === 'n'
      ? [
          { label: v.tr('mLinMax'), color: lin, square: true },
          { label: v.tr('mLinMean'), color: lin, dash: [7, 5], square: true },
          { label: v.tr('mBinMax'), color: bin },
        ]
      : [
          { label: 'Linear Search', color: lin, square: true },
          { label: 'Binary Search', color: bin },
        ],
  );
  y += 8;
  const hide = (t: string) => (s.hidden ? '?' : t);
  if (s.chart === 'n') {
    const row = (n: number) => ({ cells: [num(n), hide(num(n)), hide(String(maxBinary(n)))], colors: [undefined, undefined, undefined] });
    y += drawTable(v, info.x, y, info.w, [v.tr('mTabN'), 'Linear', 'Binary'], [row(s.n), row(2 * s.n), row(4 * s.n)], 0.36);
    y += paragraph(v, v.tr('mDouble'), info.x, y + 4, info.w, { size: 13, maxLines: 4 }) + 10;
  } else {
    y += drawTable(
      v,
      info.x,
      y,
      info.w,
      ['', 'Linear', 'Binary'],
      [{ cells: [v.tr('mMost'), hide(String(s.n)), hide(String(maxBinary(s.n)))] }, { cells: [v.tr('mMean'), hide(num(meanLinear(s.n), 2)), hide(num(meanBinary(s.n), 2))] }],
      0.42,
    );
    y += paragraph(v, v.tr('mPlaceText'), info.x, y + 4, info.w, { size: 13, maxLines: 5 }) + 10;
  }
  const big = s.chart === 'n' && s.n >= 1000;
  const rest = info.y + info.h - y;
  if (wide && rest >= 90) drawTile(v, { x: info.x, y, w: info.w, h: rest }, big ? 'kasse' : 'heuhaufen', v.tr(big ? 'tileKasse' : 'tileHeu'));
  else if (!wide && s.chart === 'n' && rest >= 60) {
    card(v, { x: info.x, y, w: info.w, h: Math.min(rest, 78) }, bin);
    paragraph(v, v.tr('mNote'), info.x + 12, y + 9, info.w - 22, { size: 13, maxLines: 3 });
  }
}

/** Runde Zahl für eine angetippte Stelle der n-Achse (zwei gültige Ziffern). */
export function roundPick(x: number, max: number): number {
  if (max <= 100) return Math.max(1, Math.min(max, Math.round(x)));
  const step = max / 100;
  return Math.max(1, Math.min(max, Math.round(x / step) * step));
}
