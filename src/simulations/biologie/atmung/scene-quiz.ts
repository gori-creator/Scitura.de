/** Bilder zu den Übungsaufgaben: Stationen, markierte Station, Glockenmodell, Brustkorb, Spirometerkurve, Bläschen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import { BODY, drawBody, SPOTS } from './scene-weg';
import { drawSwap } from './scene-tausch';
import { spiroPlot } from './scene-volumen';
import { at, badge, CHEST, drawChest, drawJar, fitBox, JAR, jarSpots } from './shapes';
import { GLOCKE_PARTS, type TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'liste') {
    const h = Math.min(46, (r.h - 10) / 4 - 8);
    const w = Math.min(r.w, 330);
    const x = r.x + (r.w - w) / 2;
    const y0 = r.y + (r.h - 4 * (h + 8)) / 2;
    f.items.forEach((id, i) => {
      const y = y0 + i * (h + 8);
      const c = v.th.series[i % 5]!;
      roundRect(g, x, y, w, h, 10);
      g.fillStyle = withAlpha(c, v.th.dark ? 0.22 : 0.1);
      g.fill();
      g.strokeStyle = withAlpha(c, 0.6);
      g.lineWidth = 1.5;
      g.stroke();
      label(v, String(i + 1), x + 18, y + h / 2 + 0.5, { size: 17, weight: 750, align: 'center' });
      const t = v.tr(`st_${id}`);
      label(v, t, x + 38, y + h / 2 + 0.5, { size: fit(v, t, 14.5, w - 46, 600), weight: 600 });
    });
    return;
  }
  if (f.type === 'station') {
    const p = fitBox(r, BODY.w, BODY.h);
    drawBody(v, p, 0.4);
    const q = at(p, SPOTS[f.station]![0], SPOTS[f.station]![1]);
    badge(v, q.x, q.y, '?', v.th.series[3]!, Math.max(10, 13 * p.s));
    return;
  }
  if (f.type === 'brust') {
    drawChest(v, fitBox(r, CHEST.w, CHEST.h), { diaphragm: 0, ribs: 0, fill: 0, zf: true, zr: true });
    return;
  }
  if (f.type === 'glocke') {
    const p = fitBox(r, JAR.w, JAR.h + 10);
    drawJar(v, p, 0.3, 0.3);
    const q = jarSpots(0.3)[GLOCKE_PARTS.indexOf(f.part)]!;
    const a = at(p, q.x, q.y);
    badge(v, a.x, a.y, '?', v.th.series[3]!, Math.max(10, 12 * p.s));
    return;
  }
  if (f.type === 'spiro') {
    const h = Math.min(r.h, r.w * 0.95);
    const plot: Rect = { x: r.x + 24, y: r.y + (r.h - h) / 2 + 20, w: r.w - 24 - 34, h: h - 40 };
    label(v, v.tr('axL'), r.x + 2, plot.y - 14, { size: fit(v, v.tr('axL'), 12, r.w - 4), color: v.th.muted });
    spiroPlot(v, plot, 0, -1, (id) => 'ABCD'[f.letters.indexOf(id)]!);
    return;
  }
  drawSwap(v, r, 'blaeschen', { labels: false, particles: false });
}
