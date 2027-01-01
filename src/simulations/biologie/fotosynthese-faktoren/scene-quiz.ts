/** Bilder zu den Übungsaufgaben: Lichtkurve mit Kompensationspunkt, zwei Blattquerschnitte. */
import { drawImageFit, roundRect, type Rect } from '../../../sim-core';
import { curve, fit, label, type Axes, type PanelView } from '../../../sim-core/bio';
import { drawSection } from './shapes';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.type === 'haus') {
    const img = v.image('greenhouse');
    // Foto im Seitenverhältnis 2 : 1 mit Bildunterschrift
    const w = Math.min(r.w, (r.h - 24) * 2, 420);
    const h = w / 2;
    if (!img || h < 40) return;
    const x = r.x + (r.w - w) / 2;
    const y = r.y + (r.h - h - 24) / 2;
    v.g.save();
    roundRect(v.g, x, y, w, h, 10);
    v.g.clip();
    drawImageFit(v.g, img, { x, y, w, h }, 'cover');
    v.g.restore();
    const t = v.tr('phHouse');
    label(v, t, r.x + r.w / 2, y + h + 14, { size: fit(v, t, 12.5, r.w), color: v.th.muted, align: 'center' });
    return;
  }
  if (f.type === 'blaetter') {
    const flat = r.w > r.h;
    const R = flat ? Math.min(r.w * 0.23, (r.h - 30) / 2) : Math.min(r.w * 0.42, (r.h - 60) / 4);
    (['sonne', 'schatten'] as const).forEach((leaf, i) => {
      const x = flat ? r.x + r.w * (0.27 + 0.46 * i) : r.x + r.w / 2;
      const y = flat ? r.y + (r.h - 24) / 2 : r.y + R + i * (2 * R + 30);
      drawSection(v, x, y, R, leaf);
      const t = v.tr(leaf === 'sonne' ? 'leafSun' : 'leafShade');
      label(v, t, x, y + R + 15, { size: fit(v, t, 13, 2 * R + 40, 650), weight: 650, align: 'center' });
    });
    return;
  }
  const h = Math.min(r.h, r.w * 1.05);
  const y0 = r.y + (r.h - h) / 2;
  const left = r.x + 34;
  const right = r.x + r.w - 10;
  const top = y0 + 26;
  const bottom = y0 + h - 34;
  const lo = -4;
  const hi = 6;
  const max = 100;
  const X = (x: number): number => left + (x / max) * (right - left);
  const Y = (y: number): number => bottom - ((y - lo) / (hi - lo)) * (bottom - top);
  const a: Axes = { left, right, top, bottom, X, Y, invX: () => 0 };
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (let x = 0; x <= max; x += 10) {
    g.beginPath();
    g.moveTo(X(x), top);
    g.lineTo(X(x), bottom);
    g.stroke();
    if (x % 20 === 0) label(v, String(x), X(x), bottom + 12, { size: 12, align: 'center', color: v.th.muted });
  }
  for (let y = lo; y <= hi; y += 2) {
    g.beginPath();
    g.moveTo(left, Y(y));
    g.lineTo(right, Y(y));
    g.stroke();
    label(v, v.fmt.num(y, 0), left - 6, Y(y), { size: 12, align: 'right', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.moveTo(left, Y(0));
  g.lineTo(right + 3, Y(0));
  g.stroke();
  g.restore();
  const yl = v.tr('axNetQ');
  label(v, yl, r.x + 2, y0 + 8, { size: fit(v, yl, 12, r.w - 4), color: v.th.muted });
  const xl = v.tr('axI');
  label(v, xl, right, bottom + 28, { size: fit(v, xl, 12, r.w - 8), align: 'right', color: v.th.muted });
  curve(v, a, max, (x) => f.pMax * (1 - Math.exp((-0.05 * x) / f.pMax)) - f.resp, v.th.series[2]!, { width: 3 });
}
