/** Ansicht „Rückkopplung“: Ein Verstärker ersetzt im richtigen Takt die Verluste. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chips, foot, layout, num, text, title, values, type Message, type Tv, type View } from './common';
import { arrow, axes, curve, dot, wire } from './graph';
import { dampingCase, decay, feedbackAmplitude, feedbackBalance, FEEDBACK_MIN_RATE, FEEDBACK_START, lcState, thomsonPeriod } from './model';
import { block } from './parts';

export interface FeedbackState {
  l: number;
  c: number;
  r: number;
  on: boolean;
  /** Zeit in Perioden. */
  x: number;
  hidden: boolean;
}

/** Zeitfenster in Perioden. */
export const FEEDBACK_SPAN = 12;

/** Abklingkonstante je Periode δ·T₀. */
export const perPeriod = (s: Pick<FeedbackState, 'l' | 'c' | 'r'>): number => decay(s.r, s.l) * thomsonPeriod(s.l, s.c);

const oscillates = (s: FeedbackState): boolean => {
  const c = dampingCase(s.l, s.c, s.r);
  return c === 'none' || c === 'weak';
};

/** Spannung am Kondensator als Anteil, zur Zeit x (in Perioden). */
export function feedbackSignal(s: FeedbackState, x: number): number {
  if (!s.on || !oscillates(s)) return lcState(s.l, s.c, s.r, 1, x * thomsonPeriod(s.l, s.c)).q;
  return feedbackAmplitude(x, Math.max(perPeriod(s), FEEDBACK_MIN_RATE), true, FEEDBACK_START) * Math.cos(2 * Math.PI * x);
}

export function feedbackMessage(t: Tv, s: FeedbackState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (!oscillates(s)) return { text: t.tr('fStrong'), tone: 'no' };
  if (s.r === 0) return { text: t.tr('fIdeal'), tone: 'info' };
  return { text: t.tr(s.on ? 'fOn' : 'fOff'), tone: s.on ? 'ok' : 'info' };
}

export function feedbackSummary(t: Tv, s: FeedbackState): string {
  const w = feedbackBalance(s.x, perPeriod(s), s.on && oscillates(s));
  return `A = ${num(t, 100 * w.amplitude)} %, δ·T = ${num(t, perPeriod(s))}`;
}

/** Blockbild: Schwingkreis, Abgriff, Verstärker mit Batterie, Rückführung. */
function scheme(v: View, a: Rect, s: FeedbackState): void {
  const th = v.th;
  const w = Math.min(108, a.w * 0.34);
  const h = 34;
  const y = a.y + Math.max(8, (a.h - 2 * h - 30) / 2);
  const x0 = a.x + 6;
  const x1 = a.x + a.w - w - 6;
  const low = y + h + 30;
  block(v, x0, y, w, h, v.tr('bCircuit'), th.series[0]!, true);
  block(v, x1, y, w, h, v.tr('bAmp'), th.series[2]!, s.on);
  block(v, x1, low, w, h, v.tr('bBattery'), th.series[3]!, s.on);
  const col = s.on ? th.series[2]! : th.muted;
  arrow(v, x0 + w, y + 9, x1 - 2, y + 9, col, 2.5, s.on ? [] : [5, 4]);
  arrow(v, x1, y + h - 9, x0 + w + 2, y + h - 9, col, 2.5, s.on ? [] : [5, 4]);
  arrow(v, x1 + w / 2, low, x1 + w / 2, y + h + 2, col, 2.5, s.on ? [] : [5, 4]);
  // Wärmeverlust im Widerstand
  if (s.r > 0) {
    wire(v, [
      [x0 + w / 2, y + h],
      [x0 + w / 2, y + h + 12],
    ]);
    arrow(v, x0 + w / 2, y + h + 12, x0 + w / 2, low + 8, th.series[1]!, 3);
    text(v, v.tr('eHeat'), x0 + w / 2, low + 26, { size: 12.5, weight: 700, color: th.series[1]!, align: 'center' });
  }
}

function chart(v: View, b: Rect, s: FeedbackState): void {
  const a = axes(v, b, { xMax: FEEDBACK_SPAN, yMin: -1.15, yMax: 1.15, xTicks: [0, 2, 4, 6, 8, 10, 12], yTicks: [-1, 0, 1], xLabel: v.tr('axisPeriods'), yLabel: 'U / U₀', format: (x) => v.fmt.num(x, 3) });
  if (s.hidden) return;
  const x = Math.min(s.x, FEEDBACK_SPAN);
  const amp = (y: number) => (s.on && oscillates(s) ? feedbackAmplitude(y, Math.max(perPeriod(s), FEEDBACK_MIN_RATE), true, FEEDBACK_START) : Math.exp(-perPeriod(s) * y));
  if (oscillates(s)) for (const sign of [1, -1]) curve(v, a, (y) => sign * amp(y), 0, FEEDBACK_SPAN, withAlpha(v.th.series[1]!, 0.7), 1.4, [5, 4]);
  if (x > 0) curve(v, a, (y) => feedbackSignal(s, y), 0, x, v.th.series[0]!, 2.4, [], Math.max(20, Math.round(x * 30)));
  dot(v, a.X(x), a.Y(feedbackSignal(s, x)), v.th.series[0]!);
}

function bar(v: View, r: Rect, share: number, color: string, label: string): void {
  text(v, label, r.x, r.y + 11, { size: 12.5, color: v.th.muted });
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y + 16, r.w, 10, 5);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  if (share > 0.002) {
    roundRect(g, r.x, r.y + 16, Math.max(10, r.w * Math.min(1, share)), 10, 5);
    g.fillStyle = color;
    g.fill();
  }
  g.restore();
}

export function drawFeedback(v: View, r: Rect, s: FeedbackState): void {
  title(v, v.tr('fbTitle'), r.w);
  const head =
    chips(v, r.x + 8, r.y + 30, r.w - 16, [
      { id: 'rk-0', label: v.tr('ampOff'), active: !s.on },
      { id: 'rk-1', label: v.tr('ampOn'), active: s.on },
    ]) + 6;
  const lay = layout(v, r, head, v.compact ? { a: 0.26, b: 0.31, t: 0.2 } : {});
  scheme(v, lay.a, s);
  chart(v, lay.b, s);
  const w = feedbackBalance(Math.min(s.x, FEEDBACK_SPAN), perPeriod(s), s.on && oscillates(s));
  const h = s.hidden || !oscillates(s);
  const t = lay.t;
  const rows = Math.min(t.h, 120);
  const pct = (x: number) => (h ? '?' : `${v.fmt.num(x, 1)}\u00A0%`);
  if (rows >= 100) {
    values(v, { ...t, h: rows - 62 }, [{ label: v.tr('ampRow'), value: h ? '?' : `${v.fmt.num(100 * w.amplitude, 0)}\u00A0%`, strong: true }]);
    bar(v, { x: t.x + 4, y: t.y + 36, w: t.w - 8, h: 28 }, h ? 0 : w.lost / 100, v.th.series[1]!, `${v.tr('lostRow')}: ${pct(w.lost)}`);
    bar(v, { x: t.x + 4, y: t.y + 70, w: t.w - 8, h: 28 }, h ? 0 : w.supplied / 100, v.th.series[2]!, `${v.tr('supRow')}: ${pct(w.supplied)}`);
  } else {
    values(v, t, [
      { label: v.tr('ampRow'), value: h ? '?' : `${v.fmt.num(100 * w.amplitude, 0)}\u00A0%`, strong: true },
      { label: v.tr('lostRow'), value: pct(w.lost), color: v.th.series[1]! },
      { label: v.tr('supRow'), value: pct(w.supplied), color: v.th.series[2]! },
    ]);
  }
  foot(v, lay.foot, feedbackMessage(v, s), ['quarz', 'transistor', 'wanduhr', 'detektor']);
}
