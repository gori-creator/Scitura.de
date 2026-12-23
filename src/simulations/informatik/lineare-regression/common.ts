/** Gemeinsame Zeichenhilfen: Text, Absätze, Meldung, Tabellen, Knöpfe. Farben nur aus `th`. */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import type { Txt } from './data';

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

export const t = (v: Pick<Tv, 'lang'>, x: Txt): string => x[v.lang];

export function text(
  v: View,
  s: string,
  x: number,
  y: number,
  o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {},
): void {
  const g = v.g;
  g.save();
  g.font = `${o.weight ?? 400} ${Math.max(12, o.size ?? 13)}px ${v.th.font}`;
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400): number {
  const g = v.g;
  g.save();
  g.font = `${weight} ${Math.max(12, size)}px ${v.th.font}`;
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  return lines;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const dataColor = (v: Pick<View, 'th'>): string => v.th.text;
export const ownColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const errorColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const bestColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const testColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? bestColor(v) : m.tone === 'no' ? errorColor(v) : ownColor(v);
  const size = v.compact ? 12.5 : 14;
  const h = wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.38) + 10;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, markOf(m) + m.text, x + 12, y + 5, w - 22, { size, weight: 600 });
  return h;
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

export interface LegendItem {
  label: string;
  color: string;
  kind: 'line' | 'dash' | 'dot' | 'ring' | 'square' | 'fill';
}

/** Legende mit Zeichen und Text, bricht um; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, items: readonly LegendItem[]): number {
  const g = v.g;
  let cx = x;
  let cy = y;
  for (const it of items) {
    const tw = 22 + measure(v, it.label, 12) + 12;
    if (cx > x && cx + tw - 12 > x + w) {
      cx = x;
      cy += 17;
    }
    g.save();
    g.strokeStyle = it.color;
    g.fillStyle = it.color;
    g.lineWidth = 2.4;
    const my = cy + 8;
    if (it.kind === 'line' || it.kind === 'dash') {
      g.setLineDash(it.kind === 'dash' ? [5, 3] : []);
      g.beginPath();
      g.moveTo(cx, my);
      g.lineTo(cx + 17, my);
      g.stroke();
    } else if (it.kind === 'dot' || it.kind === 'ring') {
      g.beginPath();
      g.arc(cx + 8, my, 4.5, 0, Math.PI * 2);
      if (it.kind === 'dot') g.fill();
      else g.stroke();
    } else if (it.kind === 'square') g.strokeRect(cx + 4, my - 4, 8, 8);
    else {
      g.fillStyle = withAlpha(it.color, 0.3);
      g.fillRect(cx + 2, my - 6, 13, 12);
    }
    g.restore();
    text(v, it.label, cx + 22, cy + 12, { size: 12, color: v.th.muted });
    cx += tw;
  }
  return cy - y + 17;
}

export interface Column {
  head: string;
  /** Anteil an der Breite. */
  share: number;
}

/** Tabelle mit Kopfzeile; `foot` steht fett darunter. Gibt die Höhe zurück. */
export function table(v: View, r: Rect, cols: readonly Column[], rows: readonly (readonly string[])[], o: { rowH?: number; foot?: readonly string[]; mark?: number } = {}): number {
  const rowH = o.rowH ?? 18;
  const total = cols.reduce((s, c) => s + c.share, 0);
  const n = rows.length + 1 + (o.foot ? 1 : 0);
  const h = n * rowH + 4;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const xs: number[] = [];
  let x = r.x;
  for (const c of cols) {
    const cw = (c.share / total) * r.w;
    xs.push(x + cw - 6);
    x += cw;
  }
  const g = v.g;
  const put = (row: readonly string[], k: number, weight: number, color?: string) =>
    row.forEach((c, i) => line(v, c, xs[i]!, r.y + 2 + k * rowH + rowH / 2 + 4.5, (cols[i]!.share / total) * r.w - 8, { size: 12, weight, color, align: 'right' }));
  if (o.mark !== undefined && o.mark >= 0 && o.mark < rows.length) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.24 : 0.13);
    g.fillRect(r.x + 2, r.y + 2 + (o.mark + 1) * rowH, r.w - 4, rowH);
    g.restore();
  }
  put(cols.map((c) => c.head), 0, 700, v.th.muted);
  rows.forEach((row, k) => put(row, k + 1, 400));
  if (o.foot) {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.beginPath();
    g.moveTo(r.x + 4, r.y + 2 + (n - 1) * rowH);
    g.lineTo(r.x + r.w - 4, r.y + 2 + (n - 1) * rowH);
    g.stroke();
    g.restore();
    put(o.foot, n - 1, 700);
  }
  return h;
}

/** Zahl mit fester Stellenzahl; sehr große Werte kurz als Zehnerpotenz. */
export function big(v: Pick<Tv, 'fmt'>, x: number, digits = 1): string {
  if (!Number.isFinite(x)) return '∞';
  if (Math.abs(x) < 1e5) return v.fmt.fixed(x, Math.abs(x) >= 1000 ? 0 : digits);
  const e = Math.floor(Math.log10(Math.abs(x)));
  return `${v.fmt.fixed(x / 10 ** e, 1)}·10${String(e).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)}`;
}

/** Gerade als Text: „y = 3,0·x + 20“. */
export function lineText(v: Pick<Tv, 'fmt'>, m: number, b: number, digits = 1): string {
  const f = v.fmt;
  const sign = b < 0 ? '−' : '+';
  return `y = ${f.num(m, digits)} · x ${sign} ${f.num(Math.abs(b), digits)}`;
}
