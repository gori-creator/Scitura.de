/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';
import type { Lang } from './model';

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
  /** Bild aus `images` oder `null` (dann wird die Ersatzgrafik gezeichnet). */
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
  maxWidth?: number;
}

const fontOf = (v: View, size: number, weight: number, mono?: boolean) => (mono ? monoFont(size, weight >= 600 ? 700 : 400) : `${weight} ${size}px ${v.th.font}`);

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(11, o.size ?? 13), o.weight ?? 400, o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y, o.maxWidth);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  v.g.save();
  v.g.font = fontOf(v, Math.max(11, size), weight, mono);
  const w = v.g.measureText(s).width;
  v.g.restore();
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

/** Absatz; wird bei `maxLines` kleiner (nicht unter 11 px) und notfalls gekürzt. Gibt die Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; maxLines?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    lines = wrap(v, s, width, size, o.weight);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { size, color: o.color, weight: o.weight, maxWidth: width }));
  return lines.length * lh;
}

/** Zurückhaltend gerahmte Fläche. */
export function panel(v: View, r: Rect, accent?: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(accent ?? v.th.text, accent ? (v.th.dark ? 0.14 : 0.07) : v.th.dark ? 0.035 : 0.018);
  g.fill();
  g.strokeStyle = withAlpha(accent ?? v.th.text, accent ? 0.5 : 0.15);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

export type Tone = 'ok' | 'no' | 'plain';

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '') + s;
  const size = v.compact ? 13 : 13.5;
  const lines = wrap(v, label, w - 20, size, 600).length;
  const lh = Math.round(size * 1.38);
  const h = Math.max(minH, lines * lh + 12);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

export interface Button {
  id: string;
  label: string;
  aria?: string;
  active?: boolean;
  disabled?: boolean;
}

export function chip(v: View, r: Rect, label: string, o: { active?: boolean; disabled?: boolean; size?: number; accent?: string } = {}): void {
  const g = v.g;
  const accent = o.accent ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, o.disabled ? 0.12 : 0.28);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  let size = o.size ?? 14;
  while (size > 11 && measure(v, label, size, 600) > r.w - 8) size -= 0.5;
  text(v, label, r.x + r.w / 2, r.y + r.h / 2 + 1, { size, weight: 600, align: 'center', base: 'middle', color: o.disabled ? v.th.muted : v.th.text, maxWidth: r.w - 6 });
}

/** Knöpfe gleicher Breite in einer Reihe; gibt die Höhe zurück. */
export function buttonRow(v: View, x: number, y: number, w: number, items: Button[], maxW = 130): number {
  const gap = 6;
  const h = v.compact ? 46 : 34;
  const bw = Math.min(maxW, (w - gap * (items.length - 1)) / items.length);
  items.forEach((q, i) => {
    const r: Rect = { x: x + i * (bw + gap), y, w: bw, h };
    chip(v, r, q.label, { active: q.active, disabled: q.disabled });
    if (!q.disabled) v.hit(q.id, r, q.aria ?? q.label);
  });
  return h;
}
