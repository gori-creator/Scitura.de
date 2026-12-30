/** Bilder zu den Übungsaufgaben: Liste zum Ordnen, markiertes Blütenteil, Keimschale, Frucht. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, wrap, type PanelView } from '../../../sim-core/bio';
import { drawFlowerSection, fitFlower } from './art';
import { dishFigure } from './scene-keim';
import { travelIcon } from './scene-reise';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'liste') {
    const h = Math.min(58, r.h / 4 - 6);
    const w = Math.min(r.w, 340);
    const x = r.x + (r.w - w) / 2;
    const y0 = r.y + (r.h - 4 * (h + 6)) / 2;
    f.items.forEach((item, i) => {
      const y = y0 + i * (h + 6);
      const c = v.th.series[i % 5]!;
      roundRect(g, x, y, w, h, 10);
      g.fillStyle = withAlpha(c, v.th.dark ? 0.22 : 0.1);
      g.fill();
      g.strokeStyle = withAlpha(c, 0.6);
      g.lineWidth = 1.5;
      g.stroke();
      label(v, String(i + 1), x + 16, y + h / 2 + 0.5, { size: 17, weight: 750, align: 'center' });
      const size = h < 34 ? 12 : 14;
      const lines = h < 34 ? [item[v.lang]] : wrap(v, item[v.lang], w - 40, size, 600).slice(0, 3);
      lines.forEach((t, k) => label(v, t, x + 32, y + h / 2 + (k - (lines.length - 1) / 2) * (size + 3), { size: fit(v, t, size, w - 36, 600), weight: 600 }));
    });
    return;
  }
  if (f.type === 'teil') {
    drawFlowerSection(v, fitFlower(r), { mark: f.part });
    return;
  }
  if (f.type === 'schale') {
    dishFigure(v, r, f.cond);
    return;
  }
  const s = Math.min(r.w, r.h) * 0.75;
  travelIcon(v, f.id, r.x + r.w / 2, r.y + r.h / 2, s);
}
