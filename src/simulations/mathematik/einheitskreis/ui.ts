/** Zeichenhilfen der neuen Ansichten (Farben nur aus dem Farbschema). */
import { drawArrowHead, drawCard, formatPiFraction, roundRect, subText, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { exactTrig, tanDefined } from './model';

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

/** Ziehbarer Punkt einer Ansicht (Bühnenkoordinaten). */
export interface Grip {
  x: number;
  y: number;
  drag: (px: number, py: number) => void;
}

export interface TextOpts {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
}

/** Englisch schreibt Produkte mit „×“ und Quotienten mit „÷“. */
export const times = (s: string, lang: 'de' | 'en'): string => (lang === 'en' ? s.replace(/ · /g, ' × ').replace(/ : /g, ' ÷ ') : s);

/** Geschützte Leerzeichen um Rechenzeichen und vor Einheiten: Rechnungen werden nicht getrennt. */
export const glue = (s: string): string =>
  s.replace(/ (?=[=≈·×÷±−+≤≥<>|≙:] )/g, '\u00a0').replace(/([=≈·×÷±−+≤≥<>|≙:]) /g, '$1\u00a0').replace(/(\d) (m|cm|h|s|°|%|rad)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2');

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

/** Beschriftung mit Untergrund in Hintergrundfarbe; bleibt innerhalb von `box`. */
export function tag(v: View, s: string, x: number, y: number, box: Rect, o: TextOpts = {}): void {
  const size = o.size ?? 13;
  const weight = o.weight ?? 650;
  const w = measure(v, s, size, weight);
  const align = o.align ?? 'center';
  let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  left = Math.max(box.x + 3, Math.min(box.x + box.w - w - 3, left));
  const cy = Math.max(box.y + size * 0.7, Math.min(box.y + box.h - size * 0.7, y));
  v.g.save();
  v.g.fillStyle = withAlpha(v.th.bg, 0.82);
  roundRect(v.g, left - 3, cy - size * 0.7, w + 6, size * 1.4, 5);
  v.g.fill();
  v.g.restore();
  label(v, s, left, cy, w + 4, { size, weight, color: o.color ?? v.th.text });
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
  /** Darf wegfallen, wenn der Platz nicht reicht. */
  optional?: boolean;
}

export interface Card {
  title: string;
  accent: string;
  rows: Row[];
}

/**
 * Karten untereinander, so hoch wie ihr Inhalt, in `r` mittig. Reicht der Platz
 * nicht, wird die Schrift bis 11,5 px kleiner, dann entfallen entbehrliche Zeilen.
 */
export function cards(v: View, r: Rect, list: Card[]): void {
  if (r.h < 30 || r.w < 60) return;
  const pad = 12;
  const gap = 8;
  const w = r.w - 2 * pad;
  let size = v.compact ? 13.5 : 15;
  let optional = true;
  const plan = () =>
    list.map((c) => {
      const lines = c.rows
        .filter((row) => optional || !row.optional)
        .map((row) => {
          const sz = size + (row.big ? 2.5 : 0);
          return { row, sz, text: wrap(v, times(row.text, v.lang), w, sz, row.bold || row.big ? 700 : 500) };
        });
      return { c, lines, h: 40 + lines.reduce((s, l) => s + l.text.length * l.sz * 1.34 + 3, 0) };
    });
  let boxes = plan();
  const total = () => boxes.reduce((s, b) => s + b.h, 0) + gap * (boxes.length - 1);
  while (total() > r.h && size > 12) {
    size -= 0.5;
    boxes = plan();
  }
  if (total() > r.h) {
    optional = false;
    boxes = plan();
  }
  while (total() > r.h && size > 11) {
    size -= 0.5;
    boxes = plan();
  }
  let y = r.y + Math.max(0, (r.h - total()) / 2);
  for (const b of boxes) {
    drawCard(v.g, { x: r.x, y, w: r.w, h: b.h }, v.th, b.c.accent);
    label(v, b.c.title, r.x + pad, y + 19, w, { size: v.compact ? 13.5 : 14.5, weight: 750, color: b.c.accent });
    let ly = y + 33;
    for (const l of b.lines) {
      for (const line of l.text) {
        const lh = l.sz * 1.34;
        label(v, line, r.x + pad, ly + lh / 2, w, { size: l.sz, weight: l.row.bold || l.row.big ? 700 : 500, color: l.row.color ?? (l.row.muted ? v.th.muted : v.th.text) });
        ly += lh;
      }
      ly += 3;
    }
    y += b.h + gap;
  }
}

/** Gefüllte Plakette mit Schrift in `textOn`; `cx` ist die Mitte, wird in [lo; hi] gehalten. */
export function badge(v: View, s: string, cx: number, cy: number, fill: string, o: { size?: number; lo?: number; hi?: number } = {}): void {
  const size = o.size ?? 13;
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

/** Kreisbogen um (cx; cy) von a0 bis a1 (Bogenmaß, mathematisch positiv). */
export function arc(v: View, cx: number, cy: number, r: number, a0: number, a1: number, color: string, width = 2): void {
  if (r <= 0 || Math.abs(a1 - a0) < 1e-6) return;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'butt';
  g.beginPath();
  g.arc(cx, cy, r, -a0, -a1, a1 > a0);
  g.stroke();
  g.restore();
}

/** Gefüllter Winkelbogen mit Beschriftung, die nicht auf der x-Achse liegt. */
export function angleMark(v: View, cx: number, cy: number, r: number, a: number, color: string, text: string, box: Rect): void {
  if (r <= 4) return;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(color, 0.16);
  g.beginPath();
  g.moveTo(cx, cy);
  g.arc(cx, cy, r, 0, -a, a > 0);
  g.closePath();
  g.fill();
  g.restore();
  arc(v, cx, cy, r, 0, a, color, 2);
  if (!text) return;
  const sign = a < 0 ? -1 : 1;
  const lr = r + 8 + measure(v, text, 13, 700) / 2;
  const mid = Math.min(Math.abs(a) / 2, Math.PI);
  const min = Math.asin(Math.min(1, 12 / lr));
  const t = sign * Math.max(mid, min);
  tag(v, text, cx + Math.cos(t) * lr, cy - Math.sin(t) * lr, box, { color, weight: 700 });
}

/** Pfeilspitze am Ende einer Strecke bzw. in Richtung `angle` (Bildschirmkoordinaten). */
export const head = (v: View, x: number, y: number, angle: number, color: string, size = 10): void => drawArrowHead(v.g, x, y, angle, size, color);

/** Kreisscheibe mit weichem Verlauf, Achsen und kräftigem Rand. */
export function disk(v: View, cx: number, cy: number, R: number, o: { axes?: number; labels?: boolean; rim?: number } = {}): void {
  if (R <= 0) return;
  const g = v.g;
  const tint = v.th.series[0]!;
  const grad = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
  grad.addColorStop(0, withAlpha(tint, v.th.dark ? 0.04 : 0.03));
  grad.addColorStop(1, withAlpha(tint, v.th.dark ? 0.17 : 0.11));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  const ext = R * (o.axes ?? 1.18);
  line(v, cx - ext, cy, cx + ext, cy, v.th.axis, 1.4);
  line(v, cx, cy - ext, cx, cy + ext, v.th.axis, 1.4);
  head(v, cx + ext + 2, cy, 0, v.th.axis, 8);
  head(v, cx, cy - ext - 2, -Math.PI / 2, v.th.axis, 8);
  arc(v, cx, cy, R, 0, Math.PI * 2 - 1e-4, v.th.muted, o.rim ?? 2.5);
  if (o.labels !== false) {
    label(v, '1', cx + R + 4, cy + 11, 20, { size: 11.5, color: v.th.muted });
    label(v, '1', cx - 5, cy - R - 9, 20, { size: 11.5, color: v.th.muted, align: 'right' });
  }
}

/** „= √3/2 ≈ 0,866“, „= 1“, „≈ 0,574“ oder (beim Tangens) „nicht definiert“. */
export function trigValue(v: View, deg: number, fn: 'sin' | 'cos' | 'tan'): string {
  if (fn === 'tan' && !tanDefined(deg)) return v.say('ist nicht definiert', 'is undefined');
  const r = (deg * Math.PI) / 180;
  const num = fn === 'sin' ? Math.sin(r) : fn === 'cos' ? Math.cos(r) : Math.tan(r);
  const exact = Math.abs(deg - Math.round(deg)) < 1e-9 ? exactTrig(deg, fn) : null;
  if (exact === '0' || exact === '1' || exact === '−1') return `= ${exact}`;
  if (exact) return `= ${exact} ${v.fmt.rel(num, 3)} ${v.fmt.num(num, 3)}`;
  return `${v.fmt.rel(num, 3)} ${v.fmt.num(num, 3)}`;
}

/** Winkel im Bogenmaß als Vielfaches von π oder gerundet. */
export const radText = (v: View, deg: number): string => formatPiFraction((deg * Math.PI) / 180) ?? v.fmt.num((deg * Math.PI) / 180, 3);

/** Zwei Teile: Zeichnung links und Karten rechts (breit) bzw. untereinander (schmal). */
export function split(W: number, H: number, wideShare = 0.62, narrowShare = 0.6): { scene: Rect; side: Rect; wide: boolean } {
  if (W >= 600) {
    const w = Math.round(W * wideShare);
    return { wide: true, scene: { x: 0, y: 0, w, h: H }, side: { x: w, y: 8, w: Math.max(1, W - w - 8), h: Math.max(1, H - 16) } };
  }
  const h = Math.round(H * narrowShare);
  return { wide: false, scene: { x: 0, y: 0, w: W, h }, side: { x: 6, y: h + 2, w: Math.max(1, W - 12), h: Math.max(1, H - h - 8) } };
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
