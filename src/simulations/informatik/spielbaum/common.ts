/**
 * Gemeinsame Zeichenhilfen der Spielbaum-Ansichten: Text, Absätze, Karten, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} und {n|Stimme|Stimmen}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  image: (key: string) => HTMLImageElement | null;
}
export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}
const font = (v: View, size: number, weight: number | string): string => `${weight} ${size}px ${v.th.font}`;

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = font(v, Math.max(12, o.size ?? 13), o.weight ?? 400);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}
export function measure(v: View, s: string, size = 13, weight: number | string = 400): number {
  const g = v.g;
  g.save();
  g.font = font(v, Math.max(12, size), weight);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}
/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}
/** Absatz mit Umbruch; wird bei `maxLines` kleiner (nicht unter 12 px). Gibt die Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number | string; maxLines?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 12) {
    size = Math.max(12, size - 0.5);
    lines = wrap(v, s, width, size, o.weight);
  }
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}
export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}
/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; accent?: string; size?: number; disabled?: boolean; icon?: (x: number, y: number) => void } = {}): void {
  const g = v.g;
  const accent = o.accent ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, 0.22);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  const size = o.size ?? 13;
  const color = o.disabled ? v.th.muted : v.th.text;
  if (o.icon) {
    o.icon(r.x + 14, r.y + r.h / 2);
    text(v, label, r.x + 26, r.y + r.h / 2, { size, weight: 600, base: 'middle', color });
  } else text(v, label, r.x + r.w / 2, r.y + r.h / 2, { size, weight: 600, align: 'center', base: 'middle', color });
}
export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
/** Höhe der Meldung am unteren Rand. */
export function bannerHeight(v: View, w: number, m: Message): number {
  const size = v.compact ? 13 : 14;
  return wrap(v, mark(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.38) + 12;
}
const mark = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const size = v.compact ? 13 : 14;
  const h = bannerHeight(v, w, m);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, mark(m) + m.text, x + 12, y + 6, w - 22, { size, weight: 600 });
  return h;
}
export function titleRow(v: View, s: string, w: number, right = ''): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}
/** Wertfarben: gut für die Seite am Zug, schlecht, ausgeglichen. */
export const drawColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
