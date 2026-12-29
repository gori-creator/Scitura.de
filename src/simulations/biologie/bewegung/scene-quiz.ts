/** Bilder zu den Übungsaufgaben: markierter Knochen, Gelenkteil, Arm oder Gelenkmodell. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import { drawArm, fitArm } from './arm';
import { bodyModel } from './joints';
import { kneeFigure } from './scene-knie';
import { skeletonAt } from './scene-skelett';
import { drawLevel } from './scene-faser';
import type { TaskFigure } from './tasks';
import { Scene3 } from './three';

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
      label(v, item[v.lang], x + 34, y + h / 2 + 0.5, { size: fit(v, item[v.lang], 15, w - 40, 600), weight: 600 });
    });
    return;
  }
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  if (f.type === 'knochen') skeletonAt(v, r, f.bone);
  else if (f.type === 'arm') drawArm(v, fitArm(r), { w: f.w, load: f.load, active: f.mark ? null : f.active, mark: f.mark });
  else if (f.type === 'gelenk') {
    const s = Math.min(r.w / 11, r.h / 11.5);
    const sc = new Scene3(g, r.x + r.w / 2, r.y + r.h / 2 - (f.joint === 'kugel' ? 1 : f.joint === 'sattel' ? -0.8 : -0.3) * s, s, f.joint === 'scharnier' ? -0.2 : -0.45);
    bodyModel(v, sc, { joint: f.joint, dir: 1, f: 0.2 });
    sc.flush();
  } else if (f.type === 'knie') kneeFigure(v, r, f.part);
  else drawLevel(v, r, f.level, 0);
  g.restore();
}
