/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe, Gesuchtes als „?“. */
import { withAlpha, type Rect } from '../../../sim-core';
import type { Curve, Sketch } from './tasks';
import { dot, line, paper, tag, type View } from '../../../sim-core/math-view';

const at = (c: Curve, x: number) => (c.kind === 'quad' ? c.a * x * x + c.b * x + c.c : c.a * Math.abs(x - c.s) + c.c);

export function drawSketch(v: View, box: Rect, s: Sketch): void {
  if (box.w < 60 || box.h < 40) return;
  const { g, th, lang } = v;
  if (s.kind === 'ramp') {
    const w = Math.min(box.w - 90, 420);
    const x0 = box.x + (box.w - w) / 2 - 14;
    const rise = Math.min(box.h - 56, (w * s.percent) / 100);
    const y0 = box.y + (box.h + rise) / 2 - 8;
    g.fillStyle = withAlpha(th.series[2]!, 0.22);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x0 + w, y0);
    g.lineTo(x0 + w, y0 - rise);
    g.closePath();
    g.fill();
    line(v, x0, y0, x0 + w, y0, th.muted, 2);
    line(v, x0 + w, y0, x0 + w, y0 - rise, th.series[3]!, 4);
    line(v, x0, y0, x0 + w, y0 - rise, th.text, 6);
    line(v, x0 + 4, y0 - 0.5, x0 + w - 4, y0 - rise + 0.5, '#f2c94c', 1.5, [10, 9]);
    const de = (t: string) => (lang === 'de' ? t.replace('.', ',') : t);
    tag(v, de(s.run), x0 + w / 2, y0 + 15, box);
    tag(v, de(s.rise), x0 + w + 9, y0 - rise / 2, box, { align: 'left', color: th.series[3]! });
    return;
  }
  const p = paper(v, { x: box.x + 2, y: box.y + 2, w: box.w - 4, h: box.h - 4 }, s.x, s.y, { xName: s.xName, yName: s.yName, equal: s.equal, grid: !s.bare, numbers: !s.bare });
  const c = s.curve;
  if (c) p.curve((x) => at(c, x), th.series[0]!, 3, s.xName ? 0 : undefined);
  const colors = { sec: th.series[3]!, tan: th.series[2]!, nor: th.series[4]! };
  for (const l of s.lines ?? []) p.ray(l.x, l.y, l.m, colors[l.role], 2.5, l.role === 'nor' ? [8, 6] : []);
  for (const q of s.points ?? []) {
    dot(v, p.X(q.x), p.Y(q.y), 6, th.text);
    if (q.name) tag(v, q.name, p.X(q.x) + (p.X(q.x) > box.x + box.w - 30 ? -14 : 14), p.Y(q.y) + 13, box, { size: 14 });
  }
  const right = s.term ? p.X(0) < box.x + box.w * 0.55 : false;
  if (s.term) tag(v, s.term[lang], right ? box.x + box.w - 6 : box.x + 6, box.y + 12, box, { align: right ? 'right' : 'left', color: th.series[0]!, size: 13.5 });
  if (s.ask) tag(v, s.ask, box.x + box.w - 6, box.y + box.h - 12, box, { align: 'right', color: th.series[3]!, size: 15 });
}
