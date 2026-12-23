/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe,
 * Namensschilder und Meldungen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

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
  /** Bild aus `images` oder `null` (dann zeichnet die Kachel die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export type Who = 'alice' | 'bob' | 'eve' | 'mallory';
export const NAMES: Record<Who, string> = { alice: 'Alice', bob: 'Bob', eve: 'Eve', mallory: 'Mallory' };
/** Reihenfarbe je Person (zusätzlich immer mit Namen beschriftet). */
export const whoColor = (v: Pick<View, 'th'>, who: Who): string => v.th.series[{ alice: 0, bob: 2, eve: 1, mallory: 4 }[who]]!;

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const MIN_SIZE = 12;

export function setFont(v: View, size: number, weight = 400, mono = false): void {
  v.g.font = mono ? monoFont(size, weight >= 600 ? 700 : 400) : `${weight} ${size}px ${v.th.font}`;
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  v.g.save();
  setFont(v, Math.max(MIN_SIZE, size), weight, mono);
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

/** Einzeiliger Text; wird er breiter als `max`, schrumpft er bis 12 px. */
export function text(v: View, s: string, x: number, y: number, o: TextOptions & { max?: number } = {}): void {
  const g = v.g;
  let size = Math.max(MIN_SIZE, o.size ?? 13);
  if (o.max !== undefined) while (size > MIN_SIZE && measure(v, s, size, o.weight, o.mono) > o.max) size -= 0.5;
  g.save();
  setFont(v, size, o.weight, o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

/** Text an Wortgrenzen umbrechen (geschützte Leerzeichen bleiben zusammen). */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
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

/** Rechnungen nicht am Zeilenende trennen. */
export const glue = (s: string): string => s.replace(/ ([+=·→≠]) /g, '\u00a0$1\u00a0').replace(/ mod /g, '\u00a0mod\u00a0');

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number } = {}): number {
  const size = Math.max(MIN_SIZE, o.size ?? 13);
  const lines = wrap(v, glue(s), width, size, o.weight);
  const lh = Math.round(size * 1.4);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Fläche mit leichtem Rand (ohne Schatten). */
export function box(v: View, r: Rect, color: string, o: { alpha?: number; dash?: boolean; width?: number; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 8);
  g.fillStyle = withAlpha(color, o.alpha ?? (v.th.dark ? 0.16 : 0.08));
  g.fill();
  g.strokeStyle = withAlpha(color, 0.75);
  g.lineWidth = o.width ?? 1;
  if (o.dash) g.setLineDash([4, 3]);
  g.stroke();
  g.restore();
}

/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; accent?: string; size?: number } = {}): void {
  const accent = o.accent ?? v.th.series[0]!;
  box(v, r, o.active ? accent : v.th.text, { alpha: o.active ? (v.th.dark ? 0.3 : 0.14) : v.th.dark ? 0.06 : 0.035, width: o.active ? 2 : 1 });
  text(v, label, r.x + r.w / 2, r.y + r.h / 2, { size: o.size ?? 13, weight: 600, align: 'center', base: 'middle', max: r.w - 8 });
}

export type Tone = 'info' | 'ok' | 'no';

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = glue((tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + s);
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 22, size, 600);
  const h = Math.max(minH, lines.length * lh + 14);
  box(v, { x, y, w, h }, col, { alpha: v.th.dark ? 0.2 : 0.1 });
  lines.forEach((ln, i) => text(v, ln, x + 12, y + (h - lines.length * lh) / 2 + size + i * lh - 2, { size, weight: 600 }));
  return h;
}

/** Kleines Gerät als Zeichen für eine Person (Laptop oder Handy), keine Figur. */
function device(v: View, x: number, y: number, who: Who): void {
  const g = v.g;
  const col = whoColor(v, who);
  g.save();
  g.strokeStyle = col;
  g.fillStyle = withAlpha(col, v.th.dark ? 0.35 : 0.2);
  g.lineWidth = 1.8;
  g.lineJoin = 'round';
  if (who === 'bob') {
    roundRect(g, x - 5, y - 9, 10, 18, 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(x - 1.5, y + 6);
    g.lineTo(x + 1.5, y + 6);
    g.stroke();
  } else {
    roundRect(g, x - 8, y - 8, 16, 11, 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(x - 11, y + 7);
    g.lineTo(x + 11, y + 7);
    g.lineTo(x + 8, y + 3);
    g.lineTo(x - 8, y + 3);
    g.closePath();
    g.stroke();
  }
  g.restore();
}

/** Namensschild mit Gerät, zentriert in `r`. */
export function nameTag(v: View, r: Rect, who: Who, label: string = NAMES[who]): void {
  const col = whoColor(v, who);
  box(v, r, col, { alpha: v.th.dark ? 0.22 : 0.12 });
  const size = 14;
  const w = measure(v, label, size, 700);
  const withIcon = w + 34 <= r.w;
  const cx = r.x + r.w / 2 + (withIcon ? 12 : 0);
  if (withIcon) device(v, cx - w / 2 - 16, r.y + r.h / 2, who);
  text(v, label, cx, r.y + r.h / 2 + 1, { size, weight: 700, align: 'center', base: 'middle', max: r.w - 6 });
}

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: color ?? v.th.muted });
}
