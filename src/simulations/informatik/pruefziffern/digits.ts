/** Ziffern als Karten in einer oder zwei Reihen, mit Gewicht und Produkt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { mainColor } from './parts';

export interface DigitCell {
  /** Große Ziffer; `?`, wenn sie verdeckt oder noch offen ist. */
  big: string;
  small?: string;
  color?: string;
  /** Hervorgehoben (kräftiger Rand). */
  strong?: boolean;
  /** Gestrichelter Rand, damit die Karte nicht nur an der Farbe auffällt. */
  dashed?: boolean;
  /** Name und Beschriftung der Tippfläche. */
  id?: string;
  label?: string;
}
/** Zeichnet die Karten und gibt die Unterkante zurück. */
export function drawDigits(v: View, r: Rect, cells: readonly DigitCell[], h: number): number {
  const rows = v.compact ? 2 : 1;
  const per = Math.ceil(cells.length / rows);
  const gap = v.compact ? 3 : 6;
  const w = Math.min((r.w - gap * (per - 1)) / per, 66);
  const g = v.g;
  cells.forEach((c, i) => {
    const q: Rect = { x: r.x + (i % per) * (w + gap), y: r.y + Math.floor(i / per) * (h + 5), w, h };
    const col = c.color ?? mainColor(v);
    g.save();
    roundRect(g, q.x, q.y, q.w, q.h, 7);
    g.fillStyle = withAlpha(col, (c.strong ? 0.18 : 0.07) * (v.th.dark ? 1.5 : 1));
    g.fill();
    g.strokeStyle = withAlpha(col, c.strong ? 1 : 0.5);
    g.lineWidth = c.strong ? 2.2 : 1.1;
    if (c.dashed) g.setLineDash([5, 3]);
    g.stroke();
    g.restore();
    text(v, c.big, q.x + w / 2, q.y + (c.small ? h * 0.36 : h / 2) + 1, { size: 21, weight: 700, align: 'center', base: 'middle' });
    if (c.small) text(v, c.small, q.x + w / 2, q.y + h * 0.77, { size: v.compact ? 11 : 12.5, weight: 600, align: 'center', base: 'middle', color: v.th.muted });
    if (c.id) v.hit(c.id, { x: q.x - gap / 2, y: q.y, w: w + gap, h }, c.label);
  });
  return r.y + rows * h + (rows - 1) * 5;
}
