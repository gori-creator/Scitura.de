/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe, Tabellen und Achsen.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, keepTogether, roundRect, subText, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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

/* ---------------- Text ---------------- */

export function text(
  v: View,
  s: string,
  x: number,
  y: number,
  o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {},
): void {
  const g = v.g;
  // Tiefgestelltes („λ_min“) setzt der Kern.
  if (s.includes('_')) {
    subText(g, s, x, y, { size: Math.max(12, o.size ?? 13), family: v.th.font, weight: o.weight ?? 400, color: o.color ?? v.th.text, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
    return;
  }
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

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const warnColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const altColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;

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

/* ---------------- Zahlen ---------------- */

/** Zahl mit etwa drei gültigen Ziffern. */
export function nice(t: Pick<Tv, 'fmt'>, x: number): string {
  const a = Math.abs(x);
  if (a === 0) return '0';
  const digits = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : a >= 0.1 ? 3 : a >= 0.01 ? 4 : 5;
  return t.fmt.num(x, digits);
}

/** Kurzform für zweisprachige Texte in den Ansichten. */
export const say = (v: Pick<Tv, 'lang'>, de: string, en: string): string => (v.lang === 'de' ? de : en);

/**
 * Senkrechte Aufteilung einer Ansicht: `left` für Bild und Rechnung, `right` für Tabelle
 * oder Diagramm. Auf schmalen Bühnen steht beides untereinander.
 */
export function columns(v: View, r: Rect, y: number, share = 0.5): { left: Rect; right: Rect; wide: boolean } {
  const wide = !v.compact && r.w >= 620;
  const w = r.w - 16;
  const h = r.y + r.h - 8 - y;
  if (!wide) return { left: { x: r.x + 8, y, w, h }, right: { x: r.x + 8, y, w, h }, wide };
  const lw = Math.round((w - 12) * share);
  return { left: { x: r.x + 8, y, w: lw, h }, right: { x: r.x + 8 + lw + 12, y, w: w - lw - 12, h }, wide };
}

/** Waagerechte Länge eines Pfeils mit Spitze. */
export function arrow(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width = 2): void {
  const g = v.g;
  const an = Math.atan2(y2 - y1, x2 - x1);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - 6 * Math.cos(an), y2 - 6 * Math.sin(an));
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - 9 * Math.cos(an - 0.42), y2 - 9 * Math.sin(an - 0.42));
  g.lineTo(x2 - 9 * Math.cos(an + 0.42), y2 - 9 * Math.sin(an + 0.42));
  g.closePath();
  g.fill();
  g.restore();
}

/** Linienzug aus Punkten. */
export function polyline(v: View, pts: readonly (readonly [number, number])[], color: string, width = 2, dash: number[] = []): void {
  if (pts.length < 2) return;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}

export function dot(v: View, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export interface Axes {
  x: (value: number) => number;
  y: (value: number) => number;
  area: Rect;
}

/** Runde Teilstriche (Schrittweite 1, 2, 2,5 oder 5 mal Zehnerpotenz) zwischen `min` und `max`. */
export function ticks(min: number, max: number, count = 4): number[] {
  if (!(max > min)) return [min];
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((f) => f * mag >= raw - 1e-12)! * mag;
  const out: number[] = [];
  for (let t = Math.ceil(min / step - 1e-9) * step; t <= max + step * 1e-6; t += step) out.push(Math.round(t * 1e9) / 1e9);
  return out;
}

export interface AxisSpec {
  min: number;
  max: number;
  /** Logarithmische Achse; die Teilstriche sind dann Zehnerpotenzen. */
  log?: boolean;
  label: string;
  /** Teilstriche selbst vorgeben. */
  at?: readonly number[];
  /** Beschriftung eines Teilstrichs. */
  format?: (t: number) => string;
  numbers?: boolean;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Zehnerpotenz mit echter Hochzahl, z. B. „10⁻²“. */
export const power = (e: number): string => `10${(e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map((c) => SUP[Number(c)]!).join('')}`;

const decades = (a: number, b: number): number[] => {
  const out: number[] = [];
  for (let e = Math.ceil(Math.log10(a) - 1e-9); e <= Math.floor(Math.log10(b) + 1e-9); e++) out.push(10 ** e);
  return out;
};

/** Koordinatenachsen in einer Fläche; die Beschriftung der y-Achse steht oben, die der x-Achse unten. */
export function axes(v: View, r: Rect, xa: AxisSpec, ya: AxisSpec, left = 40): Axes {
  const area: Rect = { x: r.x + left, y: r.y + 24, w: r.w - left - 14, h: r.h - 24 - 38 };
  const map = (a: AxisSpec, val: number): number => (a.log ? (Math.log10(val) - Math.log10(a.min)) / (Math.log10(a.max) - Math.log10(a.min)) : (val - a.min) / (a.max - a.min));
  const X = (a: number): number => area.x + map(xa, a) * area.w;
  const Y = (b: number): number => area.y + area.h - map(ya, b) * area.h;
  const g = v.g;
  const xt = xa.at ?? (xa.log ? decades(xa.min, xa.max) : ticks(xa.min, xa.max, Math.max(3, Math.min(6, Math.floor(area.w / 55)))));
  const yt = ya.at ?? (ya.log ? decades(ya.min, ya.max) : ticks(ya.min, ya.max, Math.max(2, Math.min(5, Math.floor(area.h / 30)))));
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  for (const t of xt) {
    g.beginPath();
    g.moveTo(X(t), area.y);
    g.lineTo(X(t), area.y + area.h);
    g.stroke();
  }
  for (const t of yt) {
    g.beginPath();
    g.moveTo(area.x, Y(t));
    g.lineTo(area.x + area.w, Y(t));
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.beginPath();
  g.moveTo(area.x, area.y - 4);
  g.lineTo(area.x, area.y + area.h);
  g.lineTo(area.x + area.w + 4, area.y + area.h);
  g.stroke();
  g.restore();
  const label = (a: AxisSpec, t: number): string => (a.format ? a.format(t) : a.log ? power(Math.round(Math.log10(t))) : v.fmt.num(t, 2));
  if (xa.numbers !== false) for (const t of xt) text(v, label(xa, t), X(t), area.y + area.h + 16, { size: 12, color: v.th.muted, align: 'center' });
  if (ya.numbers !== false) for (const t of yt) text(v, label(ya, t), area.x - 5, Y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  text(v, ya.label, r.x + 8, r.y + 15, { size: 12, color: v.th.muted });
  text(v, xa.label, area.x + area.w / 2, area.y + area.h + 32, { size: 12, color: v.th.muted, align: 'center' });
  return { x: X, y: Y, area };
}

/** Waagerechter Bruch mit Zähler und Nenner; `x` ist die linke Kante, `y` die Höhe des Bruchstrichs. Gibt die Breite zurück. */
export function fraction(v: View, num: string, den: string, x: number, y: number, o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = o.size ?? 13;
  const w = Math.max(measure(v, num, size, o.weight), measure(v, den, size, o.weight)) + 8;
  text(v, num, x + w / 2, y - 5, { ...o, size, align: 'center' });
  text(v, den, x + w / 2, y + size + 2, { ...o, size, align: 'center' });
  polyline(v, [[x, y], [x + w, y]], o.color ?? v.th.text, 1.4);
  return w;
}

/** Formelzeile „links = Faktor · Zähler/Nenner“; gibt die Höhe zurück. */
export function formula(v: View, x: number, y: number, parts: readonly (string | readonly [string, string])[], o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = o.size ?? 13;
  let cx = x;
  const mid = y + size + 6;
  for (const p of parts) {
    if (typeof p === 'string') {
      text(v, p, cx, mid + 4, { ...o, size });
      cx += measure(v, p, size, o.weight) + 6;
    } else cx += fraction(v, p[0], p[1], cx, mid, o) + 6;
  }
  return 2 * size + 18;
}

/** Breite einer Formelzeile. */
export function formulaWidth(v: View, parts: readonly (string | readonly [string, string])[], size = 13, weight = 400): number {
  return parts.reduce((sum, p) => sum + (typeof p === 'string' ? measure(v, p, size, weight) : Math.max(measure(v, p[0], size, weight), measure(v, p[1], size, weight)) + 8) + 6, -6);
}
