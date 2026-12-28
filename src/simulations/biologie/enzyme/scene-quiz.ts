/** Bilder zu den Übungsaufgaben: Tasche mit drei Substraten, Sättigungskurve, Kurvenpaar mit Hemmstoff. */
import type { Rect } from '../../../sim-core';
import { label } from '../../../sim-core/bio';
import { curve, type Axes, type EnzView } from './common';
import { inhibitedRate, rateAt, saturation } from './model';
import { drawEnzyme, drawSubstrate, UNIT } from './shapes';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: EnzView, r: Rect, f: TaskFigure): void {
  if (f.type === 'tasche') {
    // breit: Enzym oben, Substrate darunter; flach: nebeneinander
    const flat = r.w > r.h * 1.5;
    const R = flat ? Math.min(r.h * 0.44, r.w * 0.2) : Math.min(r.w * 0.36, r.h * 0.27);
    const u = R * UNIT * 1.15;
    const ex = flat ? r.x + R * 1.15 : r.x + r.w / 2;
    const ey = flat ? r.y + r.h / 2 : r.y + R * 1.15;
    drawEnzyme(v, ex, ey, R, { pocket: f.pocket });
    f.subs.forEach((s, i) => {
      const x = flat ? r.x + r.w * 0.68 : r.x + r.w / 2 + u;
      const y = flat ? r.y + r.h * ((i + 0.5) / 3) : ey + R * 1.2 + (r.y + r.h - ey - R * 1.2) * ((i + 0.5) / 3);
      label(v, String(i + 1), x - u * 2.6 - 14, y, { size: 16, weight: 750, align: 'center' });
      drawSubstrate(v, s, x, y, R * UNIT);
    });
    return;
  }
  const h = Math.min(r.h, r.w * 1.05);
  const y0 = r.y + (r.h - h) / 2;
  const left = r.x + 34;
  const right = r.x + r.w - 6;
  const top = y0 + 26;
  const bottom = y0 + h - 34;
  const x1 = f.type === 'kurve' ? 10 : 20;
  const yMax = f.type === 'kurve' ? f.vmax * 1.1 : 108;
  const X = (x: number): number => left + (x / x1) * (right - left);
  const Y = (y: number): number => bottom - (y / yMax) * (bottom - top);
  const a: Axes = { left, right, top, bottom, X, Y, invX: () => 0 };
  const g = v.g;
  const xStep = f.type === 'kurve' ? 1 : 5;
  const vTop = f.type === 'kurve' ? f.vmax : 100;
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (let x = 0; x <= x1; x += xStep) {
    g.beginPath();
    g.moveTo(X(x), top);
    g.lineTo(X(x), bottom);
    g.stroke();
    if (f.type === 'hemmung' || x % 2 === 0) label(v, String(x), X(x), bottom + 12, { size: 12, align: 'center', color: v.th.muted });
  }
  for (let i = 0; i <= 4; i++) {
    const q = (vTop * i) / 4;
    g.beginPath();
    g.moveTo(left, Y(q));
    g.lineTo(right, Y(q));
    g.stroke();
    label(v, v.fmt.num(q, 1), left - 6, Y(q), { size: 12, align: 'right', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right + 3, bottom);
  g.stroke();
  g.restore();
  label(v, f.type === 'kurve' ? 'v' : v.tr('axVmax'), r.x + 2, y0 + 8, { size: 12, color: v.th.muted });
  label(v, v.tr('axS'), right, bottom + 28, { size: 12, align: 'right', color: v.th.muted });
  if (f.type === 'kurve') {
    curve(v, a, x1, () => f.vmax, v.th.muted, { dash: [6, 5], width: 1.8 });
    curve(v, a, x1, (x) => f.vmax * saturation(x, f.km), v.th.series[2]!, { width: 3 });
  } else {
    curve(v, a, x1, (x) => rateAt(x), v.th.series[0]!, { dash: [7, 5], width: 2.4 });
    curve(v, a, x1, (x) => inhibitedRate(x, f.kind, f.I), v.th.series[1]!, { width: 3 });
  }
}
