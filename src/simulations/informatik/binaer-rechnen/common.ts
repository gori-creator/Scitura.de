/**
 * Gemeinsame Zeichenhilfen der Ansichten: Texte, Karten, Knöpfe, Bitzeilen mit
 * Vierergruppen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { formatBits, monoFont } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Aufgabenmodus: Ergebnisse als „?“ zeigen. */
  hidden: boolean;
  /** Verdeckt: Weitergehen war gesperrt, die Ansicht sagt warum. */
  blocked?: boolean;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

/** Zahl mit echtem Minus. */
export const num = (x: number): string => (x < 0 ? `−${-x}` : String(x));
/** Negative Zahlen in Klammern, wenn sie in einer Rechnung stehen. */
export const paren = (x: number): string => (x < 0 ? `(${num(x)})` : String(x));
/** Bitfolge in Vierergruppen, ohne Umbruch. */
export const bits = (value: number, width: number): string => formatBits(value, width).replace(/ /g, '\u00a0');

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

export const font = (v: View, size: number, weight: number | string = 400): string => `${weight} ${size}px ${v.th.font}`;

function setFont(v: View, size: number, weight: number | string, mono: boolean): void {
  v.g.font = mono ? monoFont(size, weight === 700 || weight === 'bold' ? 700 : 400) : font(v, size, weight);
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  setFont(v, Math.max(12, o.size ?? 13), o.weight ?? 400, o.mono === true);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400, mono = false): number {
  const g = v.g;
  g.save();
  setFont(v, Math.max(12, size), weight, mono);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400, mono = false): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight, mono) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

export interface ParagraphOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  maxLines?: number;
  mono?: boolean;
  align?: CanvasTextAlign;
}

/** Absatz mit Umbruch; bei `maxLines` zuerst kleiner (nicht unter 12 px). Gibt die Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: ParagraphOptions = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 12) {
    size = Math.max(12, size - 0.5);
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.4);
  const tx = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, tx, y + size + i * lh - 2, { size, color: o.color, weight: o.weight, mono: o.mono, align: o.align }));
  return lines.length * lh;
}

export const card = (v: View, r: Rect, accent?: string): void => drawCard(v.g, r, v.th, accent);

/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; size?: number; mono?: boolean; mark?: 'ok' | 'no' | null; color?: string } = {}): void {
  const g = v.g;
  const accent = o.color ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, 0.22);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  const markW = o.mark ? 18 : 0;
  let size = o.size ?? 14;
  while (size > 12 && measure(v, label, size, o.mono ? 700 : 600, o.mono) > r.w - 8 - markW) size -= 0.5;
  text(v, label, r.x + r.w / 2 - markW / 2, r.y + r.h / 2 + 1, { size, weight: o.mono ? 700 : 600, mono: o.mono, align: 'center', base: 'middle' });
  if (o.mark) {
    const ok = o.mark === 'ok';
    const lw = measure(v, label, size, o.mono ? 700 : 600, o.mono);
    text(v, ok ? '✓' : '✗', r.x + r.w / 2 - markW / 2 + lw / 2 + 11, r.y + r.h / 2 + 1, { size: 15, weight: 700, align: 'center', base: 'middle', color: ok ? v.th.series[2]! : v.th.series[1]! });
  }
}

/** Merkzeichen mit Text: grüner Haken oder rotes Kreuz. Gibt die Höhe zurück. */
export function verdict(v: View, ok: boolean, s: string, x: number, y: number, w: number, o: { size?: number; maxLines?: number } = {}): number {
  const color = ok ? v.th.series[2]! : v.th.series[1]!;
  text(v, ok ? '✓' : '✗', x, y + (o.size ?? 13) - 1, { size: (o.size ?? 13) + 2, weight: 700, color });
  return paragraph(v, s, x + 18, y, w - 18, { size: o.size ?? 13, maxLines: o.maxLines });
}

/* ------------------------------ Bitzeilen ------------------------------ */

export interface ColumnLayout {
  /** Mittelpunkte der Spalten; Index = Stelle (0 = rechts). */
  cx: number[];
  /** Spaltenbreite. */
  cw: number;
  left: number;
  right: number;
}

/**
 * Spalten für `n` Stellen, rechtsbündig bei `right`; nach je vier Stellen eine
 * kleine Lücke (Vierergruppen). Höchstens `maxCw` breit, höchstens `width`.
 */
export function columnLayout(left: number, width: number, n: number, maxCw = 40): ColumnLayout {
  const groups = Math.floor((n - 1) / 4);
  const gap = Math.min(9, width / (n * 6));
  const cw = Math.min(maxCw, (width - groups * gap) / n);
  const total = cw * n + gap * groups;
  const right = left + (width + total) / 2;
  const cx = Array.from({ length: n }, (_, i) => right - cw * (i + 0.5) - gap * Math.floor(i / 4));
  return { cx, cw, left: right - total, right };
}

/** Bit als kleine Kachel: 1 gefüllt und fett, 0 schwach, „?“ offen. */
export function bitBox(v: View, r: Rect, value: number | null, o: { color?: string; dashed?: boolean; active?: boolean; size?: number; cross?: boolean } = {}): void {
  const g = v.g;
  const col = o.color ?? v.th.series[3]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 5);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = value === 1 ? withAlpha(col, v.th.dark ? 0.42 : 0.28) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = o.active ? v.th.series[0]! : value === 1 ? col : withAlpha(v.th.text, 0.3);
  g.lineWidth = o.active ? 2.6 : value === 1 ? 1.8 : 1;
  g.setLineDash(o.dashed || value === null ? [4, 3] : []);
  g.stroke();
  g.restore();
  const size = o.size ?? Math.min(20, r.h * 0.62, r.w * 1.05);
  text(v, value === null ? '?' : String(value), r.x + r.w / 2, r.y + r.h / 2 + 1, { size, weight: value === 1 ? 700 : 400, mono: true, align: 'center', base: 'middle' });
  if (o.cross) {
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(r.x + 2, r.y + r.h - 3);
    g.lineTo(r.x + r.w - 2, r.y + 3);
    g.stroke();
    g.restore();
  }
}

/** Zeile aus Bitkacheln über den Spalten; `values[i]` gehört zur Stelle i. */
export function bitRow(
  v: View,
  cols: ColumnLayout,
  y: number,
  h: number,
  values: readonly (number | null | undefined)[],
  o: { color?: string; active?: number; tapPrefix?: string; tapLabel?: (i: number, value: number) => string; dashed?: (i: number) => boolean } = {},
): void {
  values.forEach((value, i) => {
    if (value === undefined) return;
    const w = Math.min(cols.cw - 2, 34);
    const x = cols.cx[i]!;
    bitBox(v, { x: x - w / 2, y, w, h }, value, { color: o.color, active: o.active === i, dashed: o.dashed?.(i) });
    if (o.tapPrefix && value !== null) v.hit(`${o.tapPrefix}${i}`, { x: x - cols.cw / 2, y: y - 3, w: cols.cw, h: h + 6 }, o.tapLabel?.(i, value));
  });
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (i: number): string => `2${[...String(i)].map((c) => SUP[Number(c)]).join('')}`;

/**
 * Stellenwerte über den Spalten (`x(i)` = Mitte der Stelle i). Passen die Zahlen
 * nicht, stehen Zweierpotenzen da; sind die Spalten auch dafür zu schmal, nur an
 * jeder zweiten Stelle (die höchste bleibt immer beschriftet).
 */
export function placeHeader(v: View, x: (i: number) => number, cw: number, y: number, n: number, signed: boolean): void {
  const value = (i: number) => (signed && i === n - 1 ? `−${2 ** i}` : String(2 ** i));
  const fits = measure(v, value(n - 1), 12, 700) <= cw + (signed ? 4 : 1);
  const label = (i: number) => (fits ? value(i) : `${signed && i === n - 1 ? '−' : ''}${power(i)}`);
  const sparse = !fits && measure(v, label(n - 1), 12, 700) > cw;
  for (let i = 0; i < n; i++) {
    const top = signed && i === n - 1;
    if (sparse && i !== n - 1 && (i % 2 === 1 || i === n - 2)) continue;
    text(v, label(i), x(i), y, { size: 12, weight: top ? 700 : 400, color: top ? v.th.series[1]! : v.th.muted, align: 'center' });
  }
}

export const inside = (r: Rect, px: number, py: number): boolean => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
