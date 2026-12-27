/**
 * Gemeinsame Zeichenhilfen: Text, Absätze, Meldung, Tabellen, Knöpfe, Feldzeichen
 * und die Aufteilung der Bühne. Farben kommen nur aus dem Farbschema (`th`).
 */
import { keepTogether, measureSubText, MINUS, roundRect, subText, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { photos, type ImageKey } from './tiles';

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
  /** Gerätepixel je CSS-Pixel. */
  dpr: number;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/* ---------------- Zahlen ---------------- */

/** Zahl mit `digits` gültigen Ziffern und echtem Minuszeichen. */
export function num(t: Pick<Tv, 'fmt'>, x: number, digits = 3): string {
  if (Math.abs(x) < 1e-30) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  const s = e >= digits ? t.fmt.num(Math.round(x / 10 ** (e - digits + 1)) * 10 ** (e - digits + 1), 0) : t.fmt.sig(x, digits);
  return s.startsWith('-') ? MINUS + s.slice(1) : s;
}

/** Zehnerpotenz als hochgestellte Zeichen, z. B. 10⁻¹⁹. */
export function power(e: number): string {
  const map: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  return `10${[...String(e)].map((c) => map[c] ?? c).join('')}`;
}

/** Zahl in Exponentialschreibweise: 1,88 · 10⁷. */
export function sci(t: Pick<Tv, 'fmt'>, x: number, digits = 3): string {
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  if (Math.abs(x) / 10 ** e >= 10 - 0.5 * 10 ** (1 - digits)) e += 1;
  return `${t.fmt.fixed(x / 10 ** e, digits - 1).replace('-', MINUS)}\u00A0·\u00A0${power(e)}`;
}

/** Zahl mit Einheit; verdeckt: „?“. */
export const q = (t: Pick<Tv, 'fmt'>, x: number, unit: string, veiled = false, digits = 3): string => `${veiled ? '?' : num(t, x, digits)}\u00A0${unit}`;

/** Zahl mit passender Vorsilbe (z. B. 0,0000036 V → 3,67 µV). */
export function scaled(t: Pick<Tv, 'fmt'>, x: number, unit: string, veiled = false): string {
  if (veiled) return `?\u00A0${unit}`;
  const a = Math.abs(x);
  const [f, p] = a >= 1e9 ? [1e9, 'G'] : a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'k'] : a >= 1 || a === 0 ? [1, ''] : a >= 1e-3 ? [1e-3, 'm'] : a >= 1e-6 ? [1e-6, 'µ'] : [1e-9, 'n'];
  return `${num(t, x / f)}\u00A0${p}${unit}`;
}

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
  const size = Math.max(12, o.size ?? 13);
  // Formelzeichen mit Index („U_B“) bekommen einen echten Tiefsteller
  if (s.includes('_')) {
    subText(g, s, x, y, { size, family: v.th.font, weight: o.weight ?? 400, color: o.color ?? v.th.text, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
  } else {
    g.font = `${o.weight ?? 400} ${size}px ${v.th.font}`;
    g.fillStyle = o.color ?? v.th.text;
    g.textAlign = o.align ?? 'left';
    g.textBaseline = o.base ?? 'alphabetic';
    g.fillText(s, x, y);
  }
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400): number {
  const g = v.g;
  g.save();
  g.font = `${weight} ${Math.max(12, size)}px ${v.th.font}`;
  const w = s.includes('_') ? measureSubText(g, s, { size: Math.max(12, size), family: v.th.font, weight, color: v.th.text }) : g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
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

/** Schild mit Hintergrund, damit Beschriftungen auf Zeichnungen lesbar bleiben. */
export function tag(v: View, s: string, x: number, y: number, color: string, align: 'left' | 'center' | 'right' = 'center', size = 12.5): Rect {
  const w = measure(v, s, size, 700) + 12;
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  const g = v.g;
  g.save();
  roundRect(g, x0, y - 11, w, 22, 11);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = withAlpha(color, 0.55);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  text(v, s, x0 + w / 2, y + 0.5, { size, weight: 700, color, align: 'center', base: 'middle' });
  return { x: x0, y: y - 11, w, h: 22 };
}

/* ---------------- Farben ---------------- */

export const plusColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const minusColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const fieldColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const magColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;

/* ---------------- Flächen und Linien ---------------- */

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
  const head = Math.min(11, len * 0.55);
  segment(v, x0, y0, x1 - head * 0.7 * Math.cos(a), y1 - head * 0.7 * Math.sin(a), color, width);
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - head * Math.cos(a - 0.42), y1 - head * Math.sin(a - 0.42));
  g.lineTo(x1 - head * Math.cos(a + 0.42), y1 - head * Math.sin(a + 0.42));
  g.closePath();
  g.fill();
  g.restore();
}

/** Streckenzug; `glow` zeichnet einen leuchtenden Saum (Elektronenstrahl). */
export function path(v: View, pts: readonly (readonly [number, number])[], color: string, width = 2, glow = false, dash: number[] = []): void {
  if (pts.length < 2) return;
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.setLineDash(dash);
  const stroke = (w: number, c: string) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  if (glow) stroke(width * 3, withAlpha(color, 0.18));
  stroke(width, color);
  g.restore();
}

/** Punkt bei der Bogenlänge `s` (umlaufend) auf einem Streckenzug. */
export function pointAt(pts: readonly (readonly [number, number])[], s: number): [number, number] {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = ((s % total) + total) % total;
  let i = 0;
  while (i < lens.length - 1 && d > lens[i]!) d -= lens[i++]!;
  const f = d / (lens[i] || 1);
  return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * f, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * f];
}

/** Kugel mit Lichtpunkt und Ladungszeichen. */
export function particle(v: View, x: number, y: number, r: number, color: string, sign = ''): void {
  const g = v.g;
  g.save();
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  grad.addColorStop(0, withAlpha(v.th.bg, 0.95));
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, color);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.restore();
  if (sign && r >= 6) {
    const s = sign === '-' ? MINUS : sign;
    text(v, s, x, y + 0.5, { size: Math.max(12, r * 1.7), weight: 800, color: v.th.dark ? v.th.bg : '#ffffff', align: 'center', base: 'middle' });
  }
}

/**
 * Magnetfeld senkrecht zur Zeichenebene: Kreuze (in die Ebene hinein) bzw. Punkte
 * (aus der Ebene heraus) in einem Raster.
 */
export function fieldMarks(v: View, r: Rect, into: boolean, step = 30, alpha = 0.55): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(magColor(v), alpha);
  g.fillStyle = withAlpha(magColor(v), alpha);
  g.lineWidth = 1.4;
  const nx = Math.max(1, Math.floor(r.w / step));
  const ny = Math.max(1, Math.floor(r.h / step));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = r.x + ((i + 0.5) * r.w) / nx;
      const y = r.y + ((j + 0.5) * r.h) / ny;
      if (into) {
        g.beginPath();
        g.moveTo(x - 4, y - 4);
        g.lineTo(x + 4, y + 4);
        g.moveTo(x + 4, y - 4);
        g.lineTo(x - 4, y + 4);
        g.stroke();
      } else {
        g.beginPath();
        g.arc(x, y, 2.4, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(x, y, 6, 0, Math.PI * 2);
        g.stroke();
      }
    }
  g.restore();
}

/** Metallplatte mit Ladungszeichen. */
export function plate(v: View, r: Rect, color: string): void {
  const g = v.g;
  g.save();
  const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  grad.addColorStop(0, withAlpha(color, 0.95));
  grad.addColorStop(0.5, withAlpha(color, 0.7));
  grad.addColorStop(1, color);
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(3, r.h / 2, r.w / 2));
  g.fillStyle = grad;
  g.fill();
  g.restore();
}

/* ---------------- Meldung, Knöpfe, Tabellen ---------------- */

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 12.5 : 13.5;
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.36) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const h = bannerHeight(v, m, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: v.compact ? 12.5 : 13.5, weight: 600 });
  return h;
}

export function title(v: View, s: string, w: number): void {
  line(v, s, 8, 21, w - 16, { size: v.compact ? 14 : 16, weight: 700 });
}

export interface Chip {
  id: string;
  label: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten; gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], h = 30): number {
  const cw = (w - (list.length - 1) * 6) / list.length;
  list.forEach((c, i) => {
    const r: Rect = { x: x + i * (cw + 6), y, w: cw, h };
    const col = v.th.series[0]!;
    box(v, r, c.active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
    const lines = wrap(v, c.label, r.w - 8, 12.5, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 13, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
    v.hit(c.id, r, c.label);
  });
  return h;
}

export interface Row {
  label: string;
  value: string;
  /** Farbfeld vor der Zeile. */
  color?: string;
  strong?: boolean;
}

/** Tabelle Größe/Wert; Zeilenhöhe passt sich dem Platz an. Gibt die belegte Höhe zurück. */
export function values(v: View, r: Rect, rows: readonly Row[]): number {
  const rowH = Math.max(17, Math.min(26, (r.h - 8) / Math.max(1, rows.length)));
  const h = rowH * rows.length + 8;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  rows.forEach((row, i) => {
    const y = r.y + 4 + i * rowH + rowH / 2 + 4.5;
    let x = r.x + 9;
    if (row.color) {
      const g = v.g;
      g.save();
      g.fillStyle = row.color;
      g.fillRect(x, y - 9, 8, 8);
      g.restore();
      x += 14;
    }
    const size = v.compact ? 12.5 : 13;
    const vw = measure(v, row.value, size, 700);
    line(v, row.label, x, y, r.x + r.w - 9 - x - vw - 8, { size, color: row.strong ? v.th.text : v.th.muted, weight: row.strong ? 700 : 400 });
    text(v, row.value, r.x + r.w - 9, y, { size, weight: 700, align: 'right' });
  });
  return h;
}

/** Legende: farbige Striche mit Namen, bei Platzmangel zweite Zeile. Gibt die Höhe zurück. */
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

/* ---------------- Aufteilung der Bühne ---------------- */

export interface Layout {
  /** Szene (Geräte, Bahnen). */
  a: Rect;
  /** Diagramm. */
  b: Rect;
  /** Werte. */
  t: Rect;
  /** Meldung und Fotos darunter. */
  foot: Rect;
}

export interface Share {
  /** Höhenanteil der Szene. */
  a?: number;
  /** Höhenanteil des Diagramms (Handy). */
  b?: number;
  /** größte Höhe der Werte. */
  t?: number;
}

/**
 * Am Schreibtisch: Szene über die ganze Breite, darunter Diagramm und Werte nebeneinander.
 * Am Handy untereinander. `head` = Höhe einer Knopfzeile unter dem Titel.
 */
export function layout(v: View, r: Rect, head = 0, share: Share = {}): Layout {
  const top = 30 + head;
  const x = r.x + 8;
  const w = r.w - 16;
  const free = r.h - top;
  if (v.compact) {
    const ah = Math.round(free * (share.a ?? 0.3));
    const bh = Math.round(free * (share.b ?? 0.24));
    const th = Math.round(Math.min(share.t ?? 130, free * 0.18));
    const a: Rect = { x, y: top, w, h: ah };
    const b: Rect = { x, y: a.y + ah + 6, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 6, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 6, w, h: r.h - (t.y + th + 6) - 4 } };
  }
  const ah = Math.round(free * (share.a ?? 0.43));
  const mid = Math.round(free * 0.3);
  const a: Rect = { x, y: top, w, h: ah };
  const bw = Math.round(w * 0.55);
  const b: Rect = { x, y: top + ah + 8, w: bw, h: mid };
  const t: Rect = { x: x + bw + 12, y: top + ah + 8, w: w - bw - 12, h: mid };
  return { a, b, t, foot: { x, y: b.y + mid + 8, w, h: r.h - (b.y + mid + 8) - 4 } };
}

/** Meldung und darunter die Fotos zum Thema. */
export function foot(v: View, r: Rect, message: Message, keys: readonly ImageKey[]): void {
  const h = banner(v, r.x, r.y, r.w, message);
  photos(
    v,
    { x: r.x, y: r.y + h + 6, w: r.w, h: r.h - h - 6 },
    keys.map((key) => ({ key, caption: v.tr(`ph_${key}`) })),
  );
}
