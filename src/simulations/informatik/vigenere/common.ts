/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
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
  /** Bewegung reduzieren. */
  still: boolean;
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

export function font(v: View, size: number, weight: number | string = 400): string {
  return `${weight} ${size}px ${v.th.font}`;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  const size = Math.max(v.compact ? 12 : 11, o.size ?? 13);
  g.font = o.mono ? monoFont(size, o.weight === 700 || o.weight === 'bold' ? 700 : 400) : font(v, size, o.weight ?? 400);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = mono ? monoFont(size, weight === 700 ? 700 : 400) : font(v, Math.max(v.compact ? 12 : 11, size), weight);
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

/**
 * Absatz mit Umbruch; wird bei `maxLines` kleiner (nicht unter 11 px) und
 * notfalls mit „…“ gekürzt. Gibt die belegte Höhe zurück.
 */
export function paragraph(
  v: View,
  s: string,
  x: number,
  y: number,
  width: number,
  o: {
    size?: number;
    color?: string;
    weight?: number | string;
    maxLines?: number;
    mono?: boolean;
  } = {},
): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  const floor = v.compact ? 12 : 11;
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > floor) {
    size = Math.max(floor, size - 0.5);
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.4);
  lines.forEach((ln, i) =>
    text(v, ln, x, y + size + i * lh - 2, {
      size,
      color: o.color,
      weight: o.weight,
      mono: o.mono,
    }),
  );
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(
  v: View,
  r: Rect,
  label: string,
  o: {
    active?: boolean;
    accent?: string;
    mark?: 'ok' | 'no' | null;
    size?: number;
    disabled?: boolean;
  } = {},
): void {
  const g = v.g;
  const accent = o.accent ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, 0.22);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  const markW = o.mark ? 16 : 0;
  const size = o.size ?? 13;
  text(v, label, r.x + r.w / 2 - markW / 2, r.y + r.h / 2, {
    size,
    weight: 600,
    align: 'center',
    base: 'middle',
    color: o.disabled ? v.th.muted : v.th.text,
  });
  if (o.mark) {
    const ok = o.mark === 'ok';
    const lw = measure(v, label, size, 600);
    text(v, ok ? '✓' : '✗', r.x + r.w / 2 - markW / 2 + lw / 2 + 10, r.y + r.h / 2, {
      size: 15,
      weight: 700,
      align: 'center',
      base: 'middle',
      color: ok ? v.th.series[2]! : v.th.series[1]!,
    });
  }
}

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: color ?? v.th.muted });
}

/** Farbe des Klartexts, Geheimtexts und Schlüssels (überall gleich, dazu immer beschriftet). */
export const plainColor = (v: View): string => v.th.series[0]!;
export const cipherColor = (v: View): string => v.th.series[3]!;
export const keyColor = (v: View): string => v.th.series[4]!;

export type Tone = 'info' | 'ok' | 'no';

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '') + s;
  const size = v.compact ? 13 : 13.5;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 22, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 12, y + (h - lines * lh) / 2, w - 22, { size, weight: 600 });
  return h;
}

/** Ein Feld mit einem Buchstaben. */
export function letterCell(v: View, r: Rect, c: string, o: { color: string; strong?: boolean; faint?: boolean; size?: number; mark?: boolean; dash?: boolean }): void {
  const g = v.g;
  const pad = r.w < 22 ? 0.75 : 1.5;
  g.save();
  roundRect(g, r.x + pad, r.y, r.w - 2 * pad, r.h, 4);
  g.fillStyle = withAlpha(o.color, (o.strong ? 0.38 : o.faint ? 0.05 : 0.14) + (v.th.dark ? 0.08 : 0));
  g.fill();
  g.strokeStyle = o.strong ? o.color : withAlpha(o.color, 0.4);
  g.lineWidth = o.strong ? 2.5 : 1;
  if (o.faint || o.dash) g.setLineDash([3, 3]);
  if (o.dash) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.5;
  }
  g.stroke();
  g.restore();
  if (c) text(v, c, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: o.size ?? Math.min(17, r.w * 0.68), weight: 700, mono: true, align: 'center', base: 'middle' });
  if (o.mark) {
    g.save();
    g.fillStyle = o.color;
    g.beginPath();
    g.arc(r.x + r.w - 4, r.y + 4, 3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

/** Beschriftung mit Farbfeld. Gibt die Breite zurück. */
export function swatch(v: View, x: number, y: number, label: string, color: string): number {
  const g = v.g;
  g.save();
  roundRect(g, x, y - 10, 12, 12, 3);
  g.fillStyle = withAlpha(color, 0.35);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  text(v, label, x + 18, y, { size: 12.5, weight: 600, color: v.th.muted });
  return 18 + measure(v, label, 12.5, 600);
}
