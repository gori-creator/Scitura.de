/** Bilder zu den Übungsaufgaben: markierter Teil im Schnitt oder ein Foto. */
import type { Rect } from '../../../sim-core';
import { photo, type PanelView } from '../../../sim-core/bio';
import { ANCHOR, at, drawEar, fitEar, palette } from './ear';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.type === 'pic') {
    photo(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.08, w: r.w - 28, h: r.h * 0.84 });
    return;
  }
  const p = fitEar(r);
  drawEar(v, p, { mark: f.part });
  const q = at(p, ...ANCHOR[f.part].a);
  v.g.strokeStyle = palette(v).mark;
  v.g.lineWidth = 3;
  v.g.beginPath();
  v.g.arc(q.x, q.y, Math.max(11, p.s * (f.part === 'ohrmuschel' ? 12 : f.part === 'bogen' || f.part === 'schnecke' ? 13 : 5)), 0, 2 * Math.PI);
  v.g.stroke();
}
