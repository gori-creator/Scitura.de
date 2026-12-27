/**
 * Gemeinsame Zeichenhilfen: Zahlen, Text, Absätze, Meldung, Knöpfe, Tabellen und die
 * Aufteilung der Bühne. Farben kommen nur aus dem Farbschema (`th`).
 */
import { keepTogether, measureSubText, MINUS, roundRect, subText, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/* ---------------- Zahlen ---------------- */

const minus = (s: string): string => (s.startsWith('-') ? MINUS + s.slice(1) : s);

/** Zahl mit drei gültigen Ziffern. */
export const num = (t: Pick<Tv, 'fmt'>, x: number, digits = 3): string => {
  if (Math.abs(x) < 1e-12) return '0';
  return minus(t.fmt.sig(x, digits));
};

/** Zahl mit fester Zahl von Nachkommastellen (für Bilanzen, die aufgehen müssen). */
export const fixed = (t: Pick<Tv, 'fmt'>, x: number, decimals: number): string => minus(t.fmt.fixed(Math.abs(x) < 1e-12 ? 0 : x, decimals));

/** Zahl mit Einheit, drei gültige Ziffern; verdeckt: „?“. */
export const q = (t: Pick<Tv, 'fmt'>, x: number, unit: string, veiled = false): string => `${veiled ? '?' : num(t, x)}\u00A0${unit}`;

/* ---------------- Text ---------------- */

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
  const g = v.g;
  g.save();
  // Formelzeichen mit Index („J_S“) bekommen einen echten Tiefsteller
  if (s.includes('_')) {
    subText(g, s, x, y, { size: Math.max(12, o.size ?? 13), family: v.th.font, weight: o.weight ?? 400, color: o.color ?? v.th.text, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
    g.restore();
    return;
  }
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
  const w = s.includes('_') ? measureSubText(g, s, { size: Math.max(12, size), family: v.th.font, weight, color: v.th.text }) : g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const word of keepTogether(s).split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(v, next, size, weight) > width) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  lines.push(cur);
  return lines;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.36);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { size, color: o.color, weight: o.weight, align: o.align }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

/* ---------------- Farben ---------------- */

/** Farbe der geradlinigen Bewegung bzw. des ersten Körpers. */
export const linColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
/** Farbe der Drehung bzw. des zweiten Körpers. */
export const rotColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const heatColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const forceColor = (v: Pick<View, 'th'>): string => v.th.series[4]!;

/* ---------------- Flächen ---------------- */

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

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
const bannerSize = (v: View): number => (v.compact ? 12.5 : 13.5);

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = bannerSize(v);
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.36) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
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

export function title(v: View, s: string, w: number): void {
  line(v, s, 8, 21, w - 16, { size: v.compact ? 14 : 16, weight: 700 });
}

export interface Chip {
  id: string;
  label: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten (eine Zeile); gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], h = 30): number {
  const cw = (w - (list.length - 1) * 6) / list.length;
  list.forEach((c, i) => {
    const r: Rect = { x: x + i * (cw + 6), y, w: cw, h };
    const col = v.th.series[0]!;
    box(v, r, c.active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
    const lines = wrap(v, c.label, r.w - 6, 12, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 13, { size: 12, weight: 600, align: 'center', base: 'middle' }));
    v.hit(c.id, r, c.label);
  });
  return h;
}

export interface Row {
  label: string;
  value: string;
  /** Zweiter Wert (Drehung neben geradlinig). */
  value2?: string;
  /** Farbfeld vor der Zeile. */
  color?: string;
  strong?: boolean;
}

/**
 * Tabelle Größe/Wert; Zeilenhöhe passt sich dem Platz an, bei sehr wenig Platz läuft
 * sie in zwei Spalten. Gibt die belegte Höhe zurück.
 */
export function values(v: View, r: Rect, rows: readonly Row[]): number {
  // Zwei Spalten nur, wenn jede Zeile samt Wert in die halbe Breite passt
  const two = rows.length * 17 + 8 > r.h && rows.every((row) => measure(v, row.label, 12, 700) + measure(v, row.value, 12, 700) + 34 <= r.w / 2);
  const perCol = two ? Math.ceil(rows.length / 2) : rows.length;
  const rowH = Math.max(15, Math.min(25, (r.h - 8) / Math.max(1, perCol)));
  const h = rowH * perCol + 8;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const cw = two ? r.w / 2 : r.w;
  rows.forEach((row, i) => {
    const col = two ? Math.floor(i / perCol) : 0;
    const k = two ? i % perCol : i;
    const y = r.y + 4 + k * rowH + rowH / 2 + 4.5;
    const left = r.x + col * cw;
    let x = left + 8;
    if (row.color) {
      const g = v.g;
      g.save();
      g.fillStyle = row.color;
      g.fillRect(x, y - 9, 8, 8);
      g.restore();
      x += 13;
    }
    const size = v.compact || two ? 12 : 13;
    const vw = measure(v, row.value, size, 700);
    line(v, row.label, x, y, left + cw - 8 - x - vw - 6, { size, color: row.strong ? v.th.text : v.th.muted, weight: row.strong ? 700 : 400 });
    text(v, row.value, left + cw - 8, y, { size, weight: 700, align: 'right' });
  });
  return h;
}

/** Dreispaltige Tabelle: Name links, zwei Werte rechts, mit Kopfzeile. */
export function pairTable(v: View, r: Rect, head: readonly [string, string, string], rows: readonly Row[]): number {
  const rowH = Math.max(16, Math.min(25, (r.h - 26) / Math.max(1, rows.length)));
  const h = rowH * rows.length + 26;
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const size = v.compact ? 12 : 13;
  const c2 = r.x + r.w - 8;
  const c1 = r.x + r.w * 0.68;
  text(v, head[0], r.x + 8, r.y + 16, { size: 12, color: v.th.muted });
  text(v, head[1], c1, r.y + 16, { size: 12, weight: 700, color: linColor(v), align: 'right' });
  text(v, head[2], c2, r.y + 16, { size: 12, weight: 700, color: rotColor(v), align: 'right' });
  rows.forEach((row, i) => {
    const y = r.y + 22 + i * rowH + rowH / 2 + 4.5;
    const lw = c1 - measure(v, row.value, size, 700) - 6 - r.x - 8;
    line(v, row.label, r.x + 8, y, lw, { size, color: v.th.muted });
    text(v, row.value, c1, y, { size, weight: 700, align: 'right' });
    text(v, row.value2 ?? '', c2, y, { size, weight: 700, align: 'right' });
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
    const g = v.g;
    g.save();
    g.strokeStyle = it.color;
    g.lineWidth = 3;
    g.setLineDash(it.dash ? [4, 3] : []);
    g.beginPath();
    g.moveTo(cx, cy + 8);
    g.lineTo(cx + 15, cy + 8);
    g.stroke();
    g.restore();
    text(v, it.label, cx + 20, cy + 12, { size: 12, color: v.th.muted });
    cx += iw;
  }
  return cy - y + 16;
}

/* ---------------- Aufteilung der Bühne ---------------- */

export interface Layout {
  /** Szene (Gegenstände). */
  a: Rect;
  /** Diagramm. */
  b: Rect;
  /** Werte. */
  t: Rect;
  /** Meldung und Fotos darunter. */
  foot: Rect;
}

export interface Shares {
  /** Anteile am Handy: Szene, Diagramm, Tabelle. */
  a?: number;
  b?: number;
  t?: number;
  /** Anteil der Szene an der linken Spalte (Schreibtisch). */
  wide?: number;
  /** Anteil des oberen Teils an der Höhe (Schreibtisch). */
  body?: number;
}

/**
 * Am Schreibtisch: Szene und Werte links, Diagramm rechts. Am Handy untereinander.
 * `head` = Höhe einer Knopfzeile unter dem Titel.
 */
export function layout(v: View, r: Rect, head = 0, share: Shares = {}): Layout {
  const top = 30 + head;
  const x = r.x + 8;
  const w = r.w - 16;
  if (v.compact) {
    const free = r.h - top;
    const ah = Math.round(free * (share.a ?? 0.23));
    const bh = Math.round(free * (share.b ?? 0.28));
    const th = Math.round(free * (share.t ?? 0.2));
    const a: Rect = { x, y: top, w, h: ah };
    const b: Rect = { x, y: a.y + ah + 4, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 4, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 6, w, h: r.h - (t.y + th + 6) - 4 } };
  }
  const bodyH = Math.round((r.h - top) * (share.body ?? 0.66));
  const aw = Math.round(w * 0.43);
  const ah = Math.round(bodyH * (share.wide ?? 0.56));
  const a: Rect = { x, y: top, w: aw, h: ah };
  const t: Rect = { x, y: top + ah + 6, w: aw, h: bodyH - ah - 6 };
  const b: Rect = { x: x + aw + 12, y: top, w: w - aw - 12, h: bodyH };
  return { a, b, t, foot: { x, y: top + bodyH + 8, w, h: r.h - (top + bodyH + 8) - 4 } };
}
