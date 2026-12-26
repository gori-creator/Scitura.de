/** Ansicht „Spule schalten“: Selbstinduktion beim Ein- und Ausschalten, Zeitkonstante L/R. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, foot, layout, num, q, scaled, text, title, values, type Message, type Tv, type View } from './common';
import { axes, arrow, curve, dot, segment, ticks, wire } from './graph';
import { fieldEnergy, switchOff, switchOn, timeConstant, type SwitchState } from './model';
import { cell, coilHorizontal, lamp, resistor } from './parts';

export interface CoilState {
  l: number;
  /** Widerstand je Zweig (Ω). */
  r: number;
  u0: number;
  on: boolean;
  /** Zeit seit dem Umschalten (s). */
  t: number;
  hidden: boolean;
}

/** Zeitfenster in Vielfachen von τ = L/R. */
export const COIL_WINDOW = 5;

export const switchState = (s: CoilState, t = s.t): SwitchState => (s.on ? switchOn(s.u0, s.r, s.l, t) : switchOff(s.u0, s.r, s.l, t));
/** Zeitkonstante des gerade betrachteten Vorgangs. */
export const activeTau = (s: CoilState): number => (s.on ? timeConstant(s.l, s.r) : timeConstant(s.l, 2 * s.r));

export function coilMessage(t: Tv, s: CoilState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const tau = activeTau(s);
  if (s.on) {
    if (s.t < 0.3 * tau) return { text: t.tr('onStart'), tone: 'info' };
    if (s.t < 3 * tau) return { text: t.tr('onMid'), tone: 'info' };
    return { text: t.tr('onEnd'), tone: 'ok' };
  }
  if (s.t < 0.3 * tau) return { text: t.tr('offStart', { u: num(t, 2 * s.u0) }), tone: 'ok' };
  return { text: t.tr('offMid'), tone: 'info' };
}

export function coilSummary(t: Tv, s: CoilState): string {
  const w = switchState(s);
  return `τ = ${q(t, activeTau(s), 's')}, I_Sp = ${q(t, w.iCoil * 1000, 'mA')}, u_L = ${q(t, w.uL, 'V')}, W = ${scaled(t, fieldEnergy(s.l, w.iCoil), 'J')}`;
}

function circuit(v: View, a: Rect, s: CoilState): void {
  const w = switchState(s);
  const I0 = s.u0 / s.r;
  const x0 = a.x + 26;
  const x1 = a.x + a.w - 10;
  const xs = x0 + (x1 - x0) * 0.25;
  const yT = a.y + 30;
  const yB = a.y + a.h - 8;
  const yM = yT + (yB - yT) * 0.52;
  wire(v, [
    [xs - 34, yT],
    [x0, yT],
    [x0, yB],
    [x1, yB],
    [x1, yT],
    [xs, yT],
    [xs, yM],
    [x1, yM],
  ]);
  cell(v, x0, (yT + yB) / 2);
  // Schalter
  const th = v.th;
  const g = v.g;
  g.save();
  g.fillStyle = th.bg;
  g.fillRect(xs - 34, yT - 3, 34, 6);
  g.restore();
  segment(v, xs - 34, yT, s.on ? xs : xs - 6, s.on ? yT : yT - 22, th.series[3]!, 3);
  for (const x of [xs - 34, xs]) dot(v, x, yT, th.text, 4);
  text(v, v.tr(s.on ? 'closed' : 'open'), xs + 8, yB - 8, { size: 12, color: th.muted });
  const bx = xs + (x1 - xs) * 0.36;
  const lx = xs + (x1 - xs) * 0.76;
  const lr = Math.min(13, (yM - yT) * 0.28);
  coilHorizontal(v, bx, yT, Math.min(70, (x1 - xs) * 0.32));
  text(v, 'L', bx, yT + 17, { size: 13, weight: 700, align: 'center' });
  resistor(v, bx, yM, 40, 15);
  text(v, 'R', bx, yM + 22, { size: 13, weight: 700, align: 'center' });
  const share = (i: number) => (s.hidden ? 0.4 : (i / I0) ** 2);
  lamp(v, lx, yT, lr, share(w.iCoil));
  lamp(v, lx, yM, lr, share(w.iRes));
  text(v, '1', lx, yT + lr + 15, { size: 12.5, weight: 700, align: 'center' });
  text(v, '2', lx, yM + lr + 15, { size: 12.5, weight: 700, align: 'center' });
  if (s.hidden) return;
  // Stromrichtungen: oberer Zweig immer nach rechts, unterer beim Ausschalten nach links
  const col = th.series[1]!;
  const flow = (y: number, i: number) => {
    const d = (i / I0) * 30;
    if (Math.abs(d) > 4) {
      const cx = xs + (x1 - xs) * 0.57;
      arrow(v, cx - d / 2, y - 9, cx + d / 2, y - 9, col, 3);
    }
  };
  flow(yT, w.iCoil);
  flow(yM, w.iRes);
}

function charts(v: View, b: Rect, s: CoilState): void {
  const tau = timeConstant(s.l, s.r);
  const span = COIL_WINDOW * tau;
  const I = (1000 * s.u0) / s.r;
  const half = (b.h - 6) / 2;
  const fmt = (x: number) => (s.hidden ? '' : v.fmt.num(x, 3));
  const coil = v.th.series[2]!;
  const res = v.th.series[0]!;
  const top: Rect = { x: b.x, y: b.y + 18, w: b.w, h: half - 18 };
  const key = (x: number, color: string, label: string) => {
    segment(v, x, b.y + 8, x + 15, b.y + 8, color, 3);
    text(v, label, x + 20, b.y + 12, { size: 12, color: v.th.muted });
  };
  key(b.x + 2, coil, v.tr('iCoil'));
  key(b.x + b.w / 2, res, v.tr('iRes'));
  const a = axes(v, top, { xMax: span, yMin: s.on ? 0 : -I * 1.1, yMax: I * 1.12, xTicks: ticks(span, v.compact ? 4 : 5), yTicks: s.on ? ticks(I, 2) : [-I, 0, I], xLabel: '', yLabel: v.tr('axisI'), format: fmt });
  const lower = axes(v, { x: b.x, y: b.y + half + 6, w: b.w, h: half }, { xMax: span, yMin: s.on ? 0 : -2.2 * s.u0, yMax: s.on ? 1.12 * s.u0 : 0.2 * s.u0, xTicks: ticks(span, v.compact ? 4 : 5), yTicks: s.on ? ticks(s.u0, 2) : [-2 * s.u0, -s.u0, 0], xLabel: v.tr('axisT'), yLabel: v.tr('axisUL'), format: fmt });
  if (s.hidden) return;
  curve(v, a, (x) => 1000 * switchState(s, x).iRes, 0, span, res, 2.2, [6, 4]);
  curve(v, a, (x) => 1000 * switchState(s, x).iCoil, 0, span, coil, 2.6);
  curve(v, lower, (x) => switchState(s, x).uL, 0, span, v.th.series[4]!, 2.6);
  const tau1 = activeTau(s);
  for (const ax of [a, lower]) segment(v, ax.X(tau1), ax.plot.y, ax.X(tau1), ax.plot.y + ax.plot.h, withAlpha(v.th.text, 0.45), 1.2, [3, 3]);
  text(v, 'τ', a.X(tau1) + 4, a.plot.y + a.plot.h - 6, { size: 13, weight: 700, color: v.th.muted });
  const now = Math.min(s.t, span);
  const w = switchState(s, now);
  dot(v, a.X(now), a.Y(1000 * w.iRes), res);
  dot(v, a.X(now), a.Y(1000 * w.iCoil), coil);
  dot(v, lower.X(now), lower.Y(w.uL), v.th.series[4]!);
}

export function drawCoil(v: View, r: Rect, s: CoilState): void {
  title(v, v.tr('coilTitle'), r.w);
  const head =
    chips(v, r.x + 8, r.y + 30, r.w - 16, [
      { id: 'sw-ein', label: v.tr('swOn'), active: s.on },
      { id: 'sw-aus', label: v.tr('swOff'), active: !s.on },
    ]) + 6;
  const lay = layout(v, r, head, v.compact ? { a: 0.25, b: 0.3, t: 0.17 } : {});
  circuit(v, lay.a, s);
  charts(v, lay.b, s);
  const w = switchState(s);
  const h = s.hidden;
  values(v, lay.t, [
    { label: v.tr(s.on ? 'tauOnRow' : 'tauOffRow'), value: q(v, activeTau(s), 's', h), strong: true },
    { label: v.tr('i0Row'), value: q(v, (1000 * s.u0) / s.r, 'mA', h) },
    { label: v.tr('iCoilRow'), value: q(v, 1000 * w.iCoil, 'mA', h), color: v.th.series[2]! },
    { label: v.tr('ulRow'), value: q(v, w.uL, 'V', h), color: v.th.series[4]! },
    { label: v.tr('wRow'), value: scaled(v, fieldEnergy(s.l, w.iCoil), 'J', h) },
  ]);
  foot(v, lay.foot, coilMessage(v, s), s.on ? ['schalter', 'gluehlampe', 'spule', 'relais'] : ['zuendspule', 'weidezaun', 'schalter', 'relais']);
}
