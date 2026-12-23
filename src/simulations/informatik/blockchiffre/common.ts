/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung und Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface Tv {
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} und {n|Bit|Bits}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
}

export interface View extends Tv {
  g: CanvasRenderingContext2D;
  th: Theme;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  image: (key: string) => HTMLImageElement | null;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}
const font = (v: View, o: TextOptions): string => `${o.weight ?? 400} ${Math.max(12, o.size ?? 13)}px ${o.mono ? MONO : v.th.font}`;

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = font(v, o);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, o: TextOptions = {}): number {
  const g = v.g;
  g.save();
  g.font = font(v, o);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, o: TextOptions = {}): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, o) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  return lines;
}

export const lineHeight = (size: number): number => Math.round(Math.max(12, size) * 1.38);

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOptions = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, o);
  const lh = lineHeight(size);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, o));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextOptions = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, { ...o, size }) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
const bannerSize = (v: View) => (v.compact ? 13 : 14);

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = bannerSize(v);
  return wrap(v, markOf(m) + m.text, w - 22, { size, weight: 600 }).length * lineHeight(size) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const h = bannerHeight(v, m, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: bannerSize(v), weight: 600 });
  return h;
}

/** Überschrift mit Kennzeichen „Lernmodell“; gibt die Höhe zurück. */
export function title(v: View, s: string, w: number): number {
  const tag = v.tr('model');
  const tw = measure(v, tag, { size: 12, weight: 600 }) + 14;
  const size = v.compact ? 14 : 16;
  const fits = measure(v, s, { size, weight: 700 }) + tw + 24 <= w;
  text(v, s, 8, 21, { size, weight: 700 });
  const ty = fits ? 8 : 29;
  const g = v.g;
  g.save();
  roundRect(g, fits ? w - tw - 8 : 8, ty, tw, 19, 9);
  g.strokeStyle = badColor(v);
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
  text(v, tag, (fits ? w - tw - 8 : 8) + tw / 2, ty + 10, { size: 12, weight: 600, align: 'center', base: 'middle' });
  return fits ? 32 : 53;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[]; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 8);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

/** Knopf auf der Zeichenfläche; der gewählte hat einen dicken Rahmen. */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = mainColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.4 } : {});
  const lines = wrap(v, label, r.w - 6, { size: 12, weight: 600 }).slice(0, 2);
  lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12, weight: 600, align: 'center', base: 'middle' }));
  v.hit(id, r, aria);
}

/** Knöpfe gleichmäßig nebeneinander (bei Bedarf in mehreren Zeilen); gibt die Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, items: readonly { id: string; label: string; active: boolean; aria?: string }[], cols: number, h = 30): number {
  const n = Math.min(cols, items.length);
  const cw = (w - (n - 1) * 5) / n;
  items.forEach((c, i) => chip(v, { x: x + (i % n) * (cw + 5), y: y + Math.floor(i / n) * (h + 5), w: cw, h }, c.label, c.active, c.id, c.aria ?? c.label));
  return Math.ceil(items.length / n) * (h + 5);
}
