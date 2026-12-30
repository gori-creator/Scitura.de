/** Bilder zu den Aufgaben der Ansicht „Üben“ (flache Diagramme ohne Überschrift, auch am Handy lesbar). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { curve, label, type Axes, type PanelView } from '../../../sim-core/bio';
import { drawEcogram } from './scene-baum';
import { activity, amount, DAYS, yieldAt, type KonkId, type SpeciesId } from './model';
import type { TaskFigure } from './tasks';

interface Plot {
  x0?: number;
  x1: number;
  y1: number;
  xTicks: readonly number[];
  yTicks: readonly number[];
  xLabel: string;
  yLabel: string;
}

function axes(v: PanelView, r: Rect, o: Plot): Axes {
  const g = v.g;
  const x0 = o.x0 ?? 0;
  label(v, o.yLabel, r.x + 2, r.y + 7, { size: 11.5, color: v.th.muted });
  const left = r.x + 30;
  const right = r.x + r.w - 12;
  const top = r.y + 26;
  const bottom = r.y + r.h - 30;
  const X = (x: number) => left + ((x - x0) / (o.x1 - x0)) * (right - left);
  const Y = (y: number) => bottom - (y / o.y1) * (bottom - top);
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (const t of o.yTicks) {
    g.beginPath();
    g.moveTo(left, Y(t));
    g.lineTo(right, Y(t));
    g.stroke();
    label(v, v.fmt.num(t, 0), left - 5, Y(t), { size: 11.5, align: 'right', color: v.th.muted });
  }
  for (const t of o.xTicks) {
    g.beginPath();
    g.moveTo(X(t), top);
    g.lineTo(X(t), bottom);
    g.stroke();
    label(v, v.fmt.num(t, 0), X(t), bottom + 10, { size: 11.5, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  label(v, o.xLabel, right, bottom + 24, { size: 11.5, align: 'right', color: v.th.muted });
  return { left, right, top, bottom, X, Y, invX: (px) => x0 + ((px - left) / (right - left)) * (o.x1 - x0) };
}

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  const w = Math.min(r.w, 460);
  const h = Math.min(r.h, 300);
  const box: Rect = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
  if (f.type === 'toleranz') {
    const t = { min: f.min, opt: f.opt, max: f.max, pref: [f.opt, f.opt] as const };
    const a = axes(v, box, { x1: 40, y1: 100, xTicks: [0, 5, 10, 15, 20, 25, 30, 35, 40], yTicks: [0, 50, 100], xLabel: v.tr('kX'), yLabel: v.tr('kY') });
    curve(v, a, 40, (x) => 100 * activity(t, x), v.th.series[0]!, { width: 3, fill: true });
    if (f.mark !== undefined) {
      const y = a.Y(100 * activity(t, f.mark));
      g.beginPath();
      g.arc(a.X(f.mark), y, 7, 0, Math.PI * 2);
      g.fillStyle = v.th.series[4]!;
      g.fill();
      label(v, 'A', a.X(f.mark) + (f.mark < 20 ? -14 : 14), y - 11, { size: 15, weight: 750, align: 'center', halo: true });
    }
  } else if (f.type === 'saeulen') {
    const a = axes(v, box, { x0: 5, x1: 45, y1: 40, xTicks: [5, 10, 15, 20, 25, 30, 35, 40, 45], yTicks: [0, 20, 40], xLabel: v.tr('oX'), yLabel: v.tr('oCount') });
    f.counts.forEach((n, i) => {
      if (!n) return;
      const x = a.X(5 + i * 5) + 3;
      const bw = a.X(10 + i * 5) - 3 - x;
      roundRect(g, x, a.Y(n), bw, a.bottom - a.Y(n), 4);
      g.fillStyle = withAlpha(v.th.series[0]!, 0.7);
      g.fill();
      label(v, String(n), x + bw / 2, a.Y(n) - 8, { size: 12, weight: 700, align: 'center' });
    });
  } else if (f.type === 'kultur') {
    const a = axes(v, box, { x1: DAYS, y1: 110, xTicks: [0, 4, 8, 12, 16, 20, 24], yTicks: [0, 50, 100], xLabel: v.tr('pX'), yLabel: v.tr('pY') });
    f.ids.forEach((id: SpeciesId, i) => {
      const color = v.th.series[i ? 3 : 0]!;
      curve(v, a, DAYS, (t) => amount(f.mit as KonkId, id, t), color, { width: 3, dash: i ? [7, 4] : [] });
      const y = a.Y(amount(f.mit as KonkId, id, 22));
      // liegen die Kurven nahe beieinander, steht B rechts daneben versetzt
      label(v, f.names[i]!, a.X(i ? 18 : 22), Math.min(a.bottom - 9, y - 10), { size: 15, weight: 750, align: 'center', color, halo: true });
    });
  } else if (f.type === 'gras') {
    const a = axes(v, box, { x1: 150, y1: 110, xTicks: [0, 25, 50, 75, 100, 125, 150], yTicks: [0, 50, 100], xLabel: v.tr('gX'), yLabel: v.tr('gY') });
    // Kurve P durchgezogen, Q gestrichelt; `swap` vertauscht, welche die mit Konkurrenz ist
    for (const [letter, together] of [['P', f.swap], ['Q', !f.swap]] as const) {
      const color = v.th.series[letter === 'P' ? 0 : 3]!;
      curve(v, a, 150, (x) => yieldAt(f.id, x, together), color, { width: 3, dash: letter === 'P' ? [] : [7, 4] });
      // Buchstabe über dem höchsten Punkt der Kurve
      let best = 0;
      for (let x = 0; x <= 150; x += 2) if (yieldAt(f.id, x, together) > yieldAt(f.id, best, together)) best = x;
      label(v, letter, Math.max(a.left + 10, a.X(best)), Math.max(a.top - 2, a.Y(yieldAt(f.id, best, together)) - 11), { size: 15, weight: 750, align: 'center', color, halo: true });
    }
  } else {
    const size = Math.min(r.h - 26, (r.w - 80) * 0.85);
    const bw = Math.min(r.w - 80, size * 1.4);
    const q: Rect = { x: r.x + (r.w - bw) / 2 + 30, y: r.y + (r.h - size - 22) / 2, w: bw, h: size };
    drawEcogram(v, q, f.tree, true, v.th.series[4]);
    label(v, v.tr('tLime'), q.x - 6, q.y + 10, { size: 12, align: 'right' });
    label(v, v.tr('tAcid'), q.x - 6, q.y + q.h - 10, { size: 12, align: 'right' });
    label(v, v.tr('tDry'), q.x, q.y + q.h + 13, { size: 12 });
    label(v, v.tr('tWet'), q.x + q.w, q.y + q.h + 13, { size: 12, align: 'right' });
  }
}
