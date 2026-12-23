/**
 * Gemeinsame Zeichenhilfen: Text, Absätze, Meldung, Buchstabenfelder,
 * Textstreifen und die Tabelle mit den Plätzen. Farben nur aus dem Farbschema.
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';
import type { Arrangement, Lang } from './model';
import type { Walk } from './walk';

export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} und {n|Einzahl|Mehrzahl}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null` (dann gilt die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const fontOf = (v: View, size: number, weight: number, mono: boolean): string => (mono ? monoFont(size, weight >= 600 ? 700 : 400) : `${weight} ${size}px ${v.th.font}`);

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, o.size ?? 13), o.weight ?? 400, !!o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, size), weight, mono);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** An Wortgrenzen umbrechen; zu lange Wörter werden geteilt. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400, mono = false): string[] {
  const lines: string[] = [];
  let line = '';
  for (let word of s.split(' ')) {
    while (word.length > 1 && measure(v, word, size, weight, mono) > width) {
      let cut = word.length - 1;
      while (cut > 1 && measure(v, word.slice(0, cut), size, weight, mono) > width) cut--;
      if (line) lines.push(line);
      line = '';
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight, mono) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  return lines;
}

export interface ParagraphOptions extends TextOptions {
  /** Höchstens so viele Zeilen; dann wird die Schrift kleiner (nicht unter 12 px). */
  maxLines?: number;
}

/** Absatz; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: ParagraphOptions = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 12) {
    size = Math.max(12, size - 0.5);
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.4);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { ...o, size }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export type Tone = 'info' | 'ok' | 'no';

/** Farbige Meldung mit Zeichen (✓/✗); gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone = 'info', minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '') + s;
  const size = v.compact ? 13 : 13.5;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 12);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 5, 3, h - 10);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

/** Farben der Rollen (immer auch beschriftet bzw. mit Rahmenform). */
export const plainColor = (v: View): string => v.th.series[0]!;
export const cipherColor = (v: View): string => v.th.series[3]!;
export const doneColor = (v: View): string => v.th.series[2]!;

export interface CellStyle {
  color: string;
  /** Aktuell: kräftiger Rahmen. */
  strong?: boolean;
  /** Leer: gestrichelt. */
  faint?: boolean;
  /** Schon abgelesen: Punkt in der Ecke. */
  dot?: boolean;
  size?: number;
}

/** Ein Feld mit einem Zeichen. */
export function cell(v: View, r: Rect, c: string, o: CellStyle): void {
  const g = v.g;
  const pad = r.w < 22 ? 0.75 : 1.25;
  g.save();
  roundRect(g, r.x + pad, r.y + 1, r.w - 2 * pad, r.h - 2, 4);
  g.fillStyle = withAlpha(o.color, (o.strong ? 0.42 : o.faint ? 0.04 : 0.15) + (v.th.dark ? 0.08 : 0));
  g.fill();
  g.strokeStyle = o.strong ? o.color : withAlpha(o.color, o.faint ? 0.35 : 0.5);
  g.lineWidth = o.strong ? 2.5 : 1;
  if (o.faint) g.setLineDash([3, 3]);
  g.stroke();
  g.restore();
  if (c) text(v, c, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: o.size ?? Math.min(17, Math.max(12, r.w * 0.66)), weight: 700, mono: true, align: 'center', base: 'middle' });
  if (o.dot) {
    g.save();
    g.fillStyle = doneColor(v);
    g.beginPath();
    g.arc(r.x + r.w - pad - 3.5, r.y + 4.5, 2.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

export interface StripOptions {
  color: string;
  /** Aktuelle Stelle. */
  at?: number | null;
  cellH?: number;
  maxCell?: number;
}

/** Zeichenfolge als Felder, bei Bedarf in mehreren Reihen. Leere Zeichen sind gestrichelt. */
export function stripLayout(w: number, n: number, maxCell = 26): { cols: number; cw: number; rows: number } {
  const fit = Math.max(1, Math.floor(w / 17));
  const rows = Math.max(1, Math.ceil(n / fit));
  const cols = Math.max(1, Math.ceil(n / rows));
  return { cols, cw: Math.min(maxCell, w / cols), rows };
}

export function strip(v: View, x: number, y: number, w: number, chars: readonly string[], o: StripOptions): number {
  const L = stripLayout(w, chars.length, o.maxCell);
  const h = o.cellH ?? 24;
  chars.forEach((c, i) => {
    const r = { x: x + (i % L.cols) * L.cw, y: y + Math.floor(i / L.cols) * (h + 2), w: L.cw, h };
    cell(v, r, c, { color: o.color, strong: i === o.at, faint: !c });
  });
  return L.rows * (h + 2);
}

/** Überschrift mit Farbfeld; gibt die Höhe zurück. */
export function label(v: View, x: number, y: number, s: string, color?: string, width?: number): number {
  const g = v.g;
  let dx = 0;
  if (color) {
    g.save();
    roundRect(g, x, y + 2, 12, 12, 3);
    g.fillStyle = withAlpha(color, 0.35);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    dx = 18;
  }
  const lines = wrap(v, s, (width ?? 1e9) - dx, 12.5, 700);
  lines.forEach((ln, i) => text(v, ln, x + dx, y + 13 + i * 16, { size: 12.5, weight: 700, color: v.th.muted }));
  return 18 + (lines.length - 1) * 16;
}

export interface GridOptions {
  /** Beschriftung links je Zeile. */
  rowLabels?: readonly string[];
  /** Zeilen über den Spalten (z. B. Schlüsselwort und Lesenummer). */
  heads?: readonly (readonly string[])[];
  /** Hervorgehobene Spalte. */
  column?: number | null;
  maxCell?: number;
  /** Kleinste Zellbreite, bevor umgebrochen wird. */
  minCell?: number;
  /** Größte Zeilenhöhe. */
  maxCh?: number;
  /** Höhe, die höchstens belegt werden soll. */
  maxH?: number;
  /** Tippfläche je Spaltenkopf (`col0`, `col1`, …). */
  tapColumns?: (col: number) => string;
  /** Gewählte Spalte (beim Tauschen). */
  picked?: number | null;
}

/** Größe der Tabelle: Breite je Zelle, Höhe je Zeile, Zahl der Blöcke. */
export function gridLayout(a: Pick<Arrangement, 'rows' | 'cols'>, w: number, o: GridOptions = {}): { cw: number; ch: number; per: number; blocks: number; left: number; head: number; h: number } {
  const left = o.rowLabels ? 22 : 0;
  const per = Math.max(1, Math.min(a.cols, Math.floor((w - left) / (o.minCell ?? 17))));
  const blocks = Math.ceil(a.cols / per);
  const cw = Math.min(o.maxCell ?? 28, (w - left) / per);
  const head = (o.heads?.length ?? 0) * 17;
  const room = o.maxH === undefined ? 1e9 : (o.maxH - blocks * (head + 6)) / (blocks * a.rows);
  const ch = Math.max(17, Math.min(o.maxCh ?? 28, cw * 1.1, room));
  return { cw, ch, per, blocks, left, head, h: blocks * (head + a.rows * ch + 6) - 6 };
}

/** Tabelle der Plätze mit den schon geschriebenen Zeichen; gibt die Höhe zurück. */
export function grid(v: View, x: number, y: number, w: number, a: Arrangement, s: Pick<Walk, 'grid' | 'read' | 'current'>, o: GridOptions = {}): number {
  const L = gridLayout(a, w, o);
  const blockH = L.head + a.rows * L.ch + 6;
  const place = (row: number, col: number): Rect => ({ x: x + L.left + (col % L.per) * L.cw, y: y + Math.floor(col / L.per) * blockH + L.head + row * L.ch, w: L.cw, h: L.ch });
  for (let b = 0; b < L.blocks; b++) {
    const top = y + b * blockH + L.head;
    o.rowLabels?.forEach((t, r) => text(v, t, x + L.left - 6, top + r * L.ch + L.ch / 2 + 1, { size: 12, align: 'right', base: 'middle', color: v.th.muted }));
  }
  for (let col = 0; col < a.cols; col++) {
    const p = place(0, col);
    o.heads?.forEach((line, k) => text(v, line[col] ?? '', p.x + p.w / 2, p.y - L.head + 13 + k * 17, { size: k === 0 ? 14 : 12, weight: 700, mono: true, align: 'center', color: k === 0 ? v.th.text : v.th.muted }));
    if (o.column === col || o.picked === col) {
      const g = v.g;
      g.save();
      roundRect(g, p.x, p.y - L.head, p.w, L.head + a.rows * L.ch + 1, 5);
      g.strokeStyle = o.picked === col ? v.th.series[1]! : cipherColor(v);
      g.lineWidth = 2;
      g.setLineDash(o.picked === col ? [4, 3] : []);
      g.stroke();
      g.restore();
    }
    if (o.tapColumns) v.hit(`col${col}`, { x: p.x, y: p.y - L.head, w: p.w, h: L.head + a.rows * L.ch }, o.tapColumns(col));
  }
  a.cells.forEach((c, i) => {
    const now = s.current?.i === i;
    cell(v, place(c.row, c.col), s.grid[i] ?? '', {
      color: now ? cipherColor(v) : plainColor(v),
      strong: now,
      faint: !s.grid[i],
      dot: s.read[i],
    });
  });
  return L.h;
}

/** Breite, die die Tabelle wirklich belegt. */
export const gridWidth = (a: Pick<Arrangement, 'rows' | 'cols'>, w: number, o: GridOptions = {}): number => {
  const L = gridLayout(a, w, o);
  return L.left + L.per * L.cw;
};
