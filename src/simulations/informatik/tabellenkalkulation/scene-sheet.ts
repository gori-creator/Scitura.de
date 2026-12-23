/** Ansicht „Tabelle“: Zelle antippen, Adresse, Inhalt und Wert lesen, Inhalt ändern. */
import type { Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { calculate, contentText, dependents, formatOf, readEdits, sheetOf, TABLE_IDS, tableOf, valueText, type Table, type TableId } from './data';
import { errorText, failed, isFormula, parse, usedCells, type Content, type Sheet, type Value } from './formula';
import { drawGrid } from './grid';
import { deepColor, footer, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface SheetView {
  id: TableId;
  table: Table;
  /** Gewählte Zelle. */
  key: string;
  edits: Map<string, string>;
  sheet: Sheet;
  value: (key: string) => Value;
  hidden: boolean;
}
/** Zelle in der Tabelle; Unbekanntes führt zur ersten Formel. */
export function cellIn(t: Table, key: string, fallback: string): string {
  const m = /^([A-F])([1-8])$/.exec(key.toUpperCase());
  return m && m[1]!.charCodeAt(0) - 65 < t.cols && Number(m[2]) <= t.rows ? m[0] : fallback;
}
export const FIRST_CELL: Record<TableId, string> = { kiosk: 'D2', sport: 'E2', wetter: 'E1' };
export function sheetView(id: string, key: string, code: string, lang: Tv['lang']): Omit<SheetView, 'hidden'> {
  const tid = TABLE_IDS.find((t) => t === id) ?? 'kiosk';
  const table = tableOf(tid);
  const edits = readEdits(code, table);
  const sheet = sheetOf(table, lang, edits);
  const cell = calculate(sheet);
  return { id: tid, table, key: cellIn(table, key, FIRST_CELL[tid]), edits, sheet, value: (k) => cell(k.charCodeAt(0) - 65, Number(k.slice(1))) };
}
const cellsUsed = (c: Content): string[] => (isFormula(c) ? usedCells(c) : []);
/** „B2, C2“; lange Listen werden gekürzt. */
export const listText = (keys: readonly string[], max = 6): string => (keys.length > max ? `${keys.slice(0, max).join(', ')} …` : keys.join(', '));
export function kindOf(c: Content | undefined): 'empty' | 'number' | 'text' | 'formula' | 'broken' {
  if (c === undefined) return 'empty';
  if (isFormula(c)) return 'formula';
  if (typeof c === 'number') return 'number';
  return c.startsWith('=') ? 'broken' : 'text';
}
export function sheetMessage(v: Tv, s: SheetView): Message {
  const content = s.sheet.get(s.key);
  const kind = kindOf(content);
  const say = (key: string, vars: Record<string, string | number> = {}, tone: Message['tone'] = 'info') => ({ text: v.tr(key, { z: s.key, ...vars }), tone });
  if (kind === 'broken') {
    const p = parse(String(content), v.lang);
    return p.ok ? say('tEmpty') : say(`f_${p.problem}`, { w: p.word }, 'no');
  }
  if (kind === 'formula') {
    if (s.hidden) return say('tAsk');
    const value = s.value(s.key);
    if (failed(value)) return say(`e_${value.error}`, { e: errorText(value.error, v.lang) }, 'no');
    const used = cellsUsed(content!);
    return used.length ? say('tFormula', { l: listText(used) }) : say('tAlone');
  }
  const next = dependents(s.sheet, s.key, cellsUsed);
  if (kind === 'empty') return say('tEmpty');
  return next.length ? say(kind === 'number' ? 'tNumber' : 'tTextUsed', { l: listText(next) }) : say(kind === 'number' ? 'tNumberFree' : 'tText');
}

const PHOTOS: Record<TableId, readonly ImageKey[]> = { kiosk: ['brezel', 'saft'], sport: ['sandgrube', 'massband'], wetter: ['thermometer', 'wetterstation'] };
export function drawSheet(v: View, r: Rect, s: SheetView): void {
  const { tr } = v;
  titleRow(v, tr('tTitle'), r.w, tr(`tab_${s.id}`));
  const bottom = footer(v, r, sheetMessage(v, s));
  const wide = !v.compact;
  const content = s.sheet.get(s.key);
  const uses = content === undefined ? [] : cellsUsed(content);
  const next = dependents(s.sheet, s.key, cellsUsed);
  const w = wide ? Math.min(500, r.w * 0.66) : r.w - 16;
  const top = wide ? 74 : 78;
  // Eingabezeile wie in echten Programmen: links die Adresse, rechts der Inhalt
  const bar: Rect = { x: 8, y: 34, w, h: 32 };
  panel(v, bar);
  text(v, s.key, bar.x + 10, bar.y + 16, { size: 15, weight: 700, base: 'middle' });
  text(v, contentText(content, v.lang) || tr('tNothing'), bar.x + 48, bar.y + 16, { size: 14.5, weight: 700, mono: content !== undefined, base: 'middle', color: content === undefined ? v.th.muted : v.th.text });
  const rowH = Math.min(wide ? 56 : 43, (bottom - top - 24 - (wide ? 24 : 0)) / s.table.rows);
  const h = 24 + rowH * s.table.rows;
  drawGrid(
    v,
    { x: 8, y: top, w, h },
    {
      cols: s.table.cols,
      rows: s.table.rows,
      selected: s.key,
      tap: (key) => tr('labCell', { z: key, w: cellShown(v, s, key) || tr('tNothing') }),
      cell: (key) => {
        const c = s.sheet.get(key);
        const frame = uses.includes(key) ? warmColor(v) : next.includes(key) ? okColor(v) : undefined;
        return { text: cellShown(v, s, key), right: typeof s.value(key) !== 'string', bold: key.endsWith('1') || isFormula(c), frame, dash: frame === okColor(v), mark: s.edits.has(key) ? '✎' : undefined, markColor: deepColor(v) };
      },
    },
  );
  const under = top + h + 18;
  if (wide) text(v, tr('tLegend'), 10, under - 2, { size: 12, color: v.th.muted });
  const x = wide ? w + 24 : 8;
  const pw = r.w - x - 8;
  let y = wide ? 34 : under - 8;
  const value = s.value(s.key);
  const facts: [string, string][] = [
    [tr('tKind'), tr(`kind_${kindOf(content)}`)],
    [tr('tValue'), s.hidden && isFormula(content) ? '?' : valueText(value, v.fmt, v.lang, formatOf(s.table, s.key)) || '–'],
  ];
  for (const [name, val] of facts) {
    text(v, name, x, y + 13, { size: 12.5, color: v.th.muted });
    text(v, val, x + pw, y + 13, { size: 14.5, weight: 700, align: 'right' });
    y += 24;
  }
  y += paragraph(v, tr('tHow'), x, y, pw, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 8;
  const photos = PHOTOS[s.id];
  const room = bottom - y;
  if (wide) {
    const each = (room - 8) / 2;
    photos.forEach((k, i) => drawTile(v, { x, y: y + i * (each + 8), w: pw, h: each }, k, tr(`cap_${k}`)));
  } else if (room > 70) photos.forEach((k, i) => drawTile(v, { x: x + (i * (pw + 8)) / 2, y, w: (pw - 8) / 2, h: room }, k));
}
function cellShown(v: Tv, s: SheetView, key: string): string {
  if (s.hidden && isFormula(s.sheet.get(key))) return '?';
  return valueText(s.value(key), v.fmt, v.lang, formatOf(s.table, key));
}
