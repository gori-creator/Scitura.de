/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Karten, Reihung mit Zeigern,
 * Rollen-Legende, Tippflächen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import {
  arrayLayout,
  drawArray,
  monoFont,
  ROLE_STYLE,
  roleColor,
  roleLabel,
  type ArrayCell,
  type ArrayPointer,
  type ArrayStyle,
  type Role,
} from '../../../sim-core/info';

export { drawSortArray, hasDuplicates, mergePointers, MIN_VALUE_CELL, moveOffsets, tagLetter, type SortViewOptions } from '../../../sim-core/info';

export type Lang = 'de' | 'en';

/** Farbschema (`ctx.theme`). */
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden (Rechteck in Bühnenkoordinaten); mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bewegung reduzieren. */
  still: boolean;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Geladenes Foto oder null (dann Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export const L = (de: string, en: string) => ({ de, en });

export function font(v: View, size: number, weight: number | string = 400): string {
  return `${weight} ${size}px ${v.th.font}`;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  const size = Math.max(11, o.size ?? 13);
  g.font = o.mono ? monoFont(size, o.weight === 700 || o.weight === 'bold' ? 700 : o.weight === 600 ? 600 : 400) : font(v, size, o.weight ?? 400);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = mono ? monoFont(size, weight === 700 ? 700 : 400) : font(v, Math.max(11, size), weight);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(/[ \t]+/).filter(Boolean)) {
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

/**
 * Absatz mit Umbruch; gibt die belegte Höhe zurück. Bei `maxLines` wird erst
 * die Schrift (bis 11 px) verkleinert, dann gekürzt.
 */
export function paragraph(
  v: View,
  s: string,
  x: number,
  y: number,
  width: number,
  o: { size?: number; color?: string; weight?: number | string; maxLines?: number; lineHeight?: number } = {},
): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    lines = wrap(v, s, width, size, o.weight);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = o.lineHeight ?? Math.round(size * 1.4);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

/** Höhe, die `paragraph` für den Text braucht (ohne zu zeichnen). */
export function paragraphHeight(v: View, s: string, width: number, size = 13, maxLines?: number): number {
  const lines = wrap(v, s, width, size).length;
  return Math.min(lines, maxLines ?? lines) * Math.round(size * 1.4);
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Aufgeteilte Fläche: oben `h` Pixel abtrennen. */
export function splitTop(r: Rect, h: number, gap = 0): [Rect, Rect] {
  return [
    { x: r.x, y: r.y, w: r.w, h },
    { x: r.x, y: r.y + h + gap, w: r.w, h: Math.max(0, r.h - h - gap) },
  ];
}

/** Legende der Rollen in einer Zeile (Zeichen, Farbe, Wort). Gibt die Breite zurück. */
export function legendRow(v: View, roles: readonly Role[], x: number, y: number): number {
  const g = v.g;
  g.save();
  const size = 12;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  let cx = x;
  for (const role of roles) {
    const st = ROLE_STYLE[role];
    g.font = `700 ${size}px ${v.th.font}`;
    g.fillStyle = roleColor(v.th, role);
    g.fillText(st.mark, cx, y);
    cx += g.measureText(st.mark).width + 3;
    g.font = font(v, size);
    g.fillStyle = v.th.text;
    const label = roleLabel(role, v.lang);
    g.fillText(label, cx, y);
    cx += g.measureText(label).width + 12;
  }
  g.restore();
  return cx - x;
}

/** Breite der Legende (ohne zu zeichnen). */
export function legendWidth(v: View, roles: readonly Role[]): number {
  const g = v.g;
  g.save();
  g.font = font(v, 12);
  let w = 0;
  for (const role of roles) w += g.measureText(ROLE_STYLE[role].mark).width + 3 + g.measureText(roleLabel(role, v.lang)).width + 12;
  g.restore();
  return w;
}

/** Gestrichelter Kasten „bisher sortiert“ als Legendeneintrag. */
export function legendSorted(v: View, x: number, y: number): number {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.series[2]!, 0.9);
  g.lineWidth = 1.5;
  g.setLineDash([4, 3]);
  g.strokeRect(x, y - 6, 16, 12);
  g.restore();
  const label = v.tr('legSorted');
  text(v, label, x + 22, y, { size: 12, base: 'middle' });
  return 22 + measure(v, label, 12) + 12;
}

/** Zeile aus Beschriftung und Wert in Festschrift, z. B. für Variablen. */
export function drawVars(v: View, vars: readonly [string, string][], x: number, y: number, w: number): void {
  const size = 13;
  let cx = x;
  vars.forEach(([k, val]) => {
    const t = `${k} = ${val}`;
    const tw = measure(v, t, size, 700, true) + 16;
    if (cx + tw > x + w + 1) return;
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.06);
    roundRect(v.g, cx, y - 11, tw, 22, 6);
    v.g.fill();
    v.g.restore();
    text(v, t, cx + 8, y, { size, weight: 700, mono: true, base: 'middle' });
    cx += tw + 6;
  });
}

/** Antippbarer Knopf im Bild (mindestens 44 px hoch). Gibt true zurück, wenn der Platz reicht. */
export function drawChip(v: View, r: Rect, label: string, o: { active?: boolean; accent?: string } = {}): void {
  const g = v.g;
  const accent = o.accent ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.04);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, 0.2);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  text(v, label, r.x + r.w / 2, r.y + r.h / 2, { size: 13, weight: 600, align: 'center', base: 'middle' });
}

/** Schriftgröße für Code, damit die längste Zeile in die Breite passt (nie unter 11 px). */
export function codeFontSize(lines: readonly string[], w: number, wanted: number, numbers: boolean): number {
  const chars = Math.max(...lines.map((l) => l.length), 1);
  const fixed = 12 + wanted * 1.1 + (numbers ? 18 : 0) + 14;
  return Math.max(11, Math.min(wanted, (w - fixed) / (chars * 0.64)));
}

/** Höhe, die ein Code-Feld mit Titel für `lines` Zeilen bei Schrift `size` braucht. */
export function codePanelHeight(lineCount: number, size: number): number {
  return Math.ceil((lineCount + 1.4) * size * 1.45 + 18);
}

/** Einrückung von vier auf zwei Leerzeichen kürzen (schmale Bühne), damit die Zeilen ganz passen. */
export function narrowIndent(lines: readonly string[]): string[] {
  return lines.map((l) => {
    const lead = /^ */.exec(l)![0].length;
    return ' '.repeat(Math.round(lead / 2)) + l.slice(lead);
  });
}
