/**
 * Gemeinsame Zeichenhilfen: Text, Absätze, Meldung, Knöpfe, Tabelle, Pfeile und
 * die Aufteilung der Bühne. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, keepTogether, measureSubText, MINUS, roundRect, subText, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
  /** Aufgabenmodus: Ergebnisse nicht zeigen. */
  veiled: boolean;
  dpr: number;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

/** Zahl mit höchstens `d` Nachkommastellen, echtes Minus. */
export const num = (v: Pick<View, 'fmt'>, x: number, d = 2): string => v.fmt.num(Math.abs(x) < 0.5 * 10 ** -d ? 0 : x, d).replace('-', MINUS);
/** Zahl mit Einheit und geschütztem Leerzeichen; verdeckt: „?“. */
export const q = (v: Pick<View, 'fmt' | 'veiled'>, x: number, unit: string, d = 2): string => `${v.veiled ? '?' : num(v, x, d)}\u00A0${unit}`;

export interface TextStyle {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export function text(v: View, s: string, x: number, y: number, o: TextStyle = {}): void {
  const g = v.g;
  const size = Math.max(12, o.size ?? 13);
  g.save();
  // Formelzeichen mit Index („F_N“) bekommen einen echten Tiefsteller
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
  const px = Math.max(12, size);
  g.font = `${weight} ${px}px ${v.th.font}`;
  const w = s.includes('_') ? measureSubText(g, s, { size: px, family: v.th.font, weight, color: v.th.text }) : g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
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
const bannerSize = (v: View): number => (v.compact ? 12.5 : 13.5);

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = bannerSize(v);
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.36) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, message: Message): number {
  // Im Aufgabenmodus darf die Meldung die Antwort nicht verraten
  const m: Message = v.veiled ? { tone: 'info', text: v.tr('mTask') } : message;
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
    const lines = wrap(v, c.label, r.w - 6, 12, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 13, { size: 12, weight: 600, align: 'center', base: 'middle' }));
    v.hit(c.id, r, c.label);
  });
  return h;
}

export interface Row {
  label: string;
  value: string;
  color?: string;
  strong?: boolean;
}

/** Tabelle Größe/Wert; Zeilenhöhe passt sich dem Platz an, notfalls zweispaltig. */
export function values(v: View, r: Rect, rows: readonly Row[]): number {
  const two = rows.length * 18 + 8 > r.h && rows.every((row) => measure(v, row.label, 12, 700) + measure(v, row.value, 12, 700) + 30 <= r.w / 2);
  const perCol = two ? Math.ceil(rows.length / 2) : rows.length;
  const rowH = Math.max(15, Math.min(28, (r.h - 8) / Math.max(1, perCol)));
  const h = Math.min(r.h, rowH * perCol + 8);
  box(v, { x: r.x, y: r.y, w: r.w, h });
  const cw = two ? r.w / 2 : r.w;
  rows.forEach((row, i) => {
    const col = two ? Math.floor(i / perCol) : 0;
    const k = two ? i % perCol : i;
    const y = r.y + 4 + k * rowH + rowH / 2 + 4.5;
    const left = r.x + col * cw;
    let x = left + 8;
    if (row.color) {
      v.g.save();
      v.g.fillStyle = row.color;
      v.g.fillRect(x, y - 9, 8, 8);
      v.g.restore();
      x += 13;
    }
    const size = v.compact || two ? 12 : 13;
    const vw = measure(v, row.value, size, 700);
    line(v, row.label, x, y, left + cw - 8 - x - vw - 6, { size, color: row.strong ? v.th.text : v.th.muted, weight: row.strong ? 700 : 400 });
    text(v, row.value, left + cw - 8, y, { size, weight: 700, align: 'right' });
  });
  return h;
}

/** Kraftpfeil von (x|y) um (dx|dy); ohne Beschriftung. */
export function arrow(v: View, x: number, y: number, dx: number, dy: number, color: string, width = 4): void {
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const g = v.g;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(13, len * 0.6);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + dx - ux * head * 0.8, y + dy - uy * head * 0.8);
  g.stroke();
  g.beginPath();
  g.moveTo(x + dx, y + dy);
  g.lineTo(x + dx - ux * head - uy * head * 0.55, y + dy - uy * head + ux * head * 0.55);
  g.lineTo(x + dx - ux * head + uy * head * 0.55, y + dy - uy * head - ux * head * 0.55);
  g.closePath();
  g.fill();
  g.restore();
}

/** Schild mit Text, das innerhalb von `r` bleibt. */
export function tag(v: View, r: Rect, s: string, x: number, y: number, color: string): void {
  const w = Math.min(r.w - 4, measure(v, s, 12, 700) + 14);
  const cx = Math.max(r.x + 2 + w / 2, Math.min(r.x + r.w - 2 - w / 2, x));
  const cy = Math.max(r.y + 11, Math.min(r.y + r.h - 11, y));
  drawCard(v.g, { x: cx - w / 2, y: cy - 10, w, h: 20 }, v.th);
  text(v, s, cx, cy + 0.5, { size: 12, weight: 700, color, align: 'center', base: 'middle' });
}

/** Fahrbahn mit Schraffur, die mit der Kamera wandert. */
export function ground(v: View, r: Rect, y: number, shift = 0): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(r.x + 4, y);
  g.lineTo(r.x + r.w - 4, y);
  g.stroke();
  g.strokeStyle = withAlpha(v.th.muted, 0.5);
  g.lineWidth = 1.2;
  const step = 24;
  const off = ((shift % step) + step) % step;
  for (let x = r.x + 14 - off; x < r.x + r.w - 6; x += step) {
    if (x < r.x + 12) continue;
    g.beginPath();
    g.moveTo(x, y + 2);
    g.lineTo(x - 7, y + 9);
    g.stroke();
  }
  g.restore();
}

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
 * `head` = Höhe der Knopfzeile über der Szene.
 */
export function layout(v: View, r: Rect, head = 0, share: { a?: number; b?: number; t?: number; wide?: number; body?: number; aw?: number } = {}): Layout {
  const top = head + 8;
  const x = r.x + 8;
  const w = r.w - 16;
  if (v.compact) {
    const free = r.h - top;
    const ah = Math.round(free * (share.a ?? 0.25));
    const bh = Math.round(free * (share.b ?? 0.26));
    const th = Math.round(free * (share.t ?? 0.17));
    const a: Rect = { x, y: top, w, h: ah };
    const b: Rect = { x, y: a.y + ah + 4, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 4, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 6, w, h: r.h - (t.y + th + 6) - 4 } };
  }
  const bodyH = Math.round((r.h - top) * (share.body ?? 0.68));
  const aw = Math.round(w * (share.aw ?? 0.52));
  const ah = Math.round(bodyH * (share.wide ?? 0.62));
  const a: Rect = { x, y: top, w: aw, h: ah };
  const t: Rect = { x, y: top + ah + 6, w: aw, h: bodyH - ah - 6 };
  const b: Rect = { x: x + aw + 12, y: top, w: w - aw - 12, h: bodyH };
  return { a, b, t, foot: { x, y: top + bodyH + 8, w, h: r.h - (top + bodyH + 8) - 4 } };
}
