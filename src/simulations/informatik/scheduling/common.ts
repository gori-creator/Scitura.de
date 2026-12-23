/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Meldung, Knöpfe, Tabelle und
 * Prozessmarken. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface Tv {
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} und {n|Einzahl|Mehrzahl}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
}

export interface View extends Tv {
  g: CanvasRenderingContext2D;
  th: Theme;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  image: (key: string) => HTMLImageElement | null;
}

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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export type Tone = 'info' | 'ok' | 'no';

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, message: string, tone: Tone = 'info'): number {
  const col = v.th.series[tone === 'ok' ? 2 : tone === 'no' ? 1 : 0]!;
  const full = (tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + message;
  const size = v.compact ? 13 : 14;
  const h = wrap(v, full, w - 22, size, 600).length * Math.round(size * 1.38) + 12;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, full, x + 12, y + 6, w - 22, { size, weight: 600 });
  return h;
}

export function title(v: View, s: string, w: number, right = ''): void {
  const rw = right ? measure(v, right, 12.5, 600) + 16 : 0;
  line(v, s, 8, 21, w - 16 - rw, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

export const card = (v: View, r: Rect, accent?: string): void => drawCard(v.g, r, v.th, accent);

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.22);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

/** Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = v.th.series[0]!;
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
  const lines = wrap(v, label, r.w - 8, 12.5, 600).slice(0, 2);
  lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
  v.hit(id, r, aria);
}

/** Knöpfe in gleich breiten Spalten; gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly { id: string; label: string; aria?: string; active: boolean }[], cols: number, h = 36): number {
  const cw = (w - (cols - 1) * 6) / cols;
  list.forEach((c, i) => chip(v, { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (h + 6), w: cw, h }, c.label, c.active, c.id, c.aria));
  return Math.ceil(list.length / cols) * (h + 6);
}

/* ---------------- Prozesse ---------------- */

const ORDER = [0, 3, 2, 4, 1, 5] as const;
export const procColor = (v: Pick<View, 'th'>, p: number): string => v.th.series[ORDER[p % 6]!]!;

/** Runde Marke mit dem Namen des Prozesses (Farbe und Buchstabe). */
export function token(v: View, p: number, name: string, x: number, y: number, r = 12): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(procColor(v, p), v.th.dark ? 0.45 : 0.3);
  g.fill();
  g.strokeStyle = procColor(v, p);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, name, x, y + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
}

/* ---------------- Tabelle ---------------- */

export interface TableOptions {
  head: readonly string[];
  rows: readonly (readonly string[])[];
  /** Nummer des Prozesses je Zeile: Die erste Spalte bekommt seine Marke. */
  procs?: readonly number[];
  /** Hervorgehobene Zeile. */
  at?: number;
  rowH?: number;
  /** Relative Breite der Spalten. */
  widths?: readonly number[];
  /** Letzte Zeile als Summen- oder Mittelzeile. */
  foot?: boolean;
  /** Zeilen antippbar machen: Kennung `prefix-Zeile`. */
  tap?: string;
}

/** Höhe der Kopfzeile: zwei Zeilen, wenn eine Überschrift sonst nicht passt. */
function columns(v: View, w: number, o: TableOptions) {
  const rel = o.widths ?? o.head.map(() => 1);
  const sum = rel.reduce((a, b) => a + b, 0);
  const widths = rel.map((r) => (r / sum) * w);
  const heads = o.head.map((h, i) => wrap(v, h, widths[i]! - 6, 12, 700).slice(0, 2));
  return { widths, heads, headH: heads.some((h) => h.length > 1) ? 36 : 22 };
}

export const tableHeight = (v: View, w: number, o: TableOptions): number => columns(v, w, o).headH + o.rows.length * (o.rowH ?? 22) + 4;

/** Zeichnet die Tabelle und gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, w: number, o: TableOptions): number {
  const { widths, heads, headH } = columns(v, w, o);
  const rowH = o.rowH ?? 22;
  const h = headH + o.rows.length * rowH + 4;
  box(v, { x, y, w, h });
  const lefts = widths.map((_, i) => x + widths.slice(0, i).reduce((a, b) => a + b, 0));
  heads.forEach((lines, i) =>
    lines.forEach((ln, k) => text(v, ln, lefts[i]! + widths[i]! / 2, y + 15 + k * 14 + (lines.length === 1 && headH > 22 ? 7 : 0), { size: 12, weight: 700, color: v.th.muted, align: 'center' })),
  );
  o.rows.forEach((row, k) => {
    const top = y + headH + k * rowH;
    const g = v.g;
    g.save();
    if (k === o.at) {
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.22 : 0.12);
      g.fillRect(x + 2, top, w - 4, rowH);
    }
    g.strokeStyle = withAlpha(v.th.text, o.foot && k === o.rows.length - 1 ? 0.5 : 0.12);
    g.beginPath();
    g.moveTo(x + 6, top);
    g.lineTo(x + w - 6, top);
    g.stroke();
    g.restore();
    const p = o.procs?.[k];
    row.forEach((cell, i) => {
      const cx = lefts[i]! + widths[i]! / 2;
      if (i === 0 && p !== undefined && p >= 0) token(v, p, cell, cx, top + rowH / 2, Math.min(10, rowH / 2 - 1));
      else line(v, cell, cx, top + rowH / 2 + 5, widths[i]! - 4, { size: 13, weight: i === 0 || (o.foot && k === o.rows.length - 1) ? 700 : 400, align: 'center' });
    });
    if (o.tap && !(o.foot && k === o.rows.length - 1)) v.hit(`${o.tap}-${k + 1}`, { x, y: top, w, h: rowH }, row.join(', '));
  });
  return h;
}
