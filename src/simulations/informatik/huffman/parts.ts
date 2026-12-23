/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Balken, Bäume. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';
import { showSymbol } from './huffman';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
type HasTheme = Pick<View, 'th'>;
export const mainColor = (v: HasTheme): string => v.th.series[0]!;
export const badColor = (v: HasTheme): string => v.th.series[1]!;
export const okColor = (v: HasTheme): string => v.th.series[2]!;
export const warmColor = (v: HasTheme): string => v.th.series[3]!;
export const deepColor = (v: HasTheme): string => v.th.series[4]!;

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message, minH = 0): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let size = v.compact ? 13 : 14;
  if (wrap(v, label, w - 20, size, 600).length * size * 1.4 > minH && v.compact) size = 12;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 10);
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
export function titleRow(v: View, s: string, w: number, right = ''): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}
/** Heller Kasten als Untergrund. */
export function panel(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
}
/** Höhe der Meldung am unteren Rand (fester Platz, damit nichts springt). */
export const bannerH = (v: View): number => (v.compact ? 62 : 46);
/** Meldung am unteren Rand; gibt die Unterkante des freien Platzes zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const h = bannerH(v);
  banner(v, 8, r.h - h - 8, r.w - 16, m, h);
  return r.h - h - 18;
}

/** Balken untereinander; `null` steht für ein verdecktes oder noch offenes Ergebnis. */
export interface Bar {
  name: string;
  value: number | null;
  label: string;
  color: string;
}
export function bars(v: View, r: Rect, list: readonly Bar[]): void {
  const g = v.g;
  const shown = (b: Bar) => (b.value === null ? '?' : b.label);
  const left = Math.max(...list.map((b) => measure(v, b.name, 13, 600))) + 10;
  const right = Math.max(40, ...list.map((b) => measure(v, shown(b), 13, 700))) + 10;
  const unit = Math.max(0, r.w - left - right) / Math.max(1e-9, ...list.map((b) => b.value ?? 0));
  const h = r.h / list.length;
  list.forEach((b, i) => {
    const y = r.y + i * h;
    text(v, b.name, r.x, y + h / 2, { size: 13, weight: 600, base: 'middle' });
    const w = (b.value ?? 0) * unit;
    if (w > 0) {
      g.fillStyle = withAlpha(b.color, 0.75);
      g.fillRect(r.x + left, y + 3, Math.max(1, w), Math.max(1, h - 7));
    }
    text(v, shown(b), r.x + left + w + 7, y + h / 2, { size: 13, weight: 700, base: 'middle' });
  });
}

/** Zeichen des Textes als Kacheln; gibt die Höhe zurück. */
export function letters(v: View, x0: number, y0: number, w: number, word: string, tone: (i: number) => string | null): number {
  const g = v.g;
  const per = v.compact ? 12 : 24;
  const cw = Math.min(v.compact ? 32 : 30, w / per);
  const ch = 28;
  [...word].forEach((s, i) => {
    const x = x0 + (i % per) * cw;
    const y = y0 + Math.floor(i / per) * (ch + 3);
    const col = tone(i);
    g.fillStyle = withAlpha(col ?? v.th.muted, v.th.dark ? 0.32 : 0.16);
    g.fillRect(x + 1, y, cw - 2, ch);
    text(v, showSymbol(s), x + cw / 2, y + ch / 2 + 1, { size: 16, weight: 700, align: 'center', base: 'middle' });
  });
  return Math.ceil(word.length / per) * (ch + 3);
}

export interface Row {
  s: string;
  n: number;
  code: string | null;
}
/** Codetabelle: Zeichen, Anzahl, Code, Länge; `cols` Spaltenblöcke nebeneinander. Gibt die Höhe zurück. */
export function codeTable(v: View, r: Rect, rows: readonly Row[], cols: number, mark: string | null = null): number {
  const g = v.g;
  const per = Math.ceil(rows.length / cols);
  const rowH = Math.min(24, Math.max(15, (r.h - 20) / Math.max(1, per)));
  const cw = r.w / cols;
  const at = [20, 94, 106] as const;
  for (let c = 0; c < Math.min(cols, Math.ceil(rows.length / per)); c++) {
    const x = r.x + c * cw;
    text(v, v.tr('colSymbol'), x, r.y + 12, { size: 11.5, weight: 600, color: v.th.muted });
    text(v, v.tr('colCount'), x + at[1], r.y + 12, { size: 11.5, weight: 600, color: v.th.muted, align: 'right' });
    text(v, v.tr('colCode'), x + at[2], r.y + 12, { size: 11.5, weight: 600, color: v.th.muted });
  }
  rows.forEach((row, i) => {
    const x = r.x + Math.floor(i / per) * cw;
    const y = r.y + 19 + (i % per) * rowH;
    if (row.s === mark) {
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.3 : 0.14);
      g.fillRect(x - 4, y, cw - 6, rowH);
    }
    const mid = y + rowH / 2 + 1;
    const size = rowH < 18 ? 12.5 : 14;
    text(v, showSymbol(row.s), x + at[0], mid, { size, weight: 700, align: 'center', base: 'middle' });
    text(v, String(row.n), x + at[1], mid, { size, align: 'right', base: 'middle' });
    text(v, row.code ?? '–', x + at[2], mid, { size, weight: 700, mono: true, base: 'middle' });
  });
  return 19 + per * rowH;
}
