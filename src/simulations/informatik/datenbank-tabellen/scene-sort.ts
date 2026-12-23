/** Ansicht „Sortieren“: Reihenfolge der Datensätze nach einem oder zwei Attributen. */
import type { Rect } from '../../../sim-core';
import type { Lang } from './common';
import { paragraph, type View } from './common';
import { show, sortRows, TABLES, tableId, type SortKey, type Table, type TableId } from './data';
import { drawTable } from './grid';
import { footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface SortView {
  id: TableId;
  table: Table;
  /** Spalte ab 0. */
  col: number;
  down: boolean;
  /** Zweite Spalte bei Gleichstand, `null`: keine. */
  second: number | null;
  /** Zahlen Zeichen für Zeichen verglichen. */
  asText: boolean;
  order: number[];
  /** Kommt ein Wert in der Spalte mehrfach vor? */
  ties: boolean;
  /** Beispiel für zwei Nachbarn, die als Zahl falsch herum stehen. */
  odd: [number, number] | null;
  row: number;
}
export interface SortState extends SortView {
  hidden: boolean;
}
export function sortView(id: string, col: number, dir: string, second: number, asText: boolean, row: number, lang: Lang): SortView {
  const t = tableId(id);
  const table: Table = TABLES[t];
  const n = table.cols.length;
  const c = Math.min(n, Math.max(1, col)) - 1;
  const down = dir === 'ab';
  const b = second >= 1 && second <= n && second - 1 !== c ? second - 1 : null;
  const text = asText && table.cols[c]!.type === 'number';
  const keys: SortKey[] = [{ col: c, down }, ...(b === null ? [] : [{ col: b, down: false }])];
  const order = sortRows(table, keys, lang, text);
  const values = order.map((i) => table.rows[i]![c]!);
  const nums = text ? values.map(Number) : [];
  const k = nums.findIndex((x, i) => i > 0 && (down ? x > nums[i - 1]! : x < nums[i - 1]!));
  return {
    id: t,
    table,
    col: c,
    down,
    second: b,
    asText: text,
    order,
    ties: values.some((x, i) => i > 0 && show1(x) === show1(values[i - 1]!)),
    odd: k > 0 ? [nums[k - 1]!, nums[k]!] : null,
    row: Math.min(table.rows.length, Math.max(1, row)) - 1,
  };
}
const show1 = (x: unknown): string => JSON.stringify(x);
export function sortMessage(v: Tv, s: SortState): Message {
  const a = s.table.cols[s.col]!.name[v.lang];
  if (s.hidden) return { text: v.tr('sAsk', { a, d: v.tr(s.down ? 'sDown' : 'sUp') }), tone: 'info' };
  if (s.odd) {
    const [x, y] = s.odd.map(String) as [string, string];
    const at = [...x].findIndex((c, i) => c !== y[i]);
    const why = v.tr(s.down ? 'sCharDown' : 'sChar', { p: x[at]!, q: y[at]! });
    return { text: v.tr('sText', { x, y, w: why }), tone: 'no' };
  }
  if (s.asText) return { text: v.tr('sTextOk'), tone: 'info' };
  if (s.ties) return { text: s.second === null ? v.tr('sTie', { a }) : v.tr('sTie2', { a, b: s.table.cols[s.second]!.name[v.lang] }), tone: 'info' };
  return { text: v.tr('sDone', { a }), tone: 'ok' };
}
const PHOTOS: Record<TableId, readonly ImageKey[]> = { buecher: ['buntstifte', 'buecherregal'], tiere: ['hund', 'katze'], raeder: ['fahrrad', 'buntstifte'] };

export function drawSort(v: View, r: Rect, s: SortState): void {
  titleRow(v, v.tr('sTitle'), r.w, s.table.name[v.lang]);
  const end = footer(v, r, sortMessage(v, s));
  const wide = !v.compact;
  const order = s.hidden ? s.table.rows.map((_, i) => i) : s.order;
  const headH = wide ? 40 : 45;
  const y = wide ? 40 : 32;
  const rowH = wide ? Math.min(45, (end - y - headH) / order.length) : 45;
  const arrow = s.down ? '▼' : '▲';
  const placed = drawTable(
    v,
    { x: 8, y, w: wide ? 500 : r.w - 16 },
    {
      cols: s.table.cols.map((c, i) => ({ name: c.name[v.lang] + (i === s.col && wide ? ` ${arrow}` : ''), sub: i === s.col && !wide ? arrow : undefined, w: c.w, right: c.type === 'number' && !(i === s.col && s.asText), key: i === 0 })),
      rows: order.map((i) => ({ cells: s.table.rows[i]!.map((x) => show(x, v.lang, v.fmt)), before: s.hidden ? '' : String(i + 1) })),
      headH,
      rowH,
      id: (i) => order[i]! + 1,
      selected: order.indexOf(s.row),
      mark: (_, c) => (c === s.col ? { color: mainColor(v) } : c === s.second ? { color: warmColor(v), dash: true } : null),
      tapHead: (c) => v.tr('labSort', { a: s.table.cols[c]!.name[v.lang] }),
      tapRow: (i) => v.tr('labRow', { x: show(s.table.rows[order[i]!]![1]!, v.lang, v.fmt) }),
    },
  );
  const c = s.table.cols[s.col]!;
  const px = wide ? 526 : 8;
  const pw = wide ? r.w - px - 8 : r.w - 16;
  let q = wide ? 40 : placed.bottom + 6;
  const now = order.indexOf(s.row) + 1;
  const rows: [string, string][] = [[v.tr('sType'), v.tr(s.asText ? 'type_text' : `type_${c.type}`)]];
  if (!s.hidden) rows.push([v.tr('sMoved', { x: show(s.table.rows[s.row]![1]!, v.lang, v.fmt) }), v.tr('sFromTo', { a: s.row + 1, b: now })]);
  q += valueRows(v, { x: px, y: q, w: pw, h: 60 }, rows, wide ? 24 : 21) + 4;
  if (!s.hidden && (wide || end - q > 32)) q += paragraph(v, v.tr('sHow'), px, q, pw, { size: 12.5, color: v.th.muted, maxLines: wide ? 4 : 2 }) + 8;
  const [a, b] = PHOTOS[s.id];
  if (wide) {
    const h = Math.min(170, (end - q - 8) / 2);
    drawTile(v, { x: px, y: end - 2 * h - 8, w: pw, h }, a!, v.tr(`cap_${a}`));
    drawTile(v, { x: px, y: end - h, w: pw, h }, b!, v.tr(`cap_${b}`));
  }
}
