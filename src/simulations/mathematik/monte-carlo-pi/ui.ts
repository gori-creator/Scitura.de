/** Zeichenhilfen der Ansichten (Farben nur aus dem Farbschema). */
import { drawCard, mixColor, roundRect, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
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

/** Text auf der Grundlinie y; wird bei Platzmangel bis 11 px verkleinert. */
export function label(v: View, s: string, x: number, y: number, maxW: number, o: TextOpts = {}): number {
  let size = o.size ?? 13;
  const weight = o.weight ?? 400;
  while (size > 11 && measure(v, s, size, weight) > maxW) size -= 0.5;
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

/** Zeichen, um die eine Rechnung nicht umbrechen darf. */
export const glue = (s: string): string => s.replace(/ ([=≈·×÷:±−+]) /g, '\u00a0$1\u00a0').replace(/(\d) (%|m²|cm²|m|cm)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2');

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
  if (!title) return { x: r.x + 10, y: r.y + 10, w: Math.max(0, r.w - 20), h: Math.max(0, r.h - 20) };
  label(v, title, r.x + 12, r.y + 22, r.w - 24, { size: v.compact ? 14 : 15, weight: 700 });
  return { x: r.x + 10, y: r.y + 32, w: Math.max(0, r.w - 20), h: Math.max(0, r.h - 40) };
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

/** Gefüllte Plakette mit Schrift in `textOn`; gibt die Breite zurück. */
export function badge(v: View, s: string, cx: number, cy: number, fill: string, size = 13, maxW = 400): number {
  const w = Math.min(maxW, measure(v, s, size, 700) + 18);
  const g = v.g;
  g.save();
  roundRect(g, cx - w / 2, cy - size * 0.95, w, size * 1.9, size * 0.95);
  g.fillStyle = fill;
  g.fill();
  g.restore();
  label(v, s, cx, cy + size * 0.36, w - 8, { size, weight: 700, align: 'center', color: textOn(fill, v.th) });
  return w;
}

/** Kleiner Punkt: Treffer rund, sonst quadratisch (nicht nur über die Farbe unterscheidbar). */
export function marker(g: CanvasRenderingContext2D, x: number, y: number, r: number, round: boolean): void {
  const rr = Math.max(0, r);
  if (round) {
    g.moveTo(x + rr, y);
    g.arc(x, y, rr, 0, Math.PI * 2);
  } else g.rect(x - rr * 0.9, y - rr * 0.9, rr * 1.8, rr * 1.8);
}

/**
 * Ergebnisblock: Formel klein, Rechnung mittel, Ergebnis groß. Passt sich der Höhe an.
 * Leere Zeilen werden ausgelassen.
 */
export function calcCard(v: View, r: Rect, lines: { title: string; calc: string; result: string }, accent = v.th.series[0]!): void {
  drawCard(v.g, r, v.th, accent);
  const cx = r.x + r.w / 2;
  const max = Math.max(0, r.w - 20);
  const k = Math.min(1, r.h / 108);
  label(v, lines.title, cx, r.y + 24 * k, max, { size: 13.5, weight: 600, color: v.th.muted, align: 'center' });
  label(v, lines.calc, cx, r.y + 53 * k, max, { size: 19 * Math.max(0.8, k), weight: 650, align: 'center' });
  label(v, lines.result, cx, r.y + 92 * k, max, { size: 30 * Math.max(0.7, k), weight: 800, align: 'center', color: accent });
}
