/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe, Tabellen
 * und Aufteilung der Bühne. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, keepTogether, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Ergebnisse verdecken (Aufgaben-Link). */
  hidden: boolean;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

/** Kurzform für zweisprachige Texte. */
export const say = (v: Pick<View, 'lang'>, de: string, en: string): string => (v.lang === 'de' ? de : en);

/** Zahl mit Einheit, mit geschütztem Leerzeichen. */
export const unit = (v: Pick<View, 'fmt'>, x: number, digits: number, u: string): string => `${v.fmt.num(x, digits)}\u00a0${u}`;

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

/* ---------------- Farben ---------------- */

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const warnColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const altColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;

/* ---------------- Flächen ---------------- */

/** Farbig hinterlegter Kasten mit Text; gibt die Höhe zurück. */
export function note(v: View, x: number, y: number, w: number, s: string, col = mainColor(v)): number {
  const size = v.compact ? 13 : 14;
  const h = wrap(v, s, w - 22, size, 500).length * Math.round(size * 1.38) + 12;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, s, x + 12, y + 6, w - 22, { size, weight: 500 });
  return h;
}

export function title(v: View, s: string, w: number): void {
  line(v, s, 8, 21, w - 16, { size: v.compact ? 14 : 16, weight: 700 });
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

export interface Chip {
  id: string;
  label: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten; gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], cols: number, h = 34): number {
  const cw = (w - (cols - 1) * 6) / cols;
  list.forEach((c, i) => {
    const r: Rect = { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (h + 6), w: cw, h };
    const col = mainColor(v);
    box(v, r, c.active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
    const lines = wrap(v, c.label, r.w - 8, 12.5, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
    v.hit(c.id, r, c.label);
  });
  return Math.ceil(list.length / cols) * (h + 6) - 6;
}

export interface TableOptions {
  widths?: readonly number[];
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
      line(v, c, i ? cx + cw / 2 : cx + 8, y + k * rowH + rowH - 6, cw - (i ? 4 : 12), {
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

/** Aufteilung unter der Überschrift: nebeneinander (breit) oder untereinander (schmal). */
export function columns(v: View, r: Rect, y: number, share = 0.55): { left: Rect; right: Rect; wide: boolean } {
  const wide = !v.compact && r.w >= 620;
  const w = r.w - 16;
  const h = r.y + r.h - 8 - y;
  if (!wide) return { left: { x: r.x + 8, y, w, h }, right: { x: r.x + 8, y, w, h }, wide };
  const lw = Math.round((w - 12) * share);
  return { left: { x: r.x + 8, y, w: lw, h }, right: { x: r.x + 8 + lw + 12, y, w: w - lw - 12, h }, wide };
}

/* ---------------- Atomkern ---------------- */

/** Kern als Kugel mit angedeuteten Nukleonen. */
export function nucleus(v: Pick<View, 'g' | 'th'>, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  if (r <= 0) return;
  const body = g.createRadialGradient(x - r * 0.25, y - r * 0.35, 0, x, y, r);
  body.addColorStop(0, withAlpha(color, 0.55));
  body.addColorStop(0.58, color);
  body.addColorStop(1, withAlpha(color, 0.66));
  g.fillStyle = body;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (r >= 7) {
    g.fillStyle = withAlpha(v.th.bg, 0.18);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      g.beginPath();
      g.arc(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, r * 0.17, 0, Math.PI * 2);
      g.fill();
    }
  }
}

export function dot(v: Pick<View, 'g'>, x: number, y: number, r: number, color: string): void {
  v.g.beginPath();
  v.g.arc(x, y, r, 0, Math.PI * 2);
  v.g.fillStyle = color;
  v.g.fill();
}

/** Gerade Linie (mit Pfeilspitze, wenn `head` > 0). */
export function segment(v: Pick<View, 'g'>, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 0, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  if (head > 0) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
    g.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
    g.closePath();
    g.fill();
  }
  g.restore();
}
