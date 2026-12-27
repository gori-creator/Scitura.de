/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Kästen, Knöpfe, Tabellen,
 * Pfeile und Strahlungspakete. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, keepTogether, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
  /** Laufzeit der Animation in Sekunden (ohne Bewegung ein fester Wert). */
  time: number;
}

/* ---------------- Zahlen ---------------- */

/** Temperatur in °C mit fester Nachkommastelle. */
export const deg = (t: Pick<Tv, 'fmt'>, kelvin: number, digits = 1): string => `${t.fmt.num(kelvin - 273.15, digits)} °C`;
export const kel = (t: Pick<Tv, 'fmt'>, kelvin: number, digits = 1): string => `${t.fmt.num(kelvin, digits)} K`;
export const watt = (t: Pick<Tv, 'fmt'>, flux: number, digits = 0): string => `${t.fmt.num(flux, digits)} W/m²`;

/* ---------------- Farben der Strahlungsarten ---------------- */

export const sunColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const heatColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const airColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const landColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const extraColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;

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
  const lh = Math.round(size * 1.36);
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

export function title(v: View, s: string, w: number): void {
  line(v, s, 10, 22, w - 20, { size: v.compact ? 14 : 16, weight: 700 });
}

/* ---------------- Flächen ---------------- */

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

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

const mythSize = (v: View): number => (v.compact ? 12 : 13);

export function mythHeight(v: View, s: string, w: number): number {
  const size = mythSize(v);
  return wrap(v, s, w - 22, size).length * Math.round(size * 1.36) + 28;
}

/** Kasten „Oft gehört – genauer“: eine Fehlvorstellung und die Richtigstellung. Gibt die Höhe zurück. */
export function myth(v: View, x: number, y: number, w: number, s: string): number {
  const h = mythHeight(v, s, w);
  const col = extraColor(v);
  box(v, { x, y, w, h }, { fill: withAlpha(col, v.th.dark ? 0.18 : 0.09), stroke: withAlpha(col, 0.5) });
  text(v, v.tr('mythHead'), x + 11, y + 17, { size: 12.5, weight: 700, color: col });
  paragraph(v, s, x + 11, y + 22, w - 22, { size: mythSize(v) });
  return h;
}

export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = airColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.3 : 0.15), stroke: col, width: 2.2 } : {});
  const lines = wrap(v, label, r.w - 6, 12.5, 600).slice(0, 2);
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
  mark?: number;
  rowH?: number;
}

/** Schlichte Tabelle; erste Spalte links, übrige mittig. Ohne Kopf (leere Liste) nur Zeilen. */
export function table(v: View, x: number, y: number, w: number, head: readonly string[], rows: readonly (readonly string[])[], o: TableOptions = {}): number {
  const rowH = o.rowH ?? 22;
  const all = head.length ? [head, ...rows] : rows;
  const widths = o.widths ?? (all[0] ?? []).map(() => 1);
  const total = widths.reduce((a, b) => a + b, 0);
  const h = rowH * all.length;
  box(v, { x, y, w, h });
  if (o.mark !== undefined && o.mark >= 0 && o.mark < rows.length) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(airColor(v), v.th.dark ? 0.24 : 0.13);
    g.fillRect(x + 2, y + (o.mark + (head.length ? 1 : 0)) * rowH, w - 4, rowH);
    g.restore();
  }
  all.forEach((row, k) => {
    const isHead = head.length > 0 && k === 0;
    let cx = x;
    row.forEach((c, i) => {
      const cw = (w * widths[i]!) / total;
      line(v, c, i ? cx + cw / 2 : cx + 8, y + k * rowH + rowH / 2 + 4.5, cw - (i ? 10 : 12), {
        size: isHead ? 12 : 13,
        weight: isHead ? 700 : 500,
        color: isHead ? v.th.muted : v.th.text,
        align: i ? 'center' : 'left',
      });
      cx += cw;
    });
  });
  return h;
}

/** Legende mit Farbfeldern, bricht bei Bedarf um; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, list: readonly { label: string; color: string; dashed?: boolean }[]): number {
  let cx = x;
  let cy = y;
  for (const it of list) {
    const lw = measure(v, it.label, 12.5) + 24;
    if (cx + lw > x + w && cx > x) {
      cx = x;
      cy += 18;
    }
    const g = v.g;
    g.save();
    g.strokeStyle = it.color;
    g.lineWidth = 4;
    g.setLineDash(it.dashed ? [5, 3] : []);
    g.beginPath();
    g.moveTo(cx, cy + 9);
    g.lineTo(cx + 16, cy + 9);
    g.stroke();
    g.restore();
    text(v, it.label, cx + 21, cy + 13, { size: 12.5 });
    cx += lw + 8;
  }
  return cy - y + 18;
}

/* ---------------- Pfeile und Strahlung ---------------- */

export interface ArrowStyle {
  color: string;
  width: number;
  wavy?: boolean;
  dashed?: boolean;
}

/** Gerader oder gewellter Pfeil von (x0,y0) nach (x1,y1). */
export function arrow(v: View, x0: number, y0: number, x1: number, y1: number, s: ArrowStyle): void {
  const g = v.g;
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 4) return;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const head = Math.min(len * 0.45, Math.max(9, s.width * 1.2));
  const half = s.width / 2 + 4;
  const bx = x1 - ux * head;
  const by = y1 - uy * head;
  g.save();
  g.strokeStyle = s.color;
  g.fillStyle = s.color;
  g.lineWidth = s.width;
  g.setLineDash(s.dashed ? [7, 4] : []);
  g.beginPath();
  g.moveTo(x0, y0);
  const body = len - head;
  if (s.wavy) {
    const n = Math.max(3, Math.round(body / 3));
    const waves = Math.max(1, Math.round(body / 34));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const off = 4 * Math.sin(t * Math.PI * 2 * waves);
      g.lineTo(x0 + ux * body * t - uy * off, y0 + uy * body * t + ux * off);
    }
  } else g.lineTo(bx, by);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(bx - uy * half, by + ux * half);
  g.lineTo(bx + uy * half, by - ux * half);
  g.closePath();
  g.fill();
  g.restore();
}

/** Bewegte Strahlungspakete entlang einer Strecke. */
export function packets(v: View, x0: number, y0: number, x1: number, y1: number, count: number, color: string, offset = 0): void {
  const g = v.g;
  g.save();
  for (let i = 0; i < count; i++) {
    const t = (v.time * 0.28 + i / count + offset) % 1;
    g.beginPath();
    g.arc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 3.6, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = color;
    g.stroke();
  }
  g.restore();
}

/** Kleine runde Nummernmarke. */
export function badge(v: View, x: number, y: number, n: number, color: string): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, 9, 0, Math.PI * 2);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.35 : 0.18);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  text(v, String(n), x, y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
}
