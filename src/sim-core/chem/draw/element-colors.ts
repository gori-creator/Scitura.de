/**
 * Farben für das Periodensystem als Theme-Farben (CSS-Variablen `--el-*` in
 * `styles/global.css`, hell und dunkel), gelesen wie `readAtomColors()`:
 * - Elementkategorien (Kachelfarben),
 * - Flammenfärbung (Alkali- und Erdalkalimetalle, Kupfer),
 * - Leuchtfarben der Edelgase in Gasentladungsröhren,
 * - Farben der Halogene als Stoff (Iod zusätzlich als Dampf).
 */
import type { ElementCategory } from '../elements';

export type ElementColorKey =
  | 'alkali'
  | 'alkaline-earth'
  | 'transition'
  | 'lanthanide'
  | 'actinide'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'flame-li'
  | 'flame-na'
  | 'flame-k'
  | 'flame-rb'
  | 'flame-cs'
  | 'flame-ca'
  | 'flame-sr'
  | 'flame-ba'
  | 'flame-cu'
  | 'glow-he'
  | 'glow-ne'
  | 'glow-ar'
  | 'glow-kr'
  | 'glow-xe'
  | 'hal-f'
  | 'hal-cl'
  | 'hal-br'
  | 'hal-i'
  | 'hal-i-vapor';

export type ElementPalette = Record<ElementColorKey, string>;

export const ELEMENT_COLOR_KEYS: readonly ElementColorKey[] = ['alkali', 'alkaline-earth', 'transition', 'lanthanide', 'actinide', 'post-transition', 'metalloid', 'nonmetal', 'halogen', 'noble-gas', 'flame-li', 'flame-na', 'flame-k', 'flame-rb', 'flame-cs', 'flame-ca', 'flame-sr', 'flame-ba', 'flame-cu', 'glow-he', 'glow-ne', 'glow-ar', 'glow-kr', 'glow-xe', 'hal-f', 'hal-cl', 'hal-br', 'hal-i', 'hal-i-vapor'];

/** Ersatzwerte (hell), wenn keine CSS-Variablen da sind (Tests, Vorschaubilder). */
export const ELEMENT_COLORS_FALLBACK: Readonly<ElementPalette> = {
  'alkali': '#e8604c',
  'alkaline-earth': '#f0a033',
  'transition': '#e2c23a',
  'lanthanide': '#b9d65a',
  'actinide': '#6fc79a',
  'post-transition': '#5bb8c9',
  'metalloid': '#6b8fe0',
  'nonmetal': '#9a7ae0',
  'halogen': '#d46bc0',
  'noble-gas': '#a0a8b8',
  'flame-li': '#d81f4a',
  'flame-na': '#ffaa00',
  'flame-k': '#b27be6',
  'flame-rb': '#c4306c',
  'flame-cs': '#6c6cf0',
  'flame-ca': '#e8582a',
  'flame-sr': '#e41c2c',
  'flame-ba': '#9ccc3c',
  'flame-cu': '#1fb4a4',
  'glow-he': '#ffb49a',
  'glow-ne': '#ff5418',
  'glow-ar': '#b46cff',
  'glow-kr': '#dcdcff',
  'glow-xe': '#7a8cff',
  'hal-f': '#e6df84',
  'hal-cl': '#b8d040',
  'hal-br': '#a4401c',
  'hal-i': '#4a2458',
  'hal-i-vapor': '#9a40c4',
};

/** Liest die Periodensystem-Farben aus den CSS-Variablen. */
export function readElementColors(element?: Element): ElementPalette {
  if (typeof getComputedStyle === 'undefined' || typeof document === 'undefined') return { ...ELEMENT_COLORS_FALLBACK };
  const style = getComputedStyle(element ?? document.documentElement);
  const out = { ...ELEMENT_COLORS_FALLBACK };
  for (const key of ELEMENT_COLOR_KEYS) out[key] = style.getPropertyValue(`--el-${key}`).trim() || ELEMENT_COLORS_FALLBACK[key];
  return out;
}

/** Kachelfarbe einer Elementkategorie. */
export function categoryColor(palette: ElementPalette, category: ElementCategory): string {
  return palette[category];
}

/** Flammenfärbung zum Elementsymbol (Li, Na, K, Rb, Cs, Ca, Sr, Ba, Cu), sonst null. */
export function flameColor(palette: ElementPalette, symbol: string): string | null {
  const key = `flame-${symbol.toLowerCase()}`;
  return key in palette ? palette[key as ElementColorKey] : null;
}

/** Leuchtfarbe eines Edelgases in der Gasentladungsröhre (He … Xe), sonst null. */
export function glowColor(palette: ElementPalette, symbol: string): string | null {
  const key = `glow-${symbol.toLowerCase()}`;
  return key in palette ? palette[key as ElementColorKey] : null;
}
