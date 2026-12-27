/** Ansicht „Verbund“: zerlegte Tabellen Zeile für Zeile wieder zusammensetzen. */
import type { Rect } from '../../../sim-core';
import type { View } from './common';
import { badTables, exampleOf, tablesAt, type Example } from './data';
import { footer, titleRow, type Message, type Tv } from './parts';
import { joinFrom, type Grid, type Joined } from './rel';
import { drawGrid, drawGrids, fitRow, planGrid, type GridLook, type Item } from './table';
import { drawTile } from './tiles';
import { say } from './words';

export type Cut = 'gut' | 'schlecht';
export interface JoinView {
  e: Example;
  cut: Cut;
  tables: Grid[];
  /** Tabelle, deren Zeilen nacheinander drankommen. */
  first: number;
  step: number;
  steps: number;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function joinView(key: string, cut: Cut, step: number): Omit<JoinView, 'hidden'> {
  const e = exampleOf(key);
  const tables = cut === 'gut' ? tablesAt(e, 3) : badTables(e);
  const first = cut === 'gut' ? tables.length - 1 : 0;
  const steps = tables[first]!.rows.length;
  return { e, cut, tables, first, steps, step: Math.min(Math.max(0, step), steps) };
}
/** Ergebniszeilen der ersten `n` Schritte, je Schritt eine Gruppe. */
export const joinSteps = (s: Pick<JoinView, 'e' | 'tables' | 'first'>, n: number): Joined[][] => Array.from({ length: n }, (_, k) => joinFrom(s.tables, s.first, k, s.e.cols));
export const isReal = (e: Example, row: readonly string[]): boolean => e.rows.some((r) => r.every((x, i) => x === row[i]));
export function joinMessage(tv: Tv, s: JoinView): Message {
  const { tr, lang } = tv;
  if (s.hidden && s.blocked) return { text: tr('locked'), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const n = (x: string) => say(x, lang);
  const t = n(s.tables[s.first]!.name);
  if (!s.step) return { text: tr(s.cut === 'gut' ? 'jStart' : 'jStartBad', { t, v: n(s.e.via) }), tone: 'info' };
  const all = joinSteps(s, s.step);
  const rows = all.flat();
  const wrong = rows.filter((q) => !isReal(s.e, q.row)).length;
  if (s.step === s.steps) return wrong ? { text: tr('jBad', { n: rows.length, k: wrong }), tone: 'no' } : { text: tr('jGood', { n: rows.length }), tone: 'ok' };
  const last = all.at(-1)!;
  const bad = last.filter((q) => !isReal(s.e, q.row)).length;
  if (bad) return { text: tr('jRowBad', { r: s.step, k: last.length, b: bad }), tone: 'no' };
  return { text: tr('jRow', { r: s.step, t, k: last.length }), tone: 'info' };
}
export function drawJoin(v: View, r: Rect, s: JoinView): void {
  const { e } = s;
  const wide = !v.compact;
  titleRow(v, `${e.title[v.lang]}: ${v.tr(`cut_${s.cut}`)}`, r.w, v.tr('step', { n: s.step, m: s.steps }));
  const bottom = footer(v, r, joinMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 34 : 28;
  const groups = s.hidden ? [] : joinSteps(s, s.step);
  const last = groups.at(-1) ?? [];
  const total = joinSteps(s, s.steps).flat().length;
  const build = (rowH: number): Item[] =>
    s.tables.map((t, ti) => ({
      t,
      o: { rowH, active: ti === s.first, mark: (row: number) => (row >= 0 && last.some((q) => q.used[ti] === row) ? (ti === s.first ? ('hot' as const) : ('ok' as const)) : null) },
    }));
  const gap = wide ? 12 : 6;
  // Kopf des Ergebnisses: schmal stehen die Spaltennamen senkrecht
  const need = (wide ? 41 : 104) + total * 14 + gap;
  y += drawGrids(v, { x: 8, y, w }, build(fitRow(v, w, bottom - y - need, wide ? 18 : 17, build, gap)), gap).h + gap;
  const flat = groups.flat();
  const from = flat.length - last.length;
  const result: Grid = { name: v.tr('jResult', { n: flat.length }), cols: e.cols.map((c) => ({ name: c, pk: e.pk.includes(c) })), rows: flat.map((q) => q.row) };
  // Zeilenhöhe so, dass das ganze Ergebnis Platz hat
  const o: GridLook = { fill: true, minRows: total, sign: (row) => (isReal(e, flat[row]!.row) ? '✓' : '✗'), mark: (row) => (row >= from && row >= 0 ? (isReal(e, flat[row]!.row) ? 'new' : 'bad') : null) };
  const headH = planGrid(v, { ...result, rows: [] }, w, { ...o, minRows: 0 }).h;
  if (s.step) drawGrid(v, 8, y, w, result, { ...o, rowH: Math.max(14, Math.min(wide ? 20 : 19, (bottom - y - headH) / total)) });
  else if (bottom - y > 60) drawTile(v, { x: 8, y, w, h: Math.min(230, bottom - y) }, s.cut === 'gut' ? 'puzzle' : 'papierstuecke');
}
