/** Wertetabelle auf der Zeichenfläche (Zahlen rechtsbündig, Zeilen mit Brüchen höher). */
import { roundRect, withAlpha, type Rect } from '../index';
import { fitSize, text, type View } from './common';

export interface TableSpec {
  head: readonly string[];
  rows: readonly (readonly string[])[];
  /** Hervorgehobene Zeile (Index in `rows`) */
  active?: number;
  /** Hervorgehobene Zelle [Zeile, Spalte] */
  cell?: readonly [number, number];
  /** Spaltenbreiten im Verhältnis */
  widths?: readonly number[];
  size?: number;
}

export const ROW_H = 19;
/** Zusätzliche Höhe einer Zeile mit Bruch, Integral oder Summenzeichen. */
export const TALL = 13;
export const tableHeight = (rows: number, tall = 0): number => (rows + 1) * ROW_H + 6 + tall * TALL;
const isTall = (cells: readonly string[]): boolean => cells.some((s) => /\\[fis]\{/.test(s));

/** Zeigt die Zeilen, die in die Höhe passen; bei mehr Zeilen die ersten, „⋮“ und die letzten. Die Zeile `active` bleibt immer sichtbar. */
export function visibleRows(total: number, height: number, active?: number): number[] {
  const fit = Math.max(3, Math.floor((height - 6) / ROW_H) - 1);
  if (total <= fit) return Array.from({ length: total }, (_, i) => i);
  const head = 2;
  const tail = Math.max(1, fit - head - 1);
  const rows = [...Array.from({ length: head }, (_, i) => i), -1, ...Array.from({ length: tail }, (_, i) => total - tail + i)];
  // Fiele die gewählte Zeile in die Lücke, tritt sie an die Stelle der ersten Zeile danach
  if (active === undefined || active < 0 || rows.includes(active)) return rows;
  if (active === head) [rows[head], rows[head + 1]] = [active, -1];
  else rows[head + 1] = active;
  return rows;
}

export function drawTable(v: View, r: Rect, t: TableSpec): number {
  const g = v.g;
  const n = t.head.length;
  const widths = t.widths ?? Array(n).fill(1);
  const sum = widths.reduce((a, b) => a + b, 0);
  const xs: number[] = [r.x];
  for (let i = 0; i < n; i++) xs.push(xs[i]! + (widths[i]! / sum) * r.w);
  const extra = (cells: readonly string[]) => (isTall(cells) ? TALL : 0);
  const headH = ROW_H + extra(t.head);
  const list = visibleRows(t.rows.length, r.h - headH + ROW_H - t.rows.reduce((s, c) => s + extra(c), 0), t.active ?? t.cell?.[0]);
  const rowH = list.map((i) => (i < 0 ? ROW_H : ROW_H + extra(t.rows[i]!)));
  const h = headH + rowH.reduce((s, x) => s + x, 0) + 4;
  g.save();
  roundRect(g, r.x, r.y, r.w, h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.06);
  g.fillRect(r.x + 3, r.y + headH, r.w - 6, 1);
  g.restore();
  const size = t.size ?? 12.5;
  const cell = (s: string, col: number, y: number, weight: number) => {
    const w = xs[col + 1]! - xs[col]! - 8;
    text(v, s, xs[col + 1]! - 5, y, { size: fitSize(v, s, w, size, weight), weight, align: 'right', base: 'middle' });
  };
  t.head.forEach((s, i) => cell(s, i, r.y + headH / 2 + 1, 700));
  let top = r.y + headH + 2;
  list.forEach((idx, k) => {
    const lh = rowH[k]!;
    const y = top + lh / 2;
    top += lh;
    if (idx < 0) {
      text(v, '⋮', r.x + r.w / 2, y, { size: 13, align: 'center', base: 'middle', color: v.th.muted });
      return;
    }
    if (idx === t.active) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.3 : 0.16);
      g.fillRect(r.x + 3, y - lh / 2, r.w - 6, lh);
      g.restore();
    }
    if (t.cell && idx === t.cell[0]) {
      const c = t.cell[1];
      g.save();
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2;
      g.strokeRect(xs[c]! + 1, y - lh / 2 + 1, xs[c + 1]! - xs[c]! - 2, lh - 2);
      g.restore();
    }
    t.rows[idx]!.forEach((s, i) => cell(s, i, y, 400));
  });
  return h;
}
