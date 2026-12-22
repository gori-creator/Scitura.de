/**
 * Bausteine mehrerer Ansichten: Meldung, Alphabetstreifen, Textpaare
 * (Klartext oben, Geheimtext unten) und fortlaufender Text in Festbreite.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET, letterIndex } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';

export type Tone = 'info' | 'ok' | 'no';

/** Farbe des Klartexts bzw. Geheimtexts (überall gleich, dazu immer beschriftet). */
export const plainColor = (v: View): string => v.th.series[0]!;
export const cipherColor = (v: View): string => v.th.series[3]!;

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '') + s;
  const size = v.compact ? 13 : 13.5;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

/** Ein Feld mit einem Buchstaben. */
export function letterCell(v: View, r: Rect, c: string, o: { color: string; strong?: boolean; faint?: boolean; size?: number; mark?: boolean }): void {
  const g = v.g;
  const pad = r.w < 22 ? 0.75 : 1.5;
  g.save();
  roundRect(g, r.x + pad, r.y, r.w - 2 * pad, r.h, 4);
  g.fillStyle = withAlpha(o.color, (o.strong ? 0.4 : o.faint ? 0.05 : 0.14) + (v.th.dark ? 0.08 : 0));
  g.fill();
  g.strokeStyle = o.strong ? o.color : withAlpha(o.color, 0.4);
  g.lineWidth = o.strong ? 2.5 : 1;
  if (o.faint) g.setLineDash([3, 3]);
  g.stroke();
  g.restore();
  if (c) text(v, c, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: o.size ?? Math.min(17, r.w * 0.68), weight: 700, mono: true, align: 'center', base: 'middle' });
  if (o.mark) {
    g.save();
    g.fillStyle = o.color;
    g.beginPath();
    g.arc(r.x + r.w - 4, r.y + 4, 3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

/** Zahl der Reihen des Alphabetstreifens und seine Höhe. */
export function stripSize(v: View, cellH = 25): { cols: number; h: number } {
  const cols = v.compact ? 13 : 26;
  return { cols, h: (26 / cols) * (2 * cellH + 8) - 8 };
}

/** Klartextalphabet über dem Geheimtextalphabet; `active` = Nummer des Klartextbuchstabens. */
export function drawStrip(v: View, x: number, y: number, w: number, alphabet: string, active: number | null, cellH = 25): number {
  const { cols, h } = stripSize(v, cellH);
  const cw = w / cols;
  for (let i = 0; i < 26; i++) {
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * (2 * cellH + 8);
    letterCell(v, { x: cx, y: cy, w: cw, h: cellH }, ALPHABET[i]!, { color: plainColor(v), strong: i === active, size: 14 });
    letterCell(v, { x: cx, y: cy + cellH, w: cw, h: cellH }, alphabet[i]!, { color: cipherColor(v), strong: i === active, size: 14 });
  }
  return h;
}

/** Alphabet mit Nummern (A = 0 bis Z = 25) als Rechenhilfe; gibt die Höhe zurück. */
export function drawNumbers(v: View, x: number, y: number, w: number): number {
  const cols = v.compact ? 13 : 26;
  const cw = w / cols;
  for (let i = 0; i < 26; i++) {
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * 46;
    letterCell(v, { x: cx, y: cy, w: cw, h: 24 }, ALPHABET[i]!, { color: plainColor(v), size: 14 });
    text(v, String(i), cx + cw / 2, cy + 37, { size: 11.5, align: 'center', color: v.th.muted });
  }
  return (26 / cols) * 46 - 4;
}

export interface PairOptions {
  /** So viele Zeichen sind schon übersetzt. */
  pos: number;
  /** Farbe der oberen und unteren Zeile. */
  top: string;
  bottom: string;
  /** Nummern A = 0 … Z = 25 an den Zellen. */
  numbers?: boolean;
  /** Diese Zeichen (obere Zeile) hervorheben. */
  highlight?: string | null;
  /** Tippfläche je Zeichen. */
  hit?: boolean;
}

/** Platz jedes Zeichens (Spalte, Reihe); Umbruch zwischen Wörtern, nur überlange Wörter werden geteilt. */
export function pairCells(t: string, cols: number): { cells: { col: number; row: number }[]; rows: number } {
  const cells: { col: number; row: number }[] = [];
  let col = 0;
  let row = 0;
  for (let i = 0; i < t.length; i++) {
    const start = i === 0 || t[i - 1] === ' ';
    if (start && t[i] !== ' ') {
      const end = t.indexOf(' ', i);
      const len = (end < 0 ? t.length : end) - i;
      if (col > 0 && col + len > cols && len <= cols) {
        col = 0;
        row++;
      }
    }
    if (col >= cols) {
      // Leerzeichen am Zeilenende brauchen keinen Platz in der nächsten Zeile
      if (t[i] === ' ') {
        cells.push({ col: cols - 1, row });
        continue;
      }
      col = 0;
      row++;
    }
    cells.push({ col, row });
    col++;
  }
  return { cells, rows: row + 1 };
}

/** Zellbreite und Anordnung, damit alles in `room` passt. */
export function pairLayout(w: number, room: number, t: string, numbers: boolean): { cell: number; rowH: number; h: number; cells: { col: number; row: number }[] } {
  const extra = numbers ? 26 : 0;
  for (let cell = 30; ; cell--) {
    const { cells, rows } = pairCells(t, Math.floor(w / cell));
    const rowH = 2 * Math.min(28, cell * 1.12) + 14 + extra;
    const h = rows * rowH - 14;
    if (h <= room || cell <= 13) return { cell, rowH, h, cells };
  }
}

/** Obere und untere Zeile Zeichen für Zeichen. Gibt die Höhe zurück. */
export function drawPairs(v: View, x: number, y: number, w: number, room: number, top: string, bottom: string, o: PairOptions): number {
  const L = pairLayout(w, room, top, !!o.numbers);
  const ch = Math.min(28, L.cell * 1.12);
  const lead = o.numbers ? 13 : 0;
  [...top].forEach((c, i) => {
    const cx = x + L.cells[i]!.col * L.cell;
    const cy = y + L.cells[i]!.row * L.rowH + lead;
    const letter = letterIndex(c) >= 0;
    const now = i === o.pos - 1 && o.pos < top.length;
    const done = i < o.pos;
    if (!letter) {
      if (c !== ' ') {
        text(v, c, cx + L.cell / 2, cy + ch / 2, { size: 14, mono: true, align: 'center', base: 'middle', color: v.th.muted });
        text(v, c, cx + L.cell / 2, cy + ch + ch / 2, { size: 14, mono: true, align: 'center', base: 'middle', color: v.th.muted });
      }
      return;
    }
    const mark = o.highlight === c;
    letterCell(v, { x: cx, y: cy, w: L.cell, h: ch }, c, { color: o.top, strong: now || mark, mark });
    letterCell(v, { x: cx, y: cy + ch, w: L.cell, h: ch }, done ? bottom[i]! : '', { color: o.bottom, strong: now || mark, faint: !done, mark });
    if (o.numbers) {
      text(v, String(letterIndex(c)), cx + L.cell / 2, cy - 3, { size: 11, align: 'center', color: v.th.muted });
      if (done) text(v, String(letterIndex(bottom[i]!)), cx + L.cell / 2, cy + 2 * ch + 11, { size: 11, align: 'center', color: v.th.muted });
    }
    if (o.hit) v.hit(`pos${i + 1}`, { x: cx, y: cy - lead, w: L.cell, h: 2 * ch + lead });
  });
  return L.h;
}

/** Beschriftung mit Farbfeld (Klartext, Geheimtext). Gibt die Breite zurück. */
export function swatch(v: View, x: number, y: number, label: string, color: string): number {
  const g = v.g;
  g.save();
  roundRect(g, x, y - 10, 12, 12, 3);
  g.fillStyle = withAlpha(color, 0.35);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  text(v, label, x + 18, y, { size: 12.5, weight: 600, color: v.th.muted });
  return 18 + measure(v, label, 12.5, 600);
}

/** Text in Festbreite mit farbiger Kante; gibt die Höhe zurück. */
export function cipherBlock(v: View, x: number, y: number, w: number, s: string, color: string, o: { size?: number; maxLines?: number } = {}): number {
  const size = o.size ?? 15;
  const lines = Math.min(o.maxLines ?? 9, wrap(v, s, w - 20, size, 700, true).length);
  const h = lines * Math.round(size * 1.4) + 12;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.18 : 0.09);
  g.fill();
  g.fillStyle = color;
  g.fillRect(x, y + 4, 3, h - 8);
  g.restore();
  paragraph(v, s, x + 12, y + 6, w - 20, { size, weight: 700, mono: true, maxLines: o.maxLines });
  return h;
}
