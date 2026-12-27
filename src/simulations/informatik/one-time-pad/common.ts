/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe und
 * Bitzellen. Farben kommen nur aus dem Farbschema (`th`).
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

/** Text in Anführungszeichen der Sprache. */
export const quoted = (lang: Lang, s: string): string => (lang === 'en' ? `“${s}”` : `„${s}“`);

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

/**
 * Acht Bitzellen in zwei Vierergruppen. `marks` hebt einzelne Spalten hervor,
 * `hidden` zeigt Fragezeichen (Aufgabenlink).
 */
export function bitCells(
  v: View,
  r: Rect,
  bits: readonly number[],
  o: { accent?: string; mark?: number; flip?: number; hidden?: boolean; hit?: string; label?: (i: number) => string } = {},
): Rect[] {
  const g = v.g;
  const gap = Math.max(4, Math.min(10, r.w * 0.02));
  const cw = (r.w - gap - 7 * 2) / 8;
  const out: Rect[] = [];
  const accent = o.accent ?? v.th.series[0]!;
  for (let i = 0; i < 8; i++) {
    const x = r.x + i * (cw + 2) + (i >= 4 ? gap : 0);
    const c: Rect = { x, y: r.y, w: cw, h: r.h };
    out.push(c);
    const on = !o.hidden && bits[i] === 1;
    g.save();
    roundRect(g, c.x, c.y, c.w, c.h, 6);
    g.fillStyle = on ? withAlpha(accent, v.th.dark ? 0.38 : 0.24) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
    g.fill();
    g.strokeStyle = o.flip === i ? v.th.series[1]! : o.mark === i ? accent : withAlpha(v.th.text, 0.22);
    g.lineWidth = o.flip === i || o.mark === i ? 2.5 : 1;
    if (o.flip === i) g.setLineDash([4, 3]);
    g.stroke();
    g.restore();
    text(v, o.hidden ? '?' : String(bits[i]), c.x + c.w / 2, c.y + c.h / 2 + 1, {
      size: Math.min(20, Math.max(13, r.h * 0.5)),
      weight: 700,
      mono: true,
      align: 'center',
      base: 'middle',
      color: o.hidden ? v.th.muted : v.th.text,
    });
    if (o.hit) v.hit(`${o.hit}${i}`, c, o.label ? o.label(i) : undefined);
  }
  return out;
}

/** Kleiner Kasten mit Titel und Wertzeile (Geheimtext, Nachricht …). */
export function valueBox(v: View, r: Rect, title: string, value: string, o: { accent?: string; size?: number; mono?: boolean } = {}): void {
  card(v, r, o.accent ?? v.th.series[0]!);
  text(v, title, r.x + 10, r.y + 17, { size: 12, color: v.th.muted, weight: 700 });
  let size = o.size ?? 17;
  while (size > 12 && measure(v, value, size, 700, o.mono ?? true) > r.w - 20) size -= 0.5;
  text(v, value, r.x + 10, r.y + 17 + size + 6, { size, weight: 700, mono: o.mono ?? true });
}
