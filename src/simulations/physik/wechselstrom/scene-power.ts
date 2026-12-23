/** Ansicht „Leistung“: Wirk-, Blind- und Scheinleistung eines Geräts, Kompensation mit Kondensator. */
import { withAlpha, type Rect } from '../../../sim-core';
import { iColor, layout, legend, num, pColor, q, scaled, text, title, uColor, values, type Message, type Row, type Tv, type View } from './common';
import { area, arrow, axes, currentArrow, curve, dot, placeLabel, segment, symbol, wire } from './graph';
import { compensate, deg, GRID_FREQUENCY, GRID_VOLTAGE, instant } from './model';
import { symmetric } from './scale';
import { foot, type ImageKey } from './tiles';

export interface PowerState {
  /** Wirkleistung des Geräts in W. */
  p: number;
  cos: number;
  /** Kondensator parallel in F. */
  ck: number;
  theta: number;
  hidden: boolean;
}

export const powerValues = (s: PowerState) => compensate(GRID_VOLTAGE, GRID_FREQUENCY, s.p, s.cos, s.ck);
export const POWER_PHOTOS: ImageKey[] = ['motor', 'waschmaschine', 'kuehlschrank', 'anlaufkondensator'];

export function powerMessage(t: Tv, s: PowerState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const w = powerValues(s);
  if (w.q < -0.005 * s.p) return { text: t.tr('overComp'), tone: 'no' };
  if (s.cos < 0.995 && w.cos > 0.995) return { text: t.tr('fullComp'), tone: 'ok' };
  if (s.cos >= 0.995) return { text: t.tr('pureReal'), tone: 'info' };
  return { text: t.tr(s.ck > 0 ? 'partComp' : 'noComp', { c: num(t, w.cFull * 1e6) }), tone: 'info' };
}

export function powerRows(t: Tv, s: PowerState): Row[] {
  const w = powerValues(s);
  const h = s.hidden;
  return [
    { label: t.tr('realP'), value: scaled(t, w.p, 'W'), strong: true },
    { label: t.tr('reactQ'), value: h ? '?\u00A0var' : scaled(t, Math.abs(w.q) < 1e-6 ? 0 : w.q, 'var') },
    { label: t.tr('appS'), value: scaled(t, w.s, 'VA', h) },
    { label: 'cos φ', value: h ? '?' : num(t, w.cos) },
    { label: t.tr('lineI'), value: q(t, w.current, 'A', h) },
    { label: t.tr('cFull'), value: q(t, w.cFull * 1e6, 'µF', h) },
  ];
}

function circuit(v: View, r: Rect, s: PowerState): void {
  const w = powerValues(s);
  const cy = r.y + r.h / 2;
  const half = Math.min(40, r.h / 2 - 18);
  const x0 = r.x + 18;
  const xc = r.x + r.w * 0.52;
  const xm = r.x + r.w - 34;
  wire(v, [[x0, cy], [x0, cy - half], [xm, cy - half], [xm, cy + half], [x0, cy + half], [x0, cy]]);
  symbol(v, 'Q', x0, cy);
  symbol(v, 'M', xm, cy);
  if (s.ck > 0) {
    wire(v, [[xc, cy - half], [xc, cy + half]]);
    symbol(v, 'C', xc, cy, true);
    text(v, `${v.fmt.num(s.ck * 1e6, 0)} µF`, xc - 18, cy + 5, { size: 12, align: 'right' });
  }
  const max = Math.max(w.current0, w.current);
  const amount = s.hidden ? 0.5 : (Math.sin(s.theta - w.phi) * w.current) / max;
  currentArrow(v, (x0 + xc) / 2, cy - half, amount, iColor(v), 36);
  text(v, v.tr('lineLabel', { a: s.hidden ? '?' : num(v, w.current) }), (x0 + xc) / 2, cy - half - 9, { size: 12, align: 'center', color: v.th.muted });
  text(v, '230 V, 50 Hz', x0 - 4, cy + half + 16, { size: 12, color: v.th.muted });
}

function triangle(v: View, r: Rect, s: PowerState): void {
  if (s.hidden) {
    text(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: 28, weight: 700, color: v.th.muted, align: 'center', base: 'middle' });
    return;
  }
  const w = powerValues(s);
  const qMax = Math.max(w.q0, Math.abs(w.q), 1e-9);
  const qUp = Math.max(w.q0, w.q, 0);
  const qDown = Math.max(-w.q, 0);
  const scale = Math.min((r.w - 80) / s.p, (r.h - 34) / Math.max(qUp + qDown, qMax * 0.4, s.p * 0.15));
  const x0 = r.x + 12;
  const y0 = r.y + 16 + qUp * scale + Math.max(0, (r.h - 34 - (qUp + qDown) * scale) / 2);
  const xp = x0 + s.p * scale;
  const yq = y0 - w.q * scale;
  // ohne Kondensator, blass
  if (s.ck > 0) {
    segment(v, x0, y0, xp, y0 - w.q0 * scale, withAlpha(v.th.text, 0.4), 1.6, [5, 4]);
    segment(v, xp, y0 - w.q0 * scale, xp, Math.min(y0, yq), withAlpha(v.th.text, 0.4), 1.6, [5, 4]);
  }
  arrow(v, x0, y0, xp, y0, pColor(v), 4);
  arrow(v, xp, y0, xp, yq, v.th.series[4]!, 4);
  arrow(v, x0, y0, xp, yq, v.th.text, 3);
  const used: Rect[] = [];
  placeLabel(v, 'P', (x0 + xp) / 2, y0, 0, w.q >= 0 ? 1 : -1, pColor(v), used, r);
  placeLabel(v, 'Q', xp, (y0 + yq) / 2, 1, 0, v.th.series[4]!, used, r);
  placeLabel(v, 'S', (x0 + xp) / 2, (y0 + yq) / 2, -0.4, w.q >= 0 ? -1 : 1, v.th.text, used, r);
  text(v, `φ = ${num(v, deg(w.phi))}°`, r.x + r.w, r.y + 11, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
}

function momentum(v: View, r: Rect, s: PowerState): void {
  const w = powerValues(s);
  const lg = legend(v, r.x, r.y, r.w, [
    { label: 'u(t)', color: uColor(v) },
    { label: v.tr('iScaled'), color: iColor(v) },
    { label: 'p(t)', color: pColor(v) },
    { label: v.tr('meanLine'), color: v.th.text, dash: true },
  ]);
  const at = (ms: number) => instant(GRID_VOLTAGE, w.current, w.phi, (2 * Math.PI * ms) / 20);
  const peak = Math.SQRT2 * GRID_VOLTAGE * Math.SQRT2 * w.current;
  const t = symmetric(s.hidden ? 1 : Math.max(Math.abs(w.p) + w.s, peak * 0.5));
  const xTicks = [0, 10, 20, 30, 40];
  const fmt = (x: number) => v.fmt.num(x, 3);
  const ax = axes(v, { x: r.x, y: r.y + lg, w: r.w, h: r.h - lg }, {
    xMax: 40,
    yMin: t[0]!,
    yMax: t[4]!,
    xTicks,
    yTicks: t,
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisP'),
    format: s.hidden ? (x) => (x === 0 ? '0' : xTicks.includes(x) ? fmt(x) : '?') : fmt,
  });
  if (s.hidden) return;
  area(v, ax, (x) => at(x).p, 0, 40, pColor(v), iColor(v));
  curve(v, ax, (x) => at(x).p, 0, 40, pColor(v), 2.2);
  const y = t[4]!;
  curve(v, ax, (x) => (at(x).u / (Math.SQRT2 * GRID_VOLTAGE)) * y * 0.9, 0, 40, uColor(v), 1.6);
  curve(v, ax, (x) => (at(x).i / (Math.SQRT2 * Math.max(w.current, 1e-9))) * y * 0.55, 0, 40, iColor(v), 1.6);
  segment(v, ax.plot.x, ax.Y(w.p), ax.plot.x + ax.plot.w, ax.Y(w.p), v.th.text, 1.8, [6, 4]);
  const now = (s.theta / (2 * Math.PI)) * 20;
  dot(v, ax.X(now), ax.Y(at(now).p), pColor(v));
}

export function drawPower(v: View, r: Rect, s: PowerState): void {
  title(v, v.tr('powTitle'), r.w);
  const l = layout(v, r, 0, { a: 0.16, b: 0.38, t: 0.18 });
  circuit(v, l.a, s);
  const split = Math.round(l.b.h * 0.4);
  triangle(v, { x: l.b.x, y: l.b.y, w: l.b.w, h: split }, s);
  momentum(v, { x: l.b.x, y: l.b.y + split + 4, w: l.b.w, h: l.b.h - split - 4 }, s);
  values(v, l.t, powerRows(v, s));
  foot(v, l.foot, powerMessage(v, s), POWER_PHOTOS);
}
