/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe,
 * Meldungsfeld und Knopfreihen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} und {n|Einzahl|Mehrzahl}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; die Beschriftung macht sie auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const fontFor = (v: View, size: number, weight: number, mono: boolean): string =>
  mono ? monoFont(size, weight >= 700 ? 700 : 400) : `${weight} ${Math.max(11, size)}px ${v.th.font}`;

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontFor(v, o.size ?? 13, o.weight ?? 400, o.mono ?? false);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  v.g.save();
  v.g.font = fontFor(v, size, weight, mono);
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400, mono = false): string[] {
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

/** Absatz mit Umbruch; wird notfalls kleiner (nicht unter 11 px) und erst dann gekürzt. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; maxLines?: number; mono?: boolean } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { size, color: o.color, weight: o.weight, mono: o.mono }));
  return lines.length * lh;
}

export function box(v: View, r: Rect, o: { color?: string; fill?: number; dash?: boolean; line?: number; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 9);
  g.fillStyle = withAlpha(o.color ?? v.th.text, o.fill ?? (v.th.dark ? 0.07 : 0.04));
  g.fill();
  g.strokeStyle = withAlpha(o.color ?? v.th.text, o.color ? 0.85 : 0.22);
  g.lineWidth = o.line ?? 1;
  g.setLineDash(o.dash ? [5, 3] : []);
  g.stroke();
  g.restore();
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export interface Button {
  id: string;
  label: string;
  aria?: string;
  active?: boolean;
  disabled?: boolean;
  mark?: 'ok' | 'no' | null;
}

export function chip(v: View, r: Rect, b: Button, size = 13): void {
  const accent = v.th.series[0]!;
  box(v, r, b.active ? { color: accent, fill: v.th.dark ? 0.28 : 0.14, line: 2 } : {});
  const mark = b.mark ? (b.mark === 'ok' ? ' ✓' : ' ✗') : '';
  let s = size;
  while (s > 11 && measure(v, b.label + mark, s, 600) > r.w - 8) s -= 0.5;
  text(v, b.label + mark, r.x + r.w / 2, r.y + r.h / 2, { size: s, weight: 600, align: 'center', base: 'middle', color: b.disabled ? v.th.muted : v.th.text });
  if (!b.disabled) v.hit(b.id, r, b.aria ?? b.label);
}

/** Knöpfe in gleich breiten Spalten, mit Umbruch; gibt die Höhe zurück. */
export function buttonRow(v: View, x: number, y: number, w: number, buttons: readonly Button[], cols = buttons.length, h = v.compact ? 44 : 32): number {
  if (!buttons.length) return 0;
  const gap = 5;
  const bw = (w - gap * (cols - 1)) / cols;
  buttons.forEach((b, i) => chip(v, { x: x + (i % cols) * (bw + gap), y: y + Math.floor(i / cols) * (h + gap), w: bw, h }, b));
  const rows = Math.ceil(buttons.length / cols);
  return rows * h + (rows - 1) * gap;
}

export function heading(v: View, s: string, x: number, y: number): void {
  text(v, s, x, y + 11, { size: 12.5, weight: 700, color: v.th.muted });
}

export type Tone = 'plain' | 'ok' | 'no' | 'warn';

export const toneColor = (v: View, tone: Tone): string => v.th.series[tone === 'ok' ? 2 : tone === 'no' ? 1 : tone === 'warn' ? 3 : 0]!;

/** Meldungsfeld mit farbigem Rand und Zeichen; so hoch wie der Text, höchstens `maxH`. */
export function banner(v: View, x: number, y: number, w: number, message: string, tone: Tone, maxH = 200): number {
  const mark = tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : tone === 'warn' ? '! ' : '';
  let size = v.compact ? 13 : 13.5;
  let lines = wrap(v, mark + message, w - 18, size, 600);
  while (lines.length * size * 1.35 + 12 > maxH && size > 11) {
    size -= 0.5;
    lines = wrap(v, mark + message, w - 18, size, 600);
  }
  lines = lines.slice(0, Math.max(1, Math.floor((maxH - 8) / (size * 1.35))));
  const lh = size * 1.35;
  const h = Math.ceil(lines.length * lh + 14);
  box(v, { x, y, w, h }, { color: toneColor(v, tone), fill: v.th.dark ? 0.18 : 0.09, dash: tone === 'no', line: 1.5 });
  lines.forEach((ln, i) => text(v, ln, x + 9, y + 7 + lh / 2 + i * lh, { size, weight: 600, base: 'middle' }));
  return h;
}
