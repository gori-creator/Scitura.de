/** Gemeinsame Zeichenhilfen: Text, Absätze, Meldungen, Kästen und Knöpfe. Farben nur aus dem Farbschema. */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface Tv {
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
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

export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "DejaVu Sans Mono", monospace';

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const font = (v: View, o: TextStyle): string => `${o.weight ?? 400} ${Math.max(12, o.size ?? 13)}px ${o.mono ? MONO : v.th.font}`;

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
  const g = v.g;
  g.save();
  g.font = font(v, o);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, o: TextStyle = {}): number {
  const g = v.g;
  g.save();
  g.font = font(v, o);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, o: TextStyle = {}): string[] {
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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, o);
  const lh = lineHeight(size);
  const tx = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, tx, y + size + i * lh - 1, o));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft und danach gekürzt wird. */
export function fit(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, { ...o, size }) > width) size -= 0.5;
  let out = s;
  while (out.length > 2 && measure(v, out, { ...o, size }) > width + 1) out = `${out.slice(0, -2)}…`;
  text(v, out, x, y, { ...o, size });
}

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const accentColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 12.5 : 14;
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
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: v.compact ? 12.5 : 14, weight: 600 });
  return h;
}

export function title(v: View, s: string, w: number, right = ''): void {
  const rw = right ? measure(v, right, { size: 12.5, weight: 600 }) + 16 : 0;
  fit(v, s, 8, 21, w - 16 - rw, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

export interface ChipOptions {
  color?: string;
  mono?: boolean;
  /** Vorgestelltes Zeichen (Haken, Kreuz), damit der Zustand auch ohne Farbe erkennbar ist. */
  mark?: string;
  dashed?: boolean;
  aria?: string;
}

/** Knopf auf der Zeichenfläche (bis zwei Zeilen). */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, o: ChipOptions = {}): void {
  const col = o.color ?? mainColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : { dash: o.dashed ? [4, 3] : [] });
  const full = o.mark ? `${o.mark} ${label}` : label;
  const style: TextStyle = { size: v.compact ? 12 : 12.5, weight: 600, mono: o.mono };
  const lines = wrap(v, full, r.w - 8, style).slice(0, 2);
  lines.forEach((ln, k) => fit(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, r.w - 6, { ...style, align: 'center', base: 'middle' }));
  v.hit(id, r, o.aria ?? label);
}

/** Knöpfe in Spalten; gibt die belegte Höhe zurück. */
export function chipGrid(
  v: View,
  x: number,
  y: number,
  w: number,
  cols: number,
  h: number,
  items: readonly { id: string; label: string; active: boolean; o?: ChipOptions }[],
  gap = 6,
): number {
  const cw = (w - (cols - 1) * gap) / cols;
  items.forEach((it, i) => chip(v, { x: x + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (h + gap), w: cw, h }, it.label, it.active, it.id, it.o));
  return Math.ceil(items.length / cols) * (h + gap) - gap;
}
