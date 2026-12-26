/** Ansicht „Schwingkreis“: Schaltbild mit Ladung und Strom, Energieanteile, Verläufe und Thomson-Gleichung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, elColor, foot, heatColor, iColor, layout, legend, magColor, num, paragraph, q, qColor, text, title, values, type Message, type Tv, type View } from './common';
import { axes, arrow, curve, dot, segment, symmetricTicks, ticks, wire } from './graph';
import { dampingCase, energies, energySplit, lcState, maxCurrent, thomsonPeriod, type EnergySplit } from './model';
import { capacitor, coilVertical, resistor } from './parts';

export const CHARTS = ['zeit', 'energie', 'thomson'] as const;
export type Chart = (typeof CHARTS)[number];

/** Zeitfenster in Perioden des ungedämpften Kreises. */
export const WINDOW = 4;

export interface LcState {
  /** Induktivität (H), Kapazität (F), Widerstand (Ω), Ladespannung (V). */
  l: number;
  c: number;
  r: number;
  u0: number;
  /** Zeit (s). */
  t: number;
  chart: Chart;
  hidden: boolean;
}

export interface LcValues {
  period: number;
  u: number;
  i: number;
  iMax: number;
  energy: EnergySplit;
}

export function lcValues(s: LcState): LcValues {
  const state = lcState(s.l, s.c, s.r, s.c * s.u0, s.t);
  return { period: thomsonPeriod(s.l, s.c), u: state.q / s.c, i: state.i, iMax: maxCurrent(s.l, s.c, s.u0), energy: energySplit(s.l, s.c, s.r, s.u0, s.t) };
}

/** Meldung zur augenblicklichen Lage: welcher Anteil überwiegt, was widerlegt das. */
export function lcMessage(t: Tv, s: LcState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const w = lcValues(s);
  const e = w.energy;
  const sum = e.el + e.mag;
  if (sum < 0.02 * e.total) return { text: t.tr('lcDone'), tone: 'info' };
  if (dampingCase(s.l, s.c, s.r) === 'strong' || dampingCase(s.l, s.c, s.r) === 'critical') return { text: t.tr('lcNoSwing'), tone: 'info' };
  if (s.t < 1e-9) return { text: t.tr('lcStart'), tone: 'info' };
  if (e.mag > 0.9 * sum) return { text: t.tr('lcCurrentMax', { i: num(t, Math.abs(w.i) * 1000) }), tone: 'ok' };
  if (e.el > 0.9 * sum) return { text: t.tr(w.u < 0 ? 'lcChargedBack' : 'lcCharged'), tone: 'info' };
  const discharging = Math.abs(w.u) > 0 && w.u * w.i < 0;
  return { text: t.tr(discharging ? 'lcDischarging' : 'lcCharging'), tone: 'info' };
}

export function lcSummary(t: Tv, s: LcState): string {
  const w = lcValues(s);
  return `T = ${q(t, w.period, 's')}, f = ${q(t, 1 / w.period, 'Hz')}, U_C = ${q(t, clean(w.u), 'V')}, I = ${q(t, clean(w.i * 1000), 'mA')}`;
}

/** Rundungsreste der Winkelfunktionen als null anzeigen. */
const clean = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x);

/** Balken mit den drei Energieanteilen (Summe = Anfangsenergie). */
export function energyBar(v: View, r: Rect, e: EnergySplit, hidden: boolean): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fillRect(r.x, r.y, r.w, r.h);
  if (!hidden) {
    let x = r.x;
    for (const [part, color] of [
      [e.el, elColor(v)],
      [e.mag, magColor(v)],
      [e.heat, heatColor(v)],
    ] as const) {
      const w = (r.w * part) / e.total;
      g.fillStyle = color;
      g.fillRect(x, r.y, w, r.h);
      x += w;
    }
  }
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
}

/** Schaltbild Kondensator – Widerstand – Spule. */
export function drawCircuit(v: View, a: Rect, s: LcState): void {
  const w = lcValues(s);
  const charge = s.hidden ? 0.8 : w.u / s.u0;
  const current = s.hidden ? 0 : w.i / w.iMax;
  const x0 = a.x + 38;
  const x1 = a.x + a.w - 24;
  const y0 = a.y + 14;
  const y1 = a.y + a.h - 24;
  const ym = (y0 + y1) / 2;
  wire(v, [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
    [x0, y0],
  ]);
  const size = Math.min(46, Math.max(30, (y1 - y0) * 0.34));
  capacitor(v, x0, ym, size, charge);
  coilVertical(v, x1, ym, Math.min(90, (y1 - y0) * 0.66), current);
  const mid = (x0 + x1) / 2;
  if (s.r > 0) resistor(v, mid, y0, 44, 16);
  // technische Stromrichtung: positiv = Kondensator wird geladen (dq/dt > 0, zur oberen Platte hin)
  if (Math.abs(current) > 0.04) {
    const d = current * Math.min(44, (x1 - x0) * 0.2);
    arrow(v, mid + d / 2, y1, mid - d / 2, y1, iColor(v), 3.5);
    text(v, 'I', mid, y1 + 17, { size: 13, weight: 700, color: iColor(v), align: 'center' });
  }
  const narrow = x1 - x0 < 230;
  text(v, `C = ${v.fmt.num(s.c * 1e6, 0)} µF`, x0 + size / 2 + 8, ym + (narrow ? -8 : 5), { size: 12.5, weight: 700 });
  text(v, `L = ${v.fmt.num(s.l, 0)} H`, x1 - 20, ym + (narrow ? 18 : 5), { size: 12.5, weight: 700, align: 'right' });
  if (s.r > 0) text(v, `R = ${v.fmt.num(s.r, 0)} Ω`, mid, y0 + 24, { size: 12.5, weight: 700, align: 'center' });
}

/** Spannung und Strom über der Zeit, untereinander. */
export function timeCharts(v: View, b: Rect, s: LcState, labels: { u: string; i: string }, scaleU = 1, scaleI = 1000): void {
  const T = thomsonPeriod(s.l, s.c);
  const span = WINDOW * T;
  const half = (b.h - 6) / 2;
  const draw = (r: Rect, max: number, f: (x: number) => number, color: string, yLabel: string, xLabel: string) => {
    const a = axes(v, r, { xMax: span, yMin: -max * 1.08, yMax: max * 1.08, xTicks: ticks(span, v.compact ? 4 : 6), yTicks: symmetricTicks(max), xLabel, yLabel, format: (x) => (s.hidden ? '' : v.fmt.num(x, 3)) });
    if (s.hidden) return;
    curve(v, a, f, 0, span, color, 2.4, [], 240);
    const now = Math.min(s.t, span);
    segment(v, a.X(now), a.plot.y, a.X(now), a.plot.y + a.plot.h, withAlpha(v.th.text, 0.45), 1.2, [4, 3]);
    dot(v, a.X(now), a.Y(f(now)), color);
  };
  const state = (x: number) => lcState(s.l, s.c, s.r, s.c * s.u0, x);
  draw({ ...b, h: half }, s.u0 * scaleU, (x) => (scaleU * state(x).q) / s.c, qColor(v), labels.u, '');
  draw({ x: b.x, y: b.y + half + 6, w: b.w, h: half }, maxCurrent(s.l, s.c, s.u0) * scaleI, (x) => scaleI * state(x).i, iColor(v), labels.i, v.tr('axisT'));
}

function energyChart(v: View, b: Rect, s: LcState): void {
  const T = thomsonPeriod(s.l, s.c);
  const span = WINDOW * T;
  const e0 = (1000 * s.c * s.u0 * s.u0) / 2;
  const used = legend(v, b.x + 2, b.y, b.w, [
    { label: v.tr('eEl'), color: elColor(v) },
    { label: v.tr('eMag'), color: magColor(v) },
    { label: v.tr('eHeat'), color: heatColor(v) },
    { label: v.tr('eSum'), color: v.th.text, dash: true },
  ]);
  const a = axes(v, { x: b.x, y: b.y + used + 2, w: b.w, h: b.h - used - 2 }, { xMax: span, yMin: 0, yMax: e0 * 1.12, xTicks: ticks(span, v.compact ? 4 : 6), yTicks: ticks(e0, 4), xLabel: v.tr('axisT'), yLabel: v.tr('axisE'), format: (x) => (s.hidden ? '' : v.fmt.num(x, 3)) });
  if (s.hidden) return;
  const at = (x: number) => {
    const st = lcState(s.l, s.c, s.r, s.c * s.u0, x);
    const e = energies(s.l, s.c, st.q, st.i);
    return { el: 1000 * e.el, mag: 1000 * e.mag };
  };
  curve(v, a, () => e0, 0, span, v.th.text, 1.6, [6, 4], 2);
  curve(v, a, (x) => at(x).el, 0, span, elColor(v), 2.4, [], 240);
  curve(v, a, (x) => at(x).mag, 0, span, magColor(v), 2.4, [], 240);
  if (s.r > 0) curve(v, a, (x) => e0 - at(x).el - at(x).mag, 0, span, heatColor(v), 2.4, [], 240);
  const now = Math.min(s.t, span);
  segment(v, a.X(now), a.plot.y, a.X(now), a.plot.y + a.plot.h, withAlpha(v.th.text, 0.45), 1.2, [4, 3]);
  dot(v, a.X(now), a.Y(at(now).el), elColor(v));
  dot(v, a.X(now), a.Y(at(now).mag), magColor(v));
}

/** T über C bei fester Induktivität: Wurzelkurve, mit der vierfachen Kapazität als Vergleich. */
function thomsonChart(v: View, b: Rect, s: LcState): void {
  const cNow = s.c * 1e6;
  const cMax = 200;
  const tMax = thomsonPeriod(s.l, cMax * 1e-6);
  const f = (c: number) => thomsonPeriod(s.l, c * 1e-6);
  const head = paragraph(v, s.hidden ? v.tr('hiddenHint') : 'T = 2π · √(L · C)', b.x, b.y, b.w, { size: 13.5, weight: 700 });
  const a = axes(v, { x: b.x, y: b.y + head + 2, w: b.w, h: b.h - head - 2 }, { xMax: cMax, yMin: 0, yMax: tMax * 1.12, xTicks: ticks(cMax, 4), yTicks: ticks(tMax, 4), xLabel: v.tr('axisC'), yLabel: v.tr('axisPeriod'), format: (x) => (s.hidden ? '' : v.fmt.num(x, 3)) });
  if (s.hidden) return;
  curve(v, a, f, 0, cMax, qColor(v), 2.6, [], 200);
  const points = cNow * 4 <= cMax ? [cNow, 4 * cNow] : cNow / 4 >= 10 ? [cNow / 4, cNow] : [cNow];
  points.forEach((c) => {
    const x = a.X(c);
    const y = a.Y(f(c));
    segment(v, x, a.Y(0), x, y, withAlpha(v.th.text, 0.45), 1.2, [4, 3]);
    segment(v, a.X(0), y, x, y, withAlpha(v.th.text, 0.45), 1.2, [4, 3]);
    dot(v, x, y, c === cNow ? iColor(v) : v.th.muted, 5);
  });
}

export function drawLc(v: View, r: Rect, s: LcState): void {
  title(v, v.tr('lcTitle'), r.w);
  const head = chips(v, r.x + 8, r.y + 30, r.w - 16, CHARTS.map((c) => ({ id: `bild-${c}`, label: v.tr(`ch_${c}`), active: c === s.chart }))) + 6;
  const lay = layout(v, r, head, v.compact ? { a: 0.25, b: 0.29, t: 0.17 } : {});
  const w = lcValues(s);
  const e = w.energy;
  const a = lay.a;
  drawCircuit(v, { x: a.x, y: a.y, w: a.w, h: a.h - 14 }, s);
  energyBar(v, { x: a.x + 4, y: a.y + a.h - 11, w: a.w - 8, h: 10 }, e, s.hidden);
  if (s.chart === 'zeit') timeCharts(v, lay.b, s, { u: v.tr('axisU'), i: v.tr('axisI') });
  else if (s.chart === 'energie') energyChart(v, lay.b, s);
  else thomsonChart(v, lay.b, s);
  const mj = (x: number) => (s.hidden ? '?' : v.fmt.fixed(x, e.decimals)) + '\u00A0mJ';
  if (s.chart === 'thomson') {
    const c4 = thomsonPeriod(s.l, 4 * s.c);
    values(v, lay.t, [
      { label: v.tr('periodRow'), value: q(v, w.period, 's', s.hidden), strong: true },
      { label: v.tr('freqRow'), value: q(v, 1 / w.period, 'Hz', s.hidden) },
      { label: v.tr('period4c'), value: q(v, c4, 's', s.hidden) },
      { label: v.tr('period4l'), value: q(v, thomsonPeriod(4 * s.l, s.c), 's', s.hidden) },
    ]);
  } else {
    values(v, lay.t, [
      { label: v.tr('periodShort'), value: q(v, w.period, 's', s.hidden) },
      { label: v.tr('eEl'), value: mj(e.el), color: elColor(v) },
      { label: v.tr('eMag'), value: mj(e.mag), color: magColor(v) },
      { label: v.tr('eHeat'), value: mj(e.heat), color: heatColor(v) },
      { label: v.tr('eSum'), value: mj(e.total), strong: true },
    ]);
  }
  foot(v, lay.foot, lcMessage(v, s), ['eisenkern', 'kondensator', 'kupferspule', 'netzgeraet']);
}
