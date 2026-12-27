/** Zeichenhilfen aller Ansichten (Farben nur aus dem Farbschema). */
import { drawCard, mixColor, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Theme = SimContext<unknown>['theme'];
export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Tippfläche anmelden (auch für die Tastatur). */
  hit: (id: string, r: Rect, label: string, disabled?: boolean) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Ergebnisse verdeckt (Aufgabenlink). */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  hovered: string | null;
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

/** Text auf der Grundlinie y; wird bei Platzmangel bis 10,5 px verkleinert. */
export function label(v: View, s: string, x: number, y: number, maxW: number, o: TextOpts = {}): number {
  let size = o.size ?? 13;
  const weight = o.weight ?? 400;
  while (size > 10.5 && measure(v, s, size, weight) > maxW) size -= 0.5;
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
  const glued = s.replace(/ ([=≈·×÷:+−]) /g, '\u00a0$1\u00a0').replace(/(\d) (%)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2').replace(/(Tür|door) (\d)/g, '$1\u00a0$2');
  const lines: string[] = [];
  let line = '';
  for (const word of glued.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Absatz ab Oberkante y; gibt die belegte Höhe zurück. */
export function para(v: View, s: string, x: number, y: number, width: number, o: TextOpts & { maxLines?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size -= 0.5;
    lines = wrap(v, s, width, size, o.weight);
  }
  const lh = Math.round(size * 1.38);
  const tx = o.align === 'center' ? x + width / 2 : x;
  lines.forEach((l, i) => label(v, l, tx, y + i * lh + size, width, { ...o, size }));
  return lines.length * lh;
}

/** Karte mit Überschrift; gibt die freie Innenfläche zurück. */
export function card(v: View, r: Rect, title?: string, accent = v.th.series[0]!): Rect {
  drawCard(v.g, r, v.th, accent);
  if (!title) return { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  label(v, title, r.x + 12, r.y + 22, r.w - 24, { size: v.compact ? 14 : 15, weight: 700 });
  return { x: r.x + 10, y: r.y + 32, w: r.w - 20, h: r.h - 40 };
}

/** Ton einer Farbe: positiv heller (zu Weiß), negativ dunkler (zu Schwarz). */
export const tone = (color: string, amount: number, alpha = 1): string => mixColor(color, amount >= 0 ? 'rgb(255,255,255)' : 'rgb(0,0,0)', Math.abs(amount), alpha);

export function chip(v: View, r: Rect, text: string, color: string, o: { active?: boolean; id?: string; aria?: string } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, o.active ? 0.26 : 0.08);
  g.fill();
  g.strokeStyle = o.active ? color : withAlpha(color, 0.55);
  g.lineWidth = o.active ? 2.5 : 1.2;
  g.stroke();
  g.restore();
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 4.5, r.w - 8, { size: 13, weight: o.active ? 700 : 500, align: 'center' });
  if (o.id) v.hit(o.id, r, o.aria ?? text);
}

/** Häkchen oder Kreuz als gezeichnetes Zeichen (nicht nur Farbe). */
export function mark(v: View, x: number, y: number, size: number, win: boolean): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, size, 0, Math.PI * 2);
  g.fillStyle = win ? v.th.series[2]! : v.th.series[1]!;
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = Math.max(1.8, size * 0.24);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  const k = size * 0.45;
  if (win) {
    g.moveTo(x - k, y);
    g.lineTo(x - k * 0.25, y + k * 0.75);
    g.lineTo(x + k, y - k * 0.7);
  } else {
    g.moveTo(x - k * 0.8, y - k * 0.8);
    g.lineTo(x + k * 0.8, y + k * 0.8);
    g.moveTo(x + k * 0.8, y - k * 0.8);
    g.lineTo(x - k * 0.8, y + k * 0.8);
  }
  g.stroke();
  g.restore();
}

export const fracText = (f: { num: number; den: number }): string => (f.num === 0 ? '0' : f.num === f.den ? '1' : `${f.num}/${f.den}`);
