/**
 * Code-Anzeige und Rahmen des Textfelds.
 *
 * `drawCode` zeigt ein Programm mit Zeilennummern, der Zeile, die gerade
 * läuft (Balken, „▶“, fett – nicht nur Farbe), einer Fehlerzeile („⚠“,
 * gestrichelt) und dem angehängten Aufruf („→“). Ist das Programm länger als
 * die Fläche, zeigt sie einen Ausschnitt um die aktive Zeile.
 *
 * `drawEditorFrame` zeichnet unter dem durchsichtigen Textfeld Hintergrund,
 * Zeilennummern und die Fehlerzeile; die Lage folgt dem Bildlauf des Felds.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { monoFont, tokenizeLine } from '../../../sim-core/info';
import { text, type View } from './common';

export interface CodeView {
  lines: readonly string[];
  /** Zeile, die gerade läuft (1-basiert, 0 = keine). */
  active: number;
  /** Zeile mit Fehler (0 = keine). */
  error: number;
  /** Zeile des angehängten Aufrufs (0 = keiner). */
  callLine: number;
  title?: string;
  /** Gewünschte Schriftgröße (wird bis 11 px verkleinert). */
  size?: number;
}

/** Zeilenhöhe zur Schriftgröße (wie im Textfeld: 1,45). */
export const LINE_FACTOR = 1.45;

/** Erste sichtbare Zeile, damit `focus` im Ausschnitt von `rows` Zeilen liegt. */
export function windowStart(total: number, rows: number, focus: number): number {
  if (total <= rows || focus <= 0) return 0;
  const half = Math.floor(rows / 2);
  return Math.max(0, Math.min(total - rows, focus - 1 - half));
}

export function drawCode(v: View, r: Rect, c: CodeView): void {
  const g = v.g;
  const th = v.th;
  const pad = 8;
  const titleH = c.title ? 22 : 0;
  // Schriftgröße: so groß wie möglich, nicht unter 11 px; lange Programme werden ausgeschnitten
  let size = c.size ?? 15;
  const fitRows = (sz: number) => Math.floor((r.h - 2 * pad - titleH) / (sz * LINE_FACTOR));
  while (size > 11 && fitRows(size) < c.lines.length) size -= 0.5;
  g.save();
  g.font = monoFont(size, 700);
  const numW = g.measureText(String(Math.max(9, c.lines.length))).width + 10;
  const markW = size * 1.2;
  const longest = Math.max(0, ...c.lines.map((l) => g.measureText(l).width));
  const avail = r.w - 2 * pad - markW - numW;
  if (longest > avail && longest > 0) size = Math.max(11, Math.floor(size * (avail / longest) * 10) / 10);
  g.restore();
  const lh = size * LINE_FACTOR;
  const rows = Math.max(1, Math.floor((r.h - 2 * pad - titleH) / lh));
  const focus = c.error || c.active;
  const start = windowStart(c.lines.length, rows, focus);

  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.04);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.18);
  g.lineWidth = 1;
  g.stroke();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  if (c.title) text(v, c.title, r.x + pad + 2, r.y + pad + 12, { size: 12.5, weight: 700, color: th.muted });
  let y = r.y + pad + titleH;
  for (let k = start; k < Math.min(c.lines.length, start + rows); k++) {
    const n = k + 1;
    const active = n === c.active;
    const err = n === c.error;
    const call = n === c.callLine;
    if (active || err) {
      const col = err ? th.series[1]! : th.series[0]!;
      g.fillStyle = withAlpha(col, th.dark ? 0.32 : 0.16);
      g.fillRect(r.x + 3, y, r.w - 6, lh);
      g.fillStyle = col;
      g.fillRect(r.x + 3, y, 4, lh);
      if (err) {
        g.setLineDash([4, 3]);
        g.strokeStyle = col;
        g.strokeRect(r.x + 3.5, y + 0.5, r.w - 7, lh - 1);
        g.setLineDash([]);
      }
    }
    if (call) {
      g.strokeStyle = withAlpha(th.text, 0.25);
      g.beginPath();
      g.moveTo(r.x + 6, y);
      g.lineTo(r.x + r.w - 6, y);
      g.stroke();
    }
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    const my = y + lh / 2 + 1;
    const mark = err ? '⚠' : active ? '▶' : call ? '→' : '';
    if (mark) {
      g.font = monoFont(size, 700);
      g.fillStyle = err ? th.series[1]! : active ? th.series[0]! : th.muted;
      g.fillText(mark, r.x + pad, my);
    }
    let cx = r.x + pad + markW;
    g.font = monoFont(size);
    g.fillStyle = th.muted;
    g.textAlign = 'right';
    g.fillText(call ? '' : String(n), cx + numW - 10, my);
    g.textAlign = 'left';
    cx += numW;
    for (const t of tokenizeLine(c.lines[k]!)) {
      g.font = monoFont(size, active || err || t.kind === 'keyword' ? 700 : 400);
      g.fillStyle = t.kind === 'keyword' ? th.series[4]! : t.kind === 'number' ? th.series[5]! : t.kind === 'comment' ? th.muted : call ? th.series[0]! : th.text;
      g.fillText(t.text, cx, my);
      cx += g.measureText(t.text).width;
    }
    y += lh;
  }
  // Hinweis auf ausgeblendete Zeilen
  if (start > 0) text(v, '⋮', r.x + r.w - 14, r.y + pad + titleH + 10, { size: 13, color: th.muted, align: 'center' });
  if (start + rows < c.lines.length) text(v, '⋮', r.x + r.w - 14, r.y + r.h - 8, { size: 13, color: th.muted, align: 'center' });
  g.restore();
}

export interface EditorFrame {
  /** Zahl der Zeilen im Textfeld. */
  count: number;
  /** Fehlerzeile (0 = keine). */
  error: number;
  /** Bildlauf des Textfelds in Bühnenkoordinaten. */
  scroll: number;
  /** Schriftgröße im Textfeld (Bühnenkoordinaten). */
  size: number;
  /** Breite der Spalte mit Zeilennummern. */
  gutter: number;
  /** Innenabstand oben. */
  top: number;
  focused: boolean;
}

/** Hintergrund, Zeilennummern und Fehlerzeile unter dem Textfeld. */
export function drawEditorFrame(v: View, r: Rect, f: EditorFrame): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = f.focused ? th.series[0]! : withAlpha(th.text, 0.25);
  g.lineWidth = f.focused ? 2 : 1;
  g.stroke();
  g.beginPath();
  g.rect(r.x, r.y + 2, r.w, r.h - 4);
  g.clip();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.035);
  g.fillRect(r.x, r.y, f.gutter - 4, r.h);
  const lh = f.size * LINE_FACTOR;
  g.font = monoFont(Math.max(11, f.size - 2));
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (let k = 0; k < Math.max(1, f.count); k++) {
    const y = r.y + f.top + k * lh - f.scroll;
    if (y + lh < r.y || y > r.y + r.h) continue;
    if (k + 1 === f.error) {
      g.fillStyle = withAlpha(th.series[1]!, th.dark ? 0.3 : 0.15);
      g.fillRect(r.x + 2, y, r.w - 4, lh);
      g.fillStyle = th.series[1]!;
      g.fillRect(r.x + 2, y, 4, lh);
    }
    g.fillStyle = k + 1 === f.error ? th.series[1]! : th.muted;
    g.fillText(k + 1 === f.error ? `⚠${k + 1}` : String(k + 1), r.x + f.gutter - 10, y + lh / 2 + 1);
  }
  g.restore();
}
