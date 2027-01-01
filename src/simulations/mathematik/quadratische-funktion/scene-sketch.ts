/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe, Gesuchtes als „?“. */
import { withAlpha, type Rect } from '../../../sim-core';
import { paintArch } from './scene-arch';
import { lane } from './scene-brake';
import type { Sketch } from './tasks';
import { dot, head, line, paper, tag, type View } from '../../../sim-core/math-view';
import { archY } from './views';

export function drawSketch(v: View, box: Rect, s: Sketch, images: { bus?: HTMLImageElement; car?: HTMLImageElement }): void {
  if (box.w < 60 || box.h < 40) return;
  const { th } = v;
  const ask = th.series[1]!;
  if (s.kind === 'arch') {
    const h = Math.min(box.h, box.w * 0.72);
    const r = { x: box.x, y: box.y + (box.h - h) / 2, w: box.w, h };
    const { X, Y } = paintArch(v, r, s.w, s.h, images.bus);
    const ink = th.dark ? '#ffffff' : '#1b2430';
    // Breite unten, Höhe in der Mitte
    const y = Y(0) + 9;
    line(v, X(0), y, X(s.w), y, ink, 2);
    head(v, X(0), y, Math.PI, ink, 8);
    head(v, X(s.w), y, 0, ink, 8);
    tag(v, `${s.w} m`, X(s.w / 2), y + 13, r, { size: 13 });
    line(v, X(s.w / 2), Y(0), X(s.w / 2), Y(s.h), ink, 2);
    head(v, X(s.w / 2), Y(s.h), -Math.PI / 2, ink, 8);
    tag(v, `${s.h} m`, X(s.w / 2) + 8, Y(s.h * 0.3), r, { align: 'left', size: 13 });
    if (s.x !== undefined) {
      const top = archY(s.w, s.h, s.x);
      line(v, X(s.x), Y(0), X(s.x), Y(top), ask, 3, [6, 5]);
      dot(v, X(s.x), Y(top), 5, ask);
      tag(v, s.ask, X(s.x) - 8, Y(top * 0.55), r, { align: 'right', size: 15, color: ask });
    } else tag(v, s.ask, r.x + r.w - 8, r.y + 16, r, { align: 'right', size: 15, color: ask });
    return;
  }
  if (s.kind === 'brake') {
    const h = Math.min(box.h, 150);
    const r = { x: box.x, y: box.y + (box.h - h) / 2, w: box.w, h };
    lane(v, r, { title: s.hide === 'v' ? '? km/h' : `${s.v} km/h`, react: 0, brake: s.brake, at: Infinity, far: s.brake * 1.04, cw: Math.min(h * 0.7, box.w * 0.3), car: images.car, ground: 'dry', secret: s.hide === 's', hideReact: true });
    return;
  }
  const p = paper(v, { x: box.x + 2, y: box.y + 2, w: box.w - 4, h: box.h - 4 }, s.x, s.y, { grid: !s.bare, numbers: !s.bare, tick: s.fine ? 1 : undefined, equal: s.fine });
  const colors = [th.series[0]!, th.series[2]!, th.series[3]!];
  if (s.axis !== undefined) {
    const x = p.X(s.axis);
    p.clip(() => line(v, x, p.r.y, x, p.r.y + p.r.h, ask, 2.5, [7, 6]));
    tag(v, 'x = ?', x + 8, p.r.y + 14, p.r, { align: 'left', size: 15, color: ask });
  }
  s.curves.forEach((c, i) => {
    p.curve((x) => c.a * (x - c.d) ** 2 + c.e, colors[i]!, 3);
    if (c.name) tag(v, c.name, p.X(c.d + 1.6), p.Y(c.a * 1.6 ** 2 + c.e) + 20, p.r, { align: 'left', color: colors[i], size: 14 });
  });
  if (s.line) p.ray(0, s.line.t, s.line.m, th.series[4]!, 3);
  for (const q of s.points ?? []) {
    const unknown = q.name.includes('?');
    dot(v, p.X(q.x), p.Y(q.y), 5.5, unknown ? ask : th.text);
    if (q.name) tag(v, q.name, p.X(q.x) + 10, p.Y(q.y) + (p.Y(q.y) > p.r.y + p.r.h * 0.7 || (q.name === 'S' && s.curves[0]!.a < 0) ? -18 : 20), p.r, { align: 'left', size: 15, color: unknown ? ask : undefined });
  }
  if (s.ask) tag(v, s.ask, p.r.x + 8, p.r.y + p.r.h - 14, p.r, { align: 'left', color: withAlpha(ask, 1), size: 15 });
}
