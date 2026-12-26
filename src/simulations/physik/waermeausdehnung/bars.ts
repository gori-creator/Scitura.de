/** Waagerechte Balken mit Name und Wert darüber. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';

export interface Bar {
  label: string;
  value: number;
  text: string;
  color: string;
}

export function hbars(v: View, r: Rect, bars: readonly Bar[], scale: (value: number) => number, maxRow = 48): void {
  const rowH = Math.min(maxRow, r.h / bars.length);
  const bh = Math.max(4, Math.min(14, rowH - 19));
  bars.forEach((b, i) => {
    const y = r.y + i * rowH;
    text(v, b.label, r.x, y + 12, { size: 12.5, color: v.th.muted });
    text(v, b.text, r.x + r.w, y + 12, { size: 12.5, weight: 700, align: 'right' });
    v.g.fillStyle = withAlpha(v.th.text, 0.07);
    v.g.fillRect(r.x, y + 16, r.w, bh);
    v.g.fillStyle = b.color;
    v.g.fillRect(r.x, y + 16, Math.max(0, Math.min(1, scale(b.value))) * r.w, bh);
  });
}
