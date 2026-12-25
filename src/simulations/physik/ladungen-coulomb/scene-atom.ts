/** Ansicht „Im Atom“: elektrische Kraft und Gravitation zwischen Elektron und Proton. */
import { type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, ball, box, foot, layout, power, sci, segment, text, title, values, wrap, type Message, type Tv, type View } from './common';
import { atomElectric, atomGravity, electricToGravity } from './model';

export interface AtomState {
  /** Abstand in pm. */
  r: number;
  hidden: boolean;
}

export function atomMessage(t: Tv, _s: AtomState): Message {
  return { text: t.tr('atWhat'), tone: 'info' };
}

export function atomSummary(t: Tv, s: AtomState): string {
  const q = (x: number) => (s.hidden ? '?' : sci(t, x, 2));
  return t.tr('atVal', { a: q(atomElectric(s.r)), b: q(atomGravity(s.r)), c: q(electricToGravity()) });
}

export function drawAtom(v: View, r: Rect, s: AtomState): void {
  title(v, v.tr('atTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.3 : 0.38, b: 0.3, t: 110 });
  drawScene(v, L.a, s);
  const a = axes(
    v,
    L.b,
    { min: 20, max: 200, label: v.tr('atAxis'), ticks: [20, 50, 100, 150, 200] },
    { min: -50, max: -6, label: v.tr('atChart'), ticks: [-47, -37, -27, -17, -7], format: (y) => power(y) },
    [
      { label: v.tr('atEl'), color: v.th.series[2]! },
      { label: v.tr('atGr'), color: v.th.series[4]!, dash: true },
    ],
  );
  curve(v, a, (x) => Math.log10(atomElectric(x)), 20, 200, v.th.series[2]!);
  curve(v, a, (x) => Math.log10(atomGravity(x)), 20, 200, v.th.series[4]!, 2.4, [6, 4]);
  if (!s.hidden) {
    dot(v, a.X(s.r), a.Y(Math.log10(atomElectric(s.r))), v.th.series[1]!);
    dot(v, a.X(s.r), a.Y(Math.log10(atomGravity(s.r))), v.th.series[1]!);
    segment(v, a.X(s.r), a.plot.y, a.X(s.r), a.plot.y + a.plot.h, v.th.muted, 1, [3, 3]);
  }
  const q = (x: number) => (s.hidden ? '?' : sci(v, x, 2));
  values(v, L.t, [
    { label: `F_el (${v.tr('atEl')})`, value: `${q(atomElectric(s.r))} N`, color: v.th.series[2]! },
    { label: `F_G (${v.tr('atGr')})`, value: `${q(atomGravity(s.r))} N`, color: v.th.series[4]! },
    { label: v.tr('atRatio'), value: q(electricToGravity()), strong: true },
  ]);
  foot(v, L.foot, atomMessage(v, s), ['stecknadel', 'stadion']);
}

function drawScene(v: View, r: Rect, s: AtomState): void {
  const g = v.g;
  box(v, r);
  const cx = r.x + r.w * 0.3;
  const cy = r.y + r.h * 0.42;
  const ppm = Math.min((r.w * 0.6) / 200, (r.h * 0.42) / 100);
  const R = Math.max(26, s.r * ppm);
  const ex = cx + Math.min(R, r.w * 0.65);
  g.save();
  g.strokeStyle = v.th.muted;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  g.clip();
  g.beginPath();
  g.arc(cx, cy, ex - cx, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  // gleich große, entgegengesetzte Kräfte auf beide Teilchen
  const L = Math.max(14, Math.min(44, (ex - cx) * 0.35));
  arrow(v, cx, cy - 22, cx + L, cy - 22, v.th.series[2]!, 4);
  arrow(v, ex, cy - 22, ex - L, cy - 22, v.th.series[2]!, 4);
  ball(v, cx, cy, 15, 1);
  ball(v, ex, cy, 9, -1);
  text(v, v.tr('proton'), cx, cy + 32, { size: 12.5, weight: 700, align: 'center' });
  text(v, v.tr('electron'), ex, cy + 26, { size: 12.5, weight: 700, align: 'center' });
  text(v, `r = ${v.fmt.num(s.r, 0)} pm`, r.x + 10, r.y + 20, { size: 13, weight: 700 });
  const lines = wrap(v, v.tr('atModel'), r.w - 16, 12);
  lines.forEach((ln, k) => text(v, ln, r.x + 8, r.y + r.h - 8 - (lines.length - 1 - k) * 15, { size: 12, color: v.th.muted }));
}
