/**
 * Gemeinsame Zeichenhilfen: Text, Absätze, Karten, Meldungen und Tabellen.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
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
  /** Bild aus `images` oder `null` (dann zeichnet die Kachel die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

/** Was zum Formulieren der Sätze gebraucht wird. */
export type Words = Pick<View, 'tr' | 'lang' | 'fmt'>;

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  /** Höchstbreite: dann schrumpft die Schrift bis 12 px. */
  max?: number;
}

export const MIN_SIZE = 12;

export function setFont(v: View, size: number, weight = 400): void {
  v.g.font = `${weight} ${size}px ${v.th.font}`;
}

export function measure(v: View, s: string, size = 13, weight = 400): number {
  v.g.save();
  setFont(v, Math.max(MIN_SIZE, size), weight);
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  let size = Math.max(MIN_SIZE, o.size ?? 13);
  if (o.max !== undefined) while (size > MIN_SIZE && measure(v, s, size, o.weight) > o.max) size -= 0.5;
  g.save();
  setFont(v, size, o.weight);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

/** Text an Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/** Rechnungen nicht am Zeilenende trennen. */
export const glue = (s: string): string => s.replace(/ ([+=·≈:/]) /g, '\u00a0$1\u00a0').replace(/(\d) (%|g|mm|cm|kg)(?=[\s.,;)]|$)/g, '$1\u00a0$2');

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = Math.max(MIN_SIZE, o.size ?? 13);
  const lines = wrap(v, glue(s), width, size, o.weight);
  const lh = Math.round(size * 1.4);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export const paragraphHeight = (v: View, s: string, width: number, size = 13, weight = 400): number => wrap(v, glue(s), width, size, weight).length * Math.round(size * 1.4);

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, color: string, o: { alpha?: number; dash?: boolean; width?: number; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 8);
  g.fillStyle = withAlpha(color, o.alpha ?? (v.th.dark ? 0.16 : 0.08));
  g.fill();
  g.strokeStyle = withAlpha(color, 0.75);
  g.lineWidth = o.width ?? 1;
  if (o.dash) g.setLineDash([4, 3]);
  g.stroke();
  g.restore();
}

export const toneColor = (v: Pick<View, 'th'>, tone: Tone): string => (tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!);

/** Farbige Meldung mit Zeichen am unteren Rand; gibt die Höhe zurück. */
export function bannerHeight(v: View, w: number, m: Message): number {
  const size = v.compact ? 13 : 14;
  return wrap(v, glue(bannerText(m)), w - 22, size, 600).length * Math.round(size * 1.4) + 14;
}
const bannerText = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;

export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, glue(bannerText(m)), w - 22, size, 600);
  const h = lines.length * lh + 14;
  box(v, { x, y, w, h }, toneColor(v, m.tone), { alpha: v.th.dark ? 0.2 : 0.1 });
  lines.forEach((ln, i) => text(v, ln, x + 12, y + 7 + size + i * lh - 2, { size, weight: 600 }));
  return h;
}

/** Banner an den unteren Rand setzen; gibt die Oberkante zurück. */
export function bottomBanner(v: View, r: Rect, m: Message): number {
  const h = bannerHeight(v, r.w - 16, m);
  banner(v, 8, r.h - h - 8, r.w - 16, m);
  return r.h - h - 8;
}

export function heading(v: View, s: string, x: number, y: number, o: { color?: string; max?: number } = {}): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: o.color ?? v.th.muted, max: o.max });
}

/**
 * Tabelle mit fester Zeilenhöhe. Die erste Spalte ist links, die übrigen rechts
 * ausgerichtet; `mark` hebt eine Zeile hervor. Gibt die Höhe zurück.
 */
export function table(v: View, r: Rect, rows: readonly (readonly string[])[], o: { mark?: number; widths?: readonly number[]; rowH?: number; size?: number; head?: boolean } = {}): number {
  const rowH = o.rowH ?? (v.compact ? 21 : 24);
  const size = o.size ?? 13;
  const head = o.head ?? true;
  const n = rows[0]?.length ?? 0;
  const share = o.widths ?? Array.from({ length: n }, (_, i) => (i === 0 ? 1.4 : 1));
  const sum = share.reduce((a, b) => a + b, 0);
  const xs: number[] = [r.x];
  for (const s of share) xs.push(xs[xs.length - 1]! + (r.w * s) / sum);
  rows.forEach((row, i) => {
    const y = r.y + i * rowH;
    if (o.mark === i) box(v, { x: r.x - 2, y: y + 1, w: r.w + 4, h: rowH - 2 }, v.th.series[0]!, { alpha: v.th.dark ? 0.24 : 0.12, radius: 5 });
    row.forEach((cell, k) => {
      const left = k === 0;
      const x = left ? xs[0]! + 4 : xs[k + 1]! - 5;
      const isHead = head && i === 0;
      text(v, cell, x, y + rowH / 2, { size: isHead ? Math.min(size, 12.5) : size, weight: isHead || o.mark === i ? 700 : 400, color: isHead ? v.th.muted : v.th.text, align: left ? 'left' : 'right', base: 'middle', max: xs[k + 1]! - xs[k]! - 8 });
    });
    if (head && i === 0) {
      v.g.fillStyle = withAlpha(v.th.text, 0.2);
      v.g.fillRect(r.x, y + rowH - 1, r.w, 1);
    }
  });
  return rows.length * rowH;
}
