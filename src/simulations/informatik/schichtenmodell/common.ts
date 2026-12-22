/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldungen, Kästen.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawArrowHead, drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

export type Lang = 'de' | 'en';

/** Farbschema (`ctx.theme`). */
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden (Rechteck in Bühnenkoordinaten); mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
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

function setFont(v: View, size: number, weight: number | string, mono: boolean): void {
  v.g.font = mono ? monoFont(size, weight === 700 || weight === 'bold' ? 700 : 400) : `${weight} ${size}px ${v.th.font}`;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  setFont(v, Math.max(12, o.size ?? 13), o.weight ?? 400, Boolean(o.mono));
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

/** Text an Wortgrenzen umbrechen; überlange Wörter werden getrennt. */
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
      while (line.length > 1 && measure(v, line, size, weight, mono) > width) {
        let k = line.length - 1;
        while (k > 1 && measure(v, line.slice(0, k), size, weight, mono) > width) k--;
        lines.push(line.slice(0, k));
        line = line.slice(k);
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number | string; align?: CanvasTextAlign } = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.4);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 2, { size, color: o.color, weight: o.weight, align: o.align }));
  return lines.length * lh;
}

export const textHeight = (v: View, s: string, width: number, size = 13, weight: number | string = 400): number => wrap(v, s, width, size, weight).length * Math.round(Math.max(12, size) * 1.4);

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export type Tone = 'info' | 'ok' | 'no';

export const infoColor = (v: View): string => v.th.series[0]!;
export const okColor = (v: View): string => v.th.series[2]!;
export const badColor = (v: View): string => v.th.series[1]!;

/** Farbe je Schicht (immer zusammen mit dem Namen der Schicht). */
export const layerColor = (v: View, layer: number): string => v.th.series[[0, 2, 3, 4][layer] ?? 0]!;

export interface BoxOptions {
  fill?: string;
  alpha?: number;
  stroke?: string;
  width?: number;
  radius?: number;
  dash?: number[];
}

/** Abgerundeter Kasten mit deckendem Grund. */
export function box(v: View, r: Rect, o: BoxOptions = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 7);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = o.fill ? withAlpha(o.fill, o.alpha ?? (v.th.dark ? 0.26 : 0.14)) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.22);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone = 'info'): number {
  const col = tone === 'ok' ? okColor(v) : tone === 'no' ? badColor(v) : infoColor(v);
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + s;
  const size = v.compact ? 13 : 14;
  const h = textHeight(v, label, w - 22, size, 600) + 12;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 12, y + 6, w - 22, { size, weight: 600 });
  return h;
}

export function line(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();
}

/** Pfeil von (x1, y1) nach (x2, y2). */
export function arrow(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, dash: number[] = []): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  line(v, x1, y1, x2 - Math.cos(a) * 6, y2 - Math.sin(a) * 6, color, width, dash);
  v.g.save();
  v.g.fillStyle = color;
  drawArrowHead(v.g, x2, y2, a, 9);
  v.g.restore();
}

/** Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; accent?: string; mark?: 'ok' | 'no' | null; size?: number } = {}): void {
  const accent = o.accent ?? infoColor(v);
  box(v, r, { fill: o.active ? accent : undefined, stroke: o.active ? accent : undefined, width: o.active ? 2 : 1, radius: 9 });
  const size = o.size ?? 13;
  const mark = o.mark ? (o.mark === 'ok' ? ' ✓' : ' ✗') : '';
  const lines = wrap(v, label + mark, r.w - 8, size, 600);
  const lh = Math.round(Math.max(12, size) * 1.25);
  lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * lh, { size, weight: 600, align: 'center', base: 'middle' }));
}
