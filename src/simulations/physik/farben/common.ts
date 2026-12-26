/**
 * Gemeinsame Zeichenhilfen: Text, Flächen, Meldung, Knöpfe, Tabellen und
 * Aufteilung der Bühne. Farben der Oberfläche kommen aus dem Farbschema (`th`);
 * Lichtfarben sind Inhalt der Darstellung (Spektrum, Grundfarben) und fest.
 */
import { keepTogether, MINUS, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { wavelengthToRgb, type Rgb } from './model';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  dpr: number;
  /** Ergebnisse verdeckt (geteilter Link mit `_hide=1`). */
  hidden: boolean;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export const say = (v: Pick<View, 'lang'>, de: string, en: string): string => (v.lang === 'de' ? de : en);

/* ---------------- Zahlen ---------------- */

/** Zahl mit höchstens `d` Nachkommastellen. */
export const nf = (v: Pick<View, 'fmt'>, x: number, d = 0): string => v.fmt.num(x, d).replace('-', MINUS);
/** Zahl mit genau `d` Nachkommastellen (für Tabellenspalten). */
export const fx = (v: Pick<View, 'fmt'>, x: number, d: number): string => v.fmt.fixed(x, d).replace('-', MINUS);
/** Zahl und Einheit mit geschütztem Leerzeichen; verdeckt: „?“. */
export const unit = (v: View, x: number, u: string, d = 0): string => `${v.hidden ? '?' : nf(v, x, d)}\u00a0${u}`;

/* ---------------- Text ---------------- */

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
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

/** Text an Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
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

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.36);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { ...o, size }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

/** Beschriftung auf einer kleinen Karte, waagerecht in [minX, maxX] gehalten. */
export function tag(v: View, s: string, x: number, y: number, minX: number, maxX: number, color = v.th.text): void {
  const w = Math.min(maxX - minX, measure(v, s, 12.5, 700) + 14);
  const left = Math.max(minX, Math.min(maxX - w, x - w / 2));
  const g = v.g;
  g.save();
  roundRect(g, left, y - 11, w, 22, 7);
  g.fillStyle = withAlpha(v.th.bg, 0.9);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, s, left + w / 2, y + 0.5, { size: 12.5, weight: 700, color, align: 'center', base: 'middle' });
}

/* ---------------- Linien und Pfeile ---------------- */

export function segment(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

export function arrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 3): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = Math.min(11, len * 0.6);
  segment(v, x0, y0, x1 - head * 0.6 * Math.cos(a), y1 - head * 0.6 * Math.sin(a), color, width);
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - head * Math.cos(a - 0.45), y1 - head * Math.sin(a - 0.45));
  g.lineTo(x1 - head * Math.cos(a + 0.45), y1 - head * Math.sin(a + 0.45));
  g.closePath();
  g.fill();
  g.restore();
}

export function dot(v: View, x: number, y: number, color: string, r = 5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

/* ---------------- Flächen ---------------- */

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.18);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  /** Kürzere Fassung für schmale Bühnen. */
  short?: string;
  tone: Tone;
}

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
const textOf = (v: View, m: Message): string => markOf(m) + (v.compact && m.short ? m.short : m.text);

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 12.5 : 13.5;
  return wrap(v, textOf(v, m), w - 22, size, 600).length * Math.round(size * 1.36) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const h = bannerHeight(v, m, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, textOf(v, m), x + 12, y + 6, w - 22, { size: v.compact ? 12.5 : 13.5, weight: 600 });
  return h;
}

export interface Chip {
  id: string;
  label: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten (eine Zeile); gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], h = 32): number {
  const cw = (w - (list.length - 1) * 6) / list.length;
  list.forEach((c, i) => {
    const r: Rect = { x: x + i * (cw + 6), y, w: cw, h };
    const col = v.th.series[0]!;
    box(v, r, c.active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
    // Weiche Trennstelle: nur trennen, wenn das Wort nicht in den Knopf passt
    const whole = c.label.replace('\u00ad', '');
    const parts = c.label.split('\u00ad');
    const lines = parts.length > 1 && measure(v, whole, 12, 600) > r.w - 4 ? [`${parts[0]}-`, parts[1]!] : wrap(v, whole, r.w - 6, 12, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 13, { size: 12, weight: 600, align: 'center', base: 'middle' }));
    v.hit(c.id, r, whole);
  });
  return h;
}

export interface Row {
  label: string;
  value: string;
  /** Farbfeld vor der Zeile. */
  color?: string;
  strong?: boolean;
}

/** Tabelle Größe/Wert; Zeilenhöhe passt sich dem Platz an. Gibt die belegte Höhe zurück. */
export function values(v: View, r: Rect, rows: readonly Row[]): number {
  const rowH = Math.max(17, Math.min(26, (r.h - 8) / Math.max(1, rows.length)));
  const h = rowH * rows.length + 8;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const size = v.compact ? 12.5 : 13;
  rows.forEach((row, i) => {
    const y = r.y + 4 + i * rowH + rowH / 2 + 4.5;
    let x = r.x + 9;
    if (row.color) {
      v.g.fillStyle = row.color;
      v.g.fillRect(x, y - 9, 8, 8);
      x += 14;
    }
    const vw = measure(v, row.value, size, 700);
    line(v, row.label, x, y, r.x + r.w - 9 - x - vw - 8, { size, color: row.strong ? v.th.text : v.th.muted, weight: row.strong ? 700 : 400 });
    text(v, row.value, r.x + r.w - 9, y, { size, weight: 700, align: 'right' });
  });
  return h;
}

/** Legende: farbige Striche mit Namen, bei Platzmangel zweite Zeile. Gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, items: readonly { label: string; color: string; dash?: boolean }[]): number {
  let cx = x;
  let cy = y;
  for (const it of items) {
    const iw = 20 + measure(v, it.label, 12) + 12;
    if (cx > x && cx + iw > x + w + 12) {
      cx = x;
      cy += 16;
    }
    segment(v, cx, cy + 8, cx + 15, cy + 8, it.color, 3, it.dash ? [4, 3] : []);
    text(v, it.label, cx + 20, cy + 12, { size: 12, color: v.th.muted });
    cx += iw;
  }
  return cy - y + 16;
}

/* ---------------- Lichtfarben (Inhalt, unabhängig vom Farbschema) ---------------- */

export const rgbCss = ([r, g, b]: Rgb, a = 1): string => `rgba(${Math.round(255 * r)},${Math.round(255 * g)},${Math.round(255 * b)},${a})`;

/** Spektralfarbe zur Wellenlänge λ (nm) als CSS-Farbe. */
export function lightCss(lambdaNm: number, a = 1): string {
  const [r, g, b] = wavelengthToRgb(lambdaNm);
  return `rgba(${r},${g},${b},${a})`;
}

/* ---------------- Aufteilung der Bühne ---------------- */

export interface Areas {
  /** Szene. */
  a: Rect;
  /** Diagramm. */
  b: Rect;
  /** Werte. */
  t: Rect;
  /** Meldung und Fotos. */
  foot: Rect;
}

/**
 * „stack“: Szene über die ganze Breite, darunter Diagramm und Werte nebeneinander.
 * „split“: Szene und Werte links, Diagramm rechts. Am Handy immer untereinander.
 * `head` = Höhe einer Knopfzeile ganz oben.
 */
export function areas(v: Pick<View, 'compact'>, r: Rect, head: number, kind: 'stack' | 'split', o: { a?: number; b?: number; t?: number; aw?: number } = {}): Areas {
  const top = r.y + 6 + head;
  const x = r.x + 8;
  const w = r.w - 16;
  const free = r.y + r.h - top;
  if (v.compact) {
    const ah = Math.round(free * (o.a ?? 0.27));
    const bh = Math.round(free * (o.b ?? 0.24));
    const th = Math.round(free * (o.t ?? 0.17));
    const a: Rect = { x, y: top, w, h: ah };
    const b: Rect = { x, y: top + ah + 4, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 4, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 5, w, h: r.y + r.h - (t.y + th + 5) - 4 } };
  }
  const aw = Math.round(w * (o.aw ?? (kind === 'split' ? 0.54 : 0.52)));
  if (kind === 'stack') {
    const ah = Math.round(free * (o.a ?? 0.42));
    const bh = Math.round(free * (o.b ?? 0.3));
    const a: Rect = { x, y: top, w, h: ah };
    const t: Rect = { x, y: top + ah + 8, w: aw, h: bh };
    const b: Rect = { x: x + aw + 10, y: t.y, w: w - aw - 10, h: bh };
    return { a, b, t, foot: { x, y: t.y + bh + 8, w, h: r.y + r.h - (t.y + bh + 8) - 6 } };
  }
  const bodyH = Math.round(free * (o.b ?? 0.7));
  const ah = Math.round(bodyH * (o.a ?? 0.66));
  const a: Rect = { x, y: top, w: aw, h: ah };
  const t: Rect = { x, y: top + ah + 6, w: aw, h: bodyH - ah - 6 };
  const b: Rect = { x: x + aw + 10, y: top, w: w - aw - 10, h: bodyH };
  return { a, b, t, foot: { x, y: top + bodyH + 8, w, h: r.y + r.h - (top + bodyH + 8) - 6 } };
}

/* ---------------- Spaltentabelle ---------------- */

export interface Table {
  head: readonly string[];
  rows: readonly (readonly string[])[];
  /** Hervorgehobene Zeile. */
  active?: number;
  /** Farbfeld vor der ersten Spalte, je Zeile. */
  colors?: readonly (string | undefined)[];
  /** Spaltenbreiten in Anteilen. */
  widths?: readonly number[];
}

/**
 * Tabelle mit Kopfzeile. Passen nicht alle Zeilen, bleibt die hervorgehobene sichtbar.
 * Gibt die belegte Höhe zurück.
 */
export function table(v: View, r: Rect, t: Table): number {
  const n = t.rows.length;
  const rowH = Math.max(17, Math.min(28, (r.h - 26) / Math.max(1, n)));
  const fit = Math.max(1, Math.min(n, Math.floor((r.h - 24) / rowH + 0.001)));
  const active = t.active ?? -1;
  let first = 0;
  if (active >= fit) first = Math.min(n - fit, active - fit + 1);
  const h = 24 + fit * rowH;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const widths = t.widths ?? t.head.map(() => 1);
  const sum = widths.reduce((a, b) => a + b, 0);
  const inner = r.w - 18;
  const left: number[] = [];
  let acc = r.x + 9;
  widths.forEach((w) => {
    left.push(acc);
    acc += (inner * w) / sum;
  });
  const size = v.compact ? 12 : 13;
  const cell = (s: string, col: number, y: number, o: TextStyle, pad = 0) => {
    const x0 = left[col]! + pad;
    const x1 = col + 1 < left.length ? left[col + 1]! - 4 : r.x + r.w - 9;
    if (col === 0) line(v, s, x0, y, x1 - x0, o);
    else line(v, s, x1, y, x1 - x0, { ...o, align: 'right' });
  };
  t.head.forEach((s, i) => cell(s, i, r.y + 16, { size: 12, color: v.th.muted, weight: 600 }));
  segment(v, r.x + 8, r.y + 22, r.x + r.w - 8, r.y + 22, withAlpha(v.th.text, 0.2), 1);
  for (let k = 0; k < fit; k++) {
    const i = first + k;
    const top = r.y + 23 + k * rowH;
    if (i === active) {
      v.g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.13);
      v.g.fillRect(r.x + 3, top, r.w - 6, rowH);
    }
    const y = top + rowH / 2 + 4.5;
    const color = t.colors?.[i];
    if (color) {
      v.g.fillStyle = color;
      v.g.fillRect(r.x + 9, y - 9, 9, 9);
      v.g.strokeStyle = withAlpha(v.th.text, 0.35);
      v.g.lineWidth = 1;
      v.g.strokeRect(r.x + 9, y - 9, 9, 9);
    }
    t.rows[i]!.forEach((s, col) => cell(s, col, y, { size, weight: i === active ? 700 : 400 }, col === 0 && t.colors ? 15 : 0));
  }
  return h;
}
