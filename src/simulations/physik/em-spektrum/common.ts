/**
 * Gemeinsame Zeichenhilfen: Text, Flächen, Meldung, Knöpfe, Tabellen, Pfeile und
 * Aufteilung der Bühne. Farben kommen nur aus dem Farbschema (`th`).
 */
import { MINUS, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  dpr: number;
  /** Ergebnisse verdeckt (geteilter Link mit `_hide=1`). */
  hidden: boolean;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export const say = (v: Pick<View, 'lang'>, de: string, en: string): string => (v.lang === 'de' ? de : en);

/* ---------------- Zahlen ---------------- */

/** Zahl mit höchstens `d` Nachkommastellen. */
export const nf = (v: Pick<View, 'fmt'>, x: number, d = 0): string => v.fmt.num(x, d).replace('-', MINUS);
/** Zahl mit genau `d` Nachkommastellen (für Tabellenspalten). */
export const fx = (v: Pick<View, 'fmt'>, x: number, d: number): string => v.fmt.fixed(x, d).replace('-', MINUS);
/** Zahl und Einheit mit geschütztem Leerzeichen; verdeckt: „?“. */
export const unit = (v: View, x: number, u: string, d = 0): string => `${v.hidden ? '?' : nf(v, x, d)}\u00a0${u}`;

/** Druck in Pa mit passender Einheit (Pa, kPa, bar). */
export function pressureText(v: View, pa: number): string {
  if (v.hidden) return '?';
  if (pa >= 1e5) return `${fx(v, pa / 1e5, 2)}\u00a0bar`;
  if (pa >= 1000) return `${fx(v, pa / 1000, 1)}\u00a0kPa`;
  return `${fx(v, pa, 0)}\u00a0Pa`;
}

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

/** Zahl und Einheit sowie „3 · 10⁸“ und „149,6 Mio. km“ mit geschützten Leerzeichen verbinden. */
export const glue = (s: string): string =>
  s
    .replace(/(\d) (?=(?:m|s|cm|mm|nm|pm|µm|km|Hz|kHz|MHz|GHz|eV|keV|MeV|µeV|µs|ms|min|Mio|million|MW|W|h)(?![\p{L}]))/gu, '$1\u00a0')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/ · /g, '\u00a0·\u00a0')
    .replace(/(Mio\.|million) km/g, '$1\u00a0km');

/** Text an Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of glue(s).split(' ')) {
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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.36);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { ...o, size }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextStyle = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

/** Beschriftung auf einer kleinen Karte, waagerecht in [minX, maxX] gehalten. */
export function tag(v: View, s: string, x: number, y: number, minX: number, maxX: number, color = v.th.text): void {
  const w = Math.min(maxX - minX, measure(v, s, 12.5, 700) + 14);
  const left = Math.max(minX, Math.min(maxX - w, x - w / 2));
  const g = v.g;
  g.save();
  roundRect(g, left, y - 11, w, 22, 7);
  g.fillStyle = withAlpha(v.th.bg, 0.9);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, s, left + w / 2, y + 0.5, { size: 12.5, weight: 700, color, align: 'center', base: 'middle' });
}

/* ---------------- Linien und Pfeile ---------------- */

export function segment(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

export function arrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width = 3): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = Math.min(11, len * 0.6);
  segment(v, x0, y0, x1 - head * 0.6 * Math.cos(a), y1 - head * 0.6 * Math.sin(a), color, width);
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

export function dot(v: View, x: number, y: number, color: string, r = 5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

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

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 12.5 : 13.5;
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
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: v.compact ? 12.5 : 13.5, weight: 600 });
  return h;
}

export interface Chip {
  id: string;
  label: string;
  active?: boolean;
}

/** Knöpfe in gleich breiten Spalten (eine Zeile); gibt die belegte Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly Chip[], h = 32): number {
  const cw = (w - (list.length - 1) * 6) / list.length;
  list.forEach((c, i) => {
    const r: Rect = { x: x + i * (cw + 6), y, w: cw, h };
    const col = v.th.series[0]!;
    box(v, r, c.active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
    // Weiche Trennstelle: nur trennen, wenn das Wort nicht in den Knopf passt
    const whole = c.label.replace('\u00ad', '');
    const parts = c.label.split('\u00ad');
    const lines = parts.length > 1 && measure(v, whole, 12, 600) > r.w - 4 ? [`${parts[0]}-`, parts[1]!] : wrap(v, whole, r.w - 6, 12, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 13, { size: 12, weight: 600, align: 'center', base: 'middle' }));
    v.hit(c.id, r, whole);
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
  const size = v.compact ? 12.5 : 13;
  rows.forEach((row, i) => {
    const y = r.y + 4 + i * rowH + rowH / 2 + 4.5;
    let x = r.x + 9;
    if (row.color) {
      v.g.fillStyle = row.color;
      v.g.fillRect(x, y - 9, 8, 8);
      x += 14;
    }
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
  /** Szene (Gegenstände). */
  a: Rect;
  /** Diagramm. */
  b: Rect;
  /** Werte. */
  t: Rect;
  /** Meldung und Fotos darunter. */
  foot: Rect;
}

/**
 * Am Schreibtisch: Szene und Werte links, Diagramm rechts. Am Handy untereinander.
 * `head` = Höhe einer Knopfzeile ganz oben.
 */
export function layout(v: View, r: Rect, head = 0, share: { a?: number; b?: number; t?: number; wide?: number; body?: number } = {}): Layout {
  const top = 6 + head;
  const x = r.x + 8;
  const w = r.w - 16;
  if (v.compact) {
    const free = r.h - top;
    const ah = Math.round(free * (share.a ?? 0.28));
    const bh = Math.round(free * (share.b ?? 0.26));
    const th = Math.round(free * (share.t ?? 0.18));
    const a: Rect = { x, y: top, w, h: ah };
    const b: Rect = { x, y: a.y + ah + 4, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 4, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 5, w, h: r.h - (t.y + th + 5) - 4 } };
  }
  const bodyH = Math.round((r.h - top) * (share.body ?? 0.68));
  const aw = Math.round(w * 0.52);
  const ah = Math.round(bodyH * (share.wide ?? 0.64));
  const a: Rect = { x, y: top, w: aw, h: ah };
  const t: Rect = { x, y: top + ah + 6, w: aw, h: bodyH - ah - 6 };
  const b: Rect = { x: x + aw + 12, y: top, w: w - aw - 12, h: bodyH };
  return { a, b, t, foot: { x, y: top + bodyH + 8, w, h: r.h - (top + bodyH + 8) - 4 } };
}

/** Fehlvorstellung sichtbar widerlegen: falsche Aussage und Berichtigung. */
export function mythMessage(v: Pick<View, 'lang'>, wrong: readonly [string, string], right: readonly [string, string]): Message {
  const i = v.lang === 'de' ? 0 : 1;
  return { tone: 'no', text: `${wrong[i]} ${say(v, 'Stimmt nicht:', 'Not true:')} ${right[i]}` };
}

export const loc = (v: Pick<View, 'lang'>, x: readonly [string, string]): string => x[v.lang === 'de' ? 0 : 1];
