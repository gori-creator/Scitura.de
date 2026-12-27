/** Ansicht „Kreuzparität“: Pixelbild mit Prüfzeile und Prüfspalte, Fehler finden und reparieren. */
import { withAlpha, type Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { flip, judgeCross, oddLines, readBits, toggle, withCross, type CrossVerdict } from './parity';
import { badColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

/** Fertige Bilder je Größe. */
const PICTURES: Record<number, string> = {
  3: '010111010',
  4: '0110100110010110',
  5: '0101011111111110111000100',
  6: '010010111111111111011110001100000000',
};
export const SIZES = [3, 4, 5, 6] as const;

export interface GridView {
  n: number;
  /** Zeilenlänge mit Prüfspalte. */
  w: number;
  data: number[];
  sent: number[];
  spots: number[];
  got: number[];
  rows: number[];
  cols: number[];
  verdict: CrossVerdict;
  hidden: boolean;
}
export const pictureOf = (raw: string, n: number): number[] => readBits(raw.length === n * n ? raw : PICTURES[n]!, n * n);
export const writePicture = (data: readonly number[], n: number): string => (data.join('') === PICTURES[n] ? '' : data.join(''));

export function gridView(n: number, raw: string, spots: number[]): Omit<GridView, 'hidden'> {
  const data = pictureOf(raw, n);
  const w = n + 1;
  const sent = withCross(data, n);
  const got = flip(sent, spots);
  return { n, w, data, sent, spots, got, ...oddLines(got, w), verdict: judgeCross(got, w) };
}
/** Kippt die Stelle zurück, die der Empfänger für falsch hält; null, wenn er keine findet. */
export const repair = (s: Pick<GridView, 'verdict' | 'spots'>): number[] | null => (s.verdict.kind === 'spot' ? toggle(s.spots, s.verdict.at) : null);

/**
 * Stellen, die infrage kommen, wenn der Fehler bemerkt, aber nicht eindeutig
 * ist: Kreuzungen der ungeraden Zeilen und Spalten. Ist nur eine Richtung
 * betroffen, kommt jede Stelle dieser Zeilen oder Spalten infrage.
 */
export function suspects(s: Pick<GridView, 'verdict' | 'rows' | 'cols' | 'w'>): number[] {
  if (s.verdict.kind !== 'lost') return [];
  const all = Array.from({ length: s.w }, (_, i) => i);
  const rows = s.rows.length ? s.rows : all;
  const cols = s.cols.length ? s.cols : all;
  return rows.flatMap((r) => cols.map((c) => r * s.w + c));
}

export function gridMessage(tv: Tv, s: GridView): Message {
  const { tr } = tv;
  const n = s.spots.length;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (!n) return { text: tr('gStart'), tone: 'info' };
  if (s.verdict.kind === 'ok') return { text: tr('gMissed', { n }), tone: 'no' };
  if (s.verdict.kind === 'lost') return { text: tr('gLost', { n }), tone: 'no' };
  const vars = { r: s.rows[0]! + 1, c: s.cols[0]! + 1, n };
  if (n === 1) return { text: tr('gSpot', vars), tone: 'ok' };
  // Ab fünf Fehlern kann die gefundene Stelle wirklich falsch sein, die anderen bleiben trotzdem
  return { text: tr(s.spots.includes(s.verdict.at) ? 'gPart' : 'gFalse', vars), tone: 'no' };
}
export function drawGrid(v: View, r: Rect, s: GridView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('gTitle'), r.w, tr('gErrors', { n: s.spots.length }));
  const bottom = footer(v, r, gridMessage(v, s));
  const top = 34;
  // Rechts und unten stehen die Marken der ungeraden Zeilen und Spalten
  const mark = wide ? 26 : 0;
  const cell = Math.min(wide ? 62 : 60, (wide ? bottom - top - mark : r.w - 16) / s.w);
  const side = cell * s.w;
  const x0 = wide ? 8 : 8 + (r.w - 16 - side) / 2;
  drawCells(v, x0, top, cell, s);
  if (wide) drawSide(v, { x: x0 + side + mark + 16, y: top, w: r.w - x0 - side - mark - 24, h: bottom - top }, s);
  else drawBelow(v, { x: 8, y: top + side + 8, w: r.w - 16, h: bottom - top - side - 8 }, s);
}
function drawCells(v: View, x0: number, y0: number, cell: number, s: GridView): void {
  const g = v.g;
  const { tr } = v;
  const side = cell * s.w;
  const show = !s.hidden;
  const maybe = show ? suspects(s) : [];
  // Ungerade Zeilen und Spalten als Band hinter den Feldern
  s.got.forEach((bit, i) => {
    const row = Math.floor(i / s.w);
    const col = i % s.w;
    const q: Rect = { x: x0 + col * cell, y: y0 + row * cell, w: cell, h: cell };
    const check = row === s.n || col === s.n;
    const ink = check ? warmColor(v) : mainColor(v);
    g.fillStyle = withAlpha(ink, bit ? (v.th.dark ? 0.7 : 0.62) : 0.08);
    g.fillRect(q.x + 1.5, q.y + 1.5, cell - 3, cell - 3);
    const odd = show && (s.rows.includes(row) || s.cols.includes(col));
    if (odd) {
      g.fillStyle = withAlpha(badColor(v), v.th.dark ? 0.3 : 0.2);
      g.fillRect(q.x, q.y, cell, cell);
    }
    if (s.spots.includes(i)) {
      g.strokeStyle = badColor(v);
      g.lineWidth = 2.5;
      g.setLineDash([5, 3]);
      g.strokeRect(q.x + 2.5, q.y + 2.5, cell - 5, cell - 5);
      g.setLineDash([]);
    }
    if (show && s.verdict.kind === 'spot' && s.verdict.at === i) {
      g.strokeStyle = okColor(v);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(q.x + cell / 2, q.y + cell / 2, cell * 0.36, 0, 2 * Math.PI);
      g.stroke();
    }
    text(v, String(bit), q.x + cell / 2, q.y + cell / 2 + 1, { size: 16, weight: 700, align: 'center', base: 'middle' });
    if (maybe.includes(i)) text(v, '?', q.x + cell - 9, q.y + 11, { size: 13, weight: 700, align: 'center', base: 'middle', color: badColor(v) });
    v.hit(`g-${i}`, q, tr('gTap', { r: row + 1, c: col + 1, b: bit }));
  });
  // Trennlinien vor Prüfspalte und Prüfzeile
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0 + s.n * cell, y0);
  g.lineTo(x0 + s.n * cell, y0 + side);
  g.moveTo(x0, y0 + s.n * cell);
  g.lineTo(x0 + side, y0 + s.n * cell);
  g.stroke();
  if (v.compact) return;
  const flag = (odd: boolean, x: number, y: number) => text(v, show ? (odd ? '✗' : '✓') : '?', x, y, { size: 15, weight: 700, align: 'center', base: 'middle', color: !show ? v.th.muted : odd ? badColor(v) : okColor(v) });
  for (let i = 0; i < s.w; i++) {
    flag(s.rows.includes(i), x0 + side + 14, y0 + (i + 0.5) * cell);
    flag(s.cols.includes(i), x0 + (i + 0.5) * cell, y0 + side + 14);
  }
}
const lines = (v: View, list: readonly number[], hidden: boolean): string => (hidden ? '?' : list.length ? list.map((i) => i + 1).join(', ') : v.tr('gNone'));

function drawFacts(v: View, r: Rect, s: GridView): number {
  text(v, v.tr('gRows', { l: lines(v, s.rows, s.hidden) }), r.x, r.y + 14, { size: 13.5, weight: 600 });
  text(v, v.tr('gCols', { l: lines(v, s.cols, s.hidden) }), r.x, r.y + 35, { size: 13.5, weight: 600 });
  return 46;
}
/** Kleines Bild ohne Prüfbits. */
function drawMini(v: View, x: number, y: number, size: number, bits: readonly number[], s: GridView, caption: string): void {
  const g = v.g;
  const m = size / s.n;
  panel(v, { x: x - 4, y: y - 4, w: size + 8, h: size + 8 });
  g.fillStyle = mainColor(v);
  for (let i = 0; i < s.n * s.n; i++) {
    const row = Math.floor(i / s.n);
    if (bits[row * s.w + (i % s.n)]) g.fillRect(x + (i % s.n) * m, y + row * m, m + 0.4, m + 0.4);
  }
  text(v, caption, x + size / 2, y + size + 18, { size: 12, align: 'center', color: v.th.muted });
}
/** Bild nach der Reparatur (oder wie empfangen, wenn nichts zu finden ist). */
const afterRepair = (s: GridView): number[] => flip(s.sent, repair(s) ?? s.spots);

function drawSide(v: View, r: Rect, s: GridView): void {
  let y = r.y;
  y += drawFacts(v, r, s) + 10;
  const size = Math.min(96, (r.w - 32) / 2);
  drawMini(v, r.x + 4, y + 4, size, s.sent, s, v.tr('gSent'));
  if (!s.hidden) drawMini(v, r.x + size + 28, y + 4, size, afterRepair(s), s, v.tr(repair(s) ? 'gFixed' : 'gGot'));
  y += size + 38;
  y += paragraph(v, v.tr('gLegend'), r.x, y, r.w, { size: 12.5, color: v.th.muted, maxLines: 5 }) + 8;
  const h = r.y + r.h - y;
  if (h > 60) drawTile(v, { x: r.x, y, w: r.w, h }, 'chip');
}
function drawBelow(v: View, r: Rect, s: GridView): void {
  const h = r.h;
  const size = Math.min(84, h - 26);
  drawFacts(v, r, s);
  let y = r.y + 50;
  if (h > 150) {
    drawMini(v, r.x + 4, y + 4, size, s.sent, s, v.tr('gSent'));
    if (!s.hidden) drawMini(v, r.x + size + 28, y + 4, size, afterRepair(s), s, v.tr(repair(s) ? 'gFixed' : 'gGot'));
    y += size + 28;
  }
  if (r.y + r.h - y > 54) paragraph(v, v.tr('gLegendS'), r.x, y, r.w, { size: 12.5, color: v.th.muted, maxLines: 3 });
}
