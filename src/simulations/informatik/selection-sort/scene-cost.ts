/** Ansicht „Vergleiche und Tausche“: jeder Vergleich als Feld, je Durchlauf höchstens ein Tausch, dazu die Kurven über n. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { pairs, type InputKind } from '../../../sim-core/info';
import { heading, text, type View } from './common';
import { costLines, type Field } from './model';
import { badColor, deepColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

/** Größte Zahl von Werten in dieser Ansicht. */
export const MAX_COST = 16;
export interface CostState {
  kind: InputKind;
  seed: number;
  n: number;
  field: Field;
  hidden: boolean;
}

export function costMessage(v: Tv, s: CostState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { cmp, swaps, bubble } = s.field;
  const vars = { k: cmp, s: swaps, b: bubble, n: s.n, m: s.n - 1 };
  if (!swaps) return { text: v.tr('aZero', vars), tone: 'info' };
  if (bubble <= swaps) return { text: v.tr('aSame', vars), tone: 'info' };
  return { text: v.tr(swaps === s.n - 1 ? 'aMost' : 'aFew', vars), tone: 'ok' };
}

function box(v: View, x: number, y: number, a: number, kind: 'min' | 'keep' | 'swap' | 'none' | 'open'): void {
  const g = v.g;
  const col = kind === 'swap' ? warmColor(v) : kind === 'min' ? deepColor(v) : kind === 'keep' ? mainColor(v) : v.th.muted;
  g.save();
  roundRect(g, x, y, a, a, Math.min(4, a / 4));
  if (kind !== 'open' && kind !== 'none') {
    g.fillStyle = withAlpha(col, kind === 'keep' ? 0.18 : 0.8);
    g.fill();
  }
  g.strokeStyle = withAlpha(col, kind === 'none' ? 0.4 : 0.9);
  g.lineWidth = 1.2;
  g.setLineDash(kind === 'none' ? [2, 2] : []);
  g.stroke();
  g.restore();
  // Farbe steht nie allein: neues Minimum und Tausch tragen ein Zeichen
  const mark = kind === 'swap' ? '⇄' : kind === 'min' ? 'm' : '';
  if (mark && a >= 11) text(v, mark, x + a / 2, y + a / 2 + 0.5, { size: Math.min(15, a * 0.8), weight: 700, align: 'center', base: 'middle', color: v.th.bg });
}

export function drawCost(v: View, r: Rect, s: CostState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('aTitle'), r.w, `n = ${s.n}`);
  const bottom = footer(v, r, costMessage(v, s));
  const { rows } = s.field;
  const lw = wide ? 372 : r.w - 16;
  const areaH = wide ? 268 : 232;
  heading(v, v.tr('aField'), 8, 46);
  const pad = 26;
  // Eine Spalte mehr für den Tausch am Ende der Zeile
  const cell = Math.min(24, (areaH - 8) / Math.max(4, s.n - 1), (lw - pad - 8) / Math.max(5, s.n));
  const y0 = 56;
  rows.forEach((row, i) => {
    text(v, String(i + 1), 8 + pad - 8, y0 + (i + 0.5) * cell, { size: Math.min(12, Math.max(11, cell * 0.7)), align: 'right', base: 'middle', color: v.th.muted });
    row.cells.forEach((k, j) => box(v, 8 + pad + j * cell, y0 + i * cell, cell - 2.5, s.hidden ? 'open' : k));
    if (!s.hidden) box(v, 14 + pad + row.cells.length * cell, y0 + i * cell, cell - 2.5, row.swap ? 'swap' : 'none');
  });
  // Legende im freien Dreieck rechts unten
  const lx = 8 + pad + (wide ? 190 : 158);
  const ly = y0 + areaH - (wide ? 84 : 80);
  (['keep', 'min', 'swap', 'none'] as const).forEach((k, i) => {
    box(v, lx, ly + i * 21, 15, k);
    text(v, v.tr(`aLeg_${k}`), lx + 22, ly + i * 21 + 8, { size: 12.5, base: 'middle' });
  });
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x));
  const items = [
    { label: v.tr('stCmp'), value: q(s.field.cmp), color: badColor(v) },
    { label: v.tr('stSwap'), value: q(s.field.swaps), color: warmColor(v) },
    { label: v.tr('aBubble'), value: q(s.field.bubble), color: okColor(v) },
  ];
  const y1 = y0 + areaH + 6;
  if (wide) {
    stats(v, { x: 8, y: bottom - 62, w: lw, h: 62 }, items);
    const x = lw + 24;
    const w = r.w - x - 8;
    drawChart(v, { x, y: 36, w, h: 228 }, s);
    const th = bottom - 276;
    drawTile(v, { x, y: 276, w: w / 2 - 5, h: th }, 'strichliste', v.tr('tTally'));
    drawTile(v, { x: x + w / 2 + 5, y: 276, w: w / 2 - 5, h: th }, 'klavier', v.tr('tPiano'));
    return;
  }
  stats(v, { x: 8, y: y1, w: r.w - 16, h: 50 }, items);
  drawChart(v, { x: 8, y: y1 + 58, w: r.w - 16, h: bottom - y1 - 58 }, s);
}

/** Vergleiche, Vertauschungen und Vertauschungen von Bubble Sort über n. */
function drawChart(v: View, r: Rect, s: CostState): void {
  heading(v, v.tr('aChart'), r.x, r.y + 10);
  const g = v.g;
  const plot: Rect = { x: r.x + 34, y: r.y + 24, w: r.w - 42, h: r.h - 24 - 56 };
  const top = pairs(MAX_COST);
  const px = (n: number) => plot.x + ((n - 2) / (MAX_COST - 2)) * plot.w;
  const py = (k: number) => plot.y + plot.h - (k / top) * plot.h;
  g.save();
  g.lineWidth = 1;
  for (const k of [0, 40, 80, 120]) {
    g.strokeStyle = withAlpha(v.th.text, k ? 0.12 : 0.4);
    g.beginPath();
    g.moveTo(plot.x, py(k));
    g.lineTo(plot.x + plot.w, py(k));
    g.stroke();
    text(v, String(k), plot.x - 6, py(k), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.restore();
  for (const n of [2, 4, 8, 12, 16]) text(v, String(n), px(n), plot.y + plot.h + 15, { size: 11.5, align: 'center', color: v.th.muted });
  text(v, v.tr('aAxis'), plot.x + plot.w / 2, plot.y + plot.h + 31, { size: 12, align: 'center', color: v.th.muted });
  const data = costLines(s.kind, s.seed, MAX_COST);
  const series = [
    { key: 'cmp', color: badColor(v), dash: [] as number[], name: 'aLineCmp' },
    { key: 'bubble', color: okColor(v), dash: [7, 4], name: 'aLineBubble' },
    { key: 'swaps', color: warmColor(v), dash: [2, 4], name: 'aLineSwaps' },
  ] as const;
  const upTo = s.hidden ? 0 : data.length;
  g.save();
  series.forEach((c) => {
    g.strokeStyle = c.color;
    g.lineWidth = 2.4;
    g.setLineDash([...c.dash]);
    g.beginPath();
    data.slice(0, upTo).forEach((d, i) => (i ? g.lineTo(px(d.n), py(d[c.key])) : g.moveTo(px(d.n), py(d[c.key]))));
    g.stroke();
  });
  g.setLineDash([3, 3]);
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(px(s.n), plot.y);
  g.lineTo(px(s.n), plot.y + plot.h);
  g.stroke();
  g.restore();
  // Namen der Kurven mit Linienmuster
  let x = r.x;
  const y = r.y + r.h - 7;
  series.forEach((c) => {
    g.save();
    g.strokeStyle = c.color;
    g.lineWidth = 2.4;
    g.setLineDash([...c.dash]);
    g.beginPath();
    g.moveTo(x, y - 4);
    g.lineTo(x + 20, y - 4);
    g.stroke();
    g.font = `400 12px ${v.th.font}`;
    const w = g.measureText(v.tr(c.name)).width;
    g.restore();
    text(v, v.tr(c.name), x + 24, y, { size: 12 });
    x += w + 36;
  });
}
