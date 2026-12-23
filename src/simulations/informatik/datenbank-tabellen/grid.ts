/** Tabelle zeichnen: Attributnamen im Kopf, Datensätze als Zeilen, Markierungen je Feld und Zeile. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { mainColor } from './parts';

export interface Mark {
  color: string;
  dash?: boolean;
  strong?: boolean;
}
export interface TableLook {
  cols: readonly { name: string; w: number; right?: boolean; key?: boolean; sub?: string }[];
  rows: readonly { cells: readonly string[]; faded?: boolean; sign?: string; signColor?: string; before?: string }[];
  headH: number;
  rowH: number;
  /** Marke eines Feldes; Zeile -1 ist der Kopf. */
  mark?: (row: number, col: number) => Mark | null;
  tapHead?: (col: number) => string | null;
  /** Einzelne Felder antippbar. */
  tapCell?: (row: number, col: number) => string | null;
  /** Ganze Zeile antippbar. */
  tapRow?: (row: number) => string | null;
  /** Nummer des Datensatzes in der Kennung einer Tippfläche (Standard: Zeile ab 1). */
  id?: (row: number) => number;
  /** Gewählte Zeile mit dickem Rahmen. */
  selected?: number;
}
export const SIGN_W = 22;
/** Kürzt so weit, bis der Text passt. */
export function fitText(v: View, s: string, w: number, size: number, weight: number): { s: string; size: number } {
  while (size > 11 && measure(v, s, size, weight) > w) size -= 0.5;
  let t = s;
  while (t.length > 2 && measure(v, t, size, weight) > w + 2) t = `${t.slice(0, -2)}…`;
  return { s: t, size };
}
export interface Placed {
  cell: (row: number, col: number) => Rect;
  row: (row: number) => Rect;
  bottom: number;
}
export function drawTable(v: View, r: { x: number; y: number; w: number }, o: TableLook): Placed {
  const g = v.g;
  const th = v.th;
  const id = o.id ?? ((i: number) => i + 1);
  const signs = o.rows.some((q) => q.sign !== undefined);
  const lead = o.rows.some((q) => q.before !== undefined) ? (r.w < 400 ? 22 : 30) : 0;
  const w = r.w - (signs ? SIGN_W : 0) - lead;
  const x0 = r.x + lead;
  const total = o.cols.reduce((a, c) => a + c.w, 0);
  const xs = o.cols.reduce<number[]>((a, c) => [...a, a.at(-1)! + (c.w / total) * w], [x0]);
  const h = o.headH + o.rowH * o.rows.length;
  const cell = (row: number, c: number): Rect => ({ x: xs[c]!, y: row < 0 ? r.y : r.y + o.headH + row * o.rowH, w: xs[c + 1]! - xs[c]!, h: row < 0 ? o.headH : o.rowH });
  const row = (i: number): Rect => ({ x: x0, y: r.y + o.headH + i * o.rowH, w, h: o.rowH });
  g.save();
  g.fillStyle = th.bg;
  g.fillRect(x0, r.y, w, h);
  g.fillStyle = withAlpha(mainColor(v), th.dark ? 0.3 : 0.14);
  g.fillRect(x0, r.y, w, o.headH);
  g.strokeStyle = withAlpha(th.text, 0.22);
  g.lineWidth = 1;
  g.beginPath();
  for (const x of xs) {
    g.moveTo(x, r.y);
    g.lineTo(x, r.y + h);
  }
  for (let i = -1; i <= o.rows.length; i++) {
    const y = i < 0 ? r.y : r.y + o.headH + i * o.rowH;
    g.moveTo(x0, y);
    g.lineTo(x0 + w, y);
  }
  g.stroke();
  g.restore();
  const shade = (i: number, c: number) => {
    const m = o.mark?.(i, c);
    if (!m) return;
    const q = cell(i, c);
    g.save();
    g.fillStyle = withAlpha(m.color, (th.dark ? 0.28 : 0.15) + (m.strong ? 0.1 : 0));
    g.fillRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2);
    g.strokeStyle = m.color;
    g.lineWidth = m.strong ? 3 : 1.8;
    if (m.dash) g.setLineDash([5, 3]);
    g.strokeRect(q.x + 1.5, q.y + 1.5, q.w - 3, q.h - 3);
    g.restore();
  };
  const size = v.compact ? 12.5 : 14;
  o.cols.forEach((c, k) => {
    shade(-1, k);
    const q = cell(-1, k);
    const t = fitText(v, c.name, q.w - 9, size, 700);
    // Der Kopf steht über den Werten: bei Zahlen rechts
    const left = c.right ? q.x + q.w - 5 - measure(v, t.s, t.size, 700) : q.x + 5;
    text(v, t.s, left, q.y + q.h / 2 + 1, { size: t.size, weight: 700, base: 'middle' });
    if (c.sub) text(v, c.sub, q.x + q.w / 2, q.y + q.h - 9, { size: 12, weight: 700, align: 'center', base: 'middle', color: mainColor(v) });
    // Schlüssel werden wie in Datenbank-Schemata unterstrichen
    if (c.key) {
      g.save();
      g.fillStyle = th.text;
      g.fillRect(left, q.y + q.h / 2 + 9, measure(v, t.s, t.size, 700), 1.6);
      g.restore();
    }
    const tap = o.tapHead?.(k);
    if (tap) v.hit(`h${k + 1}`, q, tap);
  });
  o.rows.forEach((line, i) => {
    line.cells.forEach((s, k) => {
      shade(i, k);
      const q = cell(i, k);
      const right = o.cols[k]!.right;
      const t = fitText(v, s, q.w - 9, size, 500);
      text(v, t.s, right ? q.x + q.w - 5 : q.x + 5, q.y + q.h / 2 + 1, { size: t.size, weight: 500, align: right ? 'right' : 'left', base: 'middle', color: line.faded ? th.muted : undefined });
      const tap = o.tapCell?.(i, k);
      if (tap) v.hit(`c${id(i)}_${k + 1}`, q, tap);
    });
    const q = row(i);
    if (line.before) text(v, line.before, r.x + lead - 7, q.y + q.h / 2 + 1, { size: 12, align: 'right', base: 'middle', color: th.muted });
    if (line.sign) text(v, line.sign, x0 + w + SIGN_W / 2, q.y + q.h / 2 + 1, { size: 15, weight: 700, align: 'center', base: 'middle', color: line.signColor });
    const tap = o.tapRow?.(i);
    if (tap) v.hit(`r${id(i)}`, { ...q, w: w + (signs ? SIGN_W : 0) }, tap);
  });
  if (o.selected !== undefined && o.rows[o.selected]) {
    const q = row(o.selected);
    g.save();
    g.strokeStyle = mainColor(v);
    g.lineWidth = 3;
    g.strokeRect(q.x, q.y, q.w, q.h);
    g.restore();
  }
  return { cell, row, bottom: r.y + h };
}
