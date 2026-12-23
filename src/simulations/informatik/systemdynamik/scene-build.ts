/** Ansicht „Modell bauen“: zu Messwerten den passenden Zufluss und Abfluss wählen. */
import type { Rect } from '../../../sim-core';
import { drawChart, type Series } from './chart';
import { heading, paragraph, type View } from './common';
import { course, deviation, FITS, inFlow, measured, outFlow, SETS, setOf, type DataSet, type InKind, type OutKind } from './data';
import { IN_KINDS, loopOf, OUT_KINDS, type Flow } from './model';
import { badColor, chips, drawModel, footer, mainColor, okColor, titleRow, warmColor, type Message, type Pipe, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface BuildState {
  set: DataSet;
  inn: InKind;
  out: OutKind;
  list: number[];
  /** Mittlere Abweichung in Prozent der Spannweite. */
  off: number;
  hidden: boolean;
}
export function buildState(id: unknown, inn: InKind, out: OutKind, hidden = false): BuildState {
  const set = setOf(id);
  return { set, inn, out, list: course(set, inn, out), off: deviation(set, inn, out), hidden };
}
export function buildMessage(v: Tv, s: BuildState): Message {
  if (s.hidden) return { text: v.tr('bAsk'), tone: 'info' };
  if (s.inn === 'kein' && s.out === 'kein') return { text: v.tr('bNone'), tone: 'info' };
  const p = v.fmt.num(s.off, 1);
  if (s.off <= FITS) return { text: v.tr('bFits', { p }), tone: 'ok' };
  return { text: v.tr(s.off > 100 ? 'bWide' : 'bOff', { p }), tone: 'no' };
}
/** Formel eines Flusses mit Zahlen und Einheit. */
export function formula(v: Tv, d: DataSet, f: Flow): string {
  return v.tr(`f_${f.kind}`, { c: `${v.fmt.num(f.c, 1)}`, p: v.fmt.num(f.c * 100, 0), k: v.fmt.num(f.to ?? d.k, 0) });
}
const PICTURE: Record<string, ImageKey> = { wanne: 'badewanne', tee: 'thermometer', bakterien: 'petrischale', fische: 'fisch', stausee: 'stausee' };
export function drawBuild(v: View, r: Rect, s: BuildState): void {
  const wide = !v.compact;
  titleRow(v, v.tr(v.compact ? 'bTitleS' : 'bTitle'), r.w, s.hidden ? '' : v.tr('bDev', { p: s.off > 999 ? '> 999' : v.fmt.num(s.off, 1) }));
  const end = footer(v, r, buildMessage(v, s));
  let y = 30;
  y +=
    chips(
      v,
      8,
      y,
      r.w - 16,
      SETS.map((d, i) => ({ id: `b${i}`, label: d.name[v.lang], active: d === s.set })),
      5,
      wide ? 13 : 11.5,
    ) + 6;
  const w = wide ? 400 : r.w - 16;
  const [a, b] = [inFlow(s.set, s.inn), outFlow(s.set, s.out)];
  const pipe = (name: string, f: Flow, side: 'in' | 'out'): Pipe | null => (f.kind === 'kein' ? null : { name, formula: formula(v, s.set, f), loop: loopOf(f.kind, side) });
  drawModel(v, { x: 8, y, w, h: wide ? 136 : 132 }, { stock: s.set.name[v.lang], value: `${s.set.start}`, inn: pipe(v.tr('tIn'), a, 'in'), out: pipe(v.tr('tOut'), b, 'out') });
  y += (wide ? 136 : 132) + 8;
  heading(v, v.tr('bIn'), 8, y + 10, okColor(v));
  y += 16;
  y +=
    chips(
      v,
      8,
      y,
      w,
      IN_KINDS.map((k, i) => ({ id: `i${i}`, label: v.tr(`k_${k}`), active: k === s.inn })),
      wide ? 5 : 3,
    ) + 6;
  heading(v, v.tr('bOut'), 8, y + 10, badColor(v));
  y += 16;
  y +=
    chips(
      v,
      8,
      y,
      w,
      OUT_KINDS.map((k, i) => ({ id: `o${i}`, label: v.tr(`k_${k}`), active: k === s.out })),
      wide ? 5 : 3,
    ) + 8;
  if (wide && end - y > 30) paragraph(v, s.set.story[v.lang], 8, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
  const points = measured(s.set);
  const list: Series[] = [{ points, color: warmColor(v), label: v.tr('bData'), dots: 'only' }];
  if (!s.hidden) list.push({ points: s.list.map((x, t) => [t, x] as const), color: mainColor(v), label: v.tr('bModel') });
  const area: Rect = wide ? { x: 424, y: 82, w: r.w - 432, h: 216 } : { x: 8, y, w: r.w - 16, h: end - y };
  drawChart(v, area, list, { x: s.set.time[v.lang], y: s.set.unit[v.lang], xMax: s.set.steps, yMax: Math.max(...points.map(([, q]) => q)) * 1.15, clip: true });
  if (wide) drawTile(v, { x: 424, y: 304, w: r.w - 432, h: end - 304 }, PICTURE[s.set.id]!);
}
