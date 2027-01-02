/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe, Gesuchtes als „?“. */
import { withAlpha, type Rect } from '../../../sim-core';
import { paintCube } from './scene-cube';
import { drawSlabs, type PatioImages } from './scene-patio';
import type { Sketch } from './tasks';
import { label, line, roundBox, tag, times, type View } from '../../../sim-core/math-view';

export function drawSketch(v: View, box: Rect, s: Sketch, images: PatioImages & { wood?: HTMLImageElement }): void {
  if (box.w < 60 || box.h < 40) return;
  const { th, lang } = v;
  const ask = th.series[3]!;
  const colors = [th.series[0]!, th.series[3]!, th.series[1]!];
  if (s.kind === 'grid') {
    const h = Math.min((box.h - 8) / 3, 64);
    const w = Math.min((box.w - 12) / 3, h * 1.7);
    const x0 = box.x + (box.w - 3 * w) / 2;
    const y0 = box.y + (box.h - 3 * h) / 2;
    const put = (c: number, r: number, t: string, color: string, fill: number) => {
      const b = { x: x0 + c * w + 2, y: y0 + r * h + 2, w: w - 4, h: h - 4 };
      if (fill) roundBox(v, b, withAlpha(color, fill), withAlpha(color, 0.5), 8);
      label(v, t, b.x + b.w / 2, b.y + b.h / 2, b.w - 6, { size: Math.min(22, h * 0.46), weight: 750, align: 'center', color });
    };
    put(0, 0, lang === 'en' ? '×' : '·', th.muted, 0);
    s.top.forEach((t, i) => put(i + 1, 0, t, th.text, 0.05));
    s.left.forEach((t, i) => put(0, i + 1, t, th.text, 0.05));
    s.cells.forEach((t, i) => put((i % 2) + 1, Math.floor(i / 2) + 1, t, [colors[0]!, ask, ask, colors[2]!][i]!, 0.16));
    return;
  }
  if (s.kind === 'patio') {
    const h = Math.min(box.h, box.w * 0.8);
    drawSlabs(v, { x: box.x, y: box.y + (box.h - h) / 2, w: box.w, h }, s.n, s.k, s.laid, images, s.names);
    return;
  }
  if (s.kind === 'cube') {
    paintCube(v, { x: box.x, y: box.y, w: box.w, h: box.h - 24 }, s.a, s.b, s.open, 35, images.wood);
    tag(v, s.ask, box.x + box.w / 2, box.y + box.h - 12, box, { size: 15, color: ask });
    return;
  }
  if (s.kind === 'tiles') {
    const h = s.p / 2;
    const X = 5.4;
    const u = Math.min((box.h - 8) / (X + h), (box.w - 20) / (X + h), 34);
    const x0 = box.x + (box.w - (X + h) * u) / 2;
    const y0 = box.y + (box.h - (X + h) * u) / 2;
    const put = (x: number, y: number, w: number, hh: number, color: string, t: string) => {
      const b = { x: x0 + x * u + 0.8, y: y0 + y * u + 0.8, w: w * u - 1.6, h: hh * u - 1.6 };
      roundBox(v, b, withAlpha(color, 0.3), color, 3);
      label(v, t, b.x + b.w / 2, b.y + b.h / 2, 60, { size: Math.min(20, Math.max(12, Math.min(w, hh) * u * 0.55)), weight: 700, align: 'center' });
    };
    put(0, 0, X, X, colors[0]!, 'x²');
    for (let i = 0; i < h; i++) {
      put(X + i, 0, 1, X, ask, 'x');
      put(0, X + i, X, 1, ask, 'x');
    }
    const c = { x: x0 + X * u + 2, y: y0 + X * u + 2, w: h * u - 4, h: h * u - 4 };
    roundBox(v, c, withAlpha(colors[2]!, 0.1), colors[2]!, 3);
    label(v, '?', c.x + c.w / 2, c.y + c.h / 2, c.w, { size: Math.min(26, Math.max(14, c.w * 0.5)), weight: 800, align: 'center', color: colors[2] });
    return;
  }
  // Quadrat mit Seite a + b (plus) bzw. a (minus, third)
  const side = Math.min(box.h - 34, box.w - 90, 240);
  const k = s.form === 'plus' ? s.ratio / (1 + s.ratio) : s.ratio;
  const b = side * k;
  const a = side - b;
  const x0 = box.x + (box.w - side) / 2 + 16;
  const y0 = box.y + (box.h - side) / 2 - 10;
  const part = (x: number, y: number, w: number, h: number, color: string, t = '', faint = false) => {
    roundBox(v, { x: x0 + x + 0.8, y: y0 + y + 0.8, w: w - 1.6, h: h - 1.6 }, withAlpha(color, faint ? 0.08 : 0.26), color, 2);
    if (t) label(v, t, x0 + x + w / 2, y0 + y + h / 2, w - 4, { size: Math.min(20, Math.max(12, Math.min(w, h) * 0.45)), weight: 750, align: 'center' });
  };
  const parts = s.parts ?? ['', '', ''];
  const under = (from: number, to: number, t: string) => {
    line(v, x0 + from + 2, y0 + side + 7, x0 + to - 2, y0 + side + 7, th.text, 2);
    tag(v, times(t, lang), x0 + (from + to) / 2, y0 + side + 20, box, { size: 14, color: t === '?' ? ask : undefined });
  };
  const beside = (from: number, to: number, t: string) => {
    line(v, x0 - 7, y0 + from + 2, x0 - 7, y0 + to - 2, th.text, 2);
    tag(v, times(t, lang), x0 - 12, y0 + (from + to) / 2, box, { align: 'right', size: 14, color: t === '?' ? ask : undefined });
  };
  if (s.form === 'plus') {
    part(0, b, a, a, colors[0]!, parts[0]);
    part(a, b, b, a, ask, parts[1]);
    part(0, 0, a, b, ask, parts[1]);
    part(a, 0, b, b, colors[2]!, parts[2]);
    under(0, a, s.a);
    under(a, side, s.b);
    beside(b, side, s.a);
    beside(0, b, s.b);
    return;
  }
  if (s.form === 'minus') {
    // ganze Seite a, zwei Streifen der Breite b fallen weg
    part(0, b, a, a, colors[0]!);
    part(a, b, b, a, ask, '', true);
    part(0, 0, a, b, ask, '', true);
    part(a, 0, b, b, colors[2]!, '', true);
    under(0, side, s.a);
    tag(v, s.b, x0 + side + 12, y0 + b / 2, box, { align: 'left', size: 14, color: s.b === '?' ? ask : undefined });
    return;
  }
  // a² ohne die Ecke b²
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x0 + a, y0);
  g.lineTo(x0 + a, y0 + b);
  g.lineTo(x0 + side, y0 + b);
  g.lineTo(x0 + side, y0 + side);
  g.lineTo(x0, y0 + side);
  g.closePath();
  g.fillStyle = withAlpha(colors[0]!, 0.26);
  g.fill();
  g.strokeStyle = colors[0]!;
  g.lineWidth = 2;
  g.stroke();
  g.setLineDash([5, 4]);
  g.strokeStyle = colors[2]!;
  g.strokeRect(x0 + a, y0, b, b);
  g.restore();
  under(0, side, s.a);
  beside(0, side, s.a);
  tag(v, s.b, x0 + side + 10, y0 + b / 2, box, { align: 'left', size: 14, color: s.b === '?' ? ask : undefined });
}
