/** Bilder zu den Übungsaufgaben: Stationen, markierter Herzteil, Herzphase, Querschnitt, Druckkurve. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { curve, fit, label, lineIcon, legend, type Axes, type PanelView } from '../../../sim-core/bio';
import { drawHeart, heartPoint, SPOTS } from './heart';
import { CYCLE, heartAt, phaseStarts } from './model';
import { cross } from './scene-gefaess';
import type { TaskFigure } from './tasks';

function heart(v: PanelView, r: Rect, x: number): { x: number; y: number; s: number } {
  const s = Math.min((r.w - 8) / 216, (r.h - 26) / 266);
  const o = { x: r.x + r.w / 2, y: r.y + (r.h - 22) / 2 + 9 * s, s };
  drawHeart(v, { ...o, state: heartAt(x), phase: 0.3, beats: 0.3, cells: false });
  label(v, v.tr('sideR'), r.x + 2, r.y + r.h - 8, { size: 12, color: v.th.muted });
  label(v, v.tr('sideL'), r.x + r.w - 2, r.y + r.h - 8, { size: 12, align: 'right', color: v.th.muted });
  return o;
}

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
  if (f.type === 'phase') {
    heart(v, r, f.x);
    return;
  }
  if (f.type === 'teil') {
    const o = heart(v, r, 0.7);
    const q = heartPoint(o, SPOTS[f.part]);
    const c = v.th.series[3]!;
    g.save();
    g.beginPath();
    g.arc(q.x, q.y, 13, 0, Math.PI * 2);
    g.fillStyle = v.th.dark ? '#121a26' : '#ffffff';
    g.fill();
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.stroke();
    g.restore();
    label(v, '?', q.x, q.y + 1, { size: 17, weight: 750, align: 'center' });
    return;
  }
  if (f.type === 'quer') {
    cross(v, r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.42, f.kind);
    return;
  }
  // Druckkurven ab kurz vor dem Schließen der Segelklappe
  const from = -0.1;
  const h = Math.min(r.h, r.w * 1.1);
  const y0 = r.y + (r.h - h) / 2;
  const items = [
    { text: v.tr('cChamber'), icon: lineIcon(v, v.th.series[1]!) },
    { text: v.tr('cAorta'), icon: lineIcon(v, v.th.series[4]!) },
    { text: v.tr('cAtrium'), icon: lineIcon(v, v.th.series[3]!) },
  ];
  // flache Fläche (Handy): Legende rechts neben die Kurven
  const flat = r.h < 200;
  const side = flat ? 112 : 0;
  const lh = flat ? (legend(v, items, r.x + r.w - side + 4, y0 + 22, side - 4), -12) : legend(v, items, r.x + 4, y0, r.w - 8);
  const left = r.x + 36;
  const right = r.x + r.w - 10 - side;
  const top = y0 + lh + (flat ? 46 : 40);
  const bottom = y0 + h - 22;
  const X = (t: number) => left + ((t - from) / CYCLE) * (right - left);
  const Y = (p: number) => bottom - (p / 130) * (bottom - top);
  const a: Axes = { left, right, top, bottom, X, Y, invX: () => 0 };
  label(v, v.tr('axP'), flat ? r.x + r.w - side + 4 : r.x + 2, flat ? y0 + 10 : y0 + lh + 10, { size: 12, color: v.th.muted });
  g.save();
  for (const p of [0, 40, 80, 120]) {
    g.strokeStyle = p ? v.th.grid : v.th.axis;
    g.lineWidth = p ? 1 : 1.8;
    g.beginPath();
    g.moveTo(left, Y(p));
    g.lineTo(right, Y(p));
    g.stroke();
    label(v, String(p), left - 6, Y(p), { size: 12, align: 'right', color: v.th.muted });
  }
  const st = phaseStarts();
  [0, st.austreibung, st.entspannung, st.fuellung].forEach((x, i) => {
    const px = X(x * CYCLE);
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.3;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(px, top - 4);
    g.lineTo(px, bottom);
    g.stroke();
    // Nachbarn etwas auseinanderrücken
    label(v, 'ABCD'[i]!, px + (i % 2 ? 3 : -3), top - 14, { size: 15, weight: 750, align: 'center' });
  });
  g.restore();
  const at = (k: 'pV' | 'pA' | 'pAo') => (t: number) => heartAt(t / CYCLE + 1)[k];
  curve(v, a, from + CYCLE, at('pAo'), v.th.series[4]!, { x0: from, width: 2.4 });
  curve(v, a, from + CYCLE, at('pA'), v.th.series[3]!, { x0: from, width: 2.4 });
  curve(v, a, from + CYCLE, at('pV'), v.th.series[1]!, { x0: from, width: 3 });
  label(v, v.tr('axTime').replace(/ (in) s$/, ' →'), right, bottom + 13, { size: 12, align: 'right', color: v.th.muted });
}
