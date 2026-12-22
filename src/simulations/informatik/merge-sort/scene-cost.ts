/** Ansicht „Aufwand“: jede Ebene als Zeile, jeder Platz als Feld, dazu Kurven gegen Selection Sort. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mergeBounds, pairs } from '../../../sim-core/info';
import { drawChart } from './chart';
import { heading, text, type View } from './common';
import type { Cell, Field } from './model';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

/** Größte Zahl von Werten in dieser Ansicht. */
export const MAX_COST = 32;
export interface CostState {
  n: number;
  field: Field;
  sorted: boolean;
  hidden: boolean;
}

export function costMessage(v: Tv, s: CostState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { cmp, rows } = s.field;
  const { min, max } = mergeBounds(s.n);
  const vars = { k: cmp, a: max, m: min, e: rows.length, n: s.n, s: pairs(s.n) };
  if (min === max) return { text: v.tr(cmp === 1 ? 'aSame1' : 'aSame', vars), tone: 'info' };
  if (s.sorted) return { text: v.tr('aSorted', vars), tone: 'info' };
  return { text: v.tr('aMid', vars), tone: 'ok' };
}

function box(v: View, x: number, y: number, w: number, h: number, kind: Cell | 'open'): void {
  const g = v.g;
  const col = kind === 'cmp' ? badColor(v) : kind === 'rest' ? okColor(v) : v.th.muted;
  g.save();
  roundRect(g, x, y, w, h, Math.min(4, w / 4));
  if (kind === 'cmp' || kind === 'rest') {
    g.fillStyle = withAlpha(col, kind === 'cmp' ? 0.75 : 0.18);
    g.fill();
  }
  g.strokeStyle = withAlpha(col, kind === 'none' ? 0.35 : 0.9);
  g.lineWidth = 1.2;
  g.setLineDash(kind === 'none' ? [2, 2] : []);
  g.stroke();
  g.restore();
  // Farbe steht nie allein: Vergleich und Rest tragen ein Zeichen
  const mark = kind === 'cmp' ? '≤' : kind === 'rest' ? '↓' : '';
  if (mark && w >= 9) text(v, mark, x + w / 2, y + h / 2 + 0.5, { size: Math.min(15, w * 0.9), weight: 700, align: 'center', base: 'middle', color: kind === 'cmp' ? v.th.bg : okColor(v) });
}

export function drawCost(v: View, r: Rect, s: CostState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('aTitle'), r.w, `n = ${s.n}`);
  const bottom = footer(v, r, costMessage(v, s));
  const { rows } = s.field;
  const lw = wide ? 372 : r.w - 16;
  const areaH = wide ? 208 : 176;
  heading(v, v.tr('aField'), 8, 46);
  const pad = 46;
  const cw = Math.min(26, (lw - pad) / s.n);
  const rh = Math.min(34, areaH / Math.max(3, rows.length));
  const y0 = 56;
  rows.forEach((row, d) => {
    const count = row.filter((c) => c === 'cmp').length;
    text(v, s.hidden ? '?' : String(count), 8 + pad - 12, y0 + (d + 0.5) * rh, { size: 13, weight: 700, mono: true, align: 'right', base: 'middle', color: badColor(v) });
    row.forEach((c, i) => box(v, 8 + pad + i * cw, y0 + d * rh, cw - Math.min(2.5, cw * 0.15), rh - 5, s.hidden ? 'open' : c));
  });
  let y = y0 + rh * Math.max(1, rows.length) + 8;
  (['cmp', 'rest', 'none'] as const).forEach((k, i) => {
    const x = wide ? 8 + (i % 3) * 124 : 8 + (i % 3) * (lw / 3);
    box(v, x, y, 14, 14, k);
    text(v, v.tr(`aLeg_${k}`), x + 19, y + 7.5, { size: wide ? 12 : 11, base: 'middle' });
  });
  y = y0 + areaH + 30;
  const { min, max } = mergeBounds(s.n);
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x));
  const items = [
    { label: v.tr('stCmp'), value: q(s.field.cmp), color: badColor(v) },
    { label: v.tr('aBounds'), value: s.hidden ? '?' : `${min}–${max}`, color: mainColor(v) },
    { label: 'Selection Sort', value: q(pairs(s.n)), color: warmColor(v) },
  ];
  const ns = Array.from({ length: MAX_COST - 1 }, (_, k) => k + 2);
  const chart = {
    title: v.tr('aChart'),
    axis: v.tr('aAxis'),
    xMin: 2,
    xMax: MAX_COST,
    yMax: pairs(MAX_COST),
    xTicks: [2, 8, 16, 24, 32],
    yTicks: [0, 100, 200, 300, 400],
    curves: [
      { name: 'Selection Sort', color: warmColor(v), dash: [7, 4], points: ns.map((n) => [n, pairs(n)] as const) },
      { name: v.tr('aLineMax'), color: badColor(v), dash: [], points: ns.map((n) => [n, mergeBounds(n).max] as const) },
    ],
    at: s.n,
    dots: [{ y: s.field.cmp, color: mainColor(v) }],
    hidden: s.hidden,
  };
  if (wide) {
    stats(v, { x: 8, y: bottom - 62, w: lw, h: 62 }, items);
    text(v, v.tr('aBig'), 8, bottom - 76, { size: 12.5, color: v.th.muted });
    const x = lw + 24;
    const w = r.w - x - 8;
    drawChart(v, { x, y: 36, w, h: 228 }, chart);
    const th = bottom - 276;
    drawTile(v, { x, y: 276, w: w / 2 - 5, h: th }, 'telefonbuch', v.tr('tBook'));
    drawTile(v, { x: x + w / 2 + 5, y: 276, w: w / 2 - 5, h: th }, 'kiste', v.tr('tCrate'));
    return;
  }
  stats(v, { x: 8, y, w: lw, h: 50 }, items);
  y += 58;
  drawChart(v, { x: 8, y, w: lw, h: bottom - y }, chart);
}
