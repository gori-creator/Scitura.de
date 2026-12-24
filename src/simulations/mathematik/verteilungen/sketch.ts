/**
 * Skizzen zu den Aufgaben: zeigen die Situation, nie die Lösung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import type { SketchKind } from './tasks';

/** Skizze so groß wie der freie Platz erlaubt (höchstens 1,8-fach). */
export function drawSketch(v: View, r: Rect, kind: SketchKind): void {
  if (r.h < 46) return;
  const f = Math.max(1, Math.min(1.8, (r.h - 8) / 90, r.w / 220));
  v.g.save();
  v.g.translate(r.x, r.y);
  v.g.scale(f, f);
  sketch(v, { x: 0, y: 0, w: r.w / f, h: r.h / f }, kind);
  v.g.restore();
}

function sketch(v: View, r: Rect, kind: SketchKind): void {
  const g = v.g;
  const c = v.th.series[0]!;
  const h = Math.min(r.h, 90);
  const y = r.y + (r.h - h) / 2;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.6;
  g.fillStyle = withAlpha(c, 0.55);
  const disc = (x: number, yy: number, rad: number, fill = true) => {
    g.beginPath();
    g.arc(x, yy, rad, 0, Math.PI * 2);
    if (fill) g.fill();
    g.stroke();
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  const x0 = r.x + 20;
  const x1 = r.x + r.w - 20;
  const mid = y + h / 2;
  if (kind === 'timeline') {
    line(x0, mid, x1, mid);
    line(x0, mid - 8, x0, mid + 8);
    line(x1, mid - 8, x1, mid + 8);
    [0.08, 0.21, 0.27, 0.52, 0.71, 0.9].forEach((f) => disc(x0 + f * (x1 - x0), mid, 5));
    text(v, v.say('ein Zeitraum', 'one time span'), (x0 + x1) / 2, mid + 26, { size: 12, align: 'center', color: v.th.muted });
  } else if (kind === 'urn') {
    const w = Math.min(150, r.w - 40);
    const bx = r.x + (r.w - w) / 2;
    g.strokeRect(bx, y + 8, w, h - 30);
    for (let i = 0; i < 12; i++) disc(bx + 14 + (i % 6) * ((w - 28) / 5), y + h - 36 - Math.floor(i / 6) * 18, 7, i % 4 === 1);
    text(v, v.say('ziehen ohne Zurücklegen', 'draw without replacing'), r.x + r.w / 2, y + h - 6, { size: 12, align: 'center', color: v.th.muted });
  } else if (kind === 'trials') {
    const n = 6;
    const step = Math.min(34, (x1 - x0) / n);
    const sx = r.x + (r.w - step * n) / 2 + step / 2;
    for (let i = 0; i < n; i++) {
      disc(sx + i * step, mid, 11, false);
      text(v, i < n - 1 ? '?' : '…', sx + i * step, mid + 1, { size: 13, align: 'center', base: 'middle' });
    }
    text(v, v.say('Versuch für Versuch', 'trial by trial'), r.x + r.w / 2, mid + 30, { size: 12, align: 'center', color: v.th.muted });
  } else if (kind === 'curve') {
    line(x0, y + h - 18, x1, y + h - 18);
    line(x0, y + 4, x0, y + h - 18);
    g.strokeStyle = c;
    g.lineWidth = 2.4;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const x = x0 + (i / 60) * (x1 - x0);
      const yy = y + h - 18 - (h - 26) * Math.exp(-i / 16);
      if (i) g.lineTo(x, yy);
      else g.moveTo(x, yy);
    }
    g.stroke();
    text(v, v.say('Wartezeit t', 'waiting time t'), x1, y + h - 3, { size: 12, align: 'right', color: v.th.muted });
  } else {
    const cx = r.x + r.w / 2;
    disc(cx, y + 14, 9);
    [-60, 0, 60].forEach((dx) => {
      line(cx, y + 23, cx + dx, y + h - 24);
      disc(cx + dx, y + h - 16, 9, false);
      text(v, '?', cx + dx, y + h - 15, { size: 12, align: 'center', base: 'middle' });
    });
  }
  g.restore();
}
