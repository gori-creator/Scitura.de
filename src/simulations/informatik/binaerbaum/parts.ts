/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kasten, Code-Feld, Kennzahlen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';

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
/** Einrückung von vier auf zwei Leerzeichen kürzen (schmale Bühne), damit die Zeilen ganz passen. */
export const narrowIndent = (lines: readonly string[]): string[] => lines.map((l) => ' '.repeat((l.length - l.trimStart().length) / 2) + l.trimStart());
/** Programmtext mit hervorgehobener Zeile. Gibt die Höhe zurück. */
export function codeBox(v: View, r: { x: number; y: number; w: number; maxH: number }, source: string, active = 0, title = '', numbers = !v.compact): number {
  let lines = v.compact ? narrowIndent(source.split('\n')) : source.split('\n');
  // Wird es zu eng, entfällt die letzte Zeile mit dem ersten Aufruf (unter 11 px ist nichts lesbar)
  if ((lines.length + (title ? 1.4 : 0)) * 16 + 18 > r.maxH && /^print\(/.test(lines[lines.length - 1]!)) lines = lines.slice(0, -2);
  // Lange Zeilen: halbe Einrückung und kleinere Schrift (nie unter 11 px), damit nichts abgeschnitten wird
  const room = r.w - (numbers ? 44 : 20);
  const longest = (ls: readonly string[]) => Math.max(...ls.map((l) => l.length));
  let want = v.compact ? 12.5 : 14;
  if (!v.compact && longest(lines) * 0.6 * want > room) {
    want = Math.max(11, room / (longest(lines) * 0.6));
    if (longest(lines) * 0.6 * want > room) lines = narrowIndent(lines);
  }
  const h = Math.min(r.maxH, (lines.length + (title ? 1.4 : 0)) * want * 1.45 + 18);
  drawCodePanel(v.g, v.th, { x: r.x, y: r.y, w: r.w, h, lines, active, title, size: want, numbers });
  return h;
}
/** Kennzahlen als Kästen nebeneinander. */
export function stats(v: View, r: Rect, items: readonly { label: string; value: string; color?: string }[]): void {
  const gap = 8;
  const w = (r.w - gap * (items.length - 1)) / items.length;
  items.forEach((it, i) => {
    const x = r.x + i * (w + gap);
    panel(v, { x, y: r.y, w, h: r.h });
    const size = measure(v, it.label, 12) > w - 8 ? 11 : 12;
    const lines = wrap(v, it.label, w - 4, size).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, x + w / 2, r.y + 15 + k * 14, { size, align: 'center', color: v.th.muted }));
    // Formeln sind länger als Zahlen: kleiner, bis sie in den Kasten passen
    let big = v.compact || lines.length > 1 ? 16 : 19;
    const mono = /^[\d\s\u202f.,?−]+$/.test(it.value);
    while (big > 12 && measure(v, it.value, big, 700, mono) > w - 8) big--;
    text(v, it.value, x + w / 2, r.y + r.h - (lines.length > 1 ? 7 : 10), { size: big, weight: 700, align: 'center', mono, color: it.color });
  });
}
