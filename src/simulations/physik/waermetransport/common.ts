/**
 * Gemeinsame Zeichenhilfen: Text, Meldung, Tabellen, Schilder, Pfeile,
 * Temperaturfarben und die Aufteilung der Bühne. Farben kommen aus `th`.
 */
import { drawImageFit, keepTogether, MINUS, roundRect, withAlpha, type Formatter, type Plot, type Rect, type SimContext } from '../../../sim-core';
import { photos, type ImageKey } from './tiles';

export type Lang = 'de' | 'en';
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
  /** Bild aus `images` oder `null` (dann die Ersatzgrafik). */
  image: (key: ImageKey) => HTMLImageElement | null;
  dpr: number;
  /** Zeit für Bewegungen in Sekunden. */
  t: number;
  /** Ergebnisse verdeckt (Aufgabenlink): keine gerechneten Werte zeigen. */
  veiled: boolean;
}

/** Zahl mit `d` Nachkommastellen und echtem Minus. */
export function nf(v: Pick<View, 'fmt'>, x: number, d = 0): string {
  const s = v.fmt.fixed(x, d);
  return s.startsWith('-') ? (/^-0([.,]0*)?$/.test(s) ? s.slice(1) : MINUS + s.slice(1)) : s;
}

/** Zahl mit Einheit (geschütztes Leerzeichen); verdeckt: „?“. */
export const q = (v: Pick<View, 'fmt' | 'veiled'>, x: number, unit: string, d = 0): string => `${v.veiled ? '?' : nf(v, x, d)}\u00a0${unit}`;

/* ---------------- Text ---------------- */

export interface TextOpts {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export function text(v: View, s: string, x: number, y: number, o: TextOpts = {}): void {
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

/** An Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOpts = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.36);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { size, color: o.color, weight: o.weight, align: o.align }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextOpts = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

/** Schild mit Hintergrund; bleibt innerhalb von `clamp`, wenn angegeben. */
export function tag(v: View, s: string, x: number, y: number, color: string, clamp?: Rect, align: 'left' | 'center' | 'right' = 'center', size = 12.5): Rect {
  const w = measure(v, s, size, 700) + 12;
  let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  if (clamp) x0 = Math.max(clamp.x + 2, Math.min(clamp.x + clamp.w - w - 2, x0));
  const g = v.g;
  g.save();
  roundRect(g, x0, y - 11, w, 22, 11);
  g.fillStyle = withAlpha(v.th.bg, 0.93);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.55);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  text(v, s, x0 + w / 2, y + 0.5, { size, weight: 700, color, align: 'center', base: 'middle' });
  return { x: x0, y: y - 11, w, h: 22 };
}

/* ---------------- Farben ---------------- */

export const hotColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const coldColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;

function channels(c: string): number[] {
  const s = c.trim();
  if (s.startsWith('#')) {
    const h = s.length === 4 ? s.replace(/#(.)(.)(.)/, '#$1$1$2$2$3$3') : s;
    return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const m = s.match(/\d+(\.\d+)?/g);
  return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
}

/** Farbe für eine Temperatur zwischen kalt (`lo`, blau) und heiß (`hi`, rot). */
export function tempColor(v: Pick<View, 'th'>, t: number, lo: number, hi: number): string {
  const k = Math.max(0, Math.min(1, (t - lo) / Math.max(1e-9, hi - lo)));
  const a = channels(coldColor(v));
  const b = channels(hotColor(v));
  const m = (i: number) => Math.round(a[i]! + (b[i]! - a[i]!) * k);
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}

/* ---------------- Flächen, Linien, Fotos ---------------- */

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

export function segment(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

export function arrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 3): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 2) return;
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = Math.min(len * 0.6, 7 + width * 1.6);
  segment(v, x0, y0, x1 - head * 0.7 * Math.cos(a), y1 - head * 0.7 * Math.sin(a), color, width);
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

/** Wellenpfeil (Strahlung) von (x0,y0) nach (x1,y1); `phase` lässt die Welle wandern. */
export function waveArrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 2.5, phase = 0): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 12) return;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  const end = len - 9;
  for (let i = 0; i <= 40; i++) {
    const s = (i / 40) * end;
    const wob = 4 * Math.sin(s * 0.33 - phase) * Math.min(1, (end - s) / 10);
    const px = x0 + ux * s - uy * wob;
    const py = y0 + uy * s + ux * wob;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.stroke();
  g.restore();
  arrow(v, x1 - ux * 11, y1 - uy * 11, x1, y1, color, width);
}

/** Foto füllend in ein abgerundetes Rechteck, im Dunkelmodus abgeschwächt. Gibt `false` ohne Bild zurück. */
export function cover(v: View, key: ImageKey, r: Rect): boolean {
  const img = v.image(key);
  if (!img || !img.naturalWidth || r.w < 4 || r.h < 4) return false;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  drawImageFit(g, img, r, 'cover');
  if (v.th.dark) {
    g.fillStyle = withAlpha(v.th.bg, 0.45);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
  return true;
}

/* ---------------- Meldung und Tabellen ---------------- */

export function bannerHeight(v: View, s: string, w: number): number {
  const size = v.compact ? 12.5 : 13.5;
  return wrap(v, s, w - 22, size, 600).length * Math.round(size * 1.36) + 12;
}

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, color = coldColor(v)): number {
  const h = bannerHeight(v, s, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = color;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, s, x + 12, y + 6, w - 22, { size: v.compact ? 12.5 : 13.5, weight: 600 });
  return h;
}

export interface Table {
  /** Spaltenköpfe; die erste Spalte ist linksbündig, die übrigen rechtsbündig. */
  head: string[];
  rows: { cells: string[]; color?: string; active?: boolean }[];
}

/** Tabelle mit Kopfzeile. Passt die Zeilenhöhe an; reicht der Platz nicht, bleibt die gewählte Zeile sichtbar. */
export function table(v: View, r: Rect, t: Table): number {
  const n = t.rows.length + 1;
  const rowH = Math.max(16, Math.min(25, (r.h - 6) / Math.max(1, n)));
  const fit = Math.max(1, Math.min(t.rows.length, Math.floor((r.h - 6) / rowH) - 1));
  let rows = t.rows;
  if (fit < t.rows.length) {
    const active = Math.max(0, t.rows.findIndex((x) => x.active));
    const start = Math.max(0, Math.min(t.rows.length - fit, active - fit + 1));
    rows = t.rows.slice(start, start + fit);
  }
  const h = rowH * (rows.length + 1) + 6;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const cols = t.head.length;
  const size = v.compact ? 12 : 13;
  const widths = t.head.map((head, c) => Math.max(measure(v, head, size, 600), ...t.rows.map((row) => measure(v, row.cells[c] ?? '', size, 700))) + 10);
  const spare = r.w - 16 - widths.reduce((a, b) => a + b, 0);
  const firstW = Math.max(40, widths[0]! + Math.min(spare, 0) + Math.max(0, spare) / cols);
  const rest = (r.w - 16 - firstW) / Math.max(1, cols - 1);
  const draw = (cells: string[], y: number, weight: number, color: string) => {
    cells.forEach((cell, c) => {
      if (c === 0) line(v, cell, r.x + 8, y, firstW - 4, { size, weight, color });
      else line(v, cell, r.x + 8 + firstW + rest * c - 2, y, rest - 4, { size, weight, color, align: 'right' });
    });
  };
  draw(t.head, r.y + 3 + rowH * 0.7, 600, v.th.muted);
  segment(v, r.x + 6, r.y + 3 + rowH, r.x + r.w - 6, r.y + 3 + rowH, withAlpha(v.th.text, 0.2), 1);
  rows.forEach((row, i) => {
    const top = r.y + 3 + rowH * (i + 1);
    if (row.active) {
      const g = v.g;
      g.save();
      roundRect(g, r.x + 3, top + 1, r.w - 6, rowH - 2, 5);
      g.fillStyle = withAlpha(row.color ?? coldColor(v), v.th.dark ? 0.24 : 0.13);
      g.fill();
      g.restore();
    }
    draw(row.cells, top + rowH * 0.7, row.active ? 700 : 500, v.th.text);
  });
  return h;
}

/* ---------------- Aufteilung der Bühne ---------------- */

export interface Layout {
  /** Szene. */
  a: Rect;
  /** Diagramm. */
  b: Rect;
  /** Tabelle. */
  t: Rect;
  /** Meldung und Fotos darunter. */
  foot: Rect;
}

/** Am Schreibtisch: Szene oben, darunter Diagramm und Tabelle nebeneinander. Am Handy untereinander. */
export function layout(v: View, r: Rect, share: { a?: number; b?: number; t?: number } = {}): Layout {
  const x = r.x + 8;
  const w = r.w - 16;
  const free = r.h - 8;
  if (v.compact) {
    const th = Math.round(Math.min(share.t ?? 150, free * 0.2));
    // Unten bleibt genug Platz für Meldung und zwei Fotos mit Unterschrift
    const wantA = free * (share.a ?? 0.3);
    const wantB = free * (share.b ?? 0.24);
    const k = Math.min(1, (free - th - 214) / (wantA + wantB));
    const ah = Math.round(wantA * k);
    const bh = Math.round(wantB * k);
    const a: Rect = { x, y: 6, w, h: ah };
    const b: Rect = { x, y: a.y + ah + 6, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 6, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 6, w, h: r.h - (t.y + th + 6) - 4 } };
  }
  const mid = Math.round(free * 0.29);
  // Die Szene gibt nach, damit unter Meldung und Diagramm noch Fotos Platz haben
  const ah = Math.round(Math.min(free * (share.a ?? 0.43), free - mid - 190));
  const a: Rect = { x, y: 6, w, h: ah };
  const bw = Math.round(w * 0.55);
  const b: Rect = { x, y: a.y + ah + 8, w: bw, h: mid };
  const t: Rect = { x: x + bw + 12, y: b.y, w: w - bw - 12, h: mid };
  return { a, b, t, foot: { x, y: b.y + mid + 8, w, h: r.h - (b.y + mid + 8) - 4 } };
}

/** Meldung und darunter die Fotos zum Thema. `used`: tatsächliche Höhe der Tabelle am Handy. */
export function foot(v: View, r: Rect, message: string, keys: readonly ImageKey[], color?: string): void {
  const h = banner(v, r.x, r.y, r.w, message, color);
  photos(
    v,
    { x: r.x, y: r.y + h + 6, w: r.w, h: r.h - h - 6 },
    keys.map((key) => ({ key, caption: v.tr(`ph_${key}`) })),
  );
}

/* ---------------- Diagramm und Einstellungen ---------------- */

export interface ChartSpec {
  x: readonly [number, number];
  y: readonly [number, number];
  xLabel: string;
  yLabel: string;
  xNumbers?: boolean;
}

/** Diagramm in `r` zeichnen; `draw` bekommt das Koordinatensystem. */
export type Chart = (r: Rect, spec: ChartSpec, draw: (plot: Plot) => void) => void;

/** Aktuelle Einstellungen der Regler (Schlüssel wie in geteilten Links). */
export interface Params {
  mode: string;
  mat: string;
  th: number;
  raffer: string;
  vers: string;
  rt: number;
  sz: string;
  heiz: number;
  ho: string;
  gr: boolean;
  nacht: boolean;
  tk: number;
  tu: number;
  surf: string;
  bau: string;
  fen: string;
  fa: number;
  dw: number;
  di: number;
  ta: number;
  gef: string;
  t0: number;
  dauer: string;
  kw: string;
  wd: number;
  kclo: number;
  kta: number;
  kv: number;
  kakt: string;
  sg: number;
  stc: number;
  sta: number;
  sglas: boolean;
  sschw: boolean;
  qn: number;
  qa: string;
}

/** Legende aus farbigen Strichen mit Namen, bei Platzmangel zweite Zeile; gibt die Höhe zurück. */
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
