/**
 * Gemeinsame Zeichenhilfen: Text, Absätze, Meldung, Knöpfe, Tabellen, Aufteilung der Bühne.
 * Farben kommen nur aus dem Farbschema (`th`).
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
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/* ---------------- Zahlen ---------------- */

/** Zahl mit drei gültigen Ziffern. */
export const num = (t: Pick<Tv, 'fmt'>, x: number, digits = 3): string => {
  if (Math.abs(x) < 1e-12) return '0';
  const s = t.fmt.sig(x, digits);
  return s.startsWith('-') ? MINUS + s.slice(1) : s;
};

/** Zahl mit Einheit, drei gültige Ziffern; verdeckt: „?“. */
export const q = (t: Pick<Tv, 'fmt'>, x: number, unit: string, veiled = false, digits = 3): string => `${veiled ? '?' : num(t, x, digits)}\u00A0${unit}`;

/** Zahl mit passender Vorsilbe (z. B. 0,000347 W → 347 µW bleibt lesbar). */
export function scaled(t: Pick<Tv, 'fmt'>, x: number, unit: string, veiled = false): string {
  if (veiled) return `?\u00A0${unit}`;
  const a = Math.abs(x);
  const [f, p] = a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'k'] : a >= 1 || a === 0 ? [1, ''] : a >= 1e-3 ? [1e-3, 'm'] : [1e-6, 'µ'];
  return `${num(t, x / f)}\u00A0${p}${unit}`;
}

/* ---------------- Text ---------------- */

export function text(
  v: View,
  s: string,
  x: number,
  y: number,
  o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {},
): void {
  const g = v.g;
  g.save();
  // Formelzeichen mit Index („U_eff“) bekommen einen echten Tiefsteller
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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.36);
  const ax = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((ln, i) => text(v, ln, ax, y + size + i * lh - 1, { size, color: o.color, weight: o.weight, align: o.align }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft und dann gekürzt wird. */
export function line(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

/* ---------------- Farben ---------------- */

export const qColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const iColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const elColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const magColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const heatColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;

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

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 12.5 : 13.5;
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.36) + 12;
}

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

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
  const rowH = Math.max(17, Math.min(25, (r.h - 8) / Math.max(1, rows.length)));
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
  /** Szene (Gegenstände, Schaltbild). */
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
 * `head` = Höhe einer Knopfzeile unter dem Titel.
 */
export function layout(v: View, r: Rect, head = 0, share: { a?: number; b?: number; t?: number; wide?: number; cap?: number } = {}): Layout {
  const top = 30 + head;
  const x = r.x + 8;
  const w = r.w - 16;
  if (v.compact) {
    const free = r.h - top;
    const ah = Math.round(free * (share.a ?? 0.24));
    const bh = Math.round(free * (share.b ?? 0.29));
    const th = Math.min(share.cap ?? 130, Math.round(free * (share.t ?? 0.18)));
    const a: Rect = { x, y: top, w, h: ah };
    const b: Rect = { x, y: a.y + ah + 4, w, h: bh };
    const t: Rect = { x, y: b.y + bh + 4, w, h: th };
    return { a, b, t, foot: { x, y: t.y + th + 6, w, h: r.h - (t.y + th + 6) - 4 } };
  }
  const bodyH = Math.round((r.h - top) * 0.64);
  const aw = Math.round(w * 0.43);
  const ah = Math.round(bodyH * (share.wide ?? 0.62));
  const a: Rect = { x, y: top, w: aw, h: ah };
  const t: Rect = { x, y: top + ah + 6, w: aw, h: bodyH - ah - 6 };
  const b: Rect = { x: x + aw + 12, y: top, w: w - aw - 12, h: bodyH };
  return { a, b, t, foot: { x, y: top + bodyH + 8, w, h: r.h - (top + bodyH + 8) - 4 } };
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
