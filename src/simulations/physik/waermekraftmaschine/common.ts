/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe, Tabellen
 * und Zahlen mit Einheit. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, keepTogether, measureSubText, roundRect, subText, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
  /** Fortschritt der Teilchenbewegung in Sekunden (steht bei reduzierter Bewegung). */
  flow: number;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/* ---------------- Zahlen mit Einheit ---------------- */

export const num = (t: Pick<Tv, 'fmt'>, x: number, d = 1): string => t.fmt.num(x, d);
export const unit = (t: Pick<Tv, 'fmt'>, x: number, u: string, d = 1): string => `${t.fmt.num(x, d)}\u00a0${u}`;
export const pct = (t: Pick<Tv, 'fmt'>, x: number, d = 1): string => `${t.fmt.num(x * 100, d)}\u00a0%`;
/** Temperatur in °C und Kelvin, z. B. „30 °C (303 K)“. */
export const degrees = (t: Pick<Tv, 'fmt'>, c: number): string => `${t.fmt.num(c, 0)}\u00a0°C = ${t.fmt.num(c + 273.15, 0)}\u00a0K`;

/* ---------------- Text ---------------- */

interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
  const g = v.g;
  const size = Math.max(12, o.size ?? 13);
  if (s.includes('_')) {
    subText(g, s, x, y, { size, family: v.th.font, weight: o.weight ?? 400, color: o.color ?? v.th.text, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
    return;
  }
  g.save();
  g.font = `${o.weight ?? 400} ${size}px ${v.th.font}`;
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
  const w = s.includes('_') ? measureSubText(g, s, { size: Math.max(12, size), family: v.th.font, weight, color: v.th.text }) : g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of keepTogether(s).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  return lines;
}

export const lineHeight = (size: number): number => Math.round(Math.max(12, size) * 1.36);

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = lineHeight(size);
  const ax = o.align === 'center' ? x + width / 2 : o.align === 'right' ? x + width : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { ...o, size }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const heatColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const coldColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const workColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const warnColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;

/* ---------------- Flächen ---------------- */

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
const toneColor = (v: View, t: Tone): string => (t === 'ok' ? workColor(v) : t === 'no' ? heatColor(v) : mainColor(v));

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 13 : 14;
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * lineHeight(size) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = toneColor(v, m.tone);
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

export function heading(v: View, s: string, w: number): number {
  line(v, s, 10, 22, w - 20, { size: v.compact ? 14.5 : 16, weight: 700 });
  return 32;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[]; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 9);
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
  box(v, r, active ? { fill: col, stroke: col, width: 1 } : {});
  const lines = wrap(v, label, r.w - 6, 12, 600).slice(0, 2);
  const color = active ? textOn(col, v.th) : v.th.text;
  lines.forEach((ln, k) => line(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 14 + 4, r.w - 4, { size: 12, weight: 600, align: 'center', color }));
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
  widths?: readonly number[];
  mark?: number;
  rowH?: number;
}

/** Schlichte Tabelle; die erste Spalte links, die übrigen rechtsbündig. Gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, w: number, head: readonly string[], rows: readonly (readonly string[])[], o: TableOptions = {}): number {
  const rowH = o.rowH ?? 21;
  const widths = o.widths ?? head.map(() => 1);
  const total = widths.reduce((a, b) => a + b, 0);
  const h = rowH * (rows.length + 1) + 4;
  box(v, { x, y, w, h });
  if (o.mark !== undefined && o.mark >= 0 && o.mark < rows.length) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.13);
    g.fillRect(x + 2, y + (o.mark + 1) * rowH + 2, w - 4, rowH);
    g.restore();
  }
  [head, ...rows].forEach((row, k) => {
    let cx = x;
    row.forEach((c, i) => {
      const cw = (w * widths[i]!) / total;
      line(v, c, i ? cx + cw - 7 : cx + 8, y + k * rowH + rowH - 4, cw - 10, {
        size: k ? 12.5 : 12,
        weight: k ? 500 : 700,
        color: k ? v.th.text : v.th.muted,
        align: i ? 'right' : 'left',
      });
      cx += cw;
    });
  });
  return h;
}

/** Zeilen „Bezeichnung … Wert“ ohne Tabellenrahmen; gibt die Höhe zurück. */
export function facts(v: View, x: number, y: number, w: number, list: readonly { label: string; value: string; color?: string }[], size = 13): number {
  const lh = lineHeight(size) + 3;
  list.forEach((f, i) => {
    const by = y + i * lh + size + 1;
    const vw = measure(v, f.value, size, 700);
    line(v, f.label, x, by, w - vw - 10, { size, color: v.th.muted });
    text(v, f.value, x + w, by, { size, weight: 700, align: 'right', color: f.color ?? v.th.text });
  });
  return list.length * lh;
}

/** Kleines Legendenfeld mit Farbstrich; gibt die Breite zurück. */
export function legend(v: View, x: number, y: number, color: string, label: string, dash: number[] = []): number {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x, y - 4);
  g.lineTo(x + 18, y - 4);
  g.stroke();
  g.restore();
  text(v, label, x + 24, y, { size: 12, color: v.th.muted });
  return 24 + measure(v, label, 12);
}
