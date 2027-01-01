/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Balken, Wertezeilen, Dateigrößen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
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

/** Dateigröße mit passender Einheit (1 kB = 1000 Byte). */
export function bytes(v: Pick<View, 'fmt' | 'lang'>, n: number): string {
  const [unit, by] = n < 1000 ? [v.lang === 'de' ? 'Byte' : 'bytes', 1] : n < 1e6 ? ['kB', 1e3] : ['MB', 1e6];
  const x = n / Number(by);
  return `${v.fmt.num(x, x >= 100 || by === 1 ? 0 : x >= 10 ? 1 : 2)} ${unit}`;
}

/** Rahmen um ein Bild. */
export function frame(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.5;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
}
/** Leeres Bild mit Fragezeichen (verdeckte Aufgabe). */
export function veil(v: View, r: Rect): void {
  panel(v, r);
  frame(v, r);
  text(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: 44, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
}
/** Zeilen „Name … Wert“; gibt die belegte Höhe zurück. */
export function valueRows(v: View, r: Rect, rows: readonly (readonly [string, string])[], rowH = 22): number {
  rows.forEach(([name, value], i) => {
    const y = r.y + i * rowH + rowH / 2;
    // Wird es zu eng, beide etwas kleiner, damit sich Name und Wert nicht berühren
    const tight = measure(v, name, 13) + measure(v, value, 13.5, 700) + 10 > r.w;
    text(v, name, r.x, y, { size: tight ? 11.5 : 13, base: 'middle' });
    text(v, value, r.x + r.w, y, { size: tight ? 12 : 13.5, weight: 700, align: 'right', base: 'middle' });
  });
  return rows.length * rowH;
}
