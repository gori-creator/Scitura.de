/** Bild zur Übungsaufgabe: ein Körper, ein Netz oder Vielecke um eine Ecke. Ohne die Lösung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';
import { solid } from './model';
import { catalog, layout } from './nets';
import { dotAt, drawSolid, fixedProjector, radiusOf } from './render';
import { fan } from './scene-vertex';
import type { Sketch } from './tasks';

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  panel(v, r);
  const label = s.type === 'solid' && s.label ? s.label[v.lang] : v.say('Skizze', 'Sketch');
  text(v, label, r.x + 10, r.y + 17, { size: 12, weight: 600, color: v.th.muted });
  const b: Rect = { x: r.x + 8, y: r.y + 26, w: r.w - 16, h: r.h - 34 };
  const g = v.g;
  if (s.type === 'solid') {
    const p = solid(s.id, s.n);
    drawSolid(g, fixedProjector(b, radiusOf(p) * (s.id === 'rahmen' ? 0.95 : 1.04), 24, 24), p, v.th, { color: v.th.series[0]!, alpha: 0.28, dots: true });
    return;
  }
  if (s.type === 'angle') {
    const polys = fan({ p: s.p, q: s.q, t: 0 });
    const pts = polys.flat();
    const lo = [0, 1].map((k) => Math.min(...pts.map((q) => q[k]!)));
    const hi = [0, 1].map((k) => Math.max(...pts.map((q) => q[k]!)));
    const k = Math.min(b.w / (hi[0]! - lo[0]!), b.h / (hi[1]! - lo[1]!)) * 0.94;
    const X = (x: number) => b.x + b.w / 2 + (x - (lo[0]! + hi[0]!) / 2) * k;
    const Y = (y: number) => b.y + b.h / 2 - (y - (lo[1]! + hi[1]!) / 2) * k;
    polys.forEach((poly, i) => {
      g.save();
      g.beginPath();
      poly.forEach((q, j) => (j ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))));
      g.closePath();
      g.fillStyle = withAlpha(v.th.series[i % 2 ? 2 : 0]!, 0.3);
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    });
    dotAt(g, X(0), Y(0), 5.5, v.th.series[1]!);
    return;
  }
  // Netz flach
  const cat = catalog(s.id);
  const net = cat.nets[s.nr - 1]!;
  const polys = layout(net);
  const pts = polys.flat();
  const lo = [0, 1].map((k) => Math.min(...pts.map((q) => q[k]!)));
  const hi = [0, 1].map((k) => Math.max(...pts.map((q) => q[k]!)));
  const k = Math.min(b.w / (hi[0]! - lo[0]!), b.h / (hi[1]! - lo[1]!)) * 0.95;
  const X = (x: number) => b.x + b.w / 2 + (x - (lo[0]! + hi[0]!) / 2) * k;
  const Y = (y: number) => b.y + b.h / 2 - (y - (lo[1]! + hi[1]!) / 2) * k;
  polys.forEach((poly) => {
    g.save();
    g.beginPath();
    poly.forEach((q, j) => (j ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))));
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.8;
    g.stroke();
    g.restore();
  });
}
