/** Bilder zu den Übungsaufgaben: Liste zum Ordnen, Gel mit Marker, STR-Muster, DNA-Stück. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, wrap, type PanelView } from '../../../sim-core/bio';
import { strandColors } from './common';
import { drawGel, gelGeometry, type Lane } from './gel-draw';
import { runDistance } from './model';
import { drawLocus } from './scene-finger';
import { markerLane } from './scene-gel';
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
      const size = h < 34 ? 11.5 : 14;
      const lines = h < 34 ? [item[v.lang]] : wrap(v, item[v.lang], w - 40, size, 600).slice(0, 3);
      lines.forEach((t, k) => label(v, t, x + 32, y + h / 2 + (k - (lines.length - 1) / 2) * (size + 3), { size: fit(v, t, size, w - 36, 600), weight: 600 }));
    });
    return;
  }
  if (f.type === 'marker') {
    const w = Math.min(r.w, 230);
    const box: Rect = { x: r.x + (r.w - w) / 2, y: r.y + 4, w, h: r.h - 8 };
    const lanes: Lane[] = [markerLane(v, (bp) => runDistance(bp)), { name: v.tr('lProbe'), bands: [{ mm: runDistance(f.bp), amount: 0.8 }] }];
    drawGel(v, box, lanes, { light: true }, gelGeometry(box, 2, { left: 48, right: 8 }));
    return;
  }
  if (f.type === 'finger') {
    const names = [v.tr('fTraceShort'), 'A', 'B', 'C'];
    const gap = 8;
    const w = (r.w - 2 * gap) / 3;
    const h = Math.min(r.h, 230);
    for (let i = 0; i < 3; i++) drawLocus(v, { x: r.x + i * (w + gap), y: r.y + (r.h - h) / 2, w, h }, [f.ref, ...f.people], i, names);
    return;
  }
  // lineares Stück mit zwei Schnitten; das dritte Stück ist gesucht
  const x0 = r.x + 8;
  const w = r.w - 16;
  const cy = r.y + r.h / 2;
  const parts = [f.a, f.b, f.total - f.a - f.b];
  let start = 0;
  parts.forEach((len, i) => {
    const fw = (len / f.total) * w;
    roundRect(g, x0 + start + 2, cy - 10, fw - 4, 20, 8);
    g.fillStyle = v.th.series[[0, 2, 3][i]!]!;
    g.fill();
    const t = i === 2 ? '? bp' : `${len} bp`;
    // jede zweite Länge eine Zeile tiefer, damit sich kurze Stücke nicht berühren
    label(v, t, x0 + start + fw / 2, cy + 28 + (i === 1 ? 18 : 0), { size: fit(v, t, 13, fw - 2, 700), weight: 700, align: 'center' });
    start += fw;
  });
  g.strokeStyle = strandColors(v).old;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0, cy - 24);
  g.lineTo(x0 + w, cy - 24);
  g.moveTo(x0, cy - 30);
  g.lineTo(x0, cy - 18);
  g.moveTo(x0 + w, cy - 30);
  g.lineTo(x0 + w, cy - 18);
  g.stroke();
  label(v, `${f.total} bp`, x0 + w / 2, cy - 40, { size: 13, weight: 700, align: 'center' });
}
