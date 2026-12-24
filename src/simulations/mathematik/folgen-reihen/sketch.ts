/**
 * Bild zur Übungsaufgabe: die gegebenen Glieder als Punkte oder Säulen, eine
 * Figur, ein Ball oder eine Schneeflocke. Ohne die gesuchten Werte.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';
import { kochPoints, type PatternId } from './model';
import { figure } from './scene-discover';

export type Sketch =
  | { type: 'points'; values: number[]; line?: number }
  | { type: 'stairs'; values: number[] }
  | { type: 'pattern'; id: PatternId; n: number }
  | { type: 'bounce' }
  | { type: 'approach' }
  | { type: 'koch'; n: number };

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  panel(v, r);
  text(v, v.say('Skizze', 'Sketch'), r.x + 10, r.y + 17, { size: 12, weight: 600, color: v.th.muted });
  const b: Rect = { x: r.x + 18, y: r.y + 28, w: r.w - 36, h: r.h - 40 };
  const g = v.g;
  const c = v.th.series[0]!;
  if (s.type === 'pattern') {
    // drei Figuren nebeneinander
    const w = b.w / s.n;
    for (let i = 1; i <= s.n; i++) {
      figure(v, { x: b.x + (i - 1) * w + 4, y: b.y, w: w - 8, h: b.h - 16 }, s.id, i);
      text(v, `n = ${i}`, b.x + (i - 0.5) * w, b.y + b.h, { size: 12, align: 'center', color: v.th.muted });
    }
    return;
  }
  if (s.type === 'koch') {
    const R = Math.min(b.w, b.h) / 2 - 2;
    g.save();
    g.beginPath();
    kochPoints(s.n).forEach(([x, y], i) => (i ? g.lineTo(b.x + b.w / 2 + x * R, b.y + b.h / 2 + y * R) : g.moveTo(b.x + b.w / 2 + x * R, b.y + b.h / 2 + y * R)));
    g.closePath();
    g.fillStyle = withAlpha(c, 0.2);
    g.fill();
    g.strokeStyle = c;
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
    return;
  }
  g.save();
  if (s.type === 'bounce') {
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(b.x, b.y + b.h);
    g.lineTo(b.x + b.w, b.y + b.h);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 2.2;
    let x = b.x;
    let h = b.h * 0.92;
    let w = b.w * 0.14;
    g.beginPath();
    g.moveTo(x, b.y + b.h - h);
    g.quadraticCurveTo(x + w, b.y + b.h - h, x + w, b.y + b.h);
    x += w;
    for (let i = 0; i < 6; i++) {
      h *= 0.6;
      w *= 0.8;
      g.quadraticCurveTo(x + w, b.y + b.h - 2 * h, x + 2 * w, b.y + b.h);
      x += 2 * w;
    }
    g.stroke();
    g.beginPath();
    g.arc(b.x + 6, b.y + b.h * 0.08 + 6, 7, 0, Math.PI * 2);
    g.fillStyle = v.th.series[1]!;
    g.fill();
  } else {
    const values = s.type === 'approach' ? [1, 0.62, 0.4, 0.29, 0.22, 0.18, 0.15, 0.13] : s.values;
    const line = s.type === 'points' ? s.line : undefined;
    const lo = Math.min(0, ...values, line ?? 0);
    const hi = Math.max(...values, line ?? 0) || 1;
    const X = (i: number) => b.x + ((i + 0.5) / values.length) * b.w;
    const Y = (y: number) => b.y + b.h - 6 - ((y - lo) / (hi - lo || 1)) * (b.h - 18);
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(b.x, Y(0));
    g.lineTo(b.x + b.w, Y(0));
    g.stroke();
    if (line !== undefined) {
      g.strokeStyle = v.th.series[1]!;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(b.x, Y(line));
      g.lineTo(b.x + b.w, Y(line));
      g.stroke();
      g.setLineDash([]);
    }
    values.forEach((y, i) => {
      if (s.type === 'stairs') {
        const w = Math.min(46, (b.w / values.length) * 0.75);
        g.fillStyle = withAlpha(c, 0.55);
        g.fillRect(X(i) - w / 2, Math.min(Y(y), Y(0)), w, Math.abs(Y(0) - Y(y)));
      } else {
        g.beginPath();
        g.arc(X(i), Y(y), 5, 0, Math.PI * 2);
        g.fillStyle = c;
        g.fill();
      }
    });
  }
  g.restore();
}
