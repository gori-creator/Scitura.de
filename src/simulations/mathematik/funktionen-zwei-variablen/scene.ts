/** Gemeinsames aller Ansichten: Raumbild-Zugriff, Zahlen (auch verdeckt), Rahmen. */
import type { Formatter, Rect, View3D } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, titleRow, type Areas, type Lang, type Message, type View } from './common';
import { drawTiles, type ImageKey } from './tiles';

export interface Base {
  fmt: Formatter;
  say: (de: string, en: string) => string;
  veiled: boolean;
  lang: Lang;
}

export interface Stage {
  /** Raumbild an diese Stelle setzen; danach begin3d/drawSurface/end aufrufen. */
  view3: (r: Rect) => View3D;
}

/** Zahl für die Anzeige, ohne „−0“. */
export const nf = (b: Pick<Base, 'fmt'>, x: number, d = 2): string => b.fmt.num(Math.abs(x) < 0.5 * 10 ** -d ? 0 : x, d);
/** Wie `nf`, in Aufgabenlinks „?“. */
export const hv = (b: Base, x: number, d = 2): string => (b.veiled ? '?' : nf(b, x, d));
/** „=“ bei genauem Wert, sonst „≈“. */
export const eq = (x: number, d = 2): string => (Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7 ? '=' : '≈');
export const eqv = (b: Base, x: number, d = 2): string => (b.veiled ? '= ?' : `${eq(x, d)} ${nf(b, x, d)}`);
/** Dezimalzahlen `{0,5}` in Termen in der Sprache der Seite schreiben. */
export const term = (lang: Lang, s: string): string => s.replace(/\{(\d+),(\d+)\}/g, (_, a: string, c: string) => `${a}${lang === 'de' ? ',' : '.'}${c}`);
export const point = (b: Base, coords: readonly number[], d = 2): string => `(${coords.map((c) => nf(b, c, d)).join(' | ')})`;

/** Überschrift, Meldung unten und die beiden Fotokacheln; liefert die Arbeitsfläche. */
export function frame(v: View, r: Rect, title: string, right: string, message: Message, tiles: readonly [ImageKey, ImageKey] | null, dense = false): Areas {
  titleRow(v, title, r.w, right);
  const bottom = footer(v, r, message);
  const a = areas(v, r, bottom);
  // Am Handy bekommen volle Ansichten den Platz der Fotos
  if (tiles && !(dense && v.compact)) {
    drawTiles(v, a.tiles, tiles);
    return a;
  }
  const top = v.top ?? 30;
  return { ...a, main: { x: 8, y: top, w: r.w - 16, h: bottom - top } };
}

/** Formelzeilen oben in der Fläche; liefert den Rest darunter. */
export function headline(v: View, r: Rect, lines: readonly string[], size = 15): Rect {
  const h = formulaHeight(v, r.w, lines, size);
  formulaBox(v, r.x, r.y, r.w, lines, size);
  return { x: r.x, y: r.y + h + 6, w: r.w, h: r.h - h - 6 };
}

/** Obere und untere Teilfläche im Verhältnis `share` : 1 − share. */
export function rows(r: Rect, share: number, gap = 8): [Rect, Rect] {
  const h = Math.round((r.h - gap) * share);
  return [
    { x: r.x, y: r.y, w: r.w, h },
    { x: r.x, y: r.y + h + gap, w: r.w, h: r.h - h - gap },
  ];
}
export function cols(r: Rect, share: number, gap = 8): [Rect, Rect] {
  const w = Math.round((r.w - gap) * share);
  return [
    { x: r.x, y: r.y, w, h: r.h },
    { x: r.x + w + gap, y: r.y, w: r.w - w - gap, h: r.h },
  ];
}
