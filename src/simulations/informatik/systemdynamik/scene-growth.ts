/** Ansicht „Wachstum“: linear, exponentiell, beschränkt, logistisch – mit Vergleichskurve und Zuwachs je Jahr. */
import type { Rect } from '../../../sim-core';
import { drawChart, type Series } from './chart';
import type { View } from './common';
import { doubling, gains, GROWTHS, growthSystem, loopOf, peakYear, run, varied, YEARS, type Growth, type System, type Variant } from './model';
import { chips, drawModel, footer, mainColor, okColor, titleRow, warmColor, type Message, type Pipe, type Tv } from './parts';

export interface GrowthState {
  id: Growth;
  start: number;
  r: number;
  k: number;
  variant: Variant;
  sys: System;
  list: number[];
  other: number[] | null;
  hidden: boolean;
}
/** Bei linearem und exponentiellem Wachstum spielt die Grenze keine Rolle. */
export const hasLimit = (id: Growth): boolean => id === 'beschr' || id === 'logi';
export function growthState(id: Growth, start: number, r: number, k: number, variant: Variant, hidden = false): GrowthState {
  const sys = growthSystem(id, start, r, k);
  const use: Variant = variant === 'grenze' && !hasLimit(id) ? 'aus' : variant;
  const second = varied(id, start, r, k, use);
  return { id, start, r, k, variant: use, sys, list: run(sys, 1, YEARS), other: second && run(second, 1, YEARS), hidden };
}
export function growthMessage(v: Tv, s: GrowthState): Message {
  const n = (x: number) => v.fmt.num(x, 0);
  if (s.hidden) return { text: v.tr('gAsk'), tone: 'info' };
  const end = s.list.at(-1)!;
  if (s.other) return { text: v.tr('gCompare', { w: v.tr(`wv_${s.variant}`), a: n(end), b: n(s.other.at(-1)!) }), tone: 'info' };
  if (s.id === 'linear') return { text: v.tr('gLinear', { r: s.r, b: n(end) }), tone: 'info' };
  if (s.start === 0 && s.id !== 'beschr') return { text: v.tr('gZero'), tone: 'info' };
  if (s.id === 'expo') {
    const d = doubling(s.list);
    return { text: d ? v.tr(d === 1 ? 'gExpoOne' : 'gExpo', { r: s.r, d }) : v.tr('gExpoSlow', { r: s.r }), tone: 'info' };
  }
  if (s.start === s.k) return { text: v.tr('gFull'), tone: 'info' };
  if (s.id === 'beschr') return { text: v.tr('gLimited', { r: s.r, k: n(s.k) }), tone: 'info' };
  if (s.start >= s.k / 2) return { text: v.tr('gLogLate'), tone: 'info' };
  const y = peakYear(s.list);
  if (y === YEARS) return { text: v.tr('gLogEarly'), tone: 'info' };
  return { text: v.tr('gLogistic', { y, b: n(s.list[y - 1]!), k: n(s.k) }), tone: 'info' };
}
/** Formeln der Flüsse als Text. */
export function growthPipes(v: Tv, s: Pick<GrowthState, 'id' | 'r' | 'k'>): { inn: Pipe; out: Pipe | null } {
  const kind = { linear: 'fest', expo: 'anteil', beschr: 'frei', logi: 'anteil' } as const;
  const inn: Pipe = { name: v.tr('gIn'), formula: v.tr(`f_${kind[s.id]}`, { c: s.r, p: s.r, k: s.k }), loop: loopOf(kind[s.id], 'in') };
  return { inn, out: s.id === 'logi' ? { name: v.tr('gCrowd'), formula: v.tr('f_enge', { p: s.r, k: s.k }), loop: 'minus' } : null };
}
export function drawGrowth(v: View, r: Rect, s: GrowthState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('gTitle'), r.w, wide ? v.tr('gSpan', { n: YEARS }) : '');
  const end = footer(v, r, growthMessage(v, s));
  let y = 30;
  y +=
    chips(
      v,
      8,
      y,
      r.w - 16,
      GROWTHS.map((id, i) => ({ id: `g${i}`, label: v.tr(`wm_${id}`), active: id === s.id })),
      wide ? 4 : 2,
    ) + 8;
  const left: Rect = { x: 8, y, w: wide ? 372 : r.w - 16, h: 136 };
  const pipes = growthPipes(v, s);
  drawModel(v, left, { stock: v.tr('gStock'), value: v.fmt.num(s.start, 0), ...pipes });
  y += left.h + 8;
  const series = (list: readonly number[], first = 0): (readonly [number, number])[] => (s.hidden ? list.slice(0, 1) : list).map((b, i) => [i + first, b] as const);
  const curves: Series[] = [{ points: series(s.list), color: mainColor(v), label: v.tr('gCurve') }];
  if (s.other) curves.push({ points: series(s.other), color: warmColor(v), label: v.tr(`wv_${s.variant}`), dash: true });
  const main: Rect = wide ? { x: 396, y: 84, w: r.w - 404, h: end - 84 } : { x: 8, y, w: r.w - 16, h: (end - y) * 0.6 };
  drawChart(v, main, curves, {
    x: v.tr('gYears'),
    y: v.tr('gStock'),
    xMax: YEARS,
    level: hasLimit(s.id) ? { y: s.k, label: v.tr('gLimit', { k: v.fmt.num(s.k, 0) }) } : null,
  });
  const low: Rect = wide ? { x: 8, y: y + 2, w: 372, h: end - y - 2 } : { x: 8, y: y + main.h + 2, w: r.w - 16, h: end - y - main.h - 2 };
  const gain = s.hidden ? [] : gains(s.list).map((g, i) => [i + 1, g] as const);
  drawChart(v, low, [{ points: gain, color: okColor(v), label: v.tr('gGain'), bars: true }], { x: v.tr('gYears'), y: '', xMax: YEARS });
}
