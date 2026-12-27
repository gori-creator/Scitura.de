/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe und Tabellen.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { SQRT_HALF, type Qubit } from './model';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface Tv {
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
}

export interface View extends Tv {
  g: CanvasRenderingContext2D;
  th: Theme;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/* ---------------- Zahlen und Zustände als Text ---------------- */

/** Amplitude mit höchstens drei Nachkommastellen. */
export const amp = (t: Pick<Tv, 'fmt'>, x: number): string => t.fmt.num(x, 3);
/** Wahrscheinlichkeit als Prozent. */
export const pct = (t: Pick<Tv, 'fmt' | 'lang'>, p: number): string => `${t.fmt.num(p * 100, 1)}${t.lang === 'de' ? ' %' : '%'}`;

/** Zustand als „0,866·|0⟩ + 0,5·|1⟩“; Summanden mit 0 entfallen. */
export function stateText(t: Pick<Tv, 'fmt'>, s: readonly number[], labels: readonly string[] = ['0', '1']): string {
  let out = '';
  s.forEach((c, i) => {
    if (c === 0) return;
    const size = Math.abs(c);
    const num = size === 1 ? '' : `${amp(t, size)}·`;
    const sign = c < 0 ? (out ? ' − ' : '−') : out ? ' + ' : '';
    out += `${sign}${num}|${labels[i]}⟩`;
  });
  return out || '0';
}

/** Kurzer Name häufiger Zustände, sonst Schreibweise mit Zahlen. */
export function stateName(t: Pick<Tv, 'fmt'>, s: Qubit): string {
  const [a, b] = s;
  if (Math.abs(a) === SQRT_HALF && Math.abs(b) === SQRT_HALF) {
    const inner = a * b > 0 ? '(|0⟩ + |1⟩)/√2' : '(|0⟩ − |1⟩)/√2';
    return a < 0 ? `−${inner}` : inner;
  }
  return stateText(t, s);
}

/* ---------------- Text ---------------- */

export function text(
  v: View,
  s: string,
  x: number,
  y: number,
  o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {},
): void {
  const g = v.g;
  g.save();
  g.font = `${o.weight ?? 400} ${Math.max(12, o.size ?? 13)}px ${v.th.font}`;
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400): number {
  const g = v.g;
  g.save();
  g.font = `${weight} ${Math.max(12, size)}px ${v.th.font}`;
  const w = g.measureText(s).width;
  g.restore();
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

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.38);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { size, color: o.color, weight: o.weight, align: o.align }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
/** Farben der beiden Messergebnisse. */
export const zeroColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const oneColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;

/* ---------------- Flächen ---------------- */

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 13 : 14;
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.38) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const h = bannerHeight(v, m, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: v.compact ? 13 : 14, weight: 600 });
  return h;
}

export function title(v: View, s: string, w: number, right = ''): void {
  const rw = right ? measure(v, right, 12.5, 600) + 16 : 0;
  line(v, s, 8, 21, w - 16 - rw, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

/** Reiter bzw. Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = mainColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
  const lines = wrap(v, label, r.w - 8, 12.5, 600).slice(0, 2);
  lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
  v.hit(id, r, aria);
}

export interface Chip {
  id: string;
  label: string;
  aria?: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten; gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], cols: number, h = 34): number {
  const cw = (w - (cols - 1) * 6) / cols;
  list.forEach((c, i) => chip(v, { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (h + 6), w: cw, h }, c.label, !!c.active, c.id, c.aria ?? c.label));
  return Math.ceil(list.length / cols) * (h + 6) - 6;
}

export interface TableOptions {
  /** Anteile der Spaltenbreiten. */
  widths?: readonly number[];
  /** Hervorgehobene Zeile. */
  mark?: number;
  rowH?: number;
}

/** Schlichte Tabelle; die erste Spalte links, die übrigen mittig. Gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, w: number, head: readonly string[], rows: readonly (readonly string[])[], o: TableOptions = {}): number {
  const rowH = o.rowH ?? 22;
  const widths = o.widths ?? head.map(() => 1);
  const total = widths.reduce((a, b) => a + b, 0);
  const h = rowH * (rows.length + 1);
  box(v, { x, y, w, h });
  if (o.mark !== undefined && o.mark >= 0 && o.mark < rows.length) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.13);
    g.fillRect(x + 2, y + (o.mark + 1) * rowH, w - 4, rowH);
    g.restore();
  }
  [head, ...rows].forEach((row, k) => {
    let cx = x;
    row.forEach((c, i) => {
      const cw = (w * widths[i]!) / total;
      line(v, c, i ? cx + cw / 2 : cx + 8, y + k * rowH + Math.floor(rowH / 2) + 5, cw - (i ? 4 : 12), {
        size: k ? 13 : 12,
        weight: k ? 500 : 700,
        color: k ? v.th.text : v.th.muted,
        align: i ? 'center' : 'left',
      });
      cx += cw;
    });
  });
  return h;
}
