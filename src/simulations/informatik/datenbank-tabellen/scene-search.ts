/** Ansicht „Suchen“: ein oder zwei Bedingungen, für jeden Datensatz einzeln geprüft. */
import type { Formatter, Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { holds, OPS, problemOf, readInput, show, TABLES, tableId, type Condition, type Op, type Problem, type Table, type TableId } from './data';
import { drawTable } from './grid';
import { badColor, footer, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';
import type { Lang } from './common';

export const JOINS = ['aus', 'und', 'oder'] as const;
export type Join = (typeof JOINS)[number];
export interface SearchView {
  id: TableId;
  table: Table;
  conds: readonly Condition[];
  join: Join;
  /** Je Datensatz: Welche Bedingung gilt? */
  tests: boolean[][];
  match: boolean[];
  count: number;
  /** Erste unlesbare Eingabe mit der Nummer ihrer Bedingung. */
  problem: { k: number; why: Problem } | null;
  /** Nur Treffer zeigen. */
  only: boolean;
  row: number;
}
export interface SearchState extends SearchView {
  hidden: boolean;
}
/** Bedingung aus den Reglern; die Spalte zählt dort ab 1. */
export const condition = (col: number, op: string, input: string): Condition => ({ col: Math.min(5, Math.max(1, col)) - 1, op: OPS.find((o) => o === op) ?? 'eq', input });

export function searchView(id: string, first: Condition, join: string, second: Condition, only: boolean, row: number, lang: Lang, fmt: Formatter): SearchView {
  const t = tableId(id);
  const table: Table = TABLES[t];
  const how = JOINS.find((j) => j === join) ?? 'aus';
  const conds = how === 'aus' ? [first] : [first, second];
  const bad = conds.map((c) => problemOf(table, c));
  const k = bad.findIndex((b) => b !== null);
  const tests = table.rows.map((r) => conds.map((c) => holds(r[c.col]!, c, table.cols[c.col]!.type, lang, fmt)));
  const match = tests.map((q) => k < 0 && (how === 'oder' ? q.some(Boolean) : q.every(Boolean)));
  return { id: t, table, conds, join: how, tests, match, count: match.filter(Boolean).length, problem: k < 0 ? null : { k: k + 1, why: bad[k]! }, only, row: Math.min(table.rows.length, Math.max(1, row)) - 1 };
}
const SIGNS: Record<Op, string> = { eq: '=', ne: '≠', lt: '<', gt: '>', has: '∋' };
/** Bedingung als Text, z. B. „Jahr > 2010“. */
export function condText(v: Tv, t: Table, c: Condition): string {
  const name = t.cols[c.col]!.name[v.lang];
  const type = t.cols[c.col]!.type;
  const read = readInput(c.input, type);
  // „ja“ aus einem Link steht auf Englisch als „yes“ da
  const x = type === 'text' || c.op === 'has' ? v.tr('quote', { x: c.input.trim() }) : typeof read === 'boolean' ? show(read, v.lang, v.fmt) : c.input.trim() || '…';
  return c.op === 'has' ? v.tr('fHas', { a: name, x }) : `${name} ${SIGNS[c.op]} ${x}`;
}
export const wholeText = (v: Tv, s: SearchView): string => s.conds.map((c) => condText(v, s.table, c)).join(` ${v.tr(`join_${s.join}`)} `);

export function searchMessage(v: Tv, s: SearchState): Message {
  if (s.problem) return { text: v.tr(`p_${s.problem.why}`, { k: s.problem.k }), tone: 'no' };
  if (s.hidden) return { text: v.tr('fAsk'), tone: 'info' };
  if (s.only) return { text: v.tr('fOnly', { k: s.count, n: s.table.rows.length }), tone: s.count ? 'ok' : 'info' };
  const name = show(s.table.rows[s.row]![1]!, v.lang, v.fmt);
  const q = s.tests[s.row]!;
  if (q.length === 1) return { text: v.tr(q[0] ? 'fYes1' : 'fNo1', { x: name }), tone: 'info' };
  const n = q.filter(Boolean).length;
  return { text: v.tr(`f_${s.join}_${n}`, { x: name }), tone: 'info' };
}
const PHOTOS: Record<TableId, readonly ImageKey[]> = { buecher: ['buecherregal', 'lupe'], tiere: ['katze', 'lupe'], raeder: ['fahrradstaender', 'sieb'] };

export function drawSearch(v: View, r: Rect, s: SearchState): void {
  titleRow(v, v.tr(s.only ? 'fTitleOnly' : 'fTitle'), r.w, s.hidden || s.problem ? s.table.name[v.lang] : v.tr('fCount', { k: s.count, n: s.table.rows.length }));
  const end = footer(v, r, searchMessage(v, s));
  const wide = !v.compact;
  const open = !s.hidden && !s.problem;
  const list = s.table.rows.map((_, i) => i).filter((i) => !(open && s.only) || s.match[i]);
  const w = wide ? 500 : r.w - 16;
  let y = 32;
  y += paragraph(v, wholeText(v, s), 10, y, w - 4, { size: wide ? 16 : 13.5, weight: 700, maxLines: 2 }) + 6;
  const headH = wide ? 40 : 45;
  const rowH = wide ? Math.min(44, (end - y - headH) / s.table.rows.length) : 45;
  const placed = drawTable(
    v,
    { x: 8, y, w },
    {
      cols: s.table.cols.map((c, i) => ({ name: c.name[v.lang], w: c.w, right: c.type === 'number', key: i === 0 })),
      rows: list.map((i) => ({
        cells: s.table.rows[i]!.map((x) => show(x, v.lang, v.fmt)),
        faded: open && !s.match[i],
        sign: open ? (s.match[i] ? '✓' : '–') : '',
        signColor: s.match[i] ? okColor(v) : v.th.muted,
      })),
      headH,
      rowH,
      id: (i) => list[i]! + 1,
      selected: list.indexOf(s.row) < 0 ? undefined : list.indexOf(s.row),
      // Ob eine einzelne Bedingung gilt, steht am Feld: gefüllt ja, gestrichelt nein
      mark: (i, c) => {
        if (i < 0 || !open) return null;
        const k = s.conds.map((q, j) => (q.col === c ? j : -1)).filter((j) => j >= 0);
        if (!k.length) return null;
        const ok = k.every((j) => s.tests[list[i]!]![j]);
        return { color: ok ? okColor(v) : badColor(v), dash: !ok };
      },
      tapHead: (c) => v.tr('labHead', { a: s.table.cols[c]!.name[v.lang] }),
      tapRow: (i) => v.tr('labRow', { x: show(s.table.rows[list[i]!]![1]!, v.lang, v.fmt) }),
    },
  );
  const px = wide ? 526 : 8;
  const pw = wide ? r.w - px - 8 : r.w - 16;
  y = wide ? 36 : placed.bottom + 8;
  if (open && (wide || end - y > 30)) {
    y += checks(v, { x: px, y, w: pw }, s) + 8;
  }
  const [a, b] = PHOTOS[s.id];
  if (wide) {
    const h = Math.min(190, (end - y - 8) / 2);
    drawTile(v, { x: px, y: end - 2 * h - 8, w: pw, h }, a!, v.tr(`cap_${a}`));
    drawTile(v, { x: px, y: end - h, w: pw, h }, b!, v.tr(`cap_${b}`));
  } else if (end - y > 80) drawTile(v, { x: 8, y, w: pw, h: Math.min(170, end - y) }, a!);
}
/** Prüfung des gewählten Datensatzes, eine Zeile je Bedingung. */
function checks(v: View, r: { x: number; y: number; w: number }, s: SearchState): number {
  const row = s.table.rows[s.row]!;
  let y = r.y;
  text(v, v.tr('fCheck', { x: show(row[1]!, v.lang, v.fmt) }), r.x, y + 13, { size: 13.5, weight: 700 });
  y += 20;
  s.conds.forEach((c, k) => {
    const ok = s.tests[s.row]![k]!;
    const x = show(row[c.col]!, v.lang, v.fmt);
    const line = `${ok ? '✓' : '✗'} ${condText(v, s.table, c)}: ${v.tr(ok ? 'fTrue' : 'fFalse', { x })}`;
    y += paragraph(v, line, r.x, y, r.w, { size: 13, color: ok ? okColor(v) : badColor(v), weight: 600, maxLines: 2 });
  });
  return y - r.y;
}
