/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe, Tabellen und
 * die Aufteilung der Bühne (oben Inhalt, unten Fotoreihe). Farben nur aus `th`.
 */
import { drawCard, keepTogether, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { percentParts } from './model';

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

/** Anteil als Prozent mit einer Nachkommastelle (Eingabe schon gerundet). */
export const percent = (t: Pick<Tv, 'fmt'>, value: number): string => `${t.fmt.fixed(value, 1)} %`;
/** Gerundete Prozentzahlen, deren Summe zu den Anteilen passt. */
export const percents = (t: Pick<Tv, 'fmt'>, shares: readonly number[]): string[] => percentParts(shares).map((p) => percent(t, p));
/** Phasenwinkel in Grad. */
export const degrees = (t: Pick<Tv, 'fmt'>, deg: number): string => `${t.fmt.num(deg, 1)}°`;
/** Wellenlänge bzw. Weg in Nanometern. */
export const nm = (t: Pick<Tv, 'fmt'>, value: number): string => `${t.fmt.num(value, 1)} nm`;

/* ---------------- Text ---------------- */

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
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
  const size = Math.max(12, o.size ?? 13);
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
/** Feste Farben der beiden Wege und Ausgänge in allen Ansichten. */
export const lowerColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const upperColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const d1Color = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const d2Color = (v: Pick<View, 'th'>): string => v.th.series[4]!;
export const lightColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;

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

/** Tabelle mit Kopfzeile; `widths` als Anteile. Gibt die Höhe zurück. */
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
  const h = rowH * (rows.length + 1) + 3;
  box(v, { x, y, w, h });
  if (o.mark !== undefined && o.mark >= 0 && o.mark < rows.length) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.13);
    g.fillRect(x + 2, y + (o.mark + 1) * rowH + 1, w - 4, rowH);
    g.restore();
  }
  [head, ...rows].forEach((row, k) => {
    let cx = x;
    row.forEach((c, i) => {
      const cw = (w * widths[i]!) / total;
      line(v, c, i ? cx + cw / 2 : cx + 8, y + k * rowH + rowH - 5, cw - (i ? 4 : 12), {
        size: k ? 13 : 12,
        weight: k ? 500 : 700,
        color: k ? v.th.text : v.th.muted,
        align: i ? 'center' : 'left',
      });
      cx += cw;
    });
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
  const band = v.compact ? 108 : Math.min(150, Math.max(96, r.h * 0.23));
  const photoY = r.y + r.h - band - 4;
  return { x, w, y: r.y + 30 + h + 6, bottom: photoY - 6, photoY, photoBottom: r.y + r.h - 2 };
}
