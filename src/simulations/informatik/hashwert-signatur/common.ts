/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Meldungen, Pfeile.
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

/** Text an Wortgrenzen umbrechen; zu lange Wörter werden getrennt. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400, mono = false): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (let word of para.split(' ')) {
      while (measure(v, word, size, weight, mono) > width && [...word].length > 1) {
        const chars = [...word];
        let n = chars.length - 1;
        while (n > 1 && measure(v, chars.slice(0, n).join(''), size, weight, mono) > width) n--;
        if (line) lines.push(line);
        lines.push(chars.slice(0, n).join(''));
        line = '';
        word = chars.slice(n).join('');
      }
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

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: color ?? v.th.muted });
}

export type Tone = 'ok' | 'no' | 'info';

/** Meldungskasten mit Zeichen (nicht nur Farbe); gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, maxH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + s;
  let size = v.compact ? 13 : 14;
  const height = () => wrap(v, label, w - 22, size, 600).length * Math.round(size * 1.4) + 14;
  while (maxH && height() > maxH && size > 12) size -= 0.5;
  const h = height();
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 12, y + 7, w - 22, { size, weight: 600 });
  return h;
}

export function arrow(v: View, ax: number, ay: number, bx: number, by: number, color: string, o: { dash?: boolean; width?: number } = {}): void {
  const g = v.g;
  const a = Math.atan2(by - ay, bx - ax);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = o.width ?? 2;
  if (o.dash) g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx - 7 * Math.cos(a), by - 7 * Math.sin(a));
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(bx - 11 * Math.cos(a - 0.42), by - 11 * Math.sin(a - 0.42));
  g.lineTo(bx - 11 * Math.cos(a + 0.42), by - 11 * Math.sin(a + 0.42));
  g.closePath();
  g.fill();
  g.restore();
}

/** Titelzeile mit Schrittanzeige rechts; gibt die Höhe zurück. */
export function title(v: View, r: Rect, s: string, right = ''): number {
  const size = v.compact ? 14.5 : 16;
  const room = r.w - 16 - (right ? measure(v, right, 12.5, 600) + 10 : 0);
  const n = paragraph(v, s, r.x + 8, r.y + 6, room, { size, weight: 700, maxLines: 2 });
  if (right) text(v, right, r.x + r.w - 8, r.y + 6 + size - 2, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  return n + 12;
}

/** Bitfolge als Kästchen in Vierergruppen; `marked` sind gekippte Stellen (Farbe, Rahmen und Strich darunter). Gibt die Höhe zurück. */
export function bitCells(v: View, x: number, y: number, w: number, value: number | null, bits: number, marked: number[] = []): number {
  const perRow = bits > 16 ? 16 : bits;
  const rows = Math.ceil(bits / perRow);
  const gap = 5;
  const cw = Math.min(30, (w - (Math.ceil(perRow / 4) - 1) * gap) / perRow);
  const ch = Math.min(26, Math.max(20, cw * 1.25));
  const g = v.g;
  for (let i = 0; i < bits; i++) {
    const col = i % perRow;
    const cx = x + col * cw + Math.floor(col / 4) * gap;
    const cy = y + Math.floor(i / perRow) * (ch + 8);
    const on = marked.includes(i);
    g.save();
    roundRect(g, cx + 1, cy, cw - 2, ch, 4);
    g.fillStyle = on ? withAlpha(v.th.series[1]!, v.th.dark ? 0.4 : 0.25) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
    g.fill();
    g.strokeStyle = on ? v.th.series[1]! : withAlpha(v.th.text, 0.22);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    if (on) {
      g.fillStyle = v.th.series[1]!;
      g.fillRect(cx + 2, cy + ch + 2, cw - 4, 3);
    }
    g.restore();
    const bit = value === null ? '?' : String((value >>> (bits - 1 - i)) & 1);
    text(v, bit, cx + cw / 2, cy + ch / 2 + 0.5, { size: Math.max(12, Math.min(15, cw * 0.72)), mono: true, weight: 700, align: 'center', base: 'middle' });
  }
  return rows * (ch + 8);
}

/** Namensschild einer Person (nie eine Figur). */
export function nameTag(v: View, x: number, y: number, name: string, color: string): number {
  const w = measure(v, name, 13, 700) + 22;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, 22, 6);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.3 : 0.16);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  text(v, name, x + w / 2, y + 11.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
  return w;
}
