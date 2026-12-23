/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';
import type { Txt } from './model';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];
export type Tone = 'info' | 'ok' | 'bad';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Zweisprachiger Text mit Platzhaltern `{x}`. */
  t: (text: Txt, vars?: Record<string, string | number>) => string;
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
    // Überlange Wörter (Adressen) vorab zerlegen
    const words = para.split(' ').flatMap((word) => (measure(v, word, size, weight, mono) > width ? breakLong(v, word, width, size, mono, weight) : [word]));
    for (const word of words) {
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

export interface ParaOptions {
  size?: number;
  color?: string;
  weight?: number | string;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: ParaOptions = {}): number {
  const size = o.size ?? 13;
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function paragraphHeight(v: View, s: string, width: number, size = 13, weight: number | string = 400): number {
  return wrap(v, s, width, size, weight).length * Math.round(size * 1.38);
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

/** Lange Zeichenfolge ohne Leerzeichen (Adressen) zeichenweise umbrechen. */
export function breakLong(v: View, s: string, width: number, size: number, mono = true, weight: number | string = 400): string[] {
  const lines: string[] = [];
  let line = '';
  for (const c of s) {
    if (line && measure(v, line + c, size, weight, mono) > width) {
      // möglichst nach Punkt, Schrägstrich oder @ umbrechen
      const cut = Math.max(line.lastIndexOf('.'), line.lastIndexOf('/'), line.lastIndexOf('@'), line.lastIndexOf('-'));
      if (cut > line.length * 0.55) {
        lines.push(line.slice(0, cut + 1));
        line = line.slice(cut + 1) + c;
      } else {
        lines.push(line);
        line = c;
      }
    } else line += c;
  }
  if (line) lines.push(line);
  return lines;
}

/** Kurze Marke in einer Farbe (Wort, nie nur Farbe). */
export function tag(v: View, x: number, y: number, label: string, color: string, o: { size?: number; right?: boolean } = {}): number {
  const size = o.size ?? 12;
  const w = measure(v, label, size, 700) + 14;
  const left = o.right ? x - w : x;
  box(v, { x: left, y, w, h: size + 8 }, { fill: withAlpha(color, v.th.dark ? 0.3 : 0.14), stroke: color, width: 1.2, radius: 6 });
  text(v, label, left + w / 2, y + (size + 8) / 2, { size, weight: 700, align: 'center', base: 'middle' });
  return w;
}
