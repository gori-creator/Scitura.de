/** Skizzen zu den Aufgaben: Höhenlinienkarte, Wertetafel, Steigungsdreieck, drei Grundformen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { arrowPx, dot, drawMap } from './map';
import type { Box2, Fn2, Pt } from './model';
import { drawGraph } from './plot2d';

export type Sketch =
  | { type: 'map'; f: Fn2; point: Pt | null; numbers?: boolean; box?: number; gradient?: Pt; direction?: readonly [number, number]; target?: Pt; cut?: 'x' | 'y' }
  | { type: 'cut'; f: Fn2; point: Pt; dir: 'x' | 'y' }
  | { type: 'grid'; f: Fn2 }
  | { type: 'slope'; dh: number; ds: number }
  | { type: 'shapes' }
  | { type: 'line'; f: Fn2; s: number; mark?: Pt };

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (s.type === 'map') {
    const b = s.box ?? 2;
    const box: Box2 = { x0: -b, x1: b, y0: -b, y1: b };
    const map = drawMap(v, r, { f: s.f, box, step: stepFor(s.f, box), numbers: s.numbers ?? false, avoid: s.point ? [s.point] : [] });
    if (!s.point) return;
    const P = map.px(s.point);
    if (s.cut) {
      const g = v.g;
      g.save();
      g.strokeStyle = v.th.series[3]!;
      g.lineWidth = 3;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(...map.px(s.cut === 'x' ? [box.x0, s.point[1]] : [s.point[0], box.y0]));
      g.lineTo(...map.px(s.cut === 'x' ? [box.x1, s.point[1]] : [s.point[0], box.y1]));
      g.stroke();
      g.restore();
    }
    const tip = (w: readonly [number, number], len: number): Pt => {
      const n = Math.hypot(w[0], w[1]) || 1;
      return map.px([s.point![0] + (w[0] / n) * len, s.point![1] + (w[1] / n) * len]);
    };
    if (s.direction) arrowPx(v, P, tip(s.direction, b * 0.35), v.th.series[4]!, 3.5);
    if (s.gradient) arrowPx(v, P, tip(s.gradient, b * 0.45), v.th.series[1]!, 3.5);
    if (s.target) dot(v, map.px(s.target), v.th.series[4]!, 4.5);
    dot(v, P, v.th.text, 5.5);
    if (s.point[0] !== 0 || s.point[1] !== 0) {
      // Beschriftung mit Untergrund, damit sie auf keiner Linie liegt; am linken Rand rechts vom Punkt
      const lx = P[0] - map.plot.x < 30 ? P[0] + 14 : P[0] - 13;
      const ly = P[1] - map.plot.y < 24 ? P[1] + 14 : P[1] - 12;
      v.g.fillStyle = v.th.bg;
      v.g.fillRect(lx - 8, ly - 9, 16, 18);
      text(v, 'P', lx, ly, { size: 14, weight: 800, align: 'center', base: 'middle' });
    }
    return;
  }
  if (s.type === 'cut') {
    const [x, y] = s.point;
    const t0 = s.dir === 'x' ? x : y;
    const f = (u: number) => (s.dir === 'x' ? s.f(u, y) : s.f(x, u));
    const d = 1e-4;
    const m = (f(t0 + d) - f(t0 - d)) / (2 * d);
    drawGraph(v, r, {
      title: v.say('Schnittkurve mit Tangente in P', 'Section curve with tangent at P'),
      x: [t0 - 2, t0 + 2],
      curves: [
        { f, color: v.th.series[3]! },
        { f: (u) => f(t0) + m * (u - t0), color: v.th.text, dash: true },
      ],
      points: [{ p: [t0, f(t0)], color: v.th.series[1]! }],
      names: [s.dir, 'z'],
    });
    return;
  }
  if (s.type === 'grid') {
    const g = v.g;
    const size = Math.min(r.w - 40, r.h - 36);
    const cell = size / 5;
    const x0 = r.x + (r.w - size) / 2 + 8;
    const y0 = r.y + (r.h - size) / 2 - 6;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        const val = s.f(i - 2, 2 - j);
        g.fillStyle = withAlpha(val >= 0 ? v.th.series[0]! : v.th.series[1]!, Math.min(0.45, 0.06 + Math.abs(val) / 60));
        g.fillRect(x0 + i * cell + 1, y0 + j * cell + 1, cell - 2, cell - 2);
        text(v, v.fmt.num(val, 1), x0 + i * cell + cell / 2, y0 + j * cell + cell / 2, { size: 12.5, align: 'center', base: 'middle' });
      }
    for (let i = 0; i < 5; i++) {
      text(v, v.fmt.num(i - 2, 0), x0 + i * cell + cell / 2, y0 + size + 13, { size: 12, color: v.th.muted, align: 'center' });
      text(v, v.fmt.num(2 - i, 0), x0 - 6, y0 + i * cell + cell / 2, { size: 12, color: v.th.muted, align: 'right', base: 'middle' });
    }
    text(v, 'x', x0 + size + 10, y0 + size + 13, { size: 13, weight: 700, align: 'center' });
    text(v, 'y', x0 - 8, y0 - 5, { size: 13, weight: 700, align: 'right' });
    return;
  }
  if (s.type === 'slope') {
    const g = v.g;
    const w = Math.min(r.w - 80, (r.h - 50) * 2.4, 420);
    const h = w * 0.36;
    const x = r.x + (r.w - w) / 2 - 20;
    const y = r.y + (r.h + h) / 2 - 6;
    g.save();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    g.lineTo(x + w, y - h);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[2]!, 0.28);
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    text(v, `${v.fmt.num(s.ds, 0)} m`, x + w / 2, y + 17, { size: 14, weight: 700, align: 'center' });
    text(v, `${v.fmt.num(s.dh, 0)} m`, x + w + 8, y - h / 2, { size: 14, weight: 700, base: 'middle' });
    text(v, v.say('nicht maßstäblich', 'not to scale'), x, y - h - 4, { size: 12, color: v.th.muted });
    return;
  }
  if (s.type === 'line') {
    const box: Box2 = { x0: 0, x1: s.s, y0: 0, y1: s.s };
    const map = drawMap(v, r, { f: s.f, box, step: stepFor(s.f, box), numbers: false, mark: s.mark ? s.f(...s.mark) : undefined });
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(...map.px([0, s.s]));
    g.lineTo(...map.px([s.s, 0]));
    g.stroke();
    g.restore();
    if (s.mark) dot(v, map.px(s.mark), v.th.text, 6);
    return;
  }
  // drei Grundformen als Höhenlinienbilder
  const names = [v.say('Mulde', 'hollow'), v.say('Kuppe', 'peak'), v.say('Sattel', 'saddle')];
  const w = (r.w - 16) / 3;
  const h = Math.min(r.h - 22, w * 1.05);
  names.forEach((name, i) => {
    const box: Rect = { x: r.x + i * (w + 8), y: r.y + (r.h - h - 20) / 2, w, h };
    const g = v.g;
    const cx = box.x + w / 2;
    const cy = box.y + h / 2;
    const k = Math.min(w, h) / 2 - 6;
    for (let z = 1; z <= 3; z++) {
      g.save();
      g.strokeStyle = v.th.series[i === 0 ? 0 : i === 1 ? 1 : 4]!;
      g.lineWidth = 2;
      g.beginPath();
      if (i < 2) g.arc(cx, cy, (k * z) / 3, 0, Math.PI * 2);
      else
        for (const sign of [-1, 1]) {
          for (let t = 0; t <= 20; t++) {
            const u = -1 + t / 10;
            const q = sign * Math.sqrt(z / 4 + u * u * 0.9);
            const p: Pt = [cx + (Math.abs(q) > 1.4 ? Math.sign(q) * 1.4 : q) * k * 0.7, cy + u * k * 0.8];
            if (t) g.lineTo(p[0], p[1]);
            else g.moveTo(p[0], p[1]);
          }
        }
      g.stroke();
      g.restore();
    }
    text(v, name, cx, box.y + h + 15, { size: 12.5, align: 'center' });
  });
}

function stepFor(f: Fn2, box: Box2): number {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i <= 10; i++)
    for (let j = 0; j <= 10; j++) {
      const z = f(box.x0 + ((box.x1 - box.x0) * i) / 10, box.y0 + ((box.y1 - box.y0) * j) / 10);
      lo = Math.min(lo, z);
      hi = Math.max(hi, z);
    }
  return Math.max(0.25, (hi - lo) / 9);
}
