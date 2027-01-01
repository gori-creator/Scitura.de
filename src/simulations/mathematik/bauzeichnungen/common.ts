/** Gemeinsames aller Ansichten: Bausteine aus dem Tafel-Kern und Eigenes dieser Simulation. */
import { withAlpha } from '../../../sim-core';
import { fitSize, panel, text, type View } from '../../../sim-core/math-board';
export * from '../../../sim-core/math-board';

/** Einheiten und Wörter, die im Fließtext an der Zahl davor kleben. */
export const UNITS = 's|m|h|km|kg|cm|€|%|Jahre|Jahr|years|year';

/** Kleine Tabelle mit Kopfzeile; erste Spalte links, die anderen rechtsbündig. */
export function table(v: View, x: number, y: number, w: number, rows: readonly (readonly string[])[], o: { size?: number; widths?: readonly number[] } = {}): number {
  const size = o.size ?? 13;
  const cols = rows[0]!.length;
  const parts = o.widths ?? [1.4, ...Array.from({ length: cols - 1 }, () => 1)];
  const sum = parts.reduce((a, b) => a + b, 0);
  const rowH = Math.round(size * 1.75);
  const h = rows.length * rowH + 6;
  panel(v, { x, y, w, h });
  rows.forEach((row, r) => {
    let cx = x + 8;
    const base = y + 3 + r * rowH + rowH / 2;
    row.forEach((cell, c) => {
      const cw = ((w - 16) * parts[c]!) / sum;
      const weight = r === 0 || c === 0 ? 700 : 500;
      const k = fitSize(v, cell, cw - 6, size, weight);
      text(v, cell, c === 0 ? cx : cx + cw, base, { size: k, weight, base: 'middle', align: c === 0 ? 'left' : 'right', color: r === 0 ? v.th.muted : v.th.text });
      cx += cw;
    });
    if (r === 0) {
      v.g.fillStyle = withAlpha(v.th.text, 0.18);
      v.g.fillRect(x + 8, y + 3 + rowH, w - 16, 1);
    }
  });
  return h;
}
export const tableHeight = (rows: number, size = 13): number => rows * Math.round(size * 1.75) + 6;
