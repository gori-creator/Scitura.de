/**
 * Zeichenhilfen der Ansichten von „Datenspuren“: Text, Absätze, Karten, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];
export type Tone = 'info' | 'ok' | 'bad';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null`. */
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const fontOf = (v: View, size: number, weight: number | string, mono: boolean): string => (mono ? monoFont(size, weight === 700 || weight === 'bold' ? 700 : 400) : `${weight} ${size}px ${v.th.font}`);

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, o.size ?? 13), o.weight ?? 400, !!o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, size), weight, mono);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text kleiner setzen, bis er in die Breite passt (mindestens 12 px). */
export function fitted(v: View, s: string, x: number, y: number, maxW: number, o: TextOptions = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight, o.mono) > maxW) size -= 0.5;
  text(v, s, x, y, { ...o, size });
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

/** Rechenzeichen nicht am Zeilenende trennen. */
export const glue = (t: string): string => t.replace(/ ([+−=·≡→]) /g, '\u00a0$1\u00a0').replace(/ mod /g, '\u00a0mod\u00a0');

export interface ParaOptions {
  size?: number;
  color?: string;
  weight?: number | string;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: ParaOptions = {}): number {
  const size = o.size ?? 13;
  const lines = wrap(v, glue(s), width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function paragraphHeight(v: View, s: string, width: number, size = 13, weight: number | string = 400): number {
  return wrap(v, glue(s), width, size, weight).length * Math.round(size * 1.38);
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; radius?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  if (o.dash) g.setLineDash(o.dash);
  g.stroke();
  g.restore();
}

/** Antippbarer Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; accent?: string; size?: number; mono?: boolean } = {}): void {
  const accent = o.accent ?? v.th.series[0]!;
  box(v, r, { fill: o.active ? withAlpha(accent, v.th.dark ? 0.3 : 0.16) : undefined, stroke: o.active ? accent : undefined, width: o.active ? 2.5 : 1 });
  fitted(v, label, r.x + r.w / 2, r.y + r.h / 2, r.w - 6, { size: o.size ?? 13, weight: 700, align: 'center', base: 'middle', mono: o.mono });
}

/** Meldung in einem farbigen Kasten, mit Zeichen davor (nicht nur Farbe). Gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone): number {
  const size = v.compact ? 13 : 13.5;
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'bad' ? v.th.series[1]! : v.th.series[0]!;
  const h = paragraphHeight(v, s, w - 46, size, 600) + 18;
  box(v, { x, y, w, h }, { fill: withAlpha(col, v.th.dark ? 0.2 : 0.11), stroke: col, width: 1.5 });
  text(v, tone === 'ok' ? '✓' : tone === 'bad' ? '✗' : 'i', x + 18, y + 18, { size: 16, weight: 700, color: col, align: 'center', base: 'middle' });
  paragraph(v, s, x + 34, y + 8, w - 46, { size, weight: 600 });
  return h;
}

/** Überschrift einer Ansicht mit Schrittzähler rechts. */
export function title(v: View, s: string, x: number, w: number, right = ''): number {
  const size = v.compact ? 15 : 17;
  const rw = right ? measure(v, right, 12.5, 600) + 10 : 0;
  fitted(v, s, x, 22, w - rw, { size, weight: 700 });
  if (right) text(v, right, x + w, 22, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  return 34;
}

export interface Cell {
  text: string;
  weight?: number;
  color?: string;
}

/**
 * Tabelle mit Kopfzeile; `mark(row)` hebt Zeilen hervor, `dim(row)` blendet sie
 * zurück (zusätzlich zur Farbe: Rahmen). Gibt die Höhe zurück.
 */
export function grid(v: View, x: number, y: number, w: number, head: string[], shares: number[], rows: Cell[][], o: { rowH?: number; size?: number; mark?: (i: number) => string | null; dim?: (i: number) => boolean; hit?: (i: number, r: Rect) => void } = {}): number {
  const rowH = o.rowH ?? 22;
  const size = o.size ?? 12.5;
  const total = shares.reduce((a, b) => a + b, 0);
  const widths = shares.map((s) => (w * s) / total);
  const headH = 24;
  box(v, { x, y, w, h: headH }, { fill: withAlpha(v.th.text, v.th.dark ? 0.12 : 0.08), radius: 6 });
  let cx = x;
  head.forEach((t, i) => {
    fitted(v, t, cx + widths[i]! / 2, y + headH / 2, widths[i]! - 6, { size, weight: 700, align: 'center', base: 'middle' });
    cx += widths[i]!;
  });
  let ry = y + headH;
  rows.forEach((row, k) => {
    const col = o.mark?.(k) ?? null;
    const dim = o.dim?.(k) ?? false;
    if (col) box(v, { x, y: ry + 1, w, h: rowH - 2 }, { fill: withAlpha(col, v.th.dark ? 0.25 : 0.14), stroke: col, width: 1.5, radius: 5 });
    let tx = x;
    row.forEach((cell, i) => {
      fitted(v, cell.text, tx + widths[i]! / 2, ry + rowH / 2, widths[i]! - 5, { size, weight: cell.weight ?? (col ? 700 : 400), color: dim ? v.th.muted : cell.color, align: 'center', base: 'middle' });
      tx += widths[i]!;
    });
    o.hit?.(k, { x, y: ry, w, h: rowH });
    ry += rowH;
  });
  return ry - y;
}
