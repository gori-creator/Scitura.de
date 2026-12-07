/**
 * Gemeinsamer Zeichen-Kontext der Ansichten: Zeichenfläche, Farben, Sprache,
 * Niveau, verdeckte Werte und Bilder.
 */
import type { AtomColors, ChemTheme } from '../../../sim-core/chem';
import type { Img } from './samples';
import type { TextContext } from './texts';
import type { Hit, Lang } from './util';

export interface View {
  g: CanvasRenderingContext2D;
  t: ChemTheme;
  lang: Lang;
  adv: boolean;
  /** Schmale Fläche (Handy hochkant): Karten ohne kleine Überschriften. */
  compact: boolean;
  hide: boolean;
  img: (key: string) => Img;
  /** Atomfarben aus dem Thema (Strukturformeln, Atome). */
  atoms: AtomColors;
  colors: TextContext['colors'];
  /** Trefferflächen sammeln (Antippen, Tastatur). */
  hits: Hit[];
}

/** Farben aus dem Thema: Weg A, Weg B, exotherm, endotherm, „passt“. */
export function viewColors(t: ChemTheme): TextContext['colors'] {
  return {
    a: t.series[0]!,
    b: t.series[3]!,
    exo: t.series[1]!,
    endo: t.series[4] ?? t.series[0]!,
    accent: t.series[2]!,
  };
}

export function textContext(v: View): TextContext {
  return { lang: v.lang, colors: v.colors, hide: v.hide };
}
