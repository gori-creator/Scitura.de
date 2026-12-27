/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text (auch mit Index „E_g“), Absätze, Meldung,
 * Knöpfe, Tabellen und die Aufteilung der Bühne (oben Inhalt, unten Fotoreihe).
 * Farben nur aus `th`.
 */
import { drawCard, keepTogether, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { sciParts, sigDecimals, toSig } from './model';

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
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
  /** Zeit der Animation in Sekunden (0 im Stillstand). */
  time: number;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/* ---------------- Zahlen als Text ---------------- */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number): string => `${n < 0 ? '⁻' : ''}${String(Math.abs(n)).replace(/\d/g, (d) => SUP[Number(d)]!)}`;

/** Zahl mit `n` gültigen Ziffern. */
export const sigText = (t: Pick<Tv, 'fmt'>, x: number, n = 3): string => t.fmt.fixed(toSig(x, n), sigDecimals(x, n));

/** Sehr große oder kleine Zahl als „3,9 · 10⁻¹⁰“ mit echten Hochzahlen; `digits` gültige Ziffern. */
export function sciText(t: Pick<Tv, 'fmt'>, x: number, digits = 2): string {
  if (x === 0) return '0';
  const { m, e } = sciParts(x, digits);
  if (e >= -2 && e <= 3) return sigText(t, x, digits);
  return `${t.fmt.fixed(m, digits - 1)} · 10${sup(e)}`;
}

/** Faktor für Tabellen: ab 1000 oder unter 0,01 als Zehnerpotenz, sonst zwei bis drei Ziffern. */
export function factorText(t: Pick<Tv, 'fmt'>, x: number): string {
  if (x === 0) return '0';
  return x >= 1000 || x < 0.01 ? sciText(t, x, 2) : sigText(t, x, 3);
}

/* ---------------- Text ---------------- */

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

const sized = (size: number): number => Math.max(12, size);
const styleOf = (v: View, size: number, weight: number, color = v.th.text) => ({ size: sized(size), family: v.th.font, weight, color });

export function measure(v: View, s: string, size = 13, weight = 400): number {
  if (s.includes('_')) return measureSubText(v.g, s, styleOf(v, size, weight));
  const g = v.g;
  g.save();
  g.font = `${weight} ${sized(size)}px ${v.th.font}`;
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text; „E_g“ wird mit echtem Index gesetzt. */
export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
  const size = sized(o.size ?? 13);
  const weight = o.weight ?? 400;
  const color = o.color ?? v.th.text;
  if (s.includes('_')) {
    subText(v.g, s, x, y, { size, family: v.th.font, weight, color, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
    return;
  }
  const g = v.g;
  g.save();
  g.font = `${weight} ${size}px ${v.th.font}`;
  g.fillStyle = color;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of keepTogether(s).split(' ')) {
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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = sized(o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.34);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { size, color: o.color, weight: o.weight, align: o.align }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const hotColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const altColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;

/* ---------------- Flächen ---------------- */

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const size = v.compact ? 12.5 : 14;
  const h = wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.34) + 10;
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

export function segment(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 1.5, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

export function dot(v: View, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function ring(v: View, x: number, y: number, r: number, color: string, width = 1.6): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** Pfeil mit Spitze am Ziel. */
export function arrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 2.5): void {
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = Math.min(10, Math.hypot(x1 - x0, y1 - y0) / 2.5);
  segment(v, x0, y0, x1 - head * 0.6 * Math.cos(a), y1 - head * 0.6 * Math.sin(a), color, width);
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - head * Math.cos(a - 0.45), y1 - head * Math.sin(a - 0.45));
  g.lineTo(x1 - head * Math.cos(a + 0.45), y1 - head * Math.sin(a + 0.45));
  g.closePath();
  g.fill();
  g.restore();
}

export interface Chip {
  id: string;
  label: string;
  aria?: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten; gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], cols: number, h = 30): number {
  const cw = (w - (cols - 1) * 6) / cols;
  list.forEach((c, i) => {
    const r: Rect = { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (h + 6), w: cw, h };
    const col = mainColor(v);
    box(v, r, c.active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
    line(v, c.label, r.x + r.w / 2, r.y + r.h / 2 + 4.5, r.w - 8, { size: 13, weight: 600, align: 'center' });
    v.hit(c.id, r, c.aria ?? c.label);
  });
  return Math.ceil(list.length / cols) * (h + 6) - 6;
}

/** Tabelle mit Kopfzeile; `widths` als Anteile. Zu lange Zellen brechen um. Gibt die Höhe zurück. */
export function table(
  v: View,
  x: number,
  y: number,
  w: number,
  head: readonly string[],
  rows: readonly (readonly string[])[],
  o: { widths?: readonly number[]; mark?: number; rowH?: number } = {},
): number {
  const rowH = o.rowH ?? 21;
  const widths = o.widths ?? head.map(() => 1);
  const total = widths.reduce((a, b) => a + b, 0);
  const all = [head, ...rows];
  const cellW = (i: number) => (w * widths[i]!) / total;
  const lines = all.map((row, k) => row.map((c, i) => wrap(v, c, cellW(i) - (i ? 4 : 12), k ? 13 : 12, k ? 500 : 700)));
  const heights = lines.map((cells) => rowH + (Math.max(...cells.map((c) => c.length)) - 1) * 14);
  const h = heights.reduce((a, b) => a + b, 0) + 3;
  box(v, { x, y, w, h });
  let cy = y;
  all.forEach((row, k) => {
    if (o.mark !== undefined && k === o.mark + 1) {
      const g = v.g;
      g.save();
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.13);
      g.fillRect(x + 2, cy + 1, w - 4, heights[k]!);
      g.restore();
    }
    let cx = x;
    row.forEach((_, i) => {
      const cw = cellW(i);
      const cl = lines[k]![i]!;
      cl.forEach((s, j) =>
        text(v, s, i ? cx + cw / 2 : cx + 8, cy + rowH - 5 + j * 14, { size: k ? 13 : 12, weight: k ? 500 : 700, color: k ? v.th.text : v.th.muted, align: i ? 'center' : 'left' }),
      );
      cx += cw;
    });
    cy += heights[k]!;
  });
  return h;
}

export function title(v: View, s: string, r: Rect): void {
  const right = v.tr('model');
  const rw = measure(v, right, 12, 600) + 14;
  line(v, s, r.x + 8, r.y + 21, r.w - 16 - rw, { size: v.compact ? 14 : 16, weight: 700 });
  text(v, right, r.x + r.w - 8, r.y + 21, { size: 12, weight: 600, align: 'right', color: v.th.muted });
}

export interface Areas {
  x: number;
  w: number;
  /** Beginn des Inhalts (unter Titel und Meldung). */
  y: number;
  /** Ende des Inhalts. */
  bottom: number;
  /** Fotoreihe unten. */
  photoY: number;
  photoBottom: number;
}

/** Titel und Meldung zeichnen und den Rest in Inhalt und Fotoreihe teilen. */
export function frame(v: View, r: Rect, heading: string, message: Message): Areas {
  title(v, heading, r);
  const x = r.x + 8;
  const w = r.w - 16;
  const h = banner(v, x, r.y + 30, w, message);
  const band = v.compact ? 108 : Math.min(140, Math.max(96, r.h * 0.2));
  const photoY = r.y + r.h - band - 4;
  return { x, w, y: r.y + 30 + h + 6, bottom: photoY - 6, photoY, photoBottom: r.y + r.h - 2 };
}
