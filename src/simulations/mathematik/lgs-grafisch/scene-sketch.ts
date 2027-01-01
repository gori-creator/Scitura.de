/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe, Gesuchtes als „?“. */
import { withAlpha, type Rect } from '../../../sim-core';
import { road, vehicle, type RideImages } from './scene-meet';
import { euro, fruitRow, type FruitImages } from './scene-shop';
import type { Sketch } from './tasks';
import { dot, head, line, paper, roundBox, tag, type View } from '../../../sim-core/math-view';

export function drawSketch(v: View, box: Rect, s: Sketch, images: FruitImages & RideImages): void {
  if (box.w < 60 || box.h < 40) return;
  const { th, lang } = v;
  const ask = th.series[3]!;
  if (s.kind === 'fruit') {
    const h = Math.min(96, (box.h - 18) / s.rows.length);
    const y0 = box.y + (box.h - h * s.rows.length - 6 * (s.rows.length - 1)) / 2;
    s.rows.forEach((r, i) => fruitRow(v, { x: box.x + 6, y: y0 + i * (h + 6), w: box.w - 12, h }, i === 0 ? 'I' : 'II', r.bag, euro(v, r.cents), images));
    return;
  }
  if (s.kind === 'rect') {
    const w = Math.min(box.w - 110, (box.h - 50) / s.ratio, 320);
    const h = w * s.ratio;
    const r = { x: box.x + (box.w - w) / 2 + 22, y: box.y + (box.h - h) / 2 - 10, w, h };
    roundBox(v, r, withAlpha(th.series[0]!, 0.16), th.series[0]!, 3);
    tag(v, s.a[lang], r.x + w / 2, r.y + h + 16, box, { size: 15 });
    tag(v, s.b[lang], r.x - 8, r.y + h / 2, box, { align: 'right', color: ask, size: 15 });
    return;
  }
  if (s.kind === 'road') {
    const h = Math.min(box.h - 4, 150);
    const r = { x: box.x + 2, y: box.y + (box.h - h) / 2, w: box.w - 4, h };
    const y = road(v, r);
    const bw = Math.min(h * 0.44, box.w * 0.17);
    const a = r.x + r.w * 0.17;
    const b = r.x + r.w * 0.83;
    // Auf dem Weg zum Treffen: gleiche Startpunkte wie in der Aufgabe, Abstand als Pfeil
    const bx = s.toward ? a : b - bw * 0.2;
    const cx = s.toward ? b : a;
    vehicle(v, images.bike, bx, y - 5, bw, th.series[2]!);
    vehicle(v, images.car, cx, y + 4, bw * 1.5, th.series[1]!, s.toward);
    tag(v, `${s.bike} km/h`, bx, y - bw * 0.72 - 10, r, { size: 12.5, color: th.series[2]! });
    tag(v, `${s.car} km/h`, cx, y - bw * 0.72 - 10, r, { size: 12.5, color: th.series[1]! });
    const ly = y + Math.min(20, r.y + r.h - y - 9);
    const x1 = Math.min(bx, cx);
    const x2 = Math.max(bx, cx);
    line(v, x1, ly, x2, ly, th.text, 2);
    head(v, x1, ly, Math.PI, th.text, 9);
    head(v, x2, ly, 0, th.text, 9);
    tag(v, `${s.gap} km`, (x1 + x2) / 2, ly, r, { size: 13 });
    return;
  }
  const p = paper(v, { x: box.x + 2, y: box.y + 2, w: box.w - 4, h: box.h - 4 }, s.x, s.y, { xName: s.xName?.[lang], yName: s.yName?.[lang], equal: s.equal, grid: !s.bare, numbers: !s.bare, tick: s.fine ? 1 : undefined });
  const colors = [th.series[0]!, th.series[1]!];
  s.lines.forEach((l, i) => p.ray(0, l.t, l.m, colors[i]!, 3));
  const used: [number, number][] = [];
  s.lines.forEach((l, i) => {
    if (!l.name) return;
    // Name dort, wo die Gerade den Ausschnitt verlässt und noch kein anderer Name steht
    for (const k of [0.94, 0.06, 0.8, 0.2]) {
      const y = Math.max(s.y[0] + (s.y[1] - s.y[0]) * 0.08, Math.min(s.y[1] - (s.y[1] - s.y[0]) * 0.1, l.m * (p.x[0] + (p.x[1] - p.x[0]) * k) + l.t));
      const x = (y - l.t) / l.m;
      const px = p.X(x);
      const py = p.Y(y);
      if (x < p.x[0] || x > p.x[1] || used.some(([a, b]) => Math.hypot(px - a, py - b) < 44) || (s.ask && px > box.x + box.w - 80 && py > box.y + box.h - 34)) continue;
      used.push([px, py]);
      tag(v, l.name, px, py, p.r, { color: colors[i], size: 15, weight: 800 });
      break;
    }
  });
  if (s.point) {
    dot(v, p.X(s.point.x), p.Y(s.point.y), 6, th.text);
    tag(v, s.point.name, p.X(s.point.x), p.Y(s.point.y) - 18, box, { size: 14 });
  }
  if (s.ask) tag(v, s.ask, box.x + box.w - 6, box.y + box.h - 12, box, { align: 'right', color: ask, size: 15 });
}
