/**
 * Farben der Säure-Base-Indikatoren als Theme-Farben. Die Farbnamen stehen in
 * `data/indicators.ts` (`IndicatorColor`); die Farbwerte als CSS-Variablen
 * `--indicator-*` in `styles/global.css` (hell und dunkel), gelesen wie
 * `readAtomColors()`. So bleiben Simulationen frei von festen Farbwerten.
 */
import type { Indicator, IndicatorColor } from '../data/indicators';
import { indicatorBaseFraction } from '../data/indicators';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';
import { liquidColor } from './lab';

export type IndicatorPalette = Record<Exclude<IndicatorColor, 'colorless'>, string>;

export const INDICATOR_COLOR_KEYS = ['red', 'orange', 'yellow', 'green', 'blue', 'violet', 'pink'] as const satisfies readonly (keyof IndicatorPalette)[];

/** Ersatzwerte (hell), wenn keine CSS-Variablen da sind (Tests, Vorschaubilder). */
export const INDICATOR_COLORS_FALLBACK: Readonly<IndicatorPalette> = {
  red: '#e0302a',
  orange: '#f08a1c',
  yellow: '#f2cf1d',
  green: '#3aa84a',
  blue: '#2f63d8',
  violet: '#7d3fc4',
  pink: '#e0479a',
};

/** Liest die Indikatorfarben aus den CSS-Variablen. */
export function readIndicatorColors(element?: Element): IndicatorPalette {
  if (typeof getComputedStyle === 'undefined' || typeof document === 'undefined') return { ...INDICATOR_COLORS_FALLBACK };
  const style = getComputedStyle(element ?? document.documentElement);
  const out = { ...INDICATOR_COLORS_FALLBACK };
  for (const key of INDICATOR_COLOR_KEYS) out[key] = style.getPropertyValue(`--indicator-${key}`).trim() || INDICATOR_COLORS_FALLBACK[key];
  return out;
}

/**
 * Farbe einer Form des Indikators in der Lösung. „Farblos“ ist die Farbe
 * reinen Wassers (`liquidColor`); die farbigen Formen werden zur Lösung hin
 * etwas aufgehellt (`strength` 0 … 1, Standard 0,85 = kräftig, aber durchscheinend).
 */
export function indicatorFormColor(palette: IndicatorPalette, color: IndicatorColor, theme: ChemTheme, strength = 0.85): string {
  const water = liquidColor(theme);
  if (color === 'colorless') return water;
  return mixColor(water, palette[color], strength);
}

/**
 * Farbe der Lösung mit Indikator bei einem pH-Wert: Mischung aus saurer und
 * basischer Form nach dem Anteil der basischen Form (Henderson-Hasselbalch).
 * Ohne Indikator (`null`) die Farbe reinen Wassers.
 */
export function indicatorSolutionColor(palette: IndicatorPalette, indicator: Indicator | null, pH: number, theme: ChemTheme, strength = 0.85): string {
  if (!indicator) return liquidColor(theme);
  const f = indicatorBaseFraction(indicator, pH);
  const acid = indicatorFormColor(palette, indicator.acidColor, theme, strength);
  const base = indicatorFormColor(palette, indicator.baseColor, theme, strength);
  return mixColor(acid, base, f);
}
