/** Die Tabelle auf der Zeichenfläche: Spaltenbuchstaben, Zeilennummern, Zellen, Markierungen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { mainColor } from './parts';
import { addr, colName } from './formula';

export interface Cell {
  text: string;
  /** Zahlen stehen rechts, Texte links. */
  right?: boolean;
  bold?: boolean;
  /** Farbiger Rahmen mit heller Füllung. */
  frame?: string;
  dash?: boolean;
  /** Kleines Zeichen oben links, z. B. ✓. */
  mark?: string;
  markColor?: string;
}
export interface GridOptions {
  cols: number;
  rows: number;
  cell: (key: string) => Cell;
  selected?: string;
  /** Antippbare Zellen; ohne Angabe keine. */
  tap?: (key: string) => string | null;
}
const HEAD_W = 26;
const HEAD_H = 24;
/** Zeichnet die Tabelle und gibt die Lage der Zellen zurück. */
export function drawGrid(v: View, r: Rect, o: GridOptions): (key: string) => Rect {
  const g = v.g;
  const th = v.th;
  const cw = (r.w - HEAD_W) / o.cols;
  const rh = Math.max(12, (r.h - HEAD_H) / o.rows);
  const at = (key: string): Rect => ({ x: r.x + HEAD_W + (key.charCodeAt(0) - 65) * cw, y: r.y + HEAD_H + (Number(key.slice(1)) - 1) * rh, w: cw, h: rh });
  const chosen = o.selected ?? '';
  g.save();
  g.fillStyle = th.bg;
  g.fillRect(r.x, r.y, r.w, HEAD_H + rh * o.rows);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.12 : 0.07);
  g.fillRect(r.x, r.y, r.w, HEAD_H);
  g.fillRect(r.x, r.y, HEAD_W, HEAD_H + rh * o.rows);
  // Spalte und Zeile der gewählten Zelle sind im Kopf hervorgehoben: So liest man die Adresse ab
  if (chosen) {
    const c = at(chosen);
    g.fillStyle = withAlpha(mainColor(v), 0.35);
    g.fillRect(c.x, r.y, cw, HEAD_H);
    g.fillRect(r.x, c.y, HEAD_W, rh);
  }
  g.restore();
  const head = (s: string, x: number, y: number, on: boolean) => text(v, s, x, y, { size: 13, weight: on ? 700 : 500, align: 'center', base: 'middle', color: on ? th.text : th.muted });
  for (let c = 0; c < o.cols; c++) head(colName(c), r.x + HEAD_W + (c + 0.5) * cw, r.y + HEAD_H / 2, chosen[0] === colName(c));
  for (let i = 1; i <= o.rows; i++) head(String(i), r.x + HEAD_W / 2, r.y + HEAD_H + (i - 0.5) * rh, Number(chosen.slice(1)) === i);
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.beginPath();
  for (let c = 0; c <= o.cols; c++) {
    g.moveTo(r.x + HEAD_W + c * cw, r.y);
    g.lineTo(r.x + HEAD_W + c * cw, r.y + HEAD_H + rh * o.rows);
  }
  for (let i = 0; i <= o.rows; i++) {
    g.moveTo(r.x, r.y + HEAD_H + i * rh);
    g.lineTo(r.x + r.w, r.y + HEAD_H + i * rh);
  }
  g.stroke();
  g.restore();
  for (let i = 1; i <= o.rows; i++)
    for (let c = 0; c < o.cols; c++) {
      const key = addr(c, i);
      const b = at(key);
      const cell = o.cell(key);
      if (cell.frame) {
        g.save();
        g.fillStyle = withAlpha(cell.frame, th.dark ? 0.28 : 0.16);
        g.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
        g.strokeStyle = cell.frame;
        g.lineWidth = 2;
        if (cell.dash) g.setLineDash([5, 3]);
        g.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
        g.restore();
      }
      cellText(v, b, cell);
      const label = o.tap?.(key);
      if (label) v.hit(`c${key}`, b, label);
    }
  if (chosen) {
    const b = at(chosen);
    g.save();
    g.strokeStyle = mainColor(v);
    g.lineWidth = 3;
    g.strokeRect(b.x, b.y, b.w, b.h);
    g.restore();
  }
  return at;
}
function cellText(v: View, b: Rect, c: Cell): void {
  if (c.mark) text(v, c.mark, b.x + 5, b.y + 13, { size: 12, weight: 700, color: c.markColor });
  if (!c.text) return;
  const weight = c.bold ? 700 : 500;
  let size = v.compact ? 13 : 14;
  while (size > 11 && measure(v, c.text, size, weight) > b.w - 8) size -= 0.5;
  let s = c.text;
  while (s.length > 2 && measure(v, s, size, weight) > b.w - 6) s = `${s.slice(0, -2)}…`;
  text(v, s, c.right ? b.x + b.w - 5 : b.x + 5, b.y + b.h / 2 + (c.mark && b.h < 44 ? 4 : 1), { size, weight, align: c.right ? 'right' : 'left', base: 'middle' });
}
export const GRID_HEAD = HEAD_H;
