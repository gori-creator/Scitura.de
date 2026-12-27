/**
 * Ansicht „Vigenère-Quadrat“: Zeile = Schlüsselbuchstabe, Spalte =
 * Klartextbuchstabe. Breit das ganze Quadrat, schmal ein Ausschnitt um die
 * Kreuzung. Rückwärts: Zeile wählen, Geheimbuchstaben suchen, Spalte ablesen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET, letterIndex, mod } from '../../../sim-core/info';
import { banner, chip, cipherColor, heading, keyColor, letterCell, paragraph, plainColor, text, type View } from './common';
import { squareAt, sumText, type Direction } from './model';
import { drawTiles } from './tiles';

export interface SquareState {
  /** Schlüsselbuchstabe (Zeile) und Klartextbuchstabe (Spalte). */
  row: string;
  col: string;
  dir: Direction;
  hidden: boolean;
}

type Tr = Pick<View, 'tr'>;

export const resultLetter = (s: SquareState): string => squareAt(letterIndex(s.row), letterIndex(s.col));

export function squareMessage(v: Tr, s: SquareState): string {
  const c = resultLetter(s);
  if (s.dir === 'ver') return v.tr(s.hidden ? 'qHideEnc' : 'qEnc', { k: s.row, p: s.col, c });
  return v.tr(s.hidden ? 'qHideDec' : 'qDec', { k: s.row, p: s.col, c });
}

/** Zeilen- und Spaltennummern des Ausschnitts (mit Umlauf). */
export function windowIndexes(center: number, size: number): number[] {
  return Array.from({ length: size }, (_, i) => mod(center - Math.floor(size / 2) + i));
}

function grid(v: View, x: number, y: number, cell: number, rows: number[], cols: number[], s: SquareState): number {
  const g = v.g;
  const ri = letterIndex(s.row);
  const ci = letterIndex(s.col);
  const size = Math.min(19, Math.max(12, cell * 0.66));
  const reveal = !s.hidden;
  const tint = (i: number, j: number, col: string, a: number) => {
    g.save();
    g.fillStyle = withAlpha(col, a + (v.th.dark ? 0.08 : 0));
    g.fillRect(x + (j + 1) * cell, y + (i + 1) * cell, cell, cell);
    g.restore();
  };
  // Hintergrund: Zeile und Spalte
  rows.forEach((row, i) => {
    cols.forEach((col, j) => {
      if (row === ri) tint(i, j, keyColor(v), 0.2);
      if (col === ci && (reveal || s.dir === 'ver')) tint(i, j, plainColor(v), 0.16);
    });
  });
  // Kopfzeile und -spalte
  cols.forEach((col, j) => {
    const active = col === ci && (reveal || s.dir === 'ver');
    letterCell(v, { x: x + (j + 1) * cell, y, w: cell, h: cell - 1 }, ALPHABET[col]!, { color: plainColor(v), strong: active, size });
  });
  rows.forEach((row, i) => {
    letterCell(v, { x, y: y + (i + 1) * cell, w: cell, h: cell - 1 }, ALPHABET[row]!, { color: keyColor(v), strong: row === ri, size });
  });
  rows.forEach((row, i) => {
    cols.forEach((col, j) => {
      const cx = x + (j + 1) * cell;
      const cy = y + (i + 1) * cell;
      const hit = row === ri && col === ci;
      if (hit && (reveal || s.dir === 'ent')) {
        g.save();
        roundRect(g, cx + 1, cy + 1, cell - 2, cell - 2, 4);
        g.fillStyle = withAlpha(cipherColor(v), 0.45);
        g.fill();
        g.strokeStyle = cipherColor(v);
        g.lineWidth = 2.5;
        g.stroke();
        g.restore();
      }
      text(v, squareAt(row, col), cx + cell / 2, cy + cell / 2 + 1, { size, mono: true, align: 'center', base: 'middle', weight: hit && reveal ? 700 : 400 });
      v.hit(`sq-${row}-${col}`, { x: cx, y: cy, w: cell, h: cell });
    });
  });
  return (rows.length + 1) * cell;
}

export function drawSquare(v: View, r: Rect, s: SquareState): void {
  const ri = letterIndex(s.row);
  const ci = letterIndex(s.col);
  const all = Array.from({ length: 26 }, (_, i) => i);
  const full = !v.compact;
  const x = 8;
  let y = 8;
  let px: number;
  let pw: number;
  if (full) {
    const cell = Math.min((r.h - 16) / 27, (r.w * 0.66) / 27);
    grid(v, x, y, cell, all, all, s);
    px = x + 27 * cell + 18;
    pw = r.w - px - 8;
  } else {
    const w = r.w - 16;
    const size = 9;
    const cell = Math.min(40, w / (size + 1));
    heading(v, v.tr('qWindow'), x, y + 12);
    y += 20;
    const gx = x + (w - (size + 1) * cell) / 2;
    y += grid(v, gx, y, cell, windowIndexes(ri, size), windowIndexes(ci, size), s) + 8;
    px = x;
    pw = w;
  }
  if (full) {
    heading(v, v.tr(s.dir === 'ver' ? 'qReadEnc' : 'qReadDec'), px, y + 12);
    y += 20;
  }
  // Bedienung: Zeile und Spalte
  const step = (label: string, id: string, color: string, letter: string, say: string) => {
    text(v, label, px, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    const bw = 46;
    chip(v, { x: px, y, w: bw, h: 44 }, '◀');
    v.hit(`${id}-`, { x: px, y, w: bw, h: 44 }, v.tr('prevOf', { n: say }));
    letterCell(v, { x: px + bw + 8, y, w: 48, h: 44 }, letter, { color, size: 24, strong: true });
    chip(v, { x: px + bw + 64, y, w: bw, h: 44 }, '▶');
    v.hit(`${id}+`, { x: px + bw + 64, y, w: bw, h: 44 }, v.tr('nextOf', { n: say }));
    y += 52;
  };
  if (full) {
    step(v.tr('qRow'), 'row', keyColor(v), s.row, v.tr('keyRow'));
    step(v.tr('qCol'), 'col', plainColor(v), s.hidden && s.dir === 'ent' ? '?' : s.col, v.tr('plain'));
  } else {
    const half = pw / 2;
    [
      [v.tr('qRow'), 'row', keyColor(v), s.row, v.tr('keyRow')],
      [v.tr('qCol'), 'col', plainColor(v), s.hidden && s.dir === 'ent' ? '?' : s.col, v.tr('plain')],
    ].forEach(([label, id, color, letter, say], i) => {
      const bx = px + i * half;
      text(v, label!, bx, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
      const bw = 44;
      chip(v, { x: bx, y: y + 18, w: bw, h: 44 }, '◀');
      v.hit(`${id}-`, { x: bx, y: y + 18, w: bw, h: 44 }, v.tr('prevOf', { n: say! }));
      letterCell(v, { x: bx + bw + 4, y: y + 18, w: 42, h: 44 }, letter!, { color: color!, size: 22, strong: true });
      chip(v, { x: bx + bw + 50, y: y + 18, w: bw, h: 44 }, '▶');
      v.hit(`${id}+`, { x: bx + bw + 50, y: y + 18, w: bw, h: 44 }, v.tr('nextOf', { n: say! }));
    });
    y += 70;
  }
  y += banner(v, px, y, pw, squareMessage(v, s), 'info') + 8;
  const sum = s.hidden ? v.tr(s.dir === 'ver' ? 'qSumHidden' : 'qDiffHidden') : s.dir === 'ver' ? `${s.col} → ${resultLetter(s)}: ${sumText(s.col, ri, 'ver')}` : `${resultLetter(s)} → ${s.col}: ${sumText(resultLetter(s), ri, 'ent')}`;
  y += paragraph(v, sum, px, y, pw, { size: 13.5, weight: 700, maxLines: 2 }) + 6;
  y += paragraph(v, v.tr(s.dir === 'ver' ? 'qWhyEnc' : 'qWhyDec'), px, y, pw, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 8;
  drawTiles(v, { x: px, y, w: pw, h: r.h - y - 8 }, [['lupe', v.tr('capLens')]], 60, 150);
}
