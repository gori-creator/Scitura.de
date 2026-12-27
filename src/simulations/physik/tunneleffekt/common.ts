/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text mit echten Hoch- und Tiefstellungen,
 * Absätze, Knöpfe, Tabellen und Achsen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, keepTogether, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface Tv {
  lang: Lang;
  fmt: Formatter;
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

/** Kurzform für zweisprachige Texte in den Ansichten. */
export const say = (v: Pick<Tv, 'lang'>, de: string, en: string): string => (v.lang === 'de' ? de : en);

/* ---------------- Text mit Hoch- und Tiefstellung ---------------- */

export interface Run {
  text: string;
  /** 1 hochgestellt, −1 tiefgestellt, 0 normal. */
  level: 0 | 1 | -1;
}

/** Zerlegt „e^{−2κd}“ und „T_{½}“ in Läufe; die Zeichen ^ und _ erscheinen nie. */
export function runs(s: string): Run[] {
  const out: Run[] = [];
  const re = /([\^_])\{([^}]*)\}/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), level: 0 });
    out.push({ text: m[2]!, level: m[1] === '^' ? 1 : -1 });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), level: 0 });
  return out;
}

/** Text ohne die Markierungen (für Vorleser und Tastaturziele). */
export const plain = (s: string): string =>
  runs(s)
    .map((r) => (r.level === 1 ? ` hoch ${r.text}` : r.text))
    .join('');

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: 'left' | 'center' | 'right';
  base?: CanvasTextBaseline;
  /** Heller Saum um die Schrift (über Linien). */
  halo?: boolean;
}

const SMALL = 0.74;
const fontOf = (v: View, size: number, weight: number): string => `${weight} ${size}px ${v.th.font}`;

export function measure(v: View, s: string, size = 13, weight = 400): number {
  const g = v.g;
  const px = Math.max(12, size);
  g.save();
  let w = 0;
  for (const r of runs(s)) {
    g.font = fontOf(v, r.level ? Math.max(10, px * SMALL) : px, weight);
    w += g.measureText(r.text).width;
  }
  g.restore();
  return w;
}

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): number {
  const g = v.g;
  const size = Math.max(12, o.size ?? 13);
  const weight = o.weight ?? 400;
  const total = measure(v, s, size, weight);
  const left = o.align === 'right' ? x - total : o.align === 'center' ? x - total / 2 : x;
  const base = o.base ?? 'alphabetic';
  g.save();
  g.textAlign = 'left';
  g.textBaseline = base;
  let cx = left;
  for (const r of runs(s)) {
    g.font = fontOf(v, r.level ? Math.max(10, size * SMALL) : size, weight);
    const yy = y - r.level * size * (r.level === 1 ? 0.36 : 0.22);
    if (o.halo) {
      g.strokeStyle = v.th.bg;
      g.lineWidth = 4;
      g.lineJoin = 'round';
      g.strokeText(r.text, cx, yy);
    }
    g.fillStyle = o.color ?? v.th.text;
    g.fillText(r.text, cx, yy);
    cx += g.measureText(r.text).width;
  }
  g.restore();
  return total;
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

export const lineHeight = (size: number): number => Math.round(Math.max(12, size) * 1.4);

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = lineHeight(size);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, o));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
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

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
const bannerSize = (v: View): number => (v.compact ? 13 : 14);

export function bannerHeight(v: View, m: Message, w: number): number {
  return wrap(v, markOf(m) + m.text, w - 22, bannerSize(v), 600).length * lineHeight(bannerSize(v)) + 12;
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
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: bannerSize(v), weight: 600 });
  return h;
}

/** Überschrift mit Angabe rechts; passt beides nicht in eine Zeile, rückt die Angabe darunter. Gibt die Höhe zurück. */
export function title(v: View, s: string, w: number, right = ''): number {
  const size = v.compact ? 14 : 16;
  const rw = right ? measure(v, right, 12.5, 600) + 16 : 0;
  const below = !!right && measure(v, s, size, 700) + rw > w - 16;
  line(v, s, 8, 21, w - 16 - (below ? 0 : rw), { size, weight: 700 });
  if (!right) return 30;
  if (below) text(v, right, 8, 38, { size: 12, weight: 600, color: v.th.muted });
  else text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  return below ? 46 : 30;
}

/** Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = mainColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
  const lines = wrap(v, label, r.w - 8, 12.5, 600).slice(0, 2);
  lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
  v.hit(id, r, plain(aria));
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

export const tableHeight = (rows: number, rowH = 22): number => rowH * (rows + 1);

/** Schlichte Tabelle; die erste Spalte links, die übrigen mittig. Gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, w: number, head: readonly string[], rows: readonly (readonly string[])[], o: TableOptions = {}): number {
  const rowH = o.rowH ?? 22;
  const widths = o.widths ?? head.map(() => 1);
  const total = widths.reduce((a, b) => a + b, 0);
  const h = tableHeight(rows.length, rowH);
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
      line(v, c, i ? cx + cw / 2 : cx + 8, y + k * rowH + rowH - 6, cw - (i ? 4 : 10), {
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

/** Zehnerpotenzschreibweise „2,1·10^{−34}“ (Hochzahl echt gesetzt). */
export function sci(t: Pick<Tv, 'fmt'>, x: number, digits = 1): string {
  if (!(x > 0) || !Number.isFinite(x)) return '0';
  let e = Math.floor(Math.log10(x));
  let m = Number((x / 10 ** e).toFixed(digits));
  if (m >= 10) {
    m /= 10;
    e += 1;
  }
  return `${t.fmt.fixed(m, digits)}·10^{${e < 0 ? '−' : ''}${Math.abs(e)}}`;
}

/** Wahrscheinlichkeit aus ihrem natürlichen Logarithmus (auch für winzige Werte). */
export function prob(t: Pick<Tv, 'fmt'>, ln: number, digits = 2): string {
  if (!Number.isFinite(ln)) return '?';
  const lg = ln / Math.LN10;
  if (lg >= -2) {
    const x = Math.exp(ln);
    return t.fmt.fixed(x, x >= 0.0995 ? 3 : 4);
  }
  let e = Math.floor(lg);
  let m = Number((10 ** (lg - e)).toFixed(digits));
  if (m >= 10) {
    m /= 10;
    e += 1;
  }
  return `${t.fmt.fixed(m, digits)}·10^{${e < 0 ? '−' : ''}${Math.abs(e)}}`;
}

/** Wandelt „a^{b}“ und „a_{b}“ für die HTML-Ergebnisse um. */
export const html = (s: string): string =>
  runs(s)
    .map((r) => {
      const t = r.text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return r.level === 1 ? `<sup>${t}</sup>` : r.level === -1 ? `<sub>${t}</sub>` : t;
    })
    .join('');

/* ---------------- Formen ---------------- */

export function arrow(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 8): void {
  const g = v.g;
  const an = Math.atan2(y2 - y1, x2 - x1);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - 0.7 * head * Math.cos(an), y2 - 0.7 * head * Math.sin(an));
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - head * Math.cos(an - 0.45), y2 - head * Math.sin(an - 0.45));
  g.lineTo(x2 - head * Math.cos(an + 0.45), y2 - head * Math.sin(an + 0.45));
  g.closePath();
  g.fill();
  g.restore();
}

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

export function fillRectA(v: View, r: Rect, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
}

/* ---------------- Diagrammachsen ---------------- */

export interface Axes {
  x: (value: number) => number;
  y: (value: number) => number;
  area: Rect;
}

/** Runde Teilstriche (Schrittweite 1, 2 oder 5 mal Zehnerpotenz). */
export function ticks(min: number, max: number, count = 4): number[] {
  const span = max - min;
  if (!(span > 0)) return [min];
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((f) => f * mag >= raw - 1e-12)! * mag;
  const out: number[] = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-6; k++) out.push(Math.abs(k * step) < step * 1e-9 ? 0 : k * step);
  return out;
}

export interface AxesOptions {
  xMin?: number;
  xMax: number;
  yMin?: number;
  yMax: number;
  xLabel: string;
  yLabel: string;
  xFormat?: (t: number) => string;
  yFormat?: (t: number) => string;
  xTicks?: readonly number[];
  yTicks?: readonly number[];
  left?: number;
}

/** Koordinatenachsen; der y-Name steht mit Abstand über der obersten Zahl, der x-Name unten. */
export function axes(v: View, r: Rect, o: AxesOptions): Axes {
  const left = o.left ?? 46;
  const area: Rect = { x: r.x + left, y: r.y + 34, w: r.w - left - 14, h: r.h - 34 - 40 };
  const x0 = o.xMin ?? 0;
  const y0 = o.yMin ?? 0;
  const X = (a: number): number => area.x + ((a - x0) / (o.xMax - x0)) * area.w;
  const Y = (b: number): number => area.y + area.h - ((b - y0) / (o.yMax - y0)) * area.h;
  const xt = o.xTicks ?? ticks(x0, o.xMax, area.w < 260 ? 4 : 6);
  const yt = o.yTicks ?? ticks(y0, o.yMax, area.h < 120 ? 3 : 4);
  const g = v.g;
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  g.beginPath();
  for (const t of xt) {
    g.moveTo(X(t), area.y);
    g.lineTo(X(t), area.y + area.h);
  }
  for (const t of yt) {
    g.moveTo(area.x, Y(t));
    g.lineTo(area.x + area.w, Y(t));
  }
  g.stroke();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.beginPath();
  g.moveTo(area.x, area.y - 4);
  g.lineTo(area.x, area.y + area.h);
  g.lineTo(area.x + area.w + 4, area.y + area.h);
  g.stroke();
  g.restore();
  for (const t of xt) text(v, o.xFormat ? o.xFormat(t) : v.fmt.num(t, 2), X(t), area.y + area.h + 17, { size: 12, color: v.th.muted, align: 'center' });
  for (const t of yt) text(v, o.yFormat ? o.yFormat(t) : v.fmt.num(t, 2), area.x - 5, Y(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  text(v, o.yLabel, r.x + 8, r.y + 15, { size: 12, color: v.th.muted });
  text(v, o.xLabel, area.x + area.w / 2, area.y + area.h + 34, { size: 12, color: v.th.muted, align: 'center' });
  return { x: X, y: Y, area };
}

/** Eine Funktion als Linie im Diagramm; außerhalb liegende Werte werden abgeschnitten. */
export function curve(v: View, ax: Axes, f: (x: number) => number, from: number, to: number, color: string, o: { width?: number; dash?: number[]; samples?: number } = {}): void {
  const n = o.samples ?? Math.max(60, Math.round(ax.area.w));
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(ax.area.x, ax.area.y - 2, ax.area.w, ax.area.h + 4);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = o.width ?? 2.2;
  g.lineJoin = 'round';
  g.setLineDash(o.dash ?? []);
  g.beginPath();
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    const y = f(x);
    if (!Number.isFinite(y)) {
      pen = false;
      continue;
    }
    const py = ax.y(y);
    if (pen) g.lineTo(ax.x(x), Math.max(-2000, Math.min(4000, py)));
    else g.moveTo(ax.x(x), py);
    pen = true;
  }
  g.stroke();
  g.restore();
}

/** Legende in einer oder mehreren Zeilen; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, items: readonly { label: string; color: string; dash?: boolean }[]): number {
  let cx = x;
  let row = 0;
  for (const it of items) {
    const need = 24 + measure(v, it.label, 12) + 12;
    if (cx > x && cx + need > x + w) {
      row++;
      cx = x;
    }
    polyline(v, [[cx, y + row * 17 + 8], [cx + 18, y + row * 17 + 8]], it.color, 2.6, it.dash ? [5, 3] : []);
    text(v, it.label, cx + 24, y + row * 17 + 12, { size: 12, color: v.th.muted });
    cx += need;
  }
  return (row + 1) * 17;
}
