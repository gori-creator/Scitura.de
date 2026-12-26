/** Ansicht „Coulomb’sches Gesetz“: Kraftpfeile, F über r mit aktuellem Punkt und Vergleich. */
import { type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, ball, box, foot, layout, segment, text, title, values, wrap, type Message, type Tv, type View } from './common';
import { coulomb, variantForce, VARIANTS } from './model';

export interface CoulombState {
  q1: number;
  q2: number;
  /** Abstand in cm. */
  r: number;
  hidden: boolean;
}

const force = (s: CoulombState) => coulomb(s.q1 * 1e-6, s.q2 * 1e-6, s.r / 100);

/** Kraft in N mit drei gültigen Ziffern. */
export function newton(t: Pick<Tv, 'fmt'>, F: number, hidden = false): string {
  if (hidden) return '?\u00A0N';
  if (F === 0) return '0\u00A0N';
  const e = Math.floor(Math.log10(Math.abs(F)));
  return `${t.fmt.fixed(Math.abs(F), Math.max(0, 2 - e))}\u00A0N`;
}

export function coulombMessage(t: Tv, s: CoulombState): Message {
  return { text: t.tr(force(s) === 0 ? 'cZero' : 'cWhat'), tone: 'info' };
}

export function coulombSummary(t: Tv, s: CoulombState): string {
  const F = force(s);
  if (s.hidden) return t.tr('Fval', { F: '?', how: '?' });
  return t.tr('Fval', { F: newton(t, F).replace('\u00A0N', ''), how: t.tr(F > 0 ? 'repel' : F < 0 ? 'attr' : 'none') });
}

export function drawCoulomb(v: View, r: Rect, s: CoulombState): void {
  title(v, v.tr('cTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.28 : 0.36, b: 0.3, t: 135 });
  drawScene(v, L.a, s);
  drawChart(v, L.b, s);
  const F = VARIANTS.map((x) => variantForce(s.q1, s.q2, s.r, x));
  const factor = (i: number) => (F[0] ? `  (×\u00A0${v.fmt.num(F[i]! / F[0], 2)})` : '');
  const names = ['cRowNow', 'cRowQ', 'cRowR', 'cRowQQ'];
  values(
    v,
    L.t,
    F.map((x, i) => ({
      label: v.tr(names[i]!),
      value: `${newton(v, x, s.hidden)}${i && !s.hidden ? factor(i) : ''}`,
      strong: i === 0,
      color: [v.th.series[1]!, v.th.series[4]!, v.th.series[2]!, v.th.series[3]!][i],
    })),
  );
  foot(v, L.foot, coulombMessage(v, s), ['drehwaage', 'lackieren', 'kopiertrommel', 'sphere']);
}

function drawScene(v: View, r: Rect, s: CoulombState): void {
  box(v, r);
  const R = (q: number) => 11 + 1.4 * Math.abs(q);
  // maßstäblich, aber die Kugeln überlappen nie
  const gap = Math.max(R(s.q1) + R(s.q2) + 8, (s.r / 50) * (r.w - 124));
  const x1 = r.x + (r.w - gap) / 2;
  const x2 = x1 + gap;
  const cy = r.y + r.h * 0.56;
  const F = force(s);
  // Maßband
  const ry = r.y + 22;
  segment(v, x1, ry, x2, ry, v.th.muted, 1, [4, 3]);
  segment(v, x1, ry - 5, x1, cy - 20, v.th.muted, 1);
  segment(v, x2, ry - 5, x2, cy - 20, v.th.muted, 1);
  text(v, `r = ${v.fmt.num(s.r, 0)} cm`, Math.max(r.x + 45, (x1 + x2) / 2), ry - 7, { size: 12.5, weight: 700, align: 'center' });
  // Pfeile: gleich lang, entgegengesetzt, Länge logarithmisch gestaucht
  // Bei Anziehung dürfen sich die Pfeile nicht kreuzen
  const room = F < 0 ? gap / 2 - 4 : 54;
  const len = F === 0 ? 0 : Math.max(8, Math.min(54, room, 16 + 14 * Math.log10(1 + Math.abs(F) * 30)));
  const dir = Math.sign(F); // +1: Abstoßung
  const ay = cy + Math.max(R(s.q1), R(s.q2)) + 10;
  if (len) {
    arrow(v, x1, ay, x1 - dir * len, ay, v.th.series[2]!, 4);
    arrow(v, x2, ay, x2 + dir * len, ay, v.th.series[2]!, 4);
  }
  ball(v, x1, cy, R(s.q1), s.q1);
  ball(v, x2, cy, R(s.q2), s.q2);
  const lab = (x: number, q: number, name: string) => text(v, `${name} = ${v.fmt.num(q, 1)} µC`, Math.max(r.x + 48, Math.min(r.x + r.w - 48, x)), ay + 20, { size: 12, weight: 700, align: 'center' });
  if (x2 - x1 > 110) {
    lab(x1, s.q1, 'Q₁');
    lab(x2, s.q2, 'Q₂');
  } else {
    lab(x1 - 20, s.q1, 'Q₁');
    lab(x2 + 60, s.q2, 'Q₂');
  }
  const lines = wrap(v, v.tr('cArrows'), r.w - 16, 12);
  lines.forEach((ln, k) => text(v, ln, r.x + 8, r.y + r.h - 7 - (lines.length - 1 - k) * 14, { size: 12, color: v.th.muted }));
}

function drawChart(v: View, r: Rect, s: CoulombState): void {
  const at = (rcm: number, f1 = 1) => Math.abs(coulomb(s.q1 * f1 * 1e-6, s.q2 * 1e-6, rcm / 100));
  const top = Math.max(at(10), at(s.r), 0.01) * 1.15;
  const a = axes(
    v,
    r,
    { min: 0, max: 100, label: v.tr('cAxisR') },
    { min: 0, max: top, label: v.tr('cAxisF'), format: (y) => (s.hidden ? '' : v.fmt.num(y, top < 1 ? 2 : top < 10 ? 1 : 0)) },
    [
      { label: v.tr('cNow'), color: v.th.series[2]! },
      { label: v.tr('cDouble'), color: v.th.series[4]!, dash: true },
    ],
  );
  if (s.hidden || at(10) === 0) return;
  curve(v, a, (x) => at(x), 4, 100, v.th.series[2]!);
  curve(v, a, (x) => at(x, 2), 4, 100, v.th.series[4]!, 2, [6, 4]);
  // aktueller Punkt und doppelter Abstand (ein Viertel)
  const x2 = s.r * 2;
  segment(v, a.X(x2), a.Y(at(x2)), a.X(x2), a.plot.y + a.plot.h, v.th.muted, 1, [3, 3]);
  dot(v, a.X(s.r), a.Y(at(s.r)), v.th.series[1]!, 6);
  dot(v, a.X(x2), a.Y(at(x2)), v.th.series[2]!, 4.5);
  text(v, 'r', a.X(s.r) + 9, Math.max(a.plot.y + 12, a.Y(at(s.r)) - 6), { size: 12, weight: 700 });
  text(v, '2r', a.X(x2) + 7, Math.max(a.plot.y + 12, a.Y(at(x2)) - 8), { size: 12, weight: 700 });
}
