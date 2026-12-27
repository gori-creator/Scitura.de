/** „20 Versuchsreihen“: Zähler „im Trichter“ und Punktstreifen der relativen Häufigkeiten. */
import { drawCard, withAlpha, type Rect } from '../../../sim-core';
import { funnelHalfWidth, insideFunnel } from './model';
import { glue, label, para, type View } from './ui';

export interface ManyState {
  n: number;
  values: readonly number[];
  p: number;
  event: string;
  showP: boolean;
  funnel: boolean;
}

export function drawManyPanel(v: View, obj: Rect, bars: Rect, s: ManyState): void {
  const g = v.g;
  const th = v.th;
  for (const part of [obj, bars]) drawCard(g, { x: part.x + 6, y: part.y + 4, w: part.w - 12, h: part.h - 10 }, th, th.series[0]!);
  const cx = obj.x + obj.w / 2;
  label(v, v.say('20 Versuchsreihen', '20 runs'), cx, obj.y + 26, obj.w - 28, { size: 15, weight: 700, align: 'center' });
  label(v, v.say(`Treffer: ${s.event}`, `Hit: ${s.event}`), cx, obj.y + 46, obj.w - 28, { size: 13, color: th.muted, align: 'center' });
  label(v, glue(`n = ${v.fmt.num(s.n, 0)}`), cx, obj.y + Math.max(80, obj.h * 0.55), obj.w - 28, { size: 34, weight: 800, color: th.series[0]!, align: 'center' });
  if (s.n && s.showP)
    para(v, v.say(`${insideFunnel(s.values, s.p, s.n)} von 20 im Trichter`, `${insideFunnel(s.values, s.p, s.n)} of 20 inside the funnel`), obj.x + 14, obj.y + Math.max(92, obj.h * 0.66), obj.w - 28, { size: 13.5, weight: 700, color: th.series[2]!, align: 'center' });
  else if (!s.n) para(v, v.say('Alle werfen gleichzeitig.', 'Everyone throws at once.'), obj.x + 14, obj.y + Math.max(92, obj.h * 0.66), obj.w - 28, { size: 13, color: th.muted, align: 'center' });

  // Punktstreifen 0 … 1
  const x0 = bars.x + 22;
  const x1 = bars.x + bars.w - 22;
  const y = bars.y + bars.h - 36;
  const X = (value: number) => x0 + (x1 - x0) * value;
  para(v, v.say('Relative Häufigkeit jeder Reihe', 'Relative frequency of each run'), bars.x + 14, bars.y + 12, bars.w - 28, { size: 13, weight: 700, align: 'center' });
  const span = Math.max(30, Math.min(150, bars.h - 90));
  if (s.showP && s.n && s.funnel) {
    const w = funnelHalfWidth(s.p, s.n);
    g.fillStyle = withAlpha(th.series[2]!, 0.15);
    g.fillRect(X(Math.max(0, s.p - w)), y - span, Math.max(0, X(Math.min(1, s.p + w)) - X(Math.max(0, s.p - w))), span);
  }
  g.save();
  g.strokeStyle = th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  if (s.showP) {
    g.strokeStyle = th.series[2]!;
    g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(X(s.p), y - span);
    g.lineTo(X(s.p), y);
    g.stroke();
  }
  g.restore();
  for (const t of [0, 0.5, 1]) label(v, v.fmt.num(t, 1), X(t), y + 16, 40, { size: 11, color: th.muted, align: 'center' });
  // gleiche Werte übereinander stapeln
  const stack = new Map<number, number>();
  for (const h of s.values) {
    const key = Math.round(X(h) / 7);
    const level = stack.get(key) ?? 0;
    stack.set(key, level + 1);
    g.fillStyle = th.series[0]!;
    g.beginPath();
    g.arc(X(h), y - 6 - level * Math.min(8, (span - 8) / 20), 4, 0, Math.PI * 2);
    g.fill();
  }
}
