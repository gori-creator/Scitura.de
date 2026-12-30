/** Bilder zu den Übungsaufgaben: Liste zum Ordnen, Tiere, Finkenkopf, Chromosomen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, wrap, type PanelView } from '../../../sim-core/bio';
import { drawFinchHead } from './art-small';
import { PLANTS } from './model';
import { sets } from './scene-weizen';
import type { TaskFigure } from './tasks';
import { ART, drawAnimal } from './tier';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'liste') {
    const h = Math.min(58, r.h / f.items.length - 6);
    const w = Math.min(r.w, 340);
    const x = r.x + (r.w - w) / 2;
    const y0 = r.y + (r.h - f.items.length * (h + 6)) / 2;
    f.items.forEach((item, i) => {
      const y = y0 + i * (h + 6);
      const c = v.th.series[i % 5]!;
      roundRect(g, x, y, w, h, 10);
      g.fillStyle = withAlpha(c, v.th.dark ? 0.22 : 0.1);
      g.fill();
      g.strokeStyle = withAlpha(c, 0.6);
      g.lineWidth = 1.5;
      g.stroke();
      label(v, String.fromCharCode(65 + i), x + 15, y + h / 2 + 0.5, { size: 16, weight: 750, align: 'center' });
      const size = h < 40 ? 11.5 : 13.5;
      const lines = wrap(v, item[v.lang], w - 36, size, 600).slice(0, h < 28 ? 1 : 2);
      lines.forEach((t, k) => label(v, t, x + 29, y + h / 2 + (k - (lines.length - 1) / 2) * (size + 2), { size: fit(v, t, size, w - 33, 600), weight: 600 }));
    });
    return;
  }
  if (f.type === 'tiere') {
    // schmales, hohes Feld: die Tiere übereinander
    const n = f.animals.length;
    const stack = r.h > r.w * 1.1;
    const cell = stack ? { w: r.w, h: Math.min(r.h / n, r.w * 0.85) } : { w: r.w / n, h: r.h };
    const cm = Math.min(...f.animals.map((id) => Math.min((cell.w - 10) / (ART[id].w * ART[id].cm), (cell.h * 0.88) / (ART[id].h * ART[id].cm))));
    const top = r.y + (r.h - (stack ? n * cell.h : cell.h)) / 2;
    f.animals.forEach((id, i) => {
      const cx = stack ? r.x + r.w / 2 : r.x + cell.w * (i + 0.5);
      const ground = stack ? top + cell.h * (i + 0.94) : top + cell.h * 0.86;
      drawAnimal(v, id, cx, ground, cm * ART[id].cm, i === 1);
    });
    return;
  }
  if (f.type === 'fink') {
    const rad = Math.min(r.w / 3.2, r.h / 2.4);
    g.save();
    g.translate(r.x + r.w / 2 - rad * 0.15, r.y + r.h / 2);
    g.scale(rad, rad);
    drawFinchHead(g, f.finch, false);
    g.restore();
    return;
  }
  sets(v, PLANTS[f.plant], { x: r.x, y: r.y + r.h * 0.18, w: r.w, h: r.h * 0.64 }, false);
}
