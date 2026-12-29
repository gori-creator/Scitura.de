/** Bilder zu den Übungsaufgaben: Liste zum Ordnen, markierter Teil, Pupillen, Zeichen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, wrap, type PanelView } from '../../../sim-core/bio';
import { anchor, at, drawEye, fitEye } from './eye';
import { drawIris } from './scene-pupille';
import { drawMarks } from './scene-fleck';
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
    const p = fitEye(r, 1, 4.5, 27);
    drawEye(v, p, { mark: f.part });
    const q = at(p, ...anchor(f.part, 0));
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(q.x, q.y, Math.max(10, p.s * 1.6), 0, 2 * Math.PI);
    g.stroke();
    return;
  }
  if (f.type === 'pupillen') {
    const R = Math.min(r.w * 0.2, r.h * 0.36);
    const cy = r.y + r.h / 2 - 10;
    f.mm.forEach((mm, i) => {
      const x = r.x + r.w * (0.27 + 0.46 * i);
      drawIris(v, x, cy, R, mm);
      label(v, `${v.fmt.num(mm, 0)} mm`, x, cy + R + 18, { size: 16, weight: 700, align: 'center' });
    });
    return;
  }
  if (f.type === 'zeichen') {
    const h = Math.min(120, r.h * 0.7);
    drawMarks(v, { x: r.x + 4, y: r.y + (r.h - h) / 2 - 12, w: r.w - 8, h }, f.marks);
    label(v, `${v.fmt.num(f.marks, 0)} cm`, r.x + r.w / 2, r.y + (r.h + h) / 2 + 2, { size: 16, weight: 700, align: 'center' });
    return;
  }
  // Auge mit Gegenstand als schlichte Skizze
  drawEye(v, fitEye(r, 2, 4.5, 27), { acc: f.acc });
}
