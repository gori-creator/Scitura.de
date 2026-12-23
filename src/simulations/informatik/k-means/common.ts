/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe und
 * die Zeichen der Gruppen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
export type Lang = 'de' | 'en';

/** Farbschema (`ctx.theme`). */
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

export function text(
  v: View,
  s: string,
  x: number,
  y: number,
  o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {},
): void {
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

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(' ')) {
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
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = v.compact ? 13 : 14;
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.38) + 12;
}
const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const h = bannerHeight(v, m, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: v.compact ? 13 : 14, weight: 600 });
  return h;
}

export function title(v: View, s: string, w: number, right = ''): void {
  const rw = right ? measure(v, right, 12.5, 600) + 16 : 0;
  line(v, s, 8, 21, w - 16 - rw, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

/** Reiter bzw. Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = mainColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
  const lines = wrap(v, label, r.w - 8, 12.5, 600).slice(0, 2);
  lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
  v.hit(id, r, aria);
}

/* ---------------- Zeichen der Gruppen ---------------- */

const ORDER = [0, 3, 2, 4, 5, 1] as const;
export const groupColor = (v: Pick<View, 'th'>, i: number): string => v.th.series[ORDER[i % 6]!]!;

/** Umriss: Kreis, Quadrat, Dreieck, Raute, Kreuz, Stern – so sind Gruppen auch ohne Farbe erkennbar. */
export function shapePath(g: CanvasRenderingContext2D, shape: number, x: number, y: number, r: number): void {
  const poly = (pts: readonly [number, number][]) => pts.forEach(([a, b], i) => (i ? g.lineTo(x + a * r, y + b * r) : g.moveTo(x + a * r, y + b * r)));
  g.beginPath();
  switch (shape % 6) {
    case 0:
      g.arc(x, y, r, 0, Math.PI * 2);
      return;
    case 1:
      g.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
      return;
    case 2:
      poly([
        [0, -1.2],
        [1.1, 0.8],
        [-1.1, 0.8],
      ]);
      break;
    case 3:
      poly([
        [0, -1.3],
        [1.15, 0],
        [0, 1.3],
        [-1.15, 0],
      ]);
      break;
    case 4:
      poly([
        [-0.4, -1.15],
        [0.4, -1.15],
        [0.4, -0.4],
        [1.15, -0.4],
        [1.15, 0.4],
        [0.4, 0.4],
        [0.4, 1.15],
        [-0.4, 1.15],
        [-0.4, 0.4],
        [-1.15, 0.4],
        [-1.15, -0.4],
        [-0.4, -0.4],
      ]);
      break;
    default:
      poly(
        Array.from({ length: 10 }, (_, i): [number, number] => {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const q = i % 2 ? 0.62 : 1.4;
          return [Math.cos(a) * q, Math.sin(a) * q];
        }),
      );
  }
  g.closePath();
}

/** Punkt einer Gruppe; `group < 0` = noch ohne Gruppe (hohler Kreis). */
export function dot(v: View, group: number, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  shapePath(g, group < 0 ? 0 : group, x, y, r);
  g.fillStyle = group < 0 ? v.th.bg : groupColor(v, group);
  g.fill();
  g.strokeStyle = group < 0 ? v.th.muted : v.th.bg;
  g.lineWidth = group < 0 ? 1.8 : 1;
  g.stroke();
  g.restore();
}

/** Zentrum: großes hohles Zeichen mit Kreuz in der Mitte. */
export function centre(v: View, group: number, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  for (const [w, col] of [
    [6, v.th.bg],
    [2.6, groupColor(v, group)],
  ] as const) {
    shapePath(g, group, x, y, r);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - 4, y);
  g.lineTo(x + 4, y);
  g.moveTo(x, y - 4);
  g.lineTo(x, y + 4);
  g.stroke();
  g.restore();
}
