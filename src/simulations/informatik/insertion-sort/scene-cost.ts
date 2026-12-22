/** Ansicht „Aufwand“: jeder Vergleich als Feld einer Treppe, dazu günstigster, mittlerer und ungünstigster Fall über n. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cost, pairs } from '../../../sim-core/info';
import { drawChart } from './chart';
import { heading, text, type View } from './common';
import type { Field } from './model';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

/** Größte Zahl von Werten in dieser Ansicht. */
export const MAX_COST = 16;
export interface CostState {
  n: number;
  field: Field;
  hidden: boolean;
}

export function costMessage(v: Tv, s: CostState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { cmp, shifts } = s.field;
  const all = pairs(s.n);
  const vars = { k: cmp, s: shifts, a: all, n: s.n, m: s.n - 1, r: all - cmp };
  if (!shifts) return { text: v.tr('aBest', vars), tone: 'ok' };
  if (cmp === all) return { text: v.tr('aWorst', vars), tone: 'no' };
  return { text: v.tr('aMid', vars), tone: 'info' };
}

type Look = 'shift' | 'stop' | 'free' | 'open';
function box(v: View, x: number, y: number, a: number, kind: Look): void {
  const g = v.g;
  const col = kind === 'shift' ? warmColor(v) : kind === 'stop' ? mainColor(v) : v.th.muted;
  g.save();
  roundRect(g, x, y, a, a, Math.min(4, a / 4));
  if (kind === 'shift' || kind === 'stop') {
    g.fillStyle = withAlpha(col, kind === 'stop' ? 0.18 : 0.8);
    g.fill();
  }
  g.strokeStyle = withAlpha(col, kind === 'free' ? 0.4 : 0.9);
  g.lineWidth = 1.2;
  g.setLineDash(kind === 'free' ? [2, 2] : []);
  g.stroke();
  g.restore();
  // Farbe steht nie allein: Verschieben und Halt tragen ein Zeichen
  const mark = kind === 'shift' ? '→' : kind === 'stop' ? '■' : '';
  if (mark && a >= 11) text(v, mark, x + a / 2, y + a / 2 + 0.5, { size: Math.min(15, a * (kind === 'stop' ? 0.5 : 0.8)), weight: 700, align: 'center', base: 'middle', color: kind === 'stop' ? mainColor(v) : v.th.bg });
}

/** Mittlere Zahl der Vergleiche für zufällige Listen; einmal gerechnet. */
let middle: readonly (readonly [number, number])[] | null = null;
export const randomLine = (): readonly (readonly [number, number])[] => (middle ??= Array.from({ length: MAX_COST - 1 }, (_, k) => [k + 2, cost('insertion', 'random', k + 2, 'comparisons')] as const));

export function drawCost(v: View, r: Rect, s: CostState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('aTitle'), r.w, `n = ${s.n}`);
  const bottom = footer(v, r, costMessage(v, s));
  const { rows } = s.field;
  const lw = wide ? 372 : r.w - 16;
  const areaH = wide ? 268 : 232;
  heading(v, v.tr('aField'), 8, 46);
  const pad = 26;
  const cell = Math.min(24, (areaH - 8) / Math.max(4, s.n - 1), (lw - pad - 8) / Math.max(5, s.n));
  const y0 = 56;
  rows.forEach((row, i) => {
    text(v, String(i + 1), 8 + pad - 8, y0 + (i + 0.5) * cell, { size: Math.min(12, Math.max(11, cell * 0.7)), align: 'right', base: 'middle', color: v.th.muted });
    for (let j = 0; j <= i; j++) box(v, 8 + pad + j * cell, y0 + i * cell, cell - 2.5, s.hidden ? 'open' : (row[j] ?? 'free'));
  });
  // Legende im freien Dreieck rechts oben
  const lx = 8 + lw - (wide ? 160 : 150);
  (['shift', 'stop', 'free'] as const).forEach((k, i) => {
    box(v, lx, y0 + i * 21, 15, k);
    text(v, v.tr(`aLeg_${k}`), lx + 22, y0 + i * 21 + 8, { size: 12.5, base: 'middle' });
  });
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x));
  const items = [
    { label: v.tr('stCmp'), value: q(s.field.cmp), color: badColor(v) },
    { label: v.tr('stShift'), value: q(s.field.shifts), color: warmColor(v) },
    { label: v.tr('aSaved'), value: q(pairs(s.n) - s.field.cmp), color: okColor(v) },
  ];
  const ns = Array.from({ length: MAX_COST - 1 }, (_, k) => k + 2);
  const chart = {
    title: v.tr('aChart'),
    axis: v.tr('aAxis'),
    xMin: 2,
    xMax: MAX_COST,
    yMax: pairs(MAX_COST),
    xTicks: [2, 4, 8, 12, 16],
    yTicks: [0, 40, 80, 120],
    curves: [
      { name: v.tr('aLineWorst'), color: badColor(v), dash: [], points: ns.map((n) => [n, pairs(n)] as const) },
      { name: v.tr('aLineMid'), color: warmColor(v), dash: [7, 4], points: randomLine() },
      { name: v.tr('aLineBest'), color: okColor(v), dash: [2, 4], points: ns.map((n) => [n, n - 1] as const) },
    ],
    at: s.n,
    dots: [{ y: s.field.cmp, color: mainColor(v) }],
    hidden: s.hidden,
  };
  const y1 = y0 + areaH + 6;
  if (wide) {
    stats(v, { x: 8, y: bottom - 62, w: lw, h: 62 }, items);
    const x = lw + 24;
    const w = r.w - x - 8;
    drawChart(v, { x, y: 36, w, h: 228 }, chart);
    const th = bottom - 276;
    drawTile(v, { x, y: 276, w: w / 2 - 5, h: th }, 'buecher', v.tr('tBooks'));
    drawTile(v, { x: x + w / 2 + 5, y: 276, w: w / 2 - 5, h: th }, 'sanduhr', v.tr('tHour'));
    return;
  }
  stats(v, { x: 8, y: y1, w: r.w - 16, h: 50 }, items);
  drawChart(v, { x: 8, y: y1 + 58, w: r.w - 16, h: bottom - y1 - 58 }, chart);
}
