/**
 * Gemeinsame Zeichenhilfen: Text, Umbruch, Karten, Meldung, Tabelle,
 * Aufteilung der Bühne. Farben nur aus dem Farbschema.
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import type { Constraint, Pt } from './model';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Tippfläche anmelden (auch für die Tastatur). */
  hit: (id: string, r: Rect, label: string) => void;
  compact: boolean;
  /** Ergebnisse verdeckt (Aufgabenlink). */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  top?: number;
}
export type Base = Pick<View, 'fmt' | 'say' | 'veiled' | 'lang'>;

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export const fontOf = (v: View, size: number, weight = 400): string => `${weight} ${Math.max(12, size)}px ${v.th.font}`;

export function measure(v: View, s: string, size = 13, weight = 400): number {
  v.g.save();
  v.g.font = fontOf(v, size, weight);
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, o.size ?? 13, o.weight ?? 400);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function fitSize(v: View, s: string, width: number, size: number, weight = 400): number {
  let k = size;
  while (k > 12 && measure(v, s, k, weight) > width) k -= 0.5;
  return k;
}

/** Umbruch an Wortgrenzen; Rechenzeichen und Einheiten bleiben zusammen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const glued = s.replace(/ ([=≈·≤≥+−]) /g, '\u00a0$1\u00a0').replace(/(\d) (€|kg|%)/g, '$1\u00a0$2').replace(/(\S) \| (\S)/g, '$1\u00a0|\u00a0$2');
  const lines: string[] = [];
  for (const para of glued.split('\n')) {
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

/** Höhe eines Absatzes bei dieser Schrift. */
export const paraHeight = (v: View, s: string, width: number, size = 13, weight = 400): number => wrap(v, s, width, size, weight).length * Math.round(size * 1.38);

/** Absatz; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOptions = {}): number {
  const size = o.size ?? 13;
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => {
    const tx = o.align === 'center' ? x + width / 2 : x;
    text(v, ln, tx, y + i * lh + size, { ...o, base: 'alphabetic' });
  });
  return lines.length * lh;
}

export function panel(v: View, r: Rect, fill = 0.035): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? fill * 2 : fill);
  g.fill();
  g.restore();
}

export const card = (v: View, r: Rect, accent?: string): void => drawCard(v.g, r, v.th, accent);

export function box(v: View, r: Rect, color: string, o: { active?: boolean; fill?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, o.fill ?? (o.active ? 0.24 : 0.09));
  g.fill();
  g.strokeStyle = o.active ? color : withAlpha(color, 0.55);
  g.lineWidth = o.active ? 2.5 : 1.2;
  g.stroke();
  g.restore();
}

export function titleRow(v: View, s: string, w: number): void {
  const size = fitSize(v, s, w - 16, v.compact ? 14.5 : 17, 700);
  text(v, s, 8, 21, { size, weight: 700 });
  v.top = 32;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/** Meldung am unteren Rand; gibt die Oberkante zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const col = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const w = r.w - 16;
  let size = v.compact ? 12.5 : 14;
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let lines = wrap(v, label, w - 24, size, 600);
  while (size > 12 && lines.length > 3) {
    size -= 0.5;
    lines = wrap(v, label, w - 24, size, 600);
  }
  const lh = Math.round(size * 1.38);
  const used = lines.length * lh;
  const h = used + 14;
  const y = r.h - h - 6;
  const g = v.g;
  g.save();
  roundRect(g, 8, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(8, y + 7, 3, h - 14);
  g.restore();
  lines.forEach((ln, i) => text(v, ln, 20, y + 7 + i * lh + size, { size, weight: 600 }));
  return y - 8;
}

/** Farbe und Nummer einer Bedingung. */
export const colorOf = (v: View, i: number): string => [v.th.series[0]!, v.th.series[3]!, v.th.series[4]!, v.th.series[5]!][i % 4]!;

/** Nummernscheibe (Legende der Geraden). */
export function badge(v: View, x: number, y: number, n: number | string, color: string, r = 9.5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, 0.2);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, String(n), x, y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
}

/** Sichtbarer Ausschnitt einer Tabelle, die gewählte Zeile bleibt darin. */
export function visibleRows(total: number, fit: number, active: number): { first: number; count: number } {
  const count = Math.max(1, Math.min(total, fit));
  const first = active < 0 ? 0 : Math.max(0, Math.min(total - count, active - Math.floor(count / 2)));
  return { first, count };
}

export const ROW_H = 20;

/** Tabelle mit Kopfzeile; erste Spalte links, übrige rechtsbündig. Gibt die Höhe zurück. */
export function table(v: View, r: Rect, head: readonly string[], rows: readonly (readonly string[])[], hi: readonly number[] = []): number {
  const headH = 22;
  const { first, count } = visibleRows(rows.length, Math.floor((r.h - headH - 6) / ROW_H), hi[0] ?? -1);
  const cut = count < rows.length;
  const h = headH + count * ROW_H + 6;
  panel(v, { x: r.x, y: r.y, w: r.w, h });
  const widths = head.map((c, i) => Math.max(measure(v, c, 12, 700), ...rows.map((row) => measure(v, row[i] ?? '', 13, 700))) + 12);
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = (r.w - 8) / total;
  let x = r.x + 4;
  head.forEach((c, i) => {
    const w = widths[i]! * scale;
    const left = i === 0;
    const at = left ? x + 4 : x + w - 6;
    const align: CanvasTextAlign = left ? 'left' : 'right';
    text(v, c, at, r.y + 15, { size: fitSize(v, c, w - 4, 12, 700), weight: 700, align, color: v.th.muted });
    for (let k = 0; k < count; k++) {
      const row = first + k;
      const y = r.y + headH + k * ROW_H;
      if (hi.includes(row) && i === 0) {
        v.g.save();
        v.g.fillStyle = withAlpha(v.th.series[2]!, 0.22);
        v.g.fillRect(r.x + 3, y, r.w - 6, ROW_H);
        v.g.restore();
      }
      const cell = rows[row]![i] ?? '';
      text(v, cell, at, y + 14.5, { size: fitSize(v, cell, w - 4, 13), align, weight: hi.includes(row) ? 700 : 400 });
    }
    x += w;
  });
  if (cut) text(v, '⋮', r.x + r.w - 8, r.y + 14, { size: 13, weight: 700, align: 'right' });
  return h;
}

/* ---------------- Schreibweisen ---------------- */

export const n2 = (v: Base, x: number): string => v.fmt.num(Math.abs(x) < 1e-9 ? 0 : x, 2);

/** „2x + 3y“ aus den Faktoren; Faktor 1 bleibt weg. */
export function linear(v: Base, a: number, b: number): string {
  let s = '';
  const part = (k: number, name: string) => {
    if (Math.abs(k) < 1e-9) return;
    const abs = Math.abs(k);
    const coef = Math.abs(abs - 1) < 1e-9 ? '' : n2(v, abs);
    if (!s) s = `${k < 0 ? '−' : ''}${coef}${name}`;
    else s += ` ${k < 0 ? '−' : '+'} ${coef}${name}`;
  };
  part(a, 'x');
  part(b, 'y');
  return s || '0';
}

export const inequality = (v: Base, k: Constraint): string => `${linear(v, k.a, k.b)} ${k.ge ? '≥' : '≤'} ${n2(v, k.c)}`;
export const equation = (v: Base, k: Constraint): string => `${linear(v, k.a, k.b)} = ${n2(v, k.c)}`;

/** „= 2,5“ oder „≈ 2,67“ */
export const rel = (v: Base, x: number): string => `${v.fmt.rel(x, 2)} ${n2(v, x)}`;
/** Punkt „(6 | 4)“ */
export const point = (v: Base, p: Pt): string => `(${n2(v, p[0])} | ${n2(v, p[1])})`;
/** Näherungszeichen, wenn eine Koordinate gerundet ist. */
export const exactPoint = (v: Base, p: Pt): boolean => v.fmt.rel(p[0], 2) === '=' && v.fmt.rel(p[1], 2) === '=';
/** Punkt mit „≈“, wenn eine Koordinate gerundet ist. */
export const at = (v: Base, p: Pt): string => `${exactPoint(v, p) ? '' : '≈ '}${point(v, p)}`;
/** „z = 260 €“ oder „z ≈ 26,67 €“ */
export const zText = (v: Base, x: number, unit: string): string => `z ${v.fmt.rel(x, 2)} ${money(v, x, unit)}`;
/** Zielwert mit Einheit */
export const money = (v: Base, x: number, unit: string): string => `${n2(v, x)}${unit ? ` ${unit}` : ''}`;

export const LETTERS = 'ABCDEFGH';
