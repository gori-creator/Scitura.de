/** Ansicht „Schlüssel“: Welche Attribute kennzeichnen jeden Datensatz eindeutig? */
import type { Rect } from '../../../sim-core';
import { paragraph, text, wrap, type View } from './common';
import { PEOPLE, PEOPLE_START, readCols, show, twins } from './data';
import { drawTable } from './grid';
import { badColor, footer, mainColor, okColor, titleRow, valueRows, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const ADD_MAX = PEOPLE.rows.length - PEOPLE_START;
export interface KeyView {
  cols: number[];
  added: number;
  rows: (typeof PEOPLE)['rows'];
  /** Gruppen gleicher Datensätze (Zeilen ab 0). */
  groups: number[][];
  /** `key`: nur die Nummer; `more`: Nummer und Überflüssiges; `lucky`: eindeutig, aber nicht sicher. */
  state: 'none' | 'key' | 'more' | 'lucky' | 'double';
}
export interface KeyState extends KeyView {
  hidden: boolean;
}
export function keyView(code: string, added: number): KeyView {
  const cols = readCols(code, PEOPLE.cols.length);
  const more = Math.min(ADD_MAX, Math.max(0, added));
  const rows = PEOPLE.rows.slice(0, PEOPLE_START + more);
  const groups = cols.length ? twins(rows, cols) : [];
  const state = !cols.length ? 'none' : groups.length ? 'double' : cols[0] === 0 ? (cols.length === 1 ? 'key' : 'more') : 'lucky';
  return { cols, added: more, rows, groups, state };
}
export const colNames = (v: Tv, cols: readonly number[]): string => cols.map((c) => PEOPLE.cols[c]!.name[v.lang]).join(' + ');
export function keyMessage(v: Tv, s: KeyState): Message {
  if (s.state === 'none') return { text: v.tr('yNone'), tone: 'info' };
  const a = colNames(v, s.cols);
  if (s.hidden) return { text: v.tr('yAsk', { a }), tone: 'info' };
  if (s.state === 'double') {
    const g = s.groups[0]!;
    return { text: v.tr('yDouble', { a, x: String(s.rows[g[0]!]![0]), y: String(s.rows[g[1]!]![0]) }), tone: 'no' };
  }
  if (s.state === 'lucky') return { text: v.tr(s.added < ADD_MAX ? 'yLucky' : 'yLuckyAll'), tone: 'info' };
  return { text: v.tr(s.state === 'key' ? 'yKey' : 'yMore'), tone: s.state === 'key' ? 'ok' : 'info' };
}
export function drawKeys(v: View, r: Rect, s: KeyState): void {
  titleRow(v, v.tr('yTitle'), r.w, v.tr('yPeople', { n: s.rows.length }));
  const end = footer(v, r, keyMessage(v, s));
  const wide = !v.compact;
  const y = wide ? 40 : 32;
  const headH = wide ? 46 : 46;
  const rowH = wide ? Math.min(44, (end - y - headH) / PEOPLE.rows.length) : 38;
  const letter = (i: number): string => {
    const k = s.groups.findIndex((g) => g.includes(i));
    return k < 0 ? '' : String.fromCharCode(65 + k);
  };
  const placed = drawTable(
    v,
    { x: 8, y, w: wide ? 500 : r.w - 16 },
    {
      cols: PEOPLE.cols.map((c, i) => ({ name: c.name[v.lang], w: c.w, right: c.type === 'number', key: !s.hidden && s.state === 'key' && i === 0 })),
      rows: s.rows.map((q, i) => ({ cells: q.map((x) => show(x, v.lang, v.fmt)), sign: s.hidden ? '' : letter(i), signColor: badColor(v) })),
      headH,
      rowH,
      mark: (i, c) => {
        if (!s.cols.includes(c)) return null;
        if (i < 0 || s.hidden) return { color: mainColor(v) };
        return letter(i) ? { color: badColor(v), dash: true } : { color: s.state === 'double' ? mainColor(v) : okColor(v) };
      },
      tapHead: (c) => v.tr(s.cols.includes(c) ? 'labDrop' : 'labPick', { a: PEOPLE.cols[c]!.name[v.lang] }),
    },
  );
  const px = wide ? 526 : 8;
  const pw = wide ? r.w - px - 8 : r.w - 16;
  let q = wide ? 40 : placed.bottom + 6;
  const chosen = s.cols.length ? colNames(v, s.cols) : '–';
  text(v, v.tr('yChosen'), px, q + 13, { size: 13, color: v.th.muted });
  if (wide) {
    q += 20;
    q += paragraph(v, chosen, px, q, pw, { size: 14.5, weight: 700, maxLines: 3 }) + 6;
  } else {
    const [line] = wrap(v, chosen, pw - 90, 12.5, 700);
    text(v, line === chosen ? chosen : v.tr('yMany', { n: s.cols.length }), px + pw, q + 13, { size: 12.5, weight: 700, align: 'right' });
    q += 20;
  }
  const twinsN = s.groups.reduce((a, g) => a + g.length, 0);
  q += valueRows(v, { x: px, y: q, w: pw, h: 30 }, [[v.tr('yTwins'), s.hidden || !s.cols.length ? '?' : String(twinsN)]], 22) + 8;
  if (wide) {
    const h = Math.min(170, (end - q - 8) / 2);
    drawTile(v, { x: px, y: end - 2 * h - 8, w: pw, h }, 'ausweis', v.tr('cap_ausweis'));
    drawTile(v, { x: px, y: end - h, w: pw, h }, 'schluesselbund', v.tr('cap_schluesselbund'));
  } else if (end - q > 60) {
    const w = (pw - 8) / 2;
    drawTile(v, { x: px, y: q, w, h: end - q }, 'ausweis');
    drawTile(v, { x: px + w + 8, y: q, w, h: end - q }, 'namensschild');
  }
}
