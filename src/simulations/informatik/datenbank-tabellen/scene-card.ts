/** Ansicht „Karte und Tabelle“: Ein Datensatz als Karteikarte und als Zeile; Fachwörter am Beispiel. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { show, TABLES, tableId, type Table, type TableId } from './data';
import { drawTable, fitText, type Mark } from './grid';
import { footer, mainColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export const KINDS = ['wert', 'datensatz', 'attribut', 'tabelle'] as const;
export type Kind = (typeof KINDS)[number];
export interface CardView {
  id: TableId;
  table: Table;
  /** Zeile und Spalte ab 0. */
  row: number;
  col: number;
  kind: Kind;
}
export interface CardState extends CardView {
  /** Aufgabenlink: Fachwort noch verdeckt. */
  hidden: boolean;
}
export function cardView(id: string, row: number, col: number, kind: string): CardView {
  const t = tableId(id);
  const table: Table = TABLES[t];
  return { id: t, table, row: Math.min(table.rows.length, Math.max(1, row)) - 1, col: Math.min(table.cols.length, Math.max(1, col)) - 1, kind: KINDS.find((k) => k === kind) ?? 'wert' };
}
/** Gehört das Feld zur Markierung? */
export const marked = (s: CardView, row: number, col: number): boolean => (s.kind === 'tabelle' ? true : s.kind === 'attribut' ? col === s.col : row === s.row && (s.kind === 'datensatz' || col === s.col));

export function cardMessage(v: Tv, s: CardState): Message {
  if (s.hidden) return { text: v.tr('kAsk'), tone: 'info' };
  const c = s.table.cols[s.col]!;
  const x = show(s.table.rows[s.row]![s.col]!, v.lang, v.fmt);
  const vars = { a: c.name[v.lang], x, n: s.table.rows.length, m: s.table.cols.length, t: s.table.name[v.lang], y: v.tr(`type_${c.type}`), o: s.table.one[v.lang] };
  return { text: v.tr(`k_${s.kind}`, vars), tone: 'info' };
}
const PHOTOS: Record<TableId, readonly [ImageKey, ImageKey]> = { buecher: ['bibliotheksbuch', 'karteikasten'], tiere: ['hund', 'klemmbrett'], raeder: ['fahrrad', 'fahrradstaender'] };

export function drawCardView(v: View, r: Rect, s: CardState): void {
  titleRow(v, v.tr('kTitle'), r.w, s.table.name[v.lang]);
  const end = footer(v, r, cardMessage(v, s));
  const wide = !v.compact;
  const top = 34;
  const accent = s.kind === 'wert' ? warmColor(v) : mainColor(v);
  const mark = (row: number, col: number): Mark | null => {
    if (row < 0) return s.kind === 'attribut' && col === s.col ? { color: accent, strong: true } : null;
    return marked(s, row, col) ? { color: accent, strong: s.kind === 'wert' } : null;
  };
  // Auf dem Handy ist nur Platz für sechs Zeilen: Der Ausschnitt folgt dem gewählten Datensatz
  const shown = wide ? s.table.rows.length : 6;
  const from = Math.max(0, s.row - shown + 1);
  const rows = s.table.rows.slice(from, from + shown);
  const cardH = wide ? 178 : 142;
  const tx = wide ? 246 : 8;
  const ty = wide ? top + 4 : top + cardH + 10;
  const headH = 32;
  const rowH = wide ? Math.min(46, (end - ty - headH) / rows.length) : 45;
  drawTable(
    v,
    { x: tx, y: ty, w: r.w - tx - 8 },
    {
      cols: s.table.cols.map((c, i) => ({ name: c.name[v.lang], w: c.w, right: c.type === 'number', key: i === 0 })),
      rows: rows.map((q) => ({ cells: q.map((x) => show(x, v.lang, v.fmt)) })),
      headH,
      rowH,
      id: (i) => from + i + 1,
      mark: (i, c) => mark(i < 0 ? -1 : from + i, c),
      tapCell: (i, c) => v.tr('labCell', { a: s.table.cols[c]!.name[v.lang], x: show(rows[i]![c]!, v.lang, v.fmt), n: from + i + 1 }),
    },
  );
  if (!wide && rows.length < s.table.rows.length) text(v, v.tr('kPart', { a: from + 1, b: from + rows.length, n: s.table.rows.length }), 10, ty + headH + rowH * rows.length + 15, { size: 12, color: v.th.muted });
  drawIndexCard(v, { x: 8, y: top + 4, w: wide ? 222 : r.w * 0.6, h: cardH }, s, accent);
  const [a, b] = PHOTOS[s.id];
  if (wide) {
    const y = top + cardH + 16;
    drawTile(v, { x: 8, y, w: 222, h: end - y }, a, v.tr(`cap_${a}`));
  } else drawTile(v, { x: r.w * 0.6 + 16, y: top + 4, w: r.w * 0.4 - 24, h: cardH }, b);
}
/** Der gewählte Datensatz als Karteikarte: links die Attribute, rechts die Werte. */
function drawIndexCard(v: View, r: Rect, s: CardState, accent: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = s.kind === 'datensatz' ? accent : withAlpha(v.th.text, 0.45);
  g.lineWidth = s.kind === 'datensatz' ? 3 : 1.4;
  g.stroke();
  g.restore();
  text(v, v.tr('kCard', { o: s.table.one[v.lang] }), r.x + 10, r.y + 18, { size: 13, weight: 700 });
  const h = (r.h - 30) / s.table.cols.length;
  const nameW = Math.max(...s.table.cols.map((c) => measure(v, `${c.name[v.lang]}:`, 13))) + 10;
  s.table.cols.forEach((c, i) => {
    const y = r.y + 26 + i * h;
    const on = (what: 'name' | 'value') => (what === 'name' ? s.kind === 'attribut' && i === s.col : s.kind === 'wert' && i === s.col);
    const plate = (x: number, w: number) => {
      g.save();
      roundRect(g, x, y + 1, w, h - 2, 4);
      g.fillStyle = withAlpha(accent, v.th.dark ? 0.32 : 0.2);
      g.fill();
      g.strokeStyle = accent;
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    };
    if (on('name')) plate(r.x + 6, nameW - 2);
    if (on('value')) plate(r.x + nameW + 6, r.w - nameW - 12);
    text(v, `${c.name[v.lang]}:`, r.x + 10, y + h / 2 + 1, { size: 13, base: 'middle', color: v.th.muted });
    const t = fitText(v, show(s.table.rows[s.row]![i]!, v.lang, v.fmt), r.w - nameW - 20, 13.5, 600);
    text(v, t.s, r.x + nameW + 11, y + h / 2 + 1, { size: t.size, weight: 600, base: 'middle' });
  });
}
/** Fachwort zur Markierung. */
export const termOf = (v: Tv, s: CardView): string => v.tr(`term_${s.kind}`);
