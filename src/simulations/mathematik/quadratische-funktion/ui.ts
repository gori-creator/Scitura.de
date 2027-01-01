/** Zeichenhilfen der neuen Ansichten (Farben nur aus dem Farbschema). */
import { drawArrowHead, drawCard, roundRect, subText, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
  v.g.fillStyle = withAlpha(v.th.bg, 0.92);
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

/** Pfeilspitze am Ende einer Strecke bzw. in Richtung `angle` (Bildschirmkoordinaten). */
export const head = (v: View, x: number, y: number, angle: number, color: string, size = 10): void => drawArrowHead(v.g, x, y, angle, size, color);

/** Zwei Teile: Zeichnung links und Karten rechts (breit) bzw. untereinander (schmal). */
export function split(W: number, H: number, wideShare = 0.62, narrowShare = 0.6): { scene: Rect; side: Rect; wide: boolean } {
  if (W >= 600) {
    const w = Math.round(W * wideShare);
    return { wide: true, scene: { x: 0, y: 0, w, h: H }, side: { x: w, y: 8, w: Math.max(1, W - w - 8), h: Math.max(1, H - 16) } };
  }
  const h = Math.round(H * narrowShare);
  return { wide: false, scene: { x: 0, y: 0, w: W, h }, side: { x: 6, y: h + 2, w: Math.max(1, W - 12), h: Math.max(1, H - h - 8) } };
}

export interface Paper {
  r: Rect;
  /** Pixel je Einheit. */
  sx: number;
  sy: number;
  x: [number, number];
  y: [number, number];
  X: (x: number) => number;
  Y: (y: number) => number;
  toX: (px: number) => number;
  toY: (py: number) => number;
  clip: (draw: () => void) => void;
  curve: (f: (x: number) => number, color: string, width?: number, from?: number, to?: number, dash?: number[]) => void;
  /** Gerade durch (x0|y0) mit Steigung m über die ganze Fläche. */
  ray: (x0: number, y0: number, m: number, color: string, width?: number, dash?: number[]) => void;
}

const niceTick = (span: number, target: number): number => {
  const raw = span / Math.max(1, target);
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw - 1e-12)!;
};

/**
 * Koordinatensystem mit Gitter, Achsen durch den Ursprung und Zahlen an den Achsen.
 * Mit `equal` sind die Einheiten auf beiden Achsen gleich lang (der Ausschnitt wird erweitert).
 */
export function paper(v: View, r: Rect, xr: readonly [number, number], yr: readonly [number, number], o: { equal?: boolean; xName?: string; yName?: string; grid?: boolean; numbers?: boolean; tick?: number } = {}): Paper {
  const g = v.g;
  let [x0, x1] = xr;
  let [y0, y1] = yr;
  let sx = r.w / (x1 - x0);
  let sy = r.h / (y1 - y0);
  if (o.equal) {
    const s = Math.min(sx, sy);
    const dx = (r.w / s - (x1 - x0)) / 2;
    const dy = (r.h / s - (y1 - y0)) / 2;
    x0 -= dx;
    x1 += dx;
    y0 -= dy;
    y1 += dy;
    sx = sy = s;
  }
  const X = (x: number) => r.x + (x - x0) * sx;
  const Y = (y: number) => r.y + r.h - (y - y0) * sy;
  const clip = (draw: () => void) => {
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    draw();
    g.restore();
  };
  const tx = o.tick ?? niceTick(x1 - x0, r.w / 42);
  const ty = o.equal ? tx : o.tick ?? niceTick(y1 - y0, r.h / 30);
  const ax = Math.max(r.x, Math.min(r.x + r.w, X(0)));
  const ay = Math.max(r.y, Math.min(r.y + r.h, Y(0)));
  clip(() => {
    if (o.grid !== false) {
      for (let k = Math.ceil(x0 / tx); k * tx <= x1; k++) line(v, X(k * tx), r.y, X(k * tx), r.y + r.h, withAlpha(v.th.text, 0.09));
      for (let k = Math.ceil(y0 / ty); k * ty <= y1; k++) line(v, r.x, Y(k * ty), r.x + r.w, Y(k * ty), withAlpha(v.th.text, 0.09));
    }
    line(v, r.x, ay, r.x + r.w, ay, v.th.axis, 1.6);
    line(v, ax, r.y, ax, r.y + r.h, v.th.axis, 1.6);
    head(v, r.x + r.w - 1, ay, 0, v.th.axis, 8);
    head(v, ax, r.y + 1, -Math.PI / 2, v.th.axis, 8);
  });
  const below = ay + 24 < r.y + r.h;
  const numbers = o.numbers !== false;
  for (let k = Math.ceil(x0 / tx); numbers && k * tx <= x1; k++) {
    const px = X(k * tx);
    if (k === 0 || px < r.x + 10 || px > r.x + r.w - 20 - measure(v, o.xName ?? 'x', 12.5, 700)) continue;
    line(v, px, ay - 3, px, ay + 3, v.th.axis, 1.3);
    label(v, v.fmt.num(k * tx, 3), px, ay + (below ? 12 : -11), 60, { size: 11.5, color: v.th.muted, align: 'center' });
  }
  const left = ax - 30 > r.x;
  for (let k = Math.ceil(y0 / ty); numbers && k * ty <= y1; k++) {
    const py = Y(k * ty);
    if (k === 0 || py < r.y + 20 || py > r.y + r.h - 8) continue;
    line(v, ax - 3, py, ax + 3, py, v.th.axis, 1.3);
    label(v, v.fmt.num(k * ty, 3), ax + (left ? -7 : 7), py, 60, { size: 11.5, color: v.th.muted, align: left ? 'right' : 'left' });
  }
  label(v, o.xName ?? 'x', r.x + r.w - 4, ay + (below ? 13 : -12), 160, { size: 12.5, weight: 700, color: v.th.muted, align: 'right' });
  label(v, o.yName ?? 'y', ax + 9, r.y + 8, 160, { size: 12.5, weight: 700, color: v.th.muted });
  const curve: Paper['curve'] = (f, color, width = 3, from = x0, to = x1, dash = []) => {
    const a = Math.max(from, x0);
    const b = Math.min(to, x1);
    if (b <= a) return;
    clip(() => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = 'round';
      g.setLineDash(dash);
      g.beginPath();
      const n = Math.max(2, Math.ceil(((b - a) * sx) / 1.5));
      let pen = false;
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n;
        const y = f(x);
        if (!Number.isFinite(y)) {
          pen = false;
          continue;
        }
        const py = Math.max(r.y - 4000, Math.min(r.y + r.h + 4000, Y(y)));
        if (pen) g.lineTo(X(x), py);
        else g.moveTo(X(x), py);
        pen = true;
      }
      g.stroke();
    });
  };
  const ray: Paper['ray'] = (px, py, m, color, width = 2.5, dash = []) => clip(() => line(v, X(x0), Y(py + m * (x0 - px)), X(x1), Y(py + m * (x1 - px)), color, width, dash));
  return { r, sx, sy, x: [x0, x1], y: [y0, y1], X, Y, toX: (px) => x0 + (px - r.x) / sx, toY: (py) => y0 + (r.y + r.h - py) / sy, clip, curve, ray };
}

/** „= 0,5“ oder „≈ 0,667“. */
export const rel = (v: View, x: number, d = 2): string => `${v.fmt.rel(x, d)} ${v.fmt.num(x, d)}`;

/** Negative Zahl in Klammern. */
export const par = (v: View, x: number, d = 2): string => (x < 0 && v.fmt.num(x, d) !== '0' ? `(${v.fmt.num(x, d)})` : v.fmt.num(x, d));

/** Abgerundeter Kasten mit Füllung und Rand. */
export function roundBox(v: View, r: Rect, fill: string, stroke?: string, radius = 10): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
}
