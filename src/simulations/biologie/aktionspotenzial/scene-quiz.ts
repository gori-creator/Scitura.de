/** Bilder zu den Übungsaufgaben: Kurve mit Punkt, Membran mit Kanälen, Folge von Aktionspotenzialen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { curve, drawStraightMembrane, handle, label, type Axes, type PanelView } from '../../../sim-core/bio';
import { at, kOpen, naGate, single, T_AP, train } from './model';
import { tag } from './scene-ruhe';
import { drawKChannel, drawNaChannel, ionColor } from './shapes';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'membran') {
    const x = at(single(30), f.t);
    const my = r.y + r.h / 2;
    const th = Math.min(50, r.h * 0.2);
    const xs = [r.x + r.w * 0.28, r.x + r.w * 0.72] as const;
    const cw = Math.min(52, r.w * 0.2);
    g.fillStyle = withAlpha(v.th.series[3]!, 0.1);
    g.fillRect(r.x, my, r.w, r.h / 2);
    drawStraightMembrane(g, v.th, r.x, my, r.x + r.w, my, { thickness: th, gaps: xs.map((q) => ({ at: q - r.x, width: cw + 4 })) });
    drawNaChannel(v, xs[0], my, cw, th * 1.45, naGate(x));
    drawKChannel(v, xs[1], my, cw, th * 1.45, kOpen(x) ? 1 : 0);
    tag(v, v.tr('outside'), r.x + 4, r.y + 12);
    tag(v, v.tr('inside'), r.x + 4, r.y + r.h - 10);
    label(v, v.tr('chNa'), xs[0], my - th * 0.75 - 14, { size: 13, weight: 650, align: 'center', color: ionColor(v, 'na') });
    label(v, v.tr('chK'), xs[1], my - th * 0.75 - 14, { size: 13, weight: 650, align: 'center', color: ionColor(v, 'k') });
    return;
  }
  const train_ = f.type === 'folge';
  const max = train_ ? f.window : T_AP;
  const h = Math.min(r.h, Math.max(130, r.w * 0.95));
  const y0 = r.y + (r.h - h) / 2;
  const left = r.x + 38;
  const right = r.x + r.w - 10;
  const top = y0 + 26;
  const bottom = y0 + h - 32;
  const X = (t: number) => left + (t / max) * (right - left);
  const Y = (V: number) => bottom - ((V + 100) / 160) * (bottom - top);
  const a: Axes = { left, right, top, bottom, X, Y, invX: () => 0 };
  label(v, v.tr('axMv'), r.x + 2, y0 + 8, { size: 12, color: v.th.muted });
  g.save();
  for (const V of [-80, -40, 0, 40]) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(left, Y(V));
    g.lineTo(right, Y(V));
    g.stroke();
    label(v, v.fmt.num(V, 0), left - 6, Y(V), { size: 12, align: 'right', color: v.th.muted });
  }
  for (const t of train_ ? [0, 10, 20, 30, 40, 50] : [0, 2, 4, 6, 8]) label(v, String(t), X(t), bottom + 11, { size: 12, align: 'center', color: v.th.muted });
  label(v, v.tr('axMs'), right, bottom + 25, { size: 12, align: 'right', color: v.th.muted });
  g.restore();
  if (train_) {
    const run = train(f.I);
    g.save();
    g.beginPath();
    for (let i = 0; i <= 900; i++) g.lineTo(X((i / 900) * max), Y(at(run, (i / 900) * max).V));
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
    return;
  }
  const run = single(30);
  curve(v, a, T_AP, (t) => at(run, t).V, v.th.text, { width: 2.8 });
  handle(v, a, f.t, at(run, f.t).V, v.th.series[1]!);
}
