/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe und
 * Schreibweise der Überträge. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont, type SymbolStyle } from '../../../sim-core/info';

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
  /** Tippfläche anmelden (Bühnenkoordinaten); mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Aufgabenmodus: Ergebnisse als „?“ zeigen. */
  hidden: boolean;
  /** Verdeckt: Weitergehen war gesperrt, die Ansicht sagt warum. */
  blocked?: boolean;
  style: SymbolStyle;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';

/** Tiefgestellte Ziffern. */
export const sub = (n: number): string => [...String(n)].map((c) => SUB[Number(c)] ?? c).join('');

/** Übertrag vor Stelle `i`: deutsch Ü, englisch c. */
export const carrySym = (lang: Lang, i: number | 'in' | 'out'): string => {
  const base = lang === 'de' ? 'Ü' : 'c';
  if (i === 'in') return lang === 'de' ? 'Üₑ' : 'cᵢ';
  if (i === 'out') return lang === 'de' ? 'Üₐ' : 'cₒ';
  return base + sub(i);
};
/** Summe: deutsch S, englisch s. */
export const sumSym = (lang: Lang, i?: number): string => (lang === 'de' ? 'S' : 's') + (i === undefined ? '' : sub(i));
/** Übertrag ohne Index. */
export const carryWord = (lang: Lang): string => (lang === 'de' ? 'Ü' : 'c');

/** Ziffer oder „?“ im Aufgabenmodus. */
export const show = (v: View, x: number): string => (v.hidden ? '?' : String(x));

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
  o: { size?: number; color?: string; weight?: number | string; maxLines?: number; mono?: boolean; align?: CanvasTextAlign } = {},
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
  const tx = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, tx, y + size + i * lh - 2, { size, color: o.color, weight: o.weight, mono: o.mono, align: o.align }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; size?: number; mono?: boolean; mark?: 'ok' | 'no' | null } = {}): void {
  const g = v.g;
  const accent = v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, 0.22);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  const markW = o.mark ? 18 : 0;
  const size = o.size ?? 13;
  text(v, label, r.x + r.w / 2 - markW / 2, r.y + r.h / 2 + 1, { size, weight: o.mono ? 700 : 600, mono: o.mono, align: 'center', base: 'middle' });
  if (o.mark) {
    const ok = o.mark === 'ok';
    const lw = measure(v, label, size, o.mono ? 700 : 600, o.mono);
    text(v, ok ? '✓' : '✗', r.x + r.w / 2 - markW / 2 + lw / 2 + 11, r.y + r.h / 2 + 1, { size: 15, weight: 700, align: 'center', base: 'middle', color: ok ? v.th.series[2]! : v.th.series[1]! });
  }
}

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: color ?? v.th.muted });
}

/** Bit als kleine Kachel: 1 gefüllt und fett, 0 schwach, „?“ offen. */
export function bitBox(v: View, r: Rect, value: number | null, o: { color?: string; dashed?: boolean; active?: boolean; size?: number } = {}): void {
  const g = v.g;
  const col = o.color ?? v.th.series[3]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 5);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = value === 1 ? withAlpha(col, v.th.dark ? 0.42 : 0.28) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = o.active ? v.th.series[0]! : value === 1 ? col : withAlpha(v.th.text, 0.3);
  g.lineWidth = o.active ? 2.6 : value === 1 ? 2 : 1;
  g.setLineDash(o.dashed || value === null ? [4, 3] : []);
  g.stroke();
  g.restore();
  text(v, value === null ? '?' : String(value), r.x + r.w / 2, r.y + r.h / 2 + 1, { size: o.size ?? Math.min(20, r.h * 0.6), weight: value === 1 ? 700 : 400, mono: true, align: 'center', base: 'middle' });
}

export function inside(r: Rect, px: number, py: number): boolean {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
