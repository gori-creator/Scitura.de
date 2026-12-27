/** Der Graph neben den Szenen: f(t), lineares Wachstum, Treppe der Verdopplungs- bzw. Halbwertszeit. */
import { Plot, withAlpha } from '../../../sim-core';
import { characteristicTime, displayDecimals, exponential, linearComparison } from './model';
import type { View } from './ui';

export interface ChartState {
  a: number;
  p: number;
  t: number;
  span: number;
  linear: boolean;
  steps: boolean;
  log: boolean;
  unit: string;
  axisT: string;
  /** Waagerechte Marke (Teich voll, Zielwert) */
  target?: { value: number; text: string };
  /** Zeitpunkt, an dem die Kurve die Zielwert-Gerade schneidet */
  hit?: number;
  /** Messpunkte */
  data?: readonly (readonly [number, number])[];
  /** Punktreihe für ganze Zeitpunkte */
  dots: boolean;
  /** Zeitabschnitte „T“ unten beschriften */
  marks: boolean;
  /** Werte im Bild verdecken */
  veiled: boolean;
}

export const chartY = (log: boolean, value: number): number => (log ? Math.log10(Math.max(value, 1e-9)) : value);

export function fitChart(plot: Plot, v: View['fmt'], s: ChartState): void {
  const f = (x: number) => exponential(s.a, s.p, x);
  const lin = (x: number) => linearComparison(s.a, s.p, x);
  let max = Math.max(f(0), f(s.span));
  if (s.linear) max = Math.max(max, lin(0), lin(s.span));
  const data = s.data?.map(([, y]) => y) ?? [];
  if (data.length) max = Math.max(max, ...data);
  if (s.target) max = Math.max(max, s.target.value);
  const pad = { left: 56, right: 18, top: 22, bottom: 30 };
  if (s.log) {
    let min = Math.min(f(0), f(s.span), ...data);
    if (s.linear) min = Math.min(min, Math.max(1e-3, Math.min(lin(0), lin(s.span))));
    const lo = Math.floor(Math.log10(Math.max(1e-6, min)));
    const hi = Math.ceil(Math.log10(Math.max(max, 1e-6)) + 0.05);
    plot.setRangePadded([0, s.span], [lo, Math.max(hi, lo + 1)], pad);
    plot.setAxes({ x: { label: s.axisT }, y: { label: s.unit || 'f(t)', minStep: 1, format: (y) => v.num(10 ** y, y < 0 ? -y : 0) } });
  } else {
    plot.setRangePadded([0, s.span], [0, max * 1.08], pad);
    plot.setAxes({ x: { label: s.axisT }, y: { label: s.unit || 'f(t)', format: (y) => v.num(y, displayDecimals(y)) } });
  }
}

export function drawChart(plot: Plot, view: View, s: ChartState): void {
  const th = view.th;
  const big = (x: number) => view.fmt.num(x, displayDecimals(x));
  const Y = (x: number) => chartY(s.log, x);
  const f = (x: number) => exponential(s.a, s.p, x);
  const lin = (x: number) => linearComparison(s.a, s.p, x);
  plot.begin();
  plot.grid({ minor: false });
  // Verdopplungs- bzw. Halbwertszeit als Treppe (Flächen unter den Kurven)
  const tc = characteristicTime(s.p);
  const factor = s.p > 0 ? 2 : 0.5;
  const stair = s.steps && !s.veiled && Number.isFinite(tc) && tc > 0;
  const count = stair ? Math.min(12, Math.floor(s.span / tc + 1e-9)) : 0;
  /** Unterkante der Flächen und Zeitmarken: die t-Achse (logarithmisch: der untere Rand). */
  const lo = s.log ? plot.bounds.yMin : 0;
  for (let k = 0; k < count; k++) {
    const v0 = s.a * factor ** k;
    const v1 = v0 * factor;
    plot.polygon(
      [[k * tc, lo], [(k + 1) * tc, lo], [(k + 1) * tc, Y(v0)], [k * tc, Y(v0)]],
      { fill: withAlpha(th.series[4]!, k % 2 ? 0.07 : 0.14) },
    );
    plot.segment([k * tc, Y(v0)], [(k + 1) * tc, Y(v0)], { color: th.series[4], width: 2.5 });
    plot.segment([(k + 1) * tc, Y(v0)], [(k + 1) * tc, Y(v1)], { color: th.series[4], width: 2.5 });
  }
  plot.axes();
  if (s.target) {
    plot.segment([0, Y(s.target.value)], [s.span, Y(s.target.value)], { color: th.series[2], width: 2, dash: [7, 5] });
    plot.text(0, Y(s.target.value), s.target.text, { color: th.series[2], size: 12, align: 'left', offset: [8, -11], weight: '600' });
  }
  for (let k = 0; k < count; k++) {
    const v0 = s.a * factor ** k;
    const v1 = v0 * factor;
    const [x0] = plot.toPx(k * tc, 0);
    const [x1] = plot.toPx((k + 1) * tc, 0);
    const rise = Math.abs(plot.toPx(0, Y(v0))[1] - plot.toPx(0, Y(v1))[1]);
    if (rise > 18 && (k + 1) * tc < s.span * 0.95) {
      plot.text((k + 1) * tc, (Y(v0) + Y(v1)) / 2, s.p > 0 ? view.say('· 2', '× 2') : view.say(': 2', '÷ 2'), { color: th.series[4], size: 13, offset: [6, 0], align: 'left', weight: 'bold' });
    }
    // „T“ nur, wo unter der Kurve Platz ist (logarithmisch stehen dort die Zahlen der t-Achse)
    const room = Math.abs(plot.toPx(0, lo)[1] - plot.toPx(0, Y(Math.min(v0, v1)))[1]);
    if (s.marks && !s.log && room > 24 && x1 - x0 > 34 && (k + 1) * tc < s.span * 0.8) plot.text((k + 0.5) * tc, lo, x1 - x0 > 76 ? `T = ${view.fmt.num(tc, 2)}` : 'T', { color: th.series[4], size: 12, offset: [0, -9], align: 'center', weight: 'bold' });
  }
  if (s.linear) {
    plot.fn((x) => Y(lin(x)), { color: th.series[1], width: 2.5, dash: [9, 5], from: 0, to: s.span });
    const tEnd = lin(s.span) > 0 ? s.span : Math.max(0, -100 / s.p) * 0.85;
    plot.text(tEnd, Y(lin(tEnd)), view.say('linear', 'linear'), { color: th.series[1], size: 12, weight: '600', align: 'right', offset: [-6, -10] });
  }
  plot.fn((x) => Y(f(x)), { color: th.series[0], width: 3.5, from: 0, to: s.span });
  if (s.dots) {
    const every = s.span > 15 ? Math.ceil(s.span / 12) : 1;
    for (let k = 0; k <= s.span; k += every) plot.point(k, Y(f(k)), { color: th.series[0], radius: 3.5 });
  }
  for (const [pt, y] of s.data ?? []) {
    plot.segment([pt, Y(y)], [pt, Y(f(pt))], { color: th.series[1], width: 1, dash: [2, 3] });
    plot.point(pt, Y(y), { color: th.series[1], radius: 6, hollow: true });
  }
  if (s.hit !== undefined && s.target && !s.veiled) {
    plot.segment([s.hit, plot.bounds.yMin], [s.hit, Y(s.target.value)], { color: th.series[4], width: 2, dash: [5, 4] });
    plot.point(s.hit, Y(s.target.value), { color: th.series[4], radius: 7 });
    plot.text(s.hit, lo, `t ≈ ${view.fmt.num(s.hit, 2)}`, { color: th.series[4], size: 13, weight: 'bold', offset: [0, -10], align: 'center' });
  }
  plot.segment([s.t, plot.bounds.yMin], [s.t, Y(f(s.t))], { color: th.series[3], width: 2, dash: [4, 4] });
  plot.point(s.t, Y(f(s.t)), { color: th.series[3], radius: 7 });
  if (!s.veiled) {
    const right = s.t > s.span * 0.62;
    plot.text(s.t, Y(f(s.t)), `${big(f(s.t))}${s.unit ? ` ${s.unit}` : ''}`, { color: th.series[3], size: 14, weight: 'bold', offset: [right ? -10 : 10, -14], align: right ? 'right' : 'left', halo: true, avoid: 24 });
  }
  plot.end();
}
