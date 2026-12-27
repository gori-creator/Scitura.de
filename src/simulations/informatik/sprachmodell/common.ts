/**
 * Gemeinsame Zeichenhilfen: Text, Absätze, Karten, Meldungen, Wortkarten und
 * Tabellen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { END, START } from './model';
import type { Lang } from './corpora';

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
  /** Höchstbreite: dann schrumpft die Schrift bis 12 px und kürzt notfalls mit „…“. */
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
  let out = s;
  if (o.max !== undefined) {
    while (size > MIN_SIZE && measure(v, out, size, o.weight) > o.max) size -= 0.5;
    while (out.length > 2 && measure(v, out, size, o.weight) > o.max) out = `${out.slice(0, -2).trimEnd()}…`;
  }
  g.save();
  setFont(v, size, o.weight);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(out, x, y);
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
export const glue = (s: string): string => s.replace(/ ([+=·≈:÷/]) /g, '\u00a0$1\u00a0').replace(/(\d) %/g, '$1\u00a0%');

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

const bannerText = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;

export function bannerHeight(v: View, w: number, m: Message): number {
  const size = v.compact ? 13 : 14;
  return wrap(v, glue(bannerText(m)), w - 22, size, 600).length * Math.round(size * 1.4) + 14;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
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

/* ------------------------------------------------------------------ */
/* Wortkarten                                                          */
/* ------------------------------------------------------------------ */

export type ChipKind = 'plain' | 'context' | 'next' | 'start' | 'faint' | 'ghost';

export interface Chip {
  word: string;
  kind?: ChipKind;
  /** Tippfläche mit Beschriftung. */
  id?: string;
  label?: string;
}

/** Wort als Zeichen: Satzanfang und Satzende heißen „Anfang“ und „Ende“. */
export function wordLabel(v: Pick<View, 'tr'>, word: string): string {
  return word === START ? v.tr('start') : word === END ? v.tr('end') : word;
}

/** Wort im Fließtext: Zeichen ohne Anführung, Wörter in Anführungszeichen. */
export function quote(v: Pick<View, 'tr' | 'lang'>, words: readonly string[]): string {
  if (!words.length) return v.tr('noContext');
  if (words.every((w) => w === START)) return v.tr('startQuoted');
  const inner = words.filter((w) => w !== START).join(' ');
  return v.lang === 'de' ? `„${inner}“` : `“${inner}”`;
}

export interface ChipOptions {
  size?: number;
  rowH?: number;
  gap?: number;
  /** Höchstzahl der Zeilen; der Rest wird mit „…“ angedeutet. */
  maxRows?: number;
}

/**
 * Wortkarten nebeneinander mit Zeilenumbruch. `START` und `END` werden als
 * gestrichelte Zeichen gezeigt. Gibt die belegte Höhe zurück.
 */
export function chips(v: View, x: number, y: number, w: number, items: readonly Chip[], o: ChipOptions = {}): number {
  const size = o.size ?? (v.compact ? 13 : 14);
  const rowH = o.rowH ?? size + 12;
  const gap = o.gap ?? 5;
  let cx = x;
  let cy = y;
  let rows = 1;
  for (const chip of items) {
    const label = wordLabel(v, chip.word);
    const mark = chip.word === START || chip.word === END;
    const cw = Math.min(w, measure(v, label, mark ? 12 : size, 600) + 14);
    if (cx > x && cx + cw > x + w) {
      rows++;
      if (o.maxRows && rows > o.maxRows) {
        text(v, '…', Math.min(cx, x + w - 10), cy + rowH - 9, { size, color: v.th.muted });
        break;
      }
      cx = x;
      cy += rowH + gap;
    }
    const kind: ChipKind = chip.kind ?? (mark ? 'start' : 'plain');
    const rect: Rect = { x: cx, y: cy, w: cw, h: rowH };
    const color = kind === 'context' ? v.th.series[0]! : kind === 'next' ? v.th.series[2]! : kind === 'ghost' || kind === 'faint' ? v.th.muted : v.th.text;
    box(v, rect, color, {
      alpha: kind === 'context' || kind === 'next' ? (v.th.dark ? 0.3 : 0.16) : kind === 'ghost' ? 0 : v.th.dark ? 0.08 : 0.04,
      dash: kind === 'start' || kind === 'ghost' || mark,
      width: kind === 'context' || kind === 'next' ? 2 : 1,
      radius: 6,
    });
    text(v, label, cx + cw / 2, cy + rowH / 2, { size: mark ? 12 : size, weight: kind === 'context' || kind === 'next' ? 700 : mark ? 600 : 500, align: 'center', base: 'middle', color: kind === 'faint' || kind === 'ghost' || mark ? v.th.muted : v.th.text, max: cw - 8 });
    if (chip.id) v.hit(chip.id, rect, chip.label);
    cx += cw + gap;
  }
  return cy - y + rowH;
}

/** Höhe der Wortkarten ohne zu zeichnen. */
export function chipsHeight(v: View, w: number, items: readonly Chip[], o: ChipOptions = {}): number {
  const size = o.size ?? (v.compact ? 13 : 14);
  const rowH = o.rowH ?? size + 12;
  const gap = o.gap ?? 5;
  let cx = 0;
  let rows = 1;
  for (const chip of items) {
    const mark = chip.word === START || chip.word === END;
    const cw = Math.min(w, measure(v, wordLabel(v, chip.word), mark ? 12 : size, 600) + 14);
    if (cx > 0 && cx + cw > w) {
      rows++;
      cx = 0;
    }
    cx += cw + gap;
  }
  if (o.maxRows) rows = Math.min(rows, o.maxRows);
  return rows * rowH + (rows - 1) * gap;
}

/* ------------------------------------------------------------------ */
/* Verteilungstabelle                                                  */
/* ------------------------------------------------------------------ */

export interface DistRow {
  word: string;
  /** Anzahl oder `null`, wenn verdeckt. */
  count: string;
  /** Anteil in Prozent als Text. */
  share: string;
  /** Balkenlänge 0 … 1. */
  p: number;
  /** Zweiter Balken (vorher), 0 … 1. */
  before?: number;
  mark?: boolean;
  /** Farbquadrat wie im Glücksrad. */
  swatch?: string;
  id?: string;
}

export const segmentColor = (v: Pick<View, 'th'>, i: number): string => v.th.series[i % v.th.series.length]!;

export interface DistOptions {
  head: readonly [string, string, string];
  rowH?: number;
  /** Höchstzahl Zeilen; danach „… und k weitere“. */
  max?: number;
}

/** Tabelle Folgewort | Anzahl | Anteil mit Balken darunter. Gibt die Höhe zurück. */
/** Verdeckt alphabetisch (Satzende zuletzt): Die Reihenfolge verriete sonst das häufigste Wort. */
export const veiledOrder = (rows: DistRow[], hidden: boolean): DistRow[] => {
  const key = (w: string) => (w === END ? '1' : `0${w}`);
  return hidden ? [...rows].sort((a, b) => key(a.word).localeCompare(key(b.word))) : rows;
};

export function distTable(v: View, x: number, y: number, w: number, rows: readonly DistRow[], o: DistOptions): number {
  const rowH = o.rowH ?? (v.compact ? 26 : 30);
  const max = o.max ?? 8;
  const shown = rows.length > max ? rows.slice(0, max - 1) : rows;
  const countW = Math.max(measure(v, o.head[1], 12, 700), 34) + 14;
  const shareW = Math.max(measure(v, o.head[2], 12, 700), 48) + 6;
  const nameW = w - countW - shareW;
  text(v, o.head[0], x + 4, y + 13, { size: 12, weight: 700, color: v.th.muted, max: nameW - 6 });
  text(v, o.head[1], x + nameW + countW - 10, y + 13, { size: 12, weight: 700, color: v.th.muted, align: 'right' });
  text(v, o.head[2], x + w - 4, y + 13, { size: 12, weight: 700, color: v.th.muted, align: 'right' });
  v.g.fillStyle = withAlpha(v.th.text, 0.2);
  v.g.fillRect(x, y + 18, w, 1);
  let cy = y + 21;
  for (const row of shown) {
    const rect: Rect = { x, y: cy, w, h: rowH - 2 };
    if (row.mark) box(v, { x: x - 2, y: cy, w: w + 4, h: rowH - 2 }, v.th.series[2]!, { alpha: v.th.dark ? 0.24 : 0.13, radius: 5, width: 2 });
    let tx = x + 4;
    if (row.swatch) {
      v.g.fillStyle = row.swatch;
      v.g.fillRect(tx, cy + 6, 10, 10);
      tx += 16;
    }
    text(v, wordLabel(v, row.word), tx, cy + 15, { size: v.compact ? 13 : 14, weight: row.mark ? 700 : 500, max: x + nameW - tx - 4 });
    text(v, row.count, x + nameW + countW - 10, cy + 15, { size: 13, align: 'right' });
    text(v, row.share, x + w - 4, cy + 15, { size: 13, weight: row.mark ? 700 : 400, align: 'right' });
    // Balken unter der Zeile, ohne Schrift darauf
    const bw = w - 8;
    const bar = (p: number, at: number, h: number, color: string) => {
      v.g.fillStyle = color;
      v.g.fillRect(x + 4, at, Math.max(p > 0 ? 2 : 0, bw * p), h);
    };
    if (row.before !== undefined) bar(row.before, cy + rowH - 9, 2, withAlpha(v.th.text, 0.35));
    bar(row.p, cy + rowH - (row.before !== undefined ? 6 : 8), 4, withAlpha(row.swatch ?? v.th.series[0]!, 0.85));
    if (row.id) v.hit(row.id, rect, `${wordLabel(v, row.word)}: ${row.count}`);
    cy += rowH;
  }
  if (shown.length < rows.length) {
    text(v, v.tr('more', { k: rows.length - shown.length }), x + 4, cy + 13, { size: 12, color: v.th.muted });
    cy += 18;
  }
  return cy - y;
}

export const distHeight = (v: View, rows: number, o: { rowH?: number; max?: number } = {}): number => {
  const rowH = o.rowH ?? (v.compact ? 26 : 30);
  const max = o.max ?? 8;
  return 21 + (rows > max ? (max - 1) * rowH + 18 : rows * rowH);
};
