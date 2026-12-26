/**
 * Gemeinsame Zeichenhilfen aller Ansichten: Schrift, Formelsatz (Brüche,
 * Wurzeln, Hochzahlen), Umbruch, Karten, Tabellen und Aufteilung der Bühne.
 * Farben nur aus dem Farbschema.
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];
export const L = (de: string, en: string) => ({ de, en });
export type Txt = { de: string; en: string };

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text in der Seitensprache. */
  say: (de: string, en: string) => string;
  /** Tippfläche anmelden (auch für die Tastatur, mit Beschriftung). */
  hit: (id: string, r: Rect, label: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Ergebnisse verdeckt (Aufgabenlink). */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  /** Unterkante der Überschrift (setzt `titleRow`). */
  top?: number;
}

/** Was Meldungen und Ergebniszeilen brauchen (auch ohne Zeichenfläche). */
export type Base = Pick<View, 'fmt' | 'say' | 'veiled' | 'lang'>;

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export const fontOf = (v: View, size: number, weight = 400): string => `${weight} ${Math.max(11.5, size)}px ${v.th.font}`;

export function measure(v: View, s: string, size = 13, weight = 400): number {
  v.g.save();
  v.g.font = fontOf(v, size, weight);
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.fillStyle = o.color ?? v.th.text;
  g.textBaseline = o.base ?? 'alphabetic';
  g.textAlign = o.align ?? 'left';
  g.font = fontOf(v, o.size ?? 13, o.weight ?? 400);
  g.fillText(s, x, y);
  g.restore();
}

/** Schriftgröße verkleinern, bis `s` in die Breite passt (mindestens 11,5 px). */
export function fitSize(v: View, s: string, width: number, size: number, weight = 400): number {
  let k = size;
  while (k > 11.5 && measure(v, s, k, weight) > width) k -= 0.5;
  return k;
}

/** Umbruch an Wortgrenzen; „a = 2“ und Zahl mit Einheit bleiben zusammen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const glued = s.replace(/ ([=≈·×≤≥<>:−+]) /g, '\u00a0$1\u00a0').replace(/(\d) (%|cm|mm|m|°)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2');
  const lines: string[] = [];
  for (const para of glued.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/** Absatz; gibt die belegte Höhe zurück. Wird bei Bedarf bis 12 px kleiner. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOptions & { maxLines?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 12) {
    size -= 0.5;
    lines = wrap(v, s, width, size, o.weight);
  }
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => {
    const own = fitSize(v, ln, width, size, o.weight);
    const tx = o.align === 'center' ? x + width / 2 : x;
    text(v, ln, tx, y + i * lh + size, { ...o, size: own, base: 'alphabetic' });
  });
  return lines.length * lh;
}

/* ---------------- Formelsatz ---------------- */

/** Formelteile: Text, Bruch, Wurzel, Hochzahl. */
export type M = string | { f: [M[], M[]] } | { r: M[] } | { s: string };
export const frac = (n: M[] | string, d: M[] | string): M => ({ f: [typeof n === 'string' ? [n] : n, typeof d === 'string' ? [d] : d] });
export const root = (x: M[] | string): M => ({ r: typeof x === 'string' ? [x] : x });
export const sup = (s: string): M => ({ s });

interface Box {
  w: number;
  up: number;
  down: number;
}

function box1(v: View, m: M, size: number): Box {
  if (typeof m === 'string') return { w: measure(v, m, size), up: size * 0.78, down: size * 0.28 };
  if ('s' in m) return { w: measure(v, m.s, size * 0.7) + 1, up: size * 1.05, down: 0 };
  if ('r' in m) {
    const b = boxM(v, m.r, size);
    return { w: b.w + size * 0.78, up: b.up + 4, down: b.down };
  }
  const n = boxM(v, m.f[0], size);
  const d = boxM(v, m.f[1], size);
  return { w: Math.max(n.w, d.w) + 8, up: size * 0.32 + n.up + n.down + 2, down: d.up + d.down - size * 0.32 + 4 };
}

export function boxM(v: View, m: readonly M[], size: number): Box {
  return m.reduce<Box>(
    (a, x) => {
      const b = box1(v, x, size);
      return { w: a.w + b.w, up: Math.max(a.up, b.up), down: Math.max(a.down, b.down) };
    },
    { w: 0, up: size * 0.78, down: size * 0.28 },
  );
}

function drawM1(v: View, m: M, x: number, y: number, size: number, color: string): number {
  const g = v.g;
  const w = box1(v, m, size).w;
  if (typeof m === 'string') text(v, m, x, y, { size, color });
  else if ('s' in m) text(v, m.s, x + 0.5, y - size * 0.42, { size: size * 0.7, color });
  else if ('r' in m) {
    const b = boxM(v, m.r, size);
    drawM(v, m.r, x + size * 0.68, y, size, color);
    g.save();
    g.strokeStyle = color;
    g.lineWidth = Math.max(1.2, size / 13);
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x + 1, y - size * 0.28);
    g.lineTo(x + size * 0.18, y - size * 0.36);
    g.lineTo(x + size * 0.36, y + b.down * 0.7);
    g.lineTo(x + size * 0.6, y - b.up - 2);
    g.lineTo(x + w - 1, y - b.up - 2);
    g.stroke();
    g.restore();
  } else {
    const n = boxM(v, m.f[0], size);
    const d = boxM(v, m.f[1], size);
    const axis = y - size * 0.32;
    drawM(v, m.f[0], x + (w - n.w) / 2, axis - 2 - n.down, size, color);
    drawM(v, m.f[1], x + (w - d.w) / 2, axis + 2 + d.up, size, color);
    g.save();
    g.strokeStyle = color;
    g.lineWidth = Math.max(1.2, size / 13);
    g.beginPath();
    g.moveTo(x + 2, axis);
    g.lineTo(x + w - 2, axis);
    g.stroke();
    g.restore();
  }
  return w;
}

export function drawM(v: View, m: readonly M[], x: number, y: number, size: number, color: string = v.th.text): number {
  let px = x;
  for (const part of m) px += drawM1(v, part, px, y, size, color);
  return px - x;
}

/**
 * Formelzeile zentriert oder linksbündig in einer Breite; verkleinert die
 * Schrift, wenn nötig. Gibt die belegte Höhe zurück.
 */
export function formula(v: View, m: readonly M[], x: number, y: number, width: number, o: { size?: number; align?: 'left' | 'center'; color?: string } = {}): number {
  let size = o.size ?? 16;
  let b = boxM(v, m, size);
  while (b.w > width && size > 12) {
    size -= 0.5;
    b = boxM(v, m, size);
  }
  const px = o.align === 'left' ? x : x + (width - b.w) / 2;
  drawM(v, m, px, y + b.up, size, o.color);
  return b.up + b.down;
}

/* ---------------- Flächen und Meldung ---------------- */

export function panel(v: View, r: Rect, fill = 0.03): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? fill * 2 : fill);
  g.fill();
  g.restore();
}

export const card = (v: View, r: Rect, accent?: string): void => drawCard(v.g, r, v.th, accent);

export function frame(v: View, r: Rect, color: string, o: { active?: boolean; fill?: number; dash?: boolean } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, o.fill ?? (o.active ? 0.26 : 0.1));
  g.fill();
  g.strokeStyle = o.active ? color : withAlpha(color, 0.55);
  g.lineWidth = o.active ? 2.5 : 1.2;
  if (o.dash) g.setLineDash([5, 4]);
  g.stroke();
  g.restore();
}

/** Überschriftzeile der Ansicht; merkt sich, wie tief sie reicht. */
export function titleRow(v: View, s: string, w: number): void {
  const size = fitSize(v, s, w - 16, v.compact ? 14 : 16, 700);
  text(v, s, 8, 21, { size, weight: 700 });
  v.top = 30;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/** Meldung am unteren Rand; gibt die Oberkante zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const col = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const w = r.w - 16;
  let size = v.compact ? 12.5 : 13.5;
  const max = v.compact ? 96 : 66;
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let lines = wrap(v, label, w - 22, size, 600);
  while (size > 12 && lines.length * size * 1.36 > max - 8) {
    size -= 0.5;
    lines = wrap(v, label, w - 22, size, 600);
  }
  const lh = Math.round(size * 1.36);
  const used = lines.length * lh;
  const h = Math.max(v.compact ? 50 : 44, used + 10);
  const y = r.h - h - 6;
  const g = v.g;
  g.save();
  roundRect(g, 8, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(8, y + 7, 3, h - 14);
  g.restore();
  lines.forEach((ln, i) => text(v, ln, 20, y + (h - used) / 2 + i * lh + size, { size, weight: 600 }));
  return y - 8;
}

export interface Areas {
  /** Arbeitsfläche der Ansicht */
  main: Rect;
  /** Zwei Fotokacheln (breit: Spalte rechts, schmal: nebeneinander unten) */
  tiles: [Rect, Rect];
}
/** Teilt die Fläche zwischen Überschrift und Meldung auf. */
export function areas(v: View, r: Rect, bottom: number): Areas {
  const top = v.top ?? 30;
  if (v.compact) {
    const th = Math.min(112, Math.max(90, (bottom - top) * 0.16));
    const tw = (r.w - 24) / 2;
    const y = bottom - th;
    return {
      main: { x: 8, y: top, w: r.w - 16, h: y - top - 8 },
      tiles: [
        { x: 8, y, w: tw, h: th },
        { x: 16 + tw, y, w: tw, h: th },
      ],
    };
  }
  const side = Math.min(176, r.w * 0.22);
  const x = r.w - side - 8;
  const th = (bottom - top - 8) / 2;
  return {
    main: { x: 8, y: top, w: x - 18, h: bottom - top },
    tiles: [
      { x, y: top, w: side, h: th },
      { x, y: top + th + 8, w: side, h: th },
    ],
  };
}

export interface TableCol {
  head: string;
  cells: string[];
  color?: string;
}

/**
 * Tabelle mit Kopfzeile. Zeigt so viele Zeilen, wie in die Fläche passen, rund
 * um die hervorgehobene Zeile. Gibt die belegte Höhe zurück.
 */
export function table(v: View, r: Rect, cols: readonly TableCol[], hi = -1, rowH = 18): number {
  const rows = cols[0]!.cells.length;
  const headH = 21;
  const fit = Math.max(1, Math.min(rows, Math.floor((r.h - headH - 4) / rowH)));
  let first = hi < 0 ? 0 : hi - Math.floor(fit / 2);
  first = Math.max(0, Math.min(rows - fit, first));
  const h = headH + fit * rowH + 4;
  panel(v, { x: r.x, y: r.y, w: r.w, h }, 0.035);
  const widths = cols.map((c) => Math.max(measure(v, c.head, 12, 700), ...c.cells.map((x) => measure(v, x, 12.5))) + 12);
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = (r.w - 12) / total;
  let x = r.x + 6;
  cols.forEach((c, i) => {
    const w = widths[i]! * scale;
    const at = x + w - 5;
    text(v, c.head, at, r.y + 15, { size: fitSize(v, c.head, w - 2, 12, 700), weight: 700, align: 'right', color: c.color ?? v.th.text });
    for (let k = 0; k < fit; k++) {
      const row = first + k;
      const y = r.y + headH + k * rowH;
      if (row === hi && i === 0) {
        v.g.save();
        v.g.fillStyle = withAlpha(v.th.series[1]!, 0.18);
        v.g.fillRect(r.x + 3, y, r.w - 6, rowH);
        v.g.restore();
      }
      text(v, c.cells[row]!, at, y + rowH - 4.5, { size: fitSize(v, c.cells[row]!, w - 2, 12.5), align: 'right', weight: row === hi ? 700 : 400 });
    }
    x += w;
  });
  return h;
}

/** Ersatz für Zahlen und Diagramme in Aufgabenlinks. */
export function veilCard(v: View, r: Rect): void {
  const h = Math.min(r.h, 110);
  if (h < 30) return;
  const b: Rect = { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h };
  panel(v, b, 0.04);
  text(v, '?', b.x + b.w / 2, b.y + 28, { size: 22, weight: 700, align: 'center', color: v.th.series[0]! });
  if (h > 62) paragraph(v, v.say('Die Werte sind ausgeblendet, damit du selbst rechnen kannst.', 'The values are hidden so that you can work them out yourself.'), b.x + 10, b.y + 36, b.w - 20, { size: 13, color: v.th.muted, align: 'center', maxLines: 3 });
}

/** Gerade Strecke. */
export function line(v: View, a: readonly [number, number], b: readonly [number, number], color: string, width = 2, dash?: number[]): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  if (dash) g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.restore();
}

export function dot(v: View, x: number, y: number, r: number, color: string, ring = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  if (ring) {
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
}

export function polygon(v: View, pts: readonly (readonly [number, number])[], o: { stroke?: string; fill?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (o.fill) {
    g.fillStyle = o.fill;
    g.fill();
  }
  if (o.stroke) {
    g.strokeStyle = o.stroke;
    g.lineWidth = o.width ?? 2;
    g.lineJoin = 'round';
    if (o.dash) g.setLineDash(o.dash);
    g.stroke();
  }
  g.restore();
}

/** Beschriftung auf einem kleinen Hintergrundschild (liegt nie auf Linien ohne Hinterlegung). */
export function chip(v: View, s: string, x: number, y: number, o: { size?: number; color?: string; weight?: number } = {}): void {
  const size = o.size ?? 13;
  const w = measure(v, s, size, o.weight ?? 600) + 8;
  v.g.save();
  roundRect(v.g, x - w / 2, y - size / 2 - 4, w, size + 8, 5);
  v.g.fillStyle = withAlpha(v.th.bg, 0.92);
  v.g.fill();
  v.g.restore();
  text(v, s, x, y + 0.5, { size, weight: o.weight ?? 600, color: o.color ?? v.th.text, align: 'center', base: 'middle' });
}

/** Länge mit Einheit, feste Nachkommastellen. */
export const len = (v: Base, x: number, unit: string, d = 2): string => `${v.fmt.fixed(x, d)} ${unit}`;
