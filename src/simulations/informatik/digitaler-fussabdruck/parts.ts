/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Balken, Kästen, Pfeile, Wertezeilen. */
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
  let size = v.compact ? 14 : 16;
  while (size > 11 && measure(v, s, size, 700) > w - 16) size -= 0.5;
  text(v, s, 8, 21, { size, weight: 700 });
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

/** Zeilen „Name … Wert“; gibt die belegte Höhe zurück. */
export function valueRows(v: View, r: Rect, rows: readonly (readonly [string, string])[], rowH = 22): number {
  rows.forEach(([name, value], i) => {
    const y = r.y + i * rowH + rowH / 2;
    text(v, name, r.x, y, { size: 13, base: 'middle' });
    text(v, value, r.x + r.w, y, { size: 13.5, weight: 700, align: 'right', base: 'middle' });
  });
  return rows.length * rowH;
}
/** Feld mit − und +: kleine Beschriftung, Wert in der Mitte. Die Tippflächen reichen über die ganze Höhe. */
export function stepper(v: View, r: Rect, label: string, value: string, id: string, o: { color?: string; fixed?: boolean } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.color ?? withAlpha(v.th.text, 0.22);
  g.lineWidth = o.color ? 1.8 : 1;
  g.stroke();
  g.restore();
  const cx = r.x + r.w / 2;
  text(v, label, cx, r.y + r.h / 2 - 9, { size: 11.5, align: 'center', base: 'middle', color: v.th.muted });
  text(v, value, cx, r.y + r.h / 2 + 8, { size: 14, weight: 700, align: 'center', base: 'middle' });
  if (o.fixed) return;
  const bw = Math.min(46, r.w * 0.32);
  for (const [sign, x, key] of [
    ['−', r.x, '-'],
    ['+', r.x + r.w - bw, '+'],
  ] as const) {
    text(v, sign, x + bw / 2, r.y + r.h / 2, { size: 20, weight: 700, align: 'center', base: 'middle', color: mainColor(v) });
    v.hit(id + key, { x, y: r.y, w: bw, h: r.h }, `${label} ${sign}`);
  }
}
/** Wert auf hellem Schild, rechtsbündig; bleibt auch auf Linien und Balken lesbar. */
export function valueTag(v: View, str: string, right: number, y: number, color: string): void {
  const g = v.g;
  const w = measure(v, str, 13, 700) + 10;
  g.save();
  roundRect(g, right - w, y - 10, w, 20, 5);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, str, right - 5, y, { size: 13, weight: 700, align: 'right', base: 'middle', color });
}
/** Waagrechter Balken aus Abschnitten; leere Abschnitte fallen weg. */
export function stackBar(v: View, r: Rect, pieces: readonly { value: number; color: string; dash?: boolean }[], max: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  roundRect(g, r.x, r.y, r.w, r.h, 3);
  g.fill();
  let x = r.x;
  for (const p of pieces) {
    const w = max > 0 ? Math.max(0, (p.value / max) * r.w) : 0;
    if (w <= 0) continue;
    g.fillStyle = p.color;
    g.fillRect(x, r.y, Math.max(1, w), r.h);
    // Zweites Merkmal neben der Farbe: Schraffur
    if (p.dash && w > 3) hatch(v, { x, y: r.y, w, h: r.h });
    x += w;
  }
  g.restore();
}
/** Schräge Linien über einer Fläche. */
export function hatch(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  g.strokeStyle = withAlpha(v.th.bg, 0.65);
  g.lineWidth = 1.6;
  g.beginPath();
  for (let x = r.x - r.h; x < r.x + r.w; x += 7) {
    g.moveTo(x, r.y + r.h);
    g.lineTo(x + r.h, r.y);
  }
  g.stroke();
  g.restore();
}
/** Zeichenerklärung: Kästchen mit Text; gibt die Breite zurück. */
export function legend(v: View, x: number, y: number, items: readonly { label: string; color: string; dash?: boolean }[]): number {
  let at = x;
  for (const it of items) {
    v.g.fillStyle = it.color;
    v.g.fillRect(at, y - 6, 12, 12);
    if (it.dash) hatch(v, { x: at, y: y - 6, w: 12, h: 12 });
    text(v, it.label, at + 17, y, { size: 12, base: 'middle', color: v.th.muted });
    at += 17 + measure(v, it.label, 12) + 14;
  }
  return at - x;
}
/** Menge mit passender Einheit: unter 1 kg in Gramm. */
export const kgText = (v: Tv, kg: number): string => (kg > 0 && kg < 1 ? `${v.fmt.num(kg * 1000, 0)} g` : `${v.fmt.num(kg, kg < 100 ? 1 : 0)} kg`);
export const gText = (v: Tv, g: number): string => `${v.fmt.num(g, g < 10 ? 2 : g < 100 ? 1 : 0)} g`;
