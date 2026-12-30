/** Bilder zu den Übungsaufgaben: Liste zum Ordnen, markierter DNA-Teil, Zustand, Wachstumskurve. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chart, curve, fit, label, wrap, type PanelView } from '../../../sim-core/bio';
import { diauxie } from './model';
import { drawOperonMap } from './scene-bau';
import { drawDna, segments } from './operon';
import { drawSwitch } from './switches';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'liste') {
    const h = Math.min(54, r.h / 4 - 6);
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
    const h = Math.min(r.h, Math.max(200, r.w * 0.62));
    drawOperonMap(v, { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h }, f.part, false, false);
    return;
  }
  if (f.type === 'zustand') {
    const sw = Math.min(190, (r.w - 8) / 2);
    const top = r.y + Math.max(0, (r.h - 130) / 2);
    drawSwitch(v, { x: r.x + r.w / 2 - sw - 4, y: top, w: sw, h: 40 }, 'lac', f.lac);
    drawSwitch(v, { x: r.x + r.w / 2 + 4, y: top, w: sw, h: 40 }, 'glu', f.glu);
    // nur die DNA, keine Moleküle, die die Lösung zeigen
    drawDna(v, segments('lac', r.x + 10, r.w - 20), top + 88, { height: 30, notches: 40 });
    label(v, '?', r.x + r.w / 2, top + 66, { size: 30, weight: 750, align: 'center', color: v.th.series[4] });
    return;
  }
  // halblogarithmisch: gleiche Verdopplungszeit ergibt eine Gerade
  const a = chart(v, r, { title: v.tr('cGrowth'), short: v.tr('logScale'), accent: v.th.series[2]!, x1: f.upto, y1: 6, xTicks: [0, 60, 120, 180], yTicks: [], xLabel: v.tr('cZeitX'), yLabel: `${v.tr('cGrowthY')}, ${v.tr('logScale')}` });
  for (let k = 0; k <= 6; k++) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(a.left, a.Y(k));
    g.lineTo(a.right, a.Y(k));
    g.stroke();
    // bei wenig Höhe nur jede zweite Zahl
    if ((a.bottom - a.top) / 6 >= 13 || k % 3 === 0) label(v, String(2 ** k), a.left - 7, a.Y(k), { size: 12, align: 'right', color: v.th.muted });
  }
  curve(v, a, f.upto, (x) => Math.log2(diauxie(x).n), v.th.series[2]!, { width: 3 });
}
