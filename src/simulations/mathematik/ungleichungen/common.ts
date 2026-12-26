/**
 * Gemeinsame Zeichenhilfen: Sicht auf die Bühne, Schrift, Umbruch, Karten und
 * Zahlenstrahl. Farben nur aus dem Farbschema.
 */
import { drawArrowHead, drawCard, text, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { asFraction, REL_SYMBOL, type Rel } from './model';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];
export type Mode = 'loesen' | 'spiegeln' | 'waage' | 'doppelt' | 'alltag' | 'halbebene' | 'ueben';

/** Einstellungen (Parameter des Links). */
export interface Params {
  mode: string;
  a: number;
  b: number;
  c: number;
  d: number;
  rel: string;
  t: number;
  lo: number;
  lr: string;
  hi: number;
  hr: string;
  op: string;
  sc: string;
  mh: number;
  mf: number;
  ws: number;
  km: number;
  kb: number;
  gm: number;
  kk: number;
  m: number;
  n: number;
  px: number;
  py: number;
  sa: number;
  sb: number;
  so: string;
  sk: number;
  qn: number;
  qa: string;
}

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  p: Params;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Text aus den Zeichenketten der Simulation mit Platzhaltern */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Lösung verdeckt (Aufgabenlink mit _hide=1) */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  /** Tippfläche anmelden (auch für die Tastatur) */
  hit: (id: string, r: Rect, label: string) => void;
  W: number;
  H: number;
  narrow: boolean;
  /** Grundschriftgröße */
  fs: number;
}

export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
/** Teilfortschritt: wie weit ist die Animation im Abschnitt [a, b] (0…1)? */
export const seg = (u: number, a: number, b: number): number => clamp((u - a) / (b - a), 0, 1);

export const baseSize = (W: number, H: number): number => clamp(Math.min(W / 44, H / 30), 12.5, 19);

/** Zahl mit echtem Minus und Dezimalkomma, höchstens zwei Nachkommastellen. */
export const num = (v: View, x: number): string => v.fmt.num(Math.abs(x) < 1e-9 ? 0 : x, 2);
/** „= “ oder „≈ “ davor, je nachdem, ob zwei Nachkommastellen genau sind. */
export const approx = (v: View, x: number): string => (v.fmt.isExact(x, 2) ? '' : '≈ ');
/** Grenze genau (Zahl oder Bruch), dahinter der gerundete Wert: „7/3 ≈ 2,33“. */
export function exact(v: View, x: number, rounded = true): string {
  const q = asFraction(x);
  if (!q) return `${approx(v, x)}${num(v, x)}`;
  const f = `${q.num < 0 ? '−' : ''}${Math.abs(q.num)}/${q.den}`;
  return rounded ? `${f} ≈ ${num(v, x)}` : f;
}
export const sym = (r: Rel): string => REL_SYMBOL[r];

/** Term k·x + m lesbar („2x + 1“, „−x“, „3“). */
export function term(v: View, k: number, m: number): string {
  let s = '';
  if (k !== 0) s = k === 1 ? 'x' : k === -1 ? '−x' : `${num(v, k)}x`;
  if (m !== 0 || s === '') {
    if (s === '') s = num(v, m);
    else s += m < 0 ? ` − ${num(v, -m)}` : ` + ${num(v, m)}`;
  }
  return s;
}

export const font = (v: View, weight: number, size: number): string => `${weight} ${Math.round(size)}px ${v.th.font}`;

/** Umbruch; Rechenzeichen und Einheiten bleiben bei ihren Zahlen. */
export function lines(v: View, str: string, maxW: number, weight: number, size: number): string[] {
  v.g.font = font(v, weight, size);
  const glued = str
    .replace(/ ([=≈<>≤≥·:+−]) /g, '\u00a0$1\u00a0')
    .replace(/(\d) (€|kg|cm|km\b)/g, '$1\u00a0$2');
  const out: string[] = [];
  let line = '';
  for (const word of glued.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && v.g.measureText(next).width > maxW) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** Absatz ab der Oberkante y; gibt die belegte Höhe zurück. */
export function paragraph(v: View, str: string, x: number, y: number, maxW: number, weight: number, size: number, color: string, align: CanvasTextAlign = 'left'): number {
  const out = lines(v, str, maxW, weight, size);
  const lh = Math.round(size * 1.38);
  out.forEach((l, i) => text(v.g, l, x, y + i * lh + lh / 2, { font: font(v, weight, size), color, align }));
  return out.length * lh;
}

/** Einzeiliger Text, der bei Platzmangel kleiner wird (mindestens 11 px). */
export function fit(v: View, str: string, x: number, y: number, maxW: number, weight: number, size: number, color: string, align: CanvasTextAlign = 'center'): void {
  v.g.font = font(v, weight, size);
  const w = v.g.measureText(str).width;
  const s = w > maxW ? Math.max(11, (size * maxW) / w) : size;
  text(v.g, str, x, y, { font: font(v, weight, s), color, align });
}

export interface Row {
  text: string;
  color?: string;
  weight?: number;
  /** Faktor zur Grundschrift */
  scale?: number;
}

/** Karte mit Zeilen, senkrecht mittig; die Schrift schrumpft, bis alles passt. */
export function cardRows(v: View, r: Rect, rows: readonly Row[], accent?: string, max = 1.25): void {
  if (r.h < 24) return;
  drawCard(v.g, r, v.th, accent);
  const pad = Math.min(16, r.w * 0.05);
  const w = r.w - 2 * pad;
  let size = v.fs * max;
  const height = (s: number) => rows.reduce((sum, row) => sum + lines(v, row.text, w, row.weight ?? 600, s * (row.scale ?? 1)).length * Math.round(s * (row.scale ?? 1) * 1.38) + 4, 0);
  while (size > 11.5 && height(size) > r.h - 12) size -= 0.5;
  let y = r.y + Math.max(6, (r.h - height(size)) / 2);
  for (const row of rows) y += paragraph(v, row.text, r.x + pad, y, w, row.weight ?? 600, size * (row.scale ?? 1), row.color ?? v.th.text) + 4;
}

export interface Axis {
  X: (value: number) => number;
  lo: number;
  hi: number;
}

/** Zahlenstrahl mit Strichen; die Zahlen stehen nie dichter als lesbar. */
export function numberLine(v: View, x0: number, x1: number, y: number, lo: number, hi: number, labels = true): Axis {
  const { g, th } = v;
  const X = (value: number) => x0 + ((value - lo) / (hi - lo)) * (x1 - x0);
  g.save();
  g.strokeStyle = th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0 - 8, y);
  g.lineTo(x1 + 6, y);
  g.stroke();
  drawArrowHead(g, x1 + 12, y, 0, 8, th.axis);
  const size = clamp(v.fs * 0.82, 12, 15);
  g.font = font(v, 500, size);
  const room = Math.max(g.measureText(num(v, lo)).width, g.measureText(num(v, hi)).width) + 8;
  const per = (x1 - x0) / (hi - lo);
  const every = [1, 2, 5, 10, 20, 50].find((s) => s * per >= room) ?? 100;
  const minor = per >= 5 ? 1 : every / 5;
  for (let value = Math.ceil(lo / minor) * minor; value <= hi + 1e-9; value += minor) {
    const big = Math.abs(value % every) < 1e-9;
    g.strokeStyle = big ? th.axis : withAlpha(th.muted, 0.45);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(value), y - (big ? 5 : 3));
    g.lineTo(X(value), y + (big ? 5 : 3));
    g.stroke();
    if (big && labels) text(g, num(v, value), X(value), y + size * 1.15, { font: font(v, value === 0 ? 800 : 500, size), color: value === 0 ? th.text : th.muted });
  }
  g.restore();
  return { X, lo, hi };
}

/** Strahl oder Strecke auf dem Zahlenstrahl; Pfeilspitze, wenn er über den Rand hinausgeht. */
export function ray(v: View, a: Axis, y: number, from: number, to: number, color: string, width = 6): void {
  const { g } = v;
  const p0 = clamp(a.X(from), a.X(a.lo), a.X(a.hi));
  const p1 = clamp(a.X(to), a.X(a.lo), a.X(a.hi));
  g.save();
  if (p1 > p0) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(p0, y);
    g.lineTo(p1, y);
    g.stroke();
  }
  g.restore();
  if (from < a.lo) drawArrowHead(g, a.X(a.lo) - 12, y, Math.PI, 12, color);
  if (to > a.hi) drawArrowHead(g, a.X(a.hi) + 14, y, 0, 12, color);
}

/** Randpunkt: gefüllt (gehört dazu) oder offen (gehört nicht dazu). */
export function endDot(v: View, x: number, y: number, closed: boolean, color: string, r = 7): void {
  const { g, th } = v;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = closed ? color : th.bg;
  g.fill();
  g.lineWidth = 2.8;
  g.strokeStyle = color;
  g.stroke();
  g.restore();
}

export function dot(v: View, x: number, y: number, r: number, color: string): void {
  v.g.fillStyle = color;
  v.g.beginPath();
  v.g.arc(x, y, r, 0, Math.PI * 2);
  v.g.fill();
}
