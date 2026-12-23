/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Balken, Kästen, Pfeile, Wertezeilen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';
import type { PartRole } from './hardware';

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

/** Farbe je Rolle im EVA-Prinzip (der Buchstabe steht immer daneben). */
export function roleColor(v: HasTheme, r: PartRole): string {
  if (r === 'ein' || r === 'beides') return mainColor(v);
  if (r === 'verarbeiten') return warmColor(v);
  if (r === 'speicher') return deepColor(v);
  return r === 'aus' ? okColor(v) : v.th.muted;
}
/** Kasten in der Farbe einer Rolle; ausgewählt mit dickem Rand. */
export function box(v: View, r: Rect, color: string, o: { active?: boolean; fill?: number; dash?: boolean } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, o.fill ?? (o.active ? 0.3 : 0.14));
  g.fill();
  g.strokeStyle = o.active ? color : withAlpha(color, 0.7);
  g.lineWidth = o.active ? 3 : 1.4;
  if (o.dash) g.setLineDash([5, 4]);
  g.stroke();
  g.restore();
}
/** Mittig gesetzter Text mit Umbruch. */
export function centered(v: View, s: string, r: Rect, o: { size?: number; weight?: number; mono?: boolean; color?: string } = {}): void {
  let size = o.size ?? 13;
  let lines = wrap(v, s, r.w - 6, size, o.weight, o.mono);
  const tooWide = () => s.split(' ').some((word) => measure(v, word, size, o.weight, o.mono) > r.w - 6);
  while (size > 11 && (lines.length * size * 1.25 > r.h || tooWide())) {
    size -= 0.5;
    lines = wrap(v, s, r.w - 6, size, o.weight, o.mono);
  }
  const lh = size * 1.25;
  lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * lh, { ...o, size, align: 'center', base: 'middle' }));
}
/** Pfeil von a nach b; `both` setzt an beide Enden eine Spitze. */
export function arrow(v: View, a: readonly [number, number], b: readonly [number, number], color: string, strong: boolean, both = false): void {
  const g = v.g;
  const w = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const tip = ([x, y]: readonly [number, number], dir: number) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 9 * Math.cos(dir - 0.5), y - 9 * Math.sin(dir - 0.5));
    g.lineTo(x - 9 * Math.cos(dir + 0.5), y - 9 * Math.sin(dir + 0.5));
    g.closePath();
    g.fill();
  };
  g.save();
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = strong ? 4 : 1.8;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0] - 6 * Math.cos(w), b[1] - 6 * Math.sin(w));
  g.stroke();
  tip(b, w);
  if (both) tip(a, w + Math.PI);
  g.restore();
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
