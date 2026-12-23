/** Ansicht „Drehstuhl“: Hanteln heranziehen, L bleibt, die Energie wächst durch Arbeit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { balance, chairInertia, holdForce, J_BODY, omegaIfEnergyKept, omegaOf, pirouette, rpsOf, type Spin } from './model';
import { fixed, forceColor, layout, linColor, num, q, rotColor, text, title, values, type Message, type Row, type Tv, type View } from './common';
import { area, axes, bars, curve, dot, niceCeil, segment, ticks, turnArrow } from './graph';
import { foot, type ImageKey } from './tiles';

export interface SpinState {
  /** Masse je Hantel. */
  mass: number;
  r1: number;
  r2: number;
  /** Wie weit die Arme von r1 nach r2 bewegt sind (0 … 1). */
  part: number;
  /** Drehzahl am Anfang in Umdrehungen je Sekunde. */
  n1: number;
  graph: 'omega' | 'force';
  /** Falsche Vorstellung „E bleibt gleich“ zum Vergleich zeigen. */
  wrong: boolean;
  angle: number;
  hidden: boolean;
}

export const SPIN_PHOTOS: ImageKey[] = ['stuhl', 'hantel', 'laeuferin', 'springer'];

export const spinRadius = (s: SpinState): number => s.r1 + (s.r2 - s.r1) * s.part;
export const spinValues = (s: SpinState): Spin => pirouette(s.mass, s.r1, spinRadius(s), omegaOf(s.n1));

export function spinMessage(t: Tv, s: SpinState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const w = spinValues(s);
  if (s.wrong) return { text: t.tr('spinWrong'), tone: 'no' };
  if (s.mass === 0) return { text: t.tr('spinNoMass'), tone: 'info' };
  const r = spinRadius(s);
  if (Math.abs(r - s.r1) < 1e-9) return { text: t.tr('spinStart'), tone: 'info' };
  return { text: t.tr(w.work > 0 ? 'spinIn' : 'spinOut'), tone: 'ok' };
}

export function spinRows(t: Tv, s: SpinState): Row[] {
  const w = spinValues(s);
  const h = s.hidden;
  const bal = balance(w.e1, w.e2);
  const e = (x: number) => `${h ? '?' : fixed(t, x, bal.decimals)}\u00A0J`;
  const rows: Row[] = [
    { label: t.tr('rowJ1'), value: q(t, w.j1, 'kg·m²', h) },
    { label: t.tr('rowJ2'), value: q(t, w.j2, 'kg·m²', h) },
    { label: t.tr('rowN1'), value: q(t, s.n1, '1/s') },
    { label: t.tr('rowN2'), value: q(t, rpsOf(w.w2), '1/s', h), strong: true },
    { label: t.tr('rowL'), value: q(t, w.L, 'kg·m²/s', h) },
    { label: t.tr('rowE1'), value: e(bal.start) },
    { label: t.tr('rowWorkArms'), value: e(bal.change) },
    { label: t.tr('rowE2'), value: e(bal.end), strong: true },
  ];
  if (s.wrong) {
    const ww = omegaIfEnergyKept(w.j1, w.w1, w.j2);
    rows.splice(5, 0, { label: t.tr('rowLwrong'), value: q(t, w.j2 * ww, 'kg·m²/s', h), strong: true });
  }
  return rows;
}

function scene(v: View, r: Rect, s: SpinState): void {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 3;
  const R = Math.max(34, Math.min(r.w / 2 - 20, r.h / 2 - 8));
  const scale = R / 0.95;
  const radius = spinRadius(s);
  // Gestrichelter Kreis: Abstand der Hanteln am Anfang
  g.save();
  g.setLineDash([4, 4]);
  g.strokeStyle = withAlpha(linColor(v), 0.6);
  g.beginPath();
  g.arc(cx, cy, s.r1 * scale, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  g.save();
  g.translate(cx, cy);
  g.rotate(-(s.hidden ? 0 : s.angle));
  // Sitz mit Lehne
  g.fillStyle = withAlpha(th.text, 0.16);
  roundRect(g, -0.24 * scale, -0.24 * scale, 0.48 * scale, 0.48 * scale, 8);
  g.fill();
  g.fillStyle = withAlpha(th.text, 0.35);
  roundRect(g, -0.24 * scale, 0.22 * scale, 0.48 * scale, 0.07 * scale, 4);
  g.fill();
  // Arme und Hanteln
  g.lineCap = 'round';
  g.strokeStyle = withAlpha(linColor(v), 0.9);
  g.lineWidth = Math.max(5, 0.08 * scale);
  g.beginPath();
  g.moveTo(-0.18 * scale, 0);
  g.lineTo(-radius * scale, 0);
  g.moveTo(0.18 * scale, 0);
  g.lineTo(radius * scale, 0);
  g.stroke();
  // Rumpf und Kopf von oben
  g.fillStyle = linColor(v);
  g.beginPath();
  g.ellipse(0, 0, 0.22 * scale, 0.13 * scale, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = th.bg;
  g.beginPath();
  g.arc(0, -0.015 * scale, 0.085 * scale, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.stroke();
  if (s.mass > 0)
    for (const x of [-radius, radius]) {
      const wd = Math.max(7, (0.05 + s.mass * 0.012) * scale);
      g.fillStyle = rotColor(v);
      roundRect(g, x * scale - wd / 2, -wd * 1.1, wd, wd * 2.2, 3);
      g.fill();
    }
  g.restore();
  turnArrow(v, cx, cy, R + 4, 1, rotColor(v));
  text(v, v.tr('topView'), r.x, r.y + 12, { size: 12, color: th.muted });
  text(v, `r = ${v.fmt.num(radius)} m`, r.x + r.w, r.y + r.h - 2, { size: 12, color: rotColor(v), weight: 700, align: 'right' });
}

function graph(v: View, r: Rect, s: SpinState): void {
  const w = spinValues(s);
  const n1 = omegaOf(s.n1);
  const radius = spinRadius(s);
  const lo = 0.1;
  const L = w.L;
  const h = Math.round(r.h * 0.56);
  const top: Rect = { x: r.x, y: r.y, w: r.w, h };
  const xTicks = [0.1, 0.3, 0.5, 0.7, 0.9];
  const fmt = (x: number) => v.fmt.num(x);
  if (s.graph === 'omega') {
    const f = (x: number) => rpsOf(L / chairInertia(s.mass, x));
    const fw = (x: number) => rpsOf(omegaIfEnergyKept(w.j1, n1, chairInertia(s.mass, x)));
    const yMax = niceCeil(Math.max(f(lo), s.wrong ? fw(lo) : 0));
    const a = axes(v, top, { xMin: 0.1, xMax: 0.9, yMin: 0, yMax, xTicks, yTicks: s.hidden ? [0] : ticks(yMax), xLabel: v.tr('axisR'), yLabel: v.tr('axisN'), format: fmt });
    if (!s.hidden) {
      curve(v, a, f, 0.1, 0.9, linColor(v));
      if (s.wrong) {
        curve(v, a, fw, 0.1, 0.9, forceColor(v), 2, [5, 4]);
        dot(v, a.X(radius), a.Y(fw(radius)), forceColor(v), 4);
      }
      dot(v, a.X(radius), a.Y(f(radius)), linColor(v));
    }
  } else {
    const f = (x: number) => 2 * holdForce(s.mass, L, x);
    const lw = (x: number) => 2 * s.mass * omegaIfEnergyKept(w.j1, n1, chairInertia(s.mass, x)) ** 2 * x;
    let peak = 0;
    for (let x = 0.1; x <= 0.901; x += 0.02) peak = Math.max(peak, f(x), s.wrong ? lw(x) : 0);
    const yMax = niceCeil(peak);
    const a = axes(v, top, { xMin: 0.1, xMax: 0.9, yMin: 0, yMax, xTicks, yTicks: s.hidden ? [0] : ticks(yMax), xLabel: v.tr('axisR'), yLabel: v.tr('axisF'), format: fmt });
    if (!s.hidden) {
      const lowest = Math.min(radius, s.r1);
      const highest = Math.max(radius, s.r1);
      area(v, a, f, lowest, highest, forceColor(v));
      curve(v, a, f, 0.1, 0.9, forceColor(v));
      if (s.wrong) curve(v, a, lw, 0.1, 0.9, rotColor(v), 2, [5, 4]);
      segment(v, a.X(s.r1), a.Y(0), a.X(s.r1), a.Y(f(s.r1)), v.th.muted, 1, [3, 3]);
      dot(v, a.X(radius), a.Y(f(radius)), forceColor(v));
    }
  }
  const bal = balance(w.e1, w.e2);
  const lower: Rect = { x: r.x, y: r.y + h + 4, w: r.w, h: r.h - h - 4 };
  const half = (lower.w - 14) / 2;
  const lv = s.hidden ? 0 : w.L;
  const lList = [
    { label: v.tr('before'), value: lv, text: s.hidden ? '?' : num(v, w.L), color: linColor(v) },
    { label: v.tr('now'), value: lv, text: s.hidden ? '?' : num(v, w.L), color: rotColor(v) },
  ];
  const eList = [
    { label: v.tr('before'), value: s.hidden ? 0 : bal.start, text: s.hidden ? '?' : fixed(v, bal.start, bal.decimals), color: linColor(v) },
    { label: v.tr('now'), value: s.hidden ? 0 : bal.end, text: s.hidden ? '?' : fixed(v, bal.end, bal.decimals), color: rotColor(v) },
  ];
  if (s.wrong && !s.hidden) {
    const lf = w.j2 * omegaIfEnergyKept(w.j1, w.w1, w.j2);
    lList.push({ label: v.tr('wrongShort'), value: lf, text: num(v, lf), color: forceColor(v) });
    eList.push({ label: v.tr('wrongShort'), value: bal.start, text: fixed(v, bal.start, bal.decimals), color: forceColor(v) });
  }
  bars(v, { x: lower.x, y: lower.y, w: half, h: lower.h }, v.tr('barsL'), lList);
  bars(v, { x: lower.x + half + 14, y: lower.y, w: half, h: lower.h }, v.tr('barsE'), eList);
}

export function drawSpin(v: View, r: Rect, s: SpinState): void {
  title(v, v.tr('spinTitle', { j: v.fmt.num(J_BODY) }), r.w);
  const l = layout(v, r, 0, { a: 0.21, b: 0.33, t: 0.23, wide: 0.52, body: 0.7 });
  scene(v, l.a, s);
  graph(v, l.b, s);
  values(v, l.t, spinRows(v, s));
  foot(v, l.foot, spinMessage(v, s), SPIN_PHOTOS);
}
