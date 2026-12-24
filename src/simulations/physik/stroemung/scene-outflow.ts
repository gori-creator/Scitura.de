/** Ansicht „Ausfluss“: Torricelli, Wurfweite und Leerlaufen eines Behälters. */
import { withAlpha, type Rect } from '../../../sim-core';
import { forceColor, layout, num, pressColor, q, text, title, values, warnColor, waterColor, type Message, type Row, type Tv, type View } from './common';
import { dotAt } from './draw';
import { arrow, axes, curve, dot, niceCeil, segment, ticks } from './graph';
import { emptyTime, fallTime, headAt, outflow, PHI, range, torricelli } from './model';
import { foot, type ImageKey } from './tiles';

/** Durchmesser des zylindrischen Behälters in m. */
export const TANK_D = 0.3;

export interface OutflowState {
  /** Wasserspiegel über dem Boden in m. */
  top: number;
  /** Höhe des Lochs in Prozent des Wasserstands (5 … 95). */
  hole: number;
  /** Lochdurchmesser in mm. */
  dl: number;
  real: boolean;
  /** Drei Löcher zum Vergleich. */
  three: boolean;
  /** Nachfüllen: Spiegel bleibt gleich. */
  refill: boolean;
  time: number;
  hidden: boolean;
}

export const OUTFLOW_PHOTOS: ImageKey[] = ['lochflasche', 'turm', 'tank', 'glas'];

export const holeHeight = (s: OutflowState): number => (s.top * s.hole) / 100;

export function outflowValues(s: OutflowState) {
  const y = holeHeight(s);
  const h0 = s.top - y;
  const h = s.refill ? h0 : headAt(s.time, h0, TANK_D, s.dl / 1000);
  const v = torricelli(h) * (s.real ? PHI : 1);
  return {
    y,
    h,
    v,
    fall: fallTime(y),
    w: range(y + h, y, s.real),
    q: outflow(s.dl / 1000, h),
    empty: emptyTime(h0, TANK_D, s.dl / 1000),
  };
}

export function outflowMessage(t: Tv, s: OutflowState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.three) return { text: t.tr('outThree'), tone: 'ok' };
  if (!s.refill) return { text: t.tr('outDrain'), tone: 'info' };
  if (s.real) return { text: t.tr('outReal'), tone: 'info' };
  return { text: t.tr(Math.abs(s.hole - 50) < 0.5 ? 'outMax' : 'outIdeal'), tone: 'ok' };
}

export function outflowRows(t: Tv, s: OutflowState): Row[] {
  const w = outflowValues(s);
  const h = s.hidden;
  return [
    { label: t.tr('rowHead'), value: q(t, w.h, 'm', false) },
    { label: t.tr('rowHoleY'), value: q(t, w.y, 'm') },
    { label: t.tr('rowVout'), value: q(t, w.v, 'm/s', h), strong: true },
    { label: t.tr('rowFall'), value: q(t, w.fall, 's', h) },
    { label: t.tr('rowRange'), value: q(t, w.w, 'm', h), strong: true },
    { label: t.tr('rowQhole'), value: q(t, w.q * 1000, 'L/s', h) },
    { label: t.tr('rowEmpty'), value: q(t, w.empty, 's', h) },
  ];
}

/** Behälter mit Löchern und Wasserstrahlen; Maßstab gleich in beide Richtungen. */
function scene(v: View, r: Rect, s: OutflowState): void {
  const g = v.g;
  const th = v.th;
  const water = waterColor(v);
  const floor = r.y + r.h - 18;
  const tankW = Math.min(52, r.w * 0.16);
  const left = r.x + 6;
  const scale = Math.min((floor - r.y - 16) / 2, (r.w - tankW - 30) / 2.05);
  const X = (m: number) => left + tankW + m * scale;
  const Y = (m: number) => floor - m * scale;
  const w = outflowValues(s);
  const level = w.y + w.h;
  g.save();
  g.fillStyle = withAlpha(water, 0.35);
  g.fillRect(left, Y(level), tankW, level * scale);
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(left, Y(2));
  g.lineTo(left, floor);
  g.lineTo(left + tankW, floor);
  g.lineTo(left + tankW, Y(2));
  g.stroke();
  g.restore();
  segment(v, left, floor, r.x + r.w, floor, th.text, 1.5);
  const holes = s.three ? [s.top * 0.2, s.top * 0.5, s.top * 0.8] : [w.y];
  const cols = [pressColor(v), warnColor(v), forceColor(v)];
  holes.forEach((y, i) => {
    const h = level - y;
    const col = s.three ? cols[i]! : water;
    if (h > 0 && !s.hidden) {
      const vv = torricelli(h) * (s.real ? PHI : 1);
      const tf = fallTime(y);
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 2.5;
      g.beginPath();
      for (let k = 0; k <= 40; k++) {
        const t = (tf * k) / 40;
        const px = X(vv * t);
        const py = Y(y - 4.905 * t * t);
        if (k) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
      g.restore();
      for (let k = 0; k < 6; k++) {
        const t = ((s.time * 0.9 + k / 6) % 1) * tf;
        dotAt(v, X(vv * t), Y(y - 4.905 * t * t), 2.6, col);
      }
      // Auftreffpunkt
      segment(v, X(vv * tf), floor - 5, X(vv * tf), floor + 5, col, 3);
    }
    dotAt(v, left + tankW, Y(y), 3.5, th.text);
    if (s.three) text(v, `${v.fmt.num(Math.round(y * 100) / 100)} m`, left + tankW - 4, Y(y) + 4, { size: 12, align: 'right', color: th.text });
  });
  if (!s.three) {
    if (!s.hidden && w.v > 0) arrow(v, X(0) + 4, Y(w.y), X(0) + 4 + Math.min(70, w.v * 10), Y(w.y), forceColor(v), 3);
    text(v, 'h', left + tankW / 2, Y((level + w.y) / 2) + 4, { size: 14, weight: 700, align: 'center' });
    segment(v, left + tankW / 2, Y(level) + 3, left + tankW / 2, Y((level + w.y) / 2) - 8, th.text, 1);
    segment(v, left + tankW / 2, Y((level + w.y) / 2) + 10, left + tankW / 2, Y(w.y), th.text, 1);
    if (!s.hidden) text(v, `w = ${num(v, w.w)} m`, Math.min(r.x + r.w, X(w.w) + 4), floor + 16, { size: 12.5, weight: 700, color: water, align: 'right' });
  }
  text(v, v.tr('sideView'), r.x + r.w, r.y + 12, { size: 12, color: th.muted, align: 'right' });
}

function graph(v: View, r: Rect, s: OutflowState): void {
  const w = outflowValues(s);
  const xMax = s.top;
  const yMax = niceCeil(s.top);
  const a = axes(v, r, { xMin: 0, xMax, yMin: 0, yMax, xTicks: ticks(xMax).map((x) => Math.round(x * 100) / 100), yTicks: ticks(yMax), xLabel: v.tr('axisHoleY'), yLabel: v.tr('axisRange'), format: (x) => v.fmt.num(x) });
  if (s.hidden) return;
  curve(v, a, (y) => range(s.top, y, s.real), 0, s.top, waterColor(v));
  if (s.three) {
    const cols = [pressColor(v), warnColor(v), forceColor(v)];
    [0.2, 0.5, 0.8].forEach((f, i) => dot(v, a.X(s.top * f), a.Y(range(s.top, s.top * f, s.real)), cols[i]!));
  } else dot(v, a.X(w.y), a.Y(range(s.top, w.y, s.real)), waterColor(v));
}

export function drawOutflow(v: View, r: Rect, s: OutflowState): void {
  title(v, v.tr('outTitle'), r.w);
  const l = layout(v, r, 0, { a: 0.3, b: 0.23, t: 0.23, wide: 0.6, body: 0.68 });
  scene(v, l.a, s);
  graph(v, l.b, s);
  values(v, l.t, outflowRows(v, s));
  foot(v, l.foot, outflowMessage(v, s), OUTFLOW_PHOTOS);
}
