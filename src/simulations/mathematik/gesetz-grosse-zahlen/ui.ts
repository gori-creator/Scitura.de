/** Zeichenhilfen aller Ansichten (Farben nur aus dem Farbschema). */
import { drawCard, roundRect, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Theme = SimContext<unknown>['theme'];
export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Tippfläche anmelden (auch für die Tastatur). */
  hit: (id: string, r: Rect, label: string) => void;
  image: (key: string) => HTMLImageElement | null;
  dpr: number;
}

export interface TextOpts {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
}

export const fontOf = (v: View, size: number, weight = 400): string => `${weight} ${size}px ${v.th.font}`;

export function measure(v: View, s: string, size: number, weight = 400): number {
  v.g.font = fontOf(v, size, weight);
  return v.g.measureText(s).width;
}

/** Rechnungen und Werte nicht am Zeilenende trennen. */
export const glue = (s: string): string =>
  s
    .replace(/ ([=≈·×÷:+−±]) /g, '\u00a0$1\u00a0')
    .replace(/(\d) (%)/g, '$1\u00a0$2')
    .replace(/(n|h) ([=≈]) /g, '$1\u00a0$2\u00a0');

/** Text auf der Grundlinie y; wird bei Platzmangel bis 9,5 px verkleinert. */
export function label(v: View, s: string, x: number, y: number, maxW: number, o: TextOpts = {}): number {
  let size = o.size ?? 13;
  const weight = o.weight ?? 400;
  while (size > 9.5 && measure(v, s, size, weight) > maxW) size -= 0.5;
  const g = v.g;
  g.save();
  g.font = fontOf(v, size, weight);
  g.textAlign = o.align ?? 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = o.color ?? v.th.text;
  g.fillText(s, x, y);
  g.restore();
  return size;
}

export function wrap(v: View, s: string, width: number, size: number, weight = 400): string[] {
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

/** Absatz ab Oberkante y; gibt die belegte Höhe zurück. Mit `maxH` wird die Schrift bis 10,5 px verkleinert. */
export function para(v: View, s: string, x: number, y: number, width: number, o: TextOpts & { maxH?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxH !== undefined && lines.length * size * 1.36 > o.maxH && size > 10.5) {
    size -= 0.5;
    lines = wrap(v, s, width, size, o.weight);
  }
  const lh = size * 1.36;
  const tx = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((l, i) => label(v, l, tx, y + i * lh + size, width, { ...o, size }));
  return lines.length * lh;
}

/** Karte mit Überschrift; gibt die freie Innenfläche zurück. */
export function card(v: View, r: Rect, title?: string, accent = v.th.series[0]!): Rect {
  drawCard(v.g, r, v.th, accent);
  if (!title) return { x: r.x + 10, y: r.y + 8, w: r.w - 20, h: r.h - 16 };
  label(v, title, r.x + 12, r.y + 22, r.w - 24, { size: 14, weight: 700 });
  return { x: r.x + 10, y: r.y + 32, w: r.w - 20, h: r.h - 40 };
}

export function box(v: View, r: Rect, radius: number, fill: string, stroke?: string, lw = 1): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, Math.max(0, r.w), Math.max(0, r.h), Math.max(0, Math.min(radius, r.w / 2, r.h / 2)));
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
  g.restore();
}

export function chip(v: View, r: Rect, text: string, color: string, o: { active?: boolean; id?: string; aria?: string } = {}): void {
  box(v, r, 9, v.th.bg);
  box(v, r, 9, withAlpha(color, o.active ? 0.28 : 0.09), o.active ? color : withAlpha(color, 0.6), o.active ? 2.5 : 1.2);
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 4.5, r.w - 8, { size: 13.5, weight: o.active ? 800 : 600, align: 'center' });
  if (o.id) v.hit(o.id, r, o.aria ?? text);
}

/** Münze als kleine Marke mit Buchstabe (Kopf K/H, Zahl Z/T). */
export function coinMark(v: View, x: number, y: number, r: number, head: boolean, faded = false): void {
  if (r <= 0.5) return;
  const g = v.g;
  const color = head ? v.th.series[0]! : v.th.series[3]!;
  g.save();
  if (faded) g.globalAlpha = 0.35;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.restore();
  if (r >= 5.5) label(v, head ? v.say('K', 'H') : v.say('Z', 'T'), x, y + r * 0.42, r * 2, { size: Math.min(15, Math.max(9.5, r * 1.15)), weight: 800, color: textOn(color, v.th), align: 'center' });
}

export interface Axes {
  X: (x: number) => number;
  Y: (y: number) => number;
  plot: Rect;
}

export interface ChartSpec {
  x: [number, number];
  y: [number, number];
  xTicks: number[];
  yTicks: number[];
  xFmt?: (x: number) => string;
  yFmt?: (y: number) => string;
  xName?: string;
  left?: number;
}

/** Gitter und Achsenwerte in `r`; gezeichnet wird danach mit `X`/`Y`. */
export function chart(v: View, r: Rect, s: ChartSpec): Axes {
  const g = v.g;
  const left = s.left ?? 40;
  const plot: Rect = { x: r.x + left, y: r.y + 4, w: Math.max(1, r.w - left - 12), h: Math.max(1, r.h - 22) };
  const X = (x: number) => plot.x + ((x - s.x[0]) / (s.x[1] - s.x[0])) * plot.w;
  const Y = (y: number) => plot.y + plot.h - ((y - s.y[0]) / (s.y[1] - s.y[0])) * plot.h;
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (const t of s.yTicks) {
    g.beginPath();
    g.moveTo(plot.x, Y(t));
    g.lineTo(plot.x + plot.w, Y(t));
    g.stroke();
    label(v, (s.yFmt ?? ((y) => v.fmt.num(y, 2)))(t), plot.x - 5, Y(t) + 4, left - 6, { size: 11, color: v.th.muted, align: 'right' });
  }
  for (const t of s.xTicks) {
    g.beginPath();
    g.moveTo(X(t), plot.y);
    g.lineTo(X(t), plot.y + plot.h);
    g.stroke();
    const text = (s.xFmt ?? ((x) => v.fmt.num(x, 0)))(t);
    const half = measure(v, text, 11) / 2;
    label(v, text, Math.min(X(t), r.x + r.w - half - 1), plot.y + plot.h + 14, 80, { size: 11, color: v.th.muted, align: 'center' });
  }
  g.strokeStyle = v.th.axis;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.restore();
  return { X, Y, plot };
}

export function line(v: View, a: Axes, pts: readonly [number, number][], color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y, a.plot.w, a.plot.h);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(a.X(x), a.Y(y)) : g.moveTo(a.X(x), a.Y(y))));
  g.stroke();
  g.restore();
}

/** Runde Achsenschritte von 0 bis `max`. */
export function ticks(max: number, count = 4): number[] {
  const raw = max / count;
  const base = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-9)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * base).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let t = 0; t <= max + step * 0.01; t += step) out.push(Math.round(t * 1e6) / 1e6);
  return out;
}

export const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

/** Würfel in der Draufsicht (Foto ohne Augen, sonst gezeichnet), Augen darauf. */
export function drawDie(v: View, cx: number, cy: number, size: number, face: number, rotation = 0, shadow = true): void {
  if (size <= 2) return;
  const g = v.g;
  g.save();
  g.translate(cx, cy);
  g.rotate(rotation);
  if (shadow) {
    g.shadowColor = 'rgba(0,0,0,0.4)';
    g.shadowBlur = size * 0.14;
    g.shadowOffsetY = size * 0.08;
  }
  const img = v.image('dieTop');
  if (img) g.drawImage(img, -size / 2, -size / 2, size, size);
  else {
    roundRect(g, -size / 2, -size / 2, size, size, size * 0.18);
    const grad = g.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#dfe4ec');
    g.fillStyle = grad;
    g.fill();
  }
  g.shadowColor = 'transparent';
  if (!img) {
    g.lineWidth = 1.2;
    g.strokeStyle = '#b9c1cd';
    g.stroke();
  }
  g.fillStyle = face === 1 ? '#c92a2a' : '#1f2733';
  for (const [x, y] of PIPS[face] ?? []) {
    g.beginPath();
    g.arc(x * size * 0.26, y * size * 0.26, size * (face === 1 ? 0.12 : 0.092), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
