/** Zeichenhilfen der neuen Ansichten (Farben nur aus dem Farbschema). */
import { drawCard, roundRect, subText, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: 'de' | 'en';
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
}

export interface TextOpts {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
}

/** Englisch schreibt Produkte mit „×“. */
export const times = (s: string, lang: 'de' | 'en'): string => (lang === 'en' ? s.replace(/ · /g, ' × ') : s);

/** Geschützte Leerzeichen um Rechenzeichen und vor Einheiten: Rechnungen werden nicht getrennt. */
export const glue = (s: string): string => s.replace(/ ([=≈·×÷:±−+≤≥<>|]) /g, '\u00a0$1\u00a0').replace(/(\d) (m|h|s|°|Uhr)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2');

export const fontOf = (v: View, size: number, weight = 400): string => `${weight} ${size}px ${v.th.font}`;

export function measure(v: View, s: string, size: number, weight = 400): number {
  v.g.font = fontOf(v, size, weight);
  return v.g.measureText(s).width;
}

/** Text mittig auf der Höhe y; wird bei Platzmangel bis 11 px verkleinert. */
export function label(v: View, s: string, x: number, y: number, maxW: number, o: TextOpts = {}): void {
  let size = o.size ?? 13;
  const weight = o.weight ?? 500;
  while (size > 11 && measure(v, s, size, weight) > maxW) size -= 0.5;
  subText(v.g, s, x, y, { size, weight, color: o.color ?? v.th.text, family: v.th.font, align: (o.align ?? 'left') as 'left' | 'center' | 'right' });
}

export function wrap(v: View, s: string, width: number, size: number, weight = 500): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of glue(s).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export interface Row {
  text: string;
  color?: string;
  bold?: boolean;
  muted?: boolean;
  big?: boolean;
}

/**
 * Karte mit Überschrift und Zeilen. Schrift wird verkleinert, bis alles passt
 * (mindestens 11 px); gibt die Unterkante der letzten Zeile zurück.
 */
export function infoCard(v: View, r: Rect, title: string, rows: readonly Row[], accent = v.th.series[0]!): number {
  if (r.h < 20 || r.w < 40) return r.y;
  drawCard(v.g, r, v.th, accent);
  const w = r.w - 24;
  let size = v.compact ? 13 : 14.5;
  const plan = () => rows.map((row) => ({ row, size: size + (row.big ? 2.5 : 0), lines: wrap(v, times(row.text, v.lang), w, size + (row.big ? 2.5 : 0), row.bold || row.big ? 700 : 500) }));
  let list = plan();
  const height = () => list.reduce((s, l) => s + l.lines.length * l.size * 1.36 + 3, 0);
  while (size > 11 && height() > r.h - 36) {
    size -= 0.5;
    list = plan();
  }
  label(v, title, r.x + 12, r.y + 18, w, { size: v.compact ? 13.5 : 14.5, weight: 750, color: accent });
  let y = r.y + 33;
  for (const l of list) {
    for (const line of l.lines) {
      const lh = l.size * 1.36;
      label(v, line, r.x + 12, y + lh / 2, w, { size: l.size, weight: l.row.bold || l.row.big ? 700 : 500, color: l.row.color ?? (l.row.muted ? v.th.muted : v.th.text) });
      y += lh;
    }
    y += 3;
  }
  return y;
}

/** Gefüllte Plakette mit Schrift in `textOn`; `cx` ist die Mitte, wird in [lo; hi] gehalten. */
export function badge(v: View, s: string, cx: number, cy: number, fill: string, o: { size?: number; lo?: number; hi?: number } = {}): void {
  const size = o.size ?? 12.5;
  const w = measure(v, s, size, 700) + 16;
  const x = Math.max((o.lo ?? -1e9) + w / 2, Math.min((o.hi ?? 1e9) - w / 2, cx));
  const g = v.g;
  g.save();
  roundRect(g, x - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.85);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = fill;
  g.fill();
  g.restore();
  label(v, s, x, cy + 0.5, w, { size, weight: 700, align: 'center', color: textOn(fill, v.th) });
}

export function line(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width = 1, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();
}

export function dot(v: View, x: number, y: number, r: number, color: string, hollow = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  g.fillStyle = hollow ? v.th.bg : color;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = hollow ? color : v.th.bg;
  g.stroke();
  g.restore();
}

/** Maßpfeil mit Endstrichen (senkrecht oder waagerecht). */
export function span(v: View, x1: number, y1: number, x2: number, y2: number, color: string): void {
  line(v, x1, y1, x2, y2, color, 2);
  const vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  for (const [x, y] of [
    [x1, y1],
    [x2, y2],
  ] as const)
    line(v, x - (vert ? 4.5 : 0), y - (vert ? 0 : 4.5), x + (vert ? 4.5 : 0), y + (vert ? 0 : 4.5), color, 2);
}

export interface Axes {
  x: readonly [number, number];
  y: readonly [number, number];
  xTicks: readonly (readonly [number, string])[];
  yTicks: readonly (readonly [number, string])[];
  xName?: string;
  yName?: string;
}

export interface Chart {
  r: Rect;
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Kurve über [from; to] (auf die Zeichenfläche beschnitten). */
  curve: (f: (x: number) => number, color: string, width?: number, from?: number, to?: number, dash?: number[]) => void;
}

/** Schlichtes Koordinatensystem mit Gitter und beschrifteten Teilstrichen. */
export function chart(v: View, box: Rect, a: Axes): Chart {
  const g = v.g;
  const left = Math.max(26, ...a.yTicks.map(([, t]) => measure(v, t, 11.5) + 10));
  const r: Rect = { x: box.x + left, y: box.y + (a.yName ? 18 : 8), w: Math.max(1, box.w - left - 10), h: Math.max(1, box.h - (a.yName ? 18 : 8) - (a.xName ? 36 : 22)) };
  const X = (x: number) => r.x + ((x - a.x[0]) / (a.x[1] - a.x[0])) * r.w;
  const Y = (y: number) => r.y + r.h - ((y - a.y[0]) / (a.y[1] - a.y[0])) * r.h;
  const grid = withAlpha(v.th.text, 0.1);
  let lastRight = -1e9;
  for (const [x, t] of a.xTicks) {
    if (x < a.x[0] - 1e-9 || x > a.x[1] + 1e-9) continue;
    line(v, X(x), r.y, X(x), r.y + r.h, grid);
    const w = measure(v, t, 11.5);
    const tx = Math.max(box.x + w / 2, Math.min(box.x + box.w - w / 2, X(x)));
    if (tx - w / 2 > lastRight + 4) {
      label(v, t, tx, r.y + r.h + 11, 90, { size: 11.5, color: v.th.muted, align: 'center' });
      lastRight = tx + w / 2;
    }
  }
  let lastY = 1e9;
  for (const [y, t] of a.yTicks) {
    if (y < a.y[0] - 1e-9 || y > a.y[1] + 1e-9) continue;
    line(v, r.x, Y(y), r.x + r.w, Y(y), grid);
    if (lastY - Y(y) >= 13) {
      label(v, t, r.x - 6, Y(y), left, { size: 11.5, color: v.th.muted, align: 'right' });
      lastY = Y(y);
    }
  }
  const zeroY = Y(Math.max(a.y[0], Math.min(a.y[1], 0)));
  const zeroX = X(Math.max(a.x[0], Math.min(a.x[1], 0)));
  line(v, r.x, zeroY, r.x + r.w, zeroY, v.th.axis, 1.6);
  line(v, zeroX, r.y, zeroX, r.y + r.h, v.th.axis, 1.6);
  if (a.yName) label(v, a.yName, box.x + 4, box.y + 8, box.w - 8, { size: 12, weight: 700, color: v.th.muted });
  if (a.xName) label(v, a.xName, r.x + r.w, r.y + r.h + 27, r.w, { size: 12, weight: 700, color: v.th.muted, align: 'right' });
  const curve: Chart['curve'] = (f, color, width = 2.5, from = a.x[0], to = a.x[1], dash = []) => {
    if (to <= from) return;
    g.save();
    g.beginPath();
    g.rect(r.x - 1, r.y - 3, r.w + 2, r.h + 6);
    g.clip();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.setLineDash(dash);
    g.beginPath();
    const n = Math.max(2, Math.ceil(((to - from) / (a.x[1] - a.x[0])) * r.w));
    for (let i = 0; i <= n; i++) {
      const x = from + ((to - from) * i) / n;
      if (i) g.lineTo(X(x), Y(f(x)));
      else g.moveTo(X(x), Y(f(x)));
    }
    g.stroke();
    g.restore();
  };
  return { r, X, Y, curve };
}

/** Teilstriche in gleichen Abständen. */
export function ticks(from: number, to: number, step: number, text: (x: number) => string): [number, string][] {
  const out: [number, string][] = [];
  for (let i = Math.ceil(from / step - 1e-9); i * step <= to + 1e-9; i++) out.push([i * step, text(i * step)]);
  return out;
}
