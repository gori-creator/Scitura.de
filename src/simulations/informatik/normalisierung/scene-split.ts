/** Ansicht „Zerlegen“: von der Liste über die 1. und 2. zur 3. Normalform. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { depOf, exampleOf, isBoth, listForm, others, repeats, tablesAt, type Example } from './data';
import { badColor, footer, okColor, titleRow, type Message, type Tv } from './parts';
import type { Grid } from './rel';
import { drawGrids, fitRow, type Item, type Mark } from './table';
import { drawTile, EXAMPLE_TILE } from './tiles';
import { say } from './words';

export const LEVELS = 3;
export interface SplitView {
  e: Example;
  step: number;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export const splitView = (key: string, step: number): Omit<SplitView, 'hidden'> => ({ e: exampleOf(key), step: Math.min(Math.max(0, step), LEVELS) });
export const tablesOf = (e: Example, step: number): Grid[] => (step ? tablesAt(e, step) : [listForm(e)]);
/** Spalten, die gegen die nächste Normalform verstoßen. */
export function offenders(e: Example, step: number): string[] {
  if (step === 0) return listForm(e).cols.flatMap((c, i) => (listForm(e).rows.some((r) => r[i]!.includes('\n')) ? [c.name] : []));
  if (step === 1) return others(e).filter((c) => !isBoth(depOf(e, c)));
  if (step === 2) return others(e).filter((c) => depOf(e, c).from[0] === e.via);
  return [];
}
export function splitMessage(tv: Tv, s: SplitView): Message {
  const { tr, lang } = tv;
  const { e, step } = s;
  if (s.hidden && s.blocked) return { text: tr('locked'), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const n = (x: string) => say(x, lang);
  const c = offenders(e, step).map(n).join(', ');
  if (step === 0) return { text: tr('z0'), tone: 'no' };
  if (step === 1) return { text: tr('z1', { c }), tone: 'no' };
  if (step === 2) return { text: tr('z2', { c, v: n(e.via) }), tone: 'no' };
  return { text: tr('z3', { n: tablesAt(e, 3).length }), tone: 'ok' };
}
export function drawSplit(v: View, r: Rect, s: SplitView): void {
  const { e } = s;
  const wide = !v.compact;
  titleRow(v, `${e.title[v.lang]}: ${v.tr(`nf${s.step}`)}`, r.w, v.tr('step', { n: s.step, m: LEVELS }));
  const bottom = footer(v, r, splitMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 34 : 28;
  const tables = tablesOf(e, s.step);
  if (!s.hidden || !s.step) {
    const bad = s.hidden ? [] : offenders(e, s.step);
    const build = (rowH: number): Item[] =>
      tables.map((t) => ({
        t,
        o: {
          fill: tables.length === 1,
          rowH,
          mark: (row: number, col: number): Mark | null => (row < 0 && bad.includes(t.cols[col]!.name) && !t.cols[col]!.pk ? 'bad' : null),
        },
      }));
    const gap = wide ? 16 : 10;
    // Unter den Tabellen bleibt Platz für Zähler und Regel
    y += drawGrids(v, { x: 8, y, w }, build(fitRow(v, w, bottom - y - 104, wide ? 22 : 18, build, gap)), gap).h + 12;
  } else y += paragraph(v, v.tr('zHide'), 8, y, w, { size: 14, color: v.th.muted }) + 10;
  const n = repeats(e, tables);
  if (s.step && !s.hidden && bottom - y > 20) {
    text(v, v.tr('zRepeats', { n }), 8, y + 12, { size: 13.5, weight: 700, color: n ? badColor(v) : okColor(v) });
    y += 22;
  }
  if (bottom - y > 40) {
    heading(v, v.tr(s.step === LEVELS ? 'zRuleEnd' : 'zRule'), 8, y + 8);
    y += 14;
    y += paragraph(v, v.tr(`rule${Math.min(LEVELS, s.step + 1)}`), 8, y, w, { size: 13, maxLines: 4 }) + 8;
  }
  if (bottom - y > 80) drawTile(v, { x: 8, y, w, h: Math.min(230, bottom - y) }, s.step === LEVELS ? 'schubladen' : EXAMPLE_TILE[e.key]!);
}
