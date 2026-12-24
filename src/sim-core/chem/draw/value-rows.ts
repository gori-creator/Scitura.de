/**
 * Vergleich mehrerer Stoffe in Zeilen: kleines Bild (z. B. Skelettformel), Name und Balken mit Wert.
 * Der gewählte Stoff ist hinterlegt. Negative Werte wachsen von der Null-Linie nach links.
 */
import { roundRect, subText, withAlpha } from '../../draw';
import { wrapLines } from '../../task-sheet';
import type { ChemTheme } from './atoms';

export interface ValueRow {
  name: string;
  value: number;
  /** Zeichnet das kleine Bild in das Feld */
  picture?: (box: { x: number; y: number; w: number; h: number }) => void;
}

export interface ValueRowsOptions {
  theme: ChemTheme;
  title: string;
  rows: readonly ValueRow[];
  selected: number;
  format: (v: number) => string;
  /** Merksatz unter den Zeilen; entfällt, wenn der Platz fehlt */
  note?: string;
}

export function drawValueRows(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, o: ValueRowsOptions): void {
  const t = o.theme;
  const font = (size: number, weight: number): string => `${weight} ${size}px ${t.font}`;
  g.save();
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = t.text;
  g.font = font(13.5, 700);
  g.fillText(o.title, r.x, r.y + 13);
  g.font = font(12.5, 500);
  const noteLines = o.note ? wrapLines(o.note, r.w, (x) => g.measureText(x).width) : [];
  const top = r.y + 22;
  const noteH = noteLines.length ? noteLines.length * 17 + 8 : 0;
  const n = o.rows.length;
  const withNote = (r.y + r.h - top - noteH) / n >= 38;
  const rowH = Math.min(108, (r.y + r.h - top - (withNote ? noteH : 0)) / n);
  const tall = rowH >= 37;
  const pictures = tall && o.rows.some((x) => x.picture);
  const picW = pictures ? Math.min(rowH * 1.25, r.w * 0.3, 96) : 0;

  const values = o.rows.map((x) => x.value);
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  g.font = font(12, 800);
  const valueW = Math.max(...values.map((v) => g.measureText(o.format(v)).width)) + 7;
  const names = o.rows.map((x) => x.name);
  const nameW = tall ? 0 : Math.min(r.w * 0.5, Math.max(...names.map((s) => g.measureText(s).width)) + 8);
  const x0 = r.x + picW + (pictures ? 12 : 0) + nameW + (lo < 0 ? valueW : 0);
  const free = r.x + r.w - x0 - (hi > 0 ? valueW : 0);
  const X = (v: number): number => x0 + ((v - lo) / (hi - lo || 1)) * free;

  o.rows.forEach((row, k) => {
    const y = top + k * rowH;
    const mid = y + rowH / 2;
    const sel = k === o.selected;
    if (sel && tall) {
      g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.2 : 0.08);
      roundRect(g, r.x - 7, y + 2, r.w + 14, rowH - 4, 8);
      g.fill();
    }
    if (pictures) row.picture?.({ x: r.x, y: y + 5, w: picW, h: rowH - 10 });
    const color = sel ? t.text : t.muted;
    const weight = sel ? 800 : 550;
    const left = tall ? r.x + picW + (pictures ? 12 : 0) : r.x + nameW - 7;
    const room = tall ? r.x + r.w - left : nameW - 7;
    let size = tall ? 13 : 12;
    g.font = font(size, weight);
    const w = g.measureText(row.name).width;
    if (w > room) size = Math.max(11, (size * room) / w);
    subText(g, row.name, left, tall ? mid - 10 : mid, { size, weight, color, family: t.font, align: tall ? 'left' : 'right' });
    const bar = tall ? Math.min(14, rowH * 0.26) : rowH * 0.64;
    const by = tall ? mid + 2 : mid - bar / 2;
    const a = X(0);
    const b = X(row.value);
    g.fillStyle = sel ? t.series[0]! : withAlpha(t.series[0]!, t.dark ? 0.42 : 0.32);
    roundRect(g, Math.min(a, b), by, Math.max(2, Math.abs(b - a)), bar, 2);
    g.fill();
    if (lo < 0) {
      // Null-Linie nur am Balken, sonst läuft sie durch die Namen
      g.fillStyle = t.axis;
      g.fillRect(a - 0.75, by - 3, 1.5, bar + 6);
    }
    g.fillStyle = color;
    g.font = font(12, sel ? 800 : 550);
    g.textAlign = row.value < 0 ? 'right' : 'left';
    g.textBaseline = 'middle';
    g.fillText(o.format(row.value), row.value < 0 ? b - 5 : b + 5, by + bar / 2 + 0.5);
  });
  if (withNote && noteLines.length) {
    g.font = font(12.5, 500);
    g.fillStyle = t.muted;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    noteLines.forEach((l, i) => g.fillText(l, r.x, top + n * rowH + 20 + i * 17));
  }
  g.restore();
}
