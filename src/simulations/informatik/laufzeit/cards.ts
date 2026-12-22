/** Reihe von Zahlenkarten: angesehene Plätze sind nummeriert, der Treffer trägt einen Haken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { mainColor, okColor } from './parts';

export function cardLine(v: View, r: Rect, list: readonly number[], o: { seen?: readonly number[]; hit?: number } = {}): void {
  const g = v.g;
  const gap = list.length > 10 ? 3 : 6;
  const w = Math.min(48, (r.w - gap * (list.length - 1)) / list.length);
  const h = Math.min(38, r.h);
  list.forEach((x, i) => {
    const cx = r.x + i * (w + gap);
    const k = o.seen?.indexOf(i) ?? -1;
    const col = i === o.hit ? okColor(v) : mainColor(v);
    const on = k >= 0 || i === o.hit;
    g.save();
    roundRect(g, cx, r.y, w, h, 6);
    g.fillStyle = on ? withAlpha(col, 0.22) : withAlpha(v.th.text, 0.05);
    g.fill();
    g.strokeStyle = on ? col : withAlpha(v.th.text, 0.25);
    g.lineWidth = i === o.hit ? 2.5 : 1;
    g.stroke();
    g.restore();
    text(v, String(x), cx + w / 2, r.y + h / 2 + 1, { size: w < 22 ? 11.5 : 14, weight: 700, align: 'center', base: 'middle', mono: true });
    if (k >= 0) text(v, i === o.hit ? `${k + 1}✓` : String(k + 1), cx + w / 2, r.y + h + 13, { size: 11.5, align: 'center', color: col, weight: 700 });
  });
}
