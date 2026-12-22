/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe,
 * Meldungsfeld und Knopfreihen. Farben kommen nur aus dem Farbschema (`th`).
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
  const size = Math.max(11, o.size ?? 13);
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
  g.font = mono ? monoFont(size, weight === 700 ? 700 : 400) : font(v, Math.max(11, size), weight);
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
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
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

export type Tone = 'plain' | 'ok' | 'no';

export const toneColor = (v: View, tone: Tone): string => (tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!);

/** Meldungsfeld mit farbigem Rand und Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, message: string, tone: Tone, h: number): number {
  const g = v.g;
  const color = toneColor(v, tone);
  g.save();
  roundRect(g, x, y, w, h, 9);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.18 : 0.09);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.6);
  g.lineWidth = 1.5;
  g.setLineDash(tone === 'no' ? [5, 3] : []);
  g.stroke();
  g.restore();
  const mark = tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '';
  let size = v.compact ? 13 : 13.5;
  let lines = wrap(v, mark + message, w - 18, size, 600);
  while (lines.length * size * 1.35 > h - 6 && size > 11) {
    size -= 0.5;
    lines = wrap(v, mark + message, w - 18, size, 600);
  }
  lines = lines.slice(0, Math.max(1, Math.floor((h - 4) / (size * 1.3))));
  const lh = size * 1.35;
  lines.forEach((ln, i) => text(v, ln, x + 9, y + h / 2 + (i - (lines.length - 1) / 2) * lh, { size, weight: 600, base: 'middle' }));
  return h;
}

export interface Button {
  id: string;
  label: string;
  /** Beschriftung für Tastatur und Bildschirmleser. */
  aria?: string;
  active?: boolean;
  disabled?: boolean;
  accent?: string;
}

/** Knöpfe in gleich breiten Spalten, mit Umbruch; gibt die Höhe zurück. */
export function buttonRow(v: View, x: number, y: number, w: number, buttons: readonly Button[], minW = 56, h = v.compact ? 44 : 30): number {
  if (!buttons.length) return 0;
  const gap = 5;
  const cols = Math.max(1, Math.min(buttons.length, Math.floor((w + gap) / (minW + gap))));
  const bw = (w - gap * (cols - 1)) / cols;
  buttons.forEach((b, i) => {
    const r: Rect = { x: x + (i % cols) * (bw + gap), y: y + Math.floor(i / cols) * (h + gap), w: bw, h };
    chip(v, r, b.label, { active: b.active, disabled: b.disabled, accent: b.accent });
    if (!b.disabled) v.hit(b.id, r, b.aria ?? b.label);
  });
  const rows = Math.ceil(buttons.length / cols);
  return rows * h + (rows - 1) * gap;
}

/** Höhe, die `buttonRow` belegen wird (um Platz vorher zu prüfen). */
export function rowHeight(v: View, w: number, count: number, minW = 56, h = v.compact ? 44 : 30): number {
  const cols = Math.max(1, Math.min(count, Math.floor((w + 5) / (minW + 5))));
  const rows = Math.ceil(count / cols);
  return rows * h + (rows - 1) * 5;
}
