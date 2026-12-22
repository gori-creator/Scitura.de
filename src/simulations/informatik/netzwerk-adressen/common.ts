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
      // Webadressen haben keine Leerzeichen: an beliebiger Stelle umbrechen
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

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: color ?? v.th.muted });
}

export const okColor = (v: View): string => v.th.series[2]!;
export const badColor = (v: View): string => v.th.series[1]!;

/** Zustandszeichen: Haken oder Kreuz im Kreis (Form und Farbe). */
export function mark(v: View, x: number, y: number, ok: boolean, r = 9): void {
  const g = v.g;
  const c = ok ? okColor(v) : badColor(v);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = withAlpha(c, v.th.dark ? 0.3 : 0.16);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = 1.5;
  g.stroke();
  g.strokeStyle = c;
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.beginPath();
  if (ok) {
    g.moveTo(x - r * 0.5, y);
    g.lineTo(x - r * 0.1, y + r * 0.42);
    g.lineTo(x + r * 0.5, y - r * 0.4);
  } else {
    g.moveTo(x - r * 0.4, y - r * 0.4);
    g.lineTo(x + r * 0.4, y + r * 0.4);
    g.moveTo(x + r * 0.4, y - r * 0.4);
    g.lineTo(x - r * 0.4, y + r * 0.4);
  }
  g.stroke();
  g.restore();
}

/** Leitung (Kabel durchgezogen, Funk gestrichelt). */
export function wire(v: View, pts: [number, number][], o: { color?: string; dashed?: boolean; width?: number } = {}): void {
  const g = v.g;
  g.save();
  g.strokeStyle = o.color ?? withAlpha(v.th.text, 0.45);
  g.lineWidth = o.width ?? 2.5;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.setLineDash(o.dashed ? [6, 5] : []);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}

/** Nachricht als kleiner Umschlag ohne Text (Farbe zeigt die Art). */
export function envelope(v: View, x: number, y: number, color: string, w = 22): void {
  const g = v.g;
  const h = w * 0.66;
  g.save();
  roundRect(g, x - w / 2, y - h / 2, w, h, 3);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.5 : 0.35);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.moveTo(x - w / 2 + 2, y - h / 2 + 2);
  g.lineTo(x, y + 1);
  g.lineTo(x + w / 2 - 2, y - h / 2 + 2);
  g.stroke();
  g.restore();
}

export interface Column {
  head: string;
  /** Anteil der Breite. */
  w: number;
  mono?: boolean;
}

/** Schlichte Tabelle; `tone` färbt ganze Zeilen. Gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, width: number, cols: Column[], rows: string[][], o: { rowH?: number; tone?: (i: number) => string | null; size?: number } = {}): number {
  const g = v.g;
  const rowH = o.rowH ?? 22;
  const size = o.size ?? 12.5;
  const total = cols.reduce((n, c) => n + c.w, 0);
  const xs: number[] = [];
  let px = x;
  for (const c of cols) {
    xs.push(px);
    px += (c.w / total) * width;
  }
  cols.forEach((c, i) => text(v, c.head, xs[i]! + 6, y + rowH - 7, { size: 12, weight: 700, color: v.th.muted }));
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x, y + rowH);
  g.lineTo(x + width, y + rowH);
  g.stroke();
  g.restore();
  rows.forEach((row, r) => {
    const top = y + rowH * (r + 1) + 2;
    const tone = o.tone?.(r);
    if (tone) {
      g.save();
      roundRect(g, x, top, width, rowH - 2, 5);
      g.fillStyle = withAlpha(tone, v.th.dark ? 0.26 : 0.14);
      g.fill();
      g.restore();
    }
    row.forEach((cell, i) => {
      const c = cols[i]!;
      const room = (c.w / total) * width - 8;
      let fs = size;
      while (fs > 12 && measure(v, cell, fs, 500, c.mono) > room) fs -= 0.5;
      text(v, cell, xs[i]! + 6, top + rowH / 2 + 3, { size: fs, mono: c.mono, weight: 500 });
    });
  });
  return rowH * (rows.length + 1) + 4;
}
