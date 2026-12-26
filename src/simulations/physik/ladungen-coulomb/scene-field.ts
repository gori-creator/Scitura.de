/** Ansicht „Feldlinien“: Linien zweier Punktladungen und Feldstärke auf der Verbindungslinie. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve } from './chart';
import { arrow, ball, box, foot, layout, segment, text, title, values, type Message, type Tv, type View } from './common';
import { axisField, FIELD_D, fieldLine, fieldSeeds, neutralPoint, type PointCharge } from './model';

export interface FieldState {
  q1: number;
  q2: number;
  hidden: boolean;
}

export function fieldMessage(t: Tv, _s: FieldState): Message {
  return { text: t.tr('fWhat'), tone: 'info' };
}

export function fieldSummary(t: Tv, s: FieldState): string {
  return t.tr('fVal', { a: t.fmt.num(s.q1, 1), b: t.fmt.num(s.q2, 1), n: fieldSeeds(s.q1, s.q2).length });
}

function zeroText(v: View, s: FieldState): string {
  const x = neutralPoint(s.q1, s.q2);
  if (x === null) return v.tr('fZeroNo');
  return v.tr(x >= 0 && x <= FIELD_D ? 'fBetween' : 'fOutside', { x: v.fmt.num(x, 1) });
}

export function drawField(v: View, r: Rect, s: FieldState): void {
  title(v, v.tr('fTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.4 : 0.5, b: 0.22, t: 120 });
  drawScene(v, L.a, s);
  const E = (x: number) => axisField(s.q1, s.q2, x) / 1000;
  // Skala so, dass die Mitte der Strecke gut sichtbar bleibt
  const top = Math.max(E(4), E(16), 100) * 1.2;
  const a = axes(
    v,
    L.b,
    { min: 0, max: FIELD_D, label: v.tr('fX'), ticks: [0, 5, 10, 15, 20] },
    { min: 0, max: top, label: v.tr('fE'), format: (y) => (s.hidden ? '' : v.fmt.num(y, 0)) },
  );
  if (!s.hidden && (s.q1 || s.q2)) curve(v, a, E, 0.5, FIELD_D - 0.5, v.th.series[2]!);
  values(v, L.t, [
    { label: 'Q₁', value: `${v.fmt.num(s.q1, 1)} µC`, color: s.q1 > 0 ? v.th.series[1]! : s.q1 < 0 ? v.th.series[0]! : v.th.muted },
    { label: 'Q₂', value: `${v.fmt.num(s.q2, 1)} µC`, color: s.q2 > 0 ? v.th.series[1]! : s.q2 < 0 ? v.th.series[0]! : v.th.muted },
    { label: v.tr('fLines'), value: String(fieldSeeds(s.q1, s.q2).length) },
    { label: v.tr('fZero'), value: s.hidden ? '?' : zeroText(v, s), strong: true },
  ]);
  foot(v, L.foot, fieldMessage(v, s), ['elektrofilter', 'lackieren', 'kopiertrommel', 'sphere']);
}

function drawScene(v: View, r: Rect, s: FieldState): void {
  const g = v.g;
  box(v, r);
  const pos: [number, number][] = [
    [r.x + r.w * 0.32, r.y + r.h * 0.5],
    [r.x + r.w * 0.68, r.y + r.h * 0.5],
  ];
  const all: PointCharge[] = [
    { x: pos[0]![0], y: pos[0]![1], q: s.q1 },
    { x: pos[1]![0], y: pos[1]![1], q: s.q2 },
  ];
  const active = all.filter((c) => c.q !== 0);
  const area = { x0: r.x + 2, y0: r.y + 2, x1: r.x + r.w - 2, y1: r.y + r.h - 2 };
  g.save();
  g.beginPath();
  g.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  g.clip();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.4;
  for (const sd of fieldSeeds(s.q1, s.q2)) {
    const c = all[sd.c]!;
    const pts = fieldLine(c.x + Math.cos(sd.angle) * 14, c.y + Math.sin(sd.angle) * 14, active, sd.dir, 4, 700, area, 12);
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    // Pfeil zur Mitte der Linie, immer in Feldrichtung
    const m = Math.floor(pts.length / 2);
    if (pts.length > 8) {
      const [ax, ay] = pts[m - 1]!;
      const [bx, by] = pts[m]!;
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const ux = ((bx - ax) / len) * sd.dir;
      const uy = ((by - ay) / len) * sd.dir;
      arrow(v, bx - ux * 5, by - uy * 5, bx + ux * 5, by + uy * 5, withAlpha(v.th.text, 0.75), 1.2);
    }
  }
  g.restore();
  // Nullstelle des Feldes (wenn im Bild)
  const nz = neutralPoint(s.q1, s.q2);
  if (nz !== null && !s.hidden) {
    const x = pos[0]![0] + (nz / FIELD_D) * (pos[1]![0] - pos[0]![0]);
    if (x > r.x + 8 && x < r.x + r.w - 8) {
      segment(v, x - 5, pos[0]![1] - 5, x + 5, pos[0]![1] + 5, v.th.series[3]!, 2.5);
      segment(v, x - 5, pos[0]![1] + 5, x + 5, pos[0]![1] - 5, v.th.series[3]!, 2.5);
      text(v, 'E = 0', x, pos[0]![1] - 12, { size: 12, weight: 700, color: v.th.series[3]!, align: 'center' });
    }
  }
  all.forEach((c, i) => {
    ball(v, c.x, c.y, 13, c.q);
    text(v, `Q${i ? '₂' : '₁'}`, c.x, c.y + 28, { size: 12, weight: 700, align: 'center' });
  });
}
