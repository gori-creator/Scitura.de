/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe,
 * Schloss und Schlüssel, Tabellen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];
export type Tone = 'info' | 'ok' | 'bad';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null`. */
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const fontOf = (v: View, size: number, weight: number | string, mono: boolean): string => (mono ? monoFont(size, weight === 700 || weight === 'bold' ? 700 : 400) : `${weight} ${size}px ${v.th.font}`);

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, o.size ?? 13), o.weight ?? 400, !!o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, size), weight, mono);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text kleiner setzen, bis er in die Breite passt (mindestens 12 px). */
export function fitted(v: View, s: string, x: number, y: number, maxW: number, o: TextOptions = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight, o.mono) > maxW) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400, mono = false): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight, mono) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/** Rechenzeichen nicht am Zeilenende trennen. */
export const glue = (t: string): string => t.replace(/ ([+−=·≡→]) /g, '\u00a0$1\u00a0').replace(/ mod /g, '\u00a0mod\u00a0');

export interface ParaOptions {
  size?: number;
  color?: string;
  weight?: number | string;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: ParaOptions = {}): number {
  const size = o.size ?? 13;
  const lines = wrap(v, glue(s), width, size, o.weight);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function paragraphHeight(v: View, s: string, width: number, size = 13, weight: number | string = 400): number {
  return wrap(v, glue(s), width, size, weight).length * Math.round(size * 1.38);
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; radius?: number; dash?: number[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  if (o.dash) g.setLineDash(o.dash);
  g.stroke();
  g.restore();
}

/** Antippbarer Knopf auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, o: { active?: boolean; accent?: string; size?: number; mono?: boolean } = {}): void {
  const accent = o.accent ?? v.th.series[0]!;
  box(v, r, { fill: o.active ? withAlpha(accent, v.th.dark ? 0.3 : 0.16) : undefined, stroke: o.active ? accent : undefined, width: o.active ? 2.5 : 1 });
  fitted(v, label, r.x + r.w / 2, r.y + r.h / 2, r.w - 6, { size: o.size ?? 13, weight: 700, align: 'center', base: 'middle', mono: o.mono });
}

/** Meldung in einem farbigen Kasten, mit Zeichen davor (nicht nur Farbe). Gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone): number {
  const size = v.compact ? 13 : 13.5;
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'bad' ? v.th.series[1]! : v.th.series[0]!;
  const h = paragraphHeight(v, s, w - 46, size, 600) + 18;
  box(v, { x, y, w, h }, { fill: withAlpha(col, v.th.dark ? 0.2 : 0.11), stroke: col, width: 1.5 });
  text(v, tone === 'ok' ? '✓' : tone === 'bad' ? '✗' : 'i', x + 18, y + 18, { size: 16, weight: 700, color: col, align: 'center', base: 'middle' });
  paragraph(v, s, x + 34, y + 8, w - 46, { size, weight: 600 });
  return h;
}

/** Überschrift einer Ansicht mit Schrittzähler rechts. */
export function title(v: View, s: string, x: number, w: number, right = ''): number {
  const size = v.compact ? 15 : 17;
  const rw = right ? measure(v, right, 12.5, 600) + 10 : 0;
  fitted(v, s, x, 22, w - rw, { size, weight: 700 });
  if (right) text(v, right, x + w, 22, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  return 34;
}

/** Vorhängeschloss; `open` = offen. */
export function drawLock(v: View, cx: number, cy: number, s: number, color: string, open: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, s / 9);
  g.lineCap = 'round';
  const top = cy - s * 0.12;
  g.beginPath();
  g.moveTo(cx - s * 0.22, top);
  g.lineTo(cx - s * 0.22, cy - s * 0.3);
  g.arc(cx, cy - s * 0.3, s * 0.22, Math.PI, 0);
  g.lineTo(cx + s * 0.22, open ? cy - s * 0.3 : top);
  g.stroke();
  roundRect(g, cx - s * 0.36, top, s * 0.72, s * 0.52, s * 0.1);
  g.fillStyle = withAlpha(color, 0.35);
  g.fill();
  g.stroke();
  g.restore();
}

export interface Column {
  title: string;
  share: number;
  align?: 'left' | 'center';
}

export interface Cell {
  s: string;
  color?: string;
  weight?: number;
  mono?: boolean;
  /** Hintergrund hinter der Zelle. */
  fill?: string;
}

/** Tabelle mit Kopfzeile; gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, w: number, cols: Column[], rows: (Cell | string)[][], rowH = 22, head = 24): number {
  const total = cols.reduce((a, c) => a + c.share, 0);
  const widths = cols.map((c) => (w * c.share) / total);
  if (head) {
    box(v, { x, y, w, h: head }, { fill: withAlpha(v.th.text, v.th.dark ? 0.12 : 0.08), radius: 6 });
    let cx = x;
    cols.forEach((c, i) => {
      const left = c.align === 'left';
      fitted(v, c.title, left ? cx + 6 : cx + widths[i]! / 2, y + head / 2, widths[i]! - 8, { size: 12.5, weight: 700, align: left ? 'left' : 'center', base: 'middle' });
      cx += widths[i]!;
    });
  }
  let ry = y + head;
  rows.forEach((row) => {
    let tx = x;
    row.forEach((cell, i) => {
      const c: Cell = typeof cell === 'string' ? { s: cell } : cell;
      const left = cols[i]!.align === 'left';
      if (c.fill) box(v, { x: tx + 1, y: ry + 1, w: widths[i]! - 2, h: rowH - 2 }, { fill: c.fill, stroke: withAlpha(v.th.text, 0.1), radius: 5 });
      fitted(v, c.s, left ? tx + 6 : tx + widths[i]! / 2, ry + rowH / 2, widths[i]! - (left ? 10 : 4), { size: 13, mono: c.mono, weight: c.weight ?? 400, color: c.color, align: left ? 'left' : 'center', base: 'middle' });
      tx += widths[i]!;
    });
    v.g.fillStyle = withAlpha(v.th.text, 0.1);
    v.g.fillRect(x, ry + rowH - 1, w, 1);
    ry += rowH;
  });
  return ry - y;
}

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 13, weight: 700, color: color ?? v.th.muted });
}

/** Farben der Beteiligten (immer auch mit Namen beschriftet). */
export type Who = 'alice' | 'bob' | 'eve' | 'browser' | 'server';
export const whoColor = (v: Pick<View, 'th'>, who: Who): string => v.th.series[{ alice: 4, bob: 0, eve: 1, browser: 4, server: 0 }[who]]!;
