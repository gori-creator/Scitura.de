/**
 * Atomfarben nach dem CPK-Schema (Corey, Pauling, Koltun; Farbwerte angelehnt
 * an die verbreitete Jmol-Tabelle). Sie stehen als CSS-Variablen `--atom-*` in
 * `styles/global.css` (hell und dunkel) und werden wie `readTheme()` gelesen.
 */
import { colorRgb } from '../../draw';
import { elementBySymbol } from '../elements';

export interface AtomColors {
  h: string;
  c: string;
  n: string;
  o: string;
  f: string;
  cl: string;
  br: string;
  i: string;
  s: string;
  p: string;
  /** Alkalimetalle (Li, Na, K …): violett */
  alkali: string;
  /** Erdalkalimetalle (Mg, Ca …): dunkelgrün */
  alkaline: string;
  /** übrige Metalle: grau */
  metal: string;
  /** Eisen: orangebraun */
  fe: string;
  /** Edelgase: türkis */
  noble: string;
  /** alles Übrige (B, Si, …): rosa */
  other: string;
  /** Kupfer(II)-Ion Cu²⁺ (hydratisiert, blau-türkis); das Metall Cu bleibt `metal` */
  cu2: string;
}

export const ATOM_COLOR_KEYS = ['h', 'c', 'n', 'o', 'f', 'cl', 'br', 'i', 's', 'p', 'alkali', 'alkaline', 'metal', 'fe', 'noble', 'other', 'cu2'] as const satisfies readonly (keyof AtomColors)[];

/** Ersatzwerte (hell), wenn keine CSS-Variablen da sind (Tests, Vorschaubilder). */
export const ATOM_COLORS_FALLBACK: Readonly<AtomColors> = {
  h: '#e9edf2',
  c: '#3b424d',
  n: '#3159d4',
  o: '#dc3129',
  f: '#86c94a',
  cl: '#23a046',
  br: '#a33a2c',
  i: '#7b2aa3',
  s: '#e5bf1f',
  p: '#ef8a1a',
  alkali: '#8a4fd6',
  alkaline: '#2f8a3e',
  metal: '#98a2ae',
  fe: '#c9692c',
  noble: '#35b3cc',
  other: '#dd7fb3',
  cu2: '#1f8fcf',
};

/** Liest die Atomfarben aus den CSS-Variablen (wie `readTheme`). */
export function readAtomColors(element?: Element): AtomColors {
  if (typeof getComputedStyle === 'undefined' || typeof document === 'undefined') return { ...ATOM_COLORS_FALLBACK };
  const style = getComputedStyle(element ?? document.documentElement);
  const out = { ...ATOM_COLORS_FALLBACK };
  for (const key of ATOM_COLOR_KEYS) out[key] = style.getPropertyValue(`--atom-${key}`).trim() || ATOM_COLORS_FALLBACK[key];
  return out;
}

/** Welcher Farbschlüssel zu einem Elementsymbol gehört. */
export function atomColorKey(symbol: string): keyof AtomColors {
  const own = symbol.toLowerCase();
  if ((ATOM_COLOR_KEYS as readonly string[]).includes(own) && own.length <= 2 && !['alkali', 'alkaline', 'metal', 'noble', 'other'].includes(own)) {
    return own as keyof AtomColors;
  }
  const element = elementBySymbol(symbol);
  if (!element) return 'other';
  switch (element.category) {
    case 'alkali':
      return 'alkali';
    case 'alkaline-earth':
      return 'alkaline';
    case 'noble-gas':
      return 'noble';
    case 'transition':
      return symbol === 'Fe' ? 'fe' : 'metal';
    case 'post-transition':
    case 'lanthanide':
    case 'actinide':
      return 'metal';
    default:
      return 'other';
  }
}

/** Farbe eines Atoms (Elementsymbol, z. B. „C“, „Na“). */
export function atomColor(colors: AtomColors, symbol: string): string {
  return colors[atomColorKey(symbol)];
}

/**
 * Farbe eines Ions: wie `atomColor`, nur Ionen mit eigener Farbe weichen ab
 * (Cu²⁺ blau-türkis wie hydratisiertes Kupfer(II), das Metall Cu bleibt grau).
 */
export function ionColor(colors: AtomColors, symbol: string, charge: number): string {
  if (symbol === 'Cu' && charge === 2) return colors.cu2;
  return atomColor(colors, symbol);
}

/** Mischt zwei Farben (t = 0 → a, t = 1 → b); Ergebnis als `rgb(…)`. */
export function mixColor(a: string, b: string, t: number): string {
  const ca = colorRgb(a);
  const cb = colorRgb(b);
  if (!ca || !cb) return t < 0.5 ? a : b;
  const m = (i: 0 | 1 | 2) => Math.round(ca[i] + (cb[i] - ca[i]) * t);
  return `rgb(${m(0)}, ${m(1)}, ${m(2)})`;
}

/** Relative Helligkeit 0…1 (für die Wahl von Schriftfarbe und Kontur). */
export function lightness(color: string): number {
  const c = colorRgb(color);
  if (!c) return 0.5;
  return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
}

/**
 * Stofffarben für Kristallkörper (`drawCrystalSolid`): Kochsalz, Zucker
 * (weiß, leicht gelblich), Kandis (braun). Echte Stofffarben, in beiden
 * Farbmodi gleich; Licht und Kanten passt der Baustein dem Theme an.
 */
export const CRYSTAL_COLORS = {
  salt: '#e8edf2',
  sugar: '#f3efe6',
  kandis: '#c8873a',
  alum: '#ddd6ee',
  cube: '#c9ced6',
} as const;

/** Stofffarben mit angepasster Helligkeit für beide Farbschemata. */
const SUBSTANCE_COLORS = {
  bromineWater: ['#c8741e', '#e6a054'],
  iodineSolution: ['#d9a24a', '#e4ad55'],
  iodineAmylose: ['#1d2a6b', '#6076cc'],
  iodineAmylopectin: ['#7a2a63', '#c382b2'],
  iodineGlycogen: ['#8a3d1f', '#ca8667'],
  copperSolution: ['#3f7fd0', '#78a6e8'],
  copperOxide: ['#b8432a', '#ec8067'],
  silver: ['#9ea6ad', '#bdc5cc'],
  glucoseStrip: ['#e8dc8a', '#c7bb76'],
  glucoseStripPositive: ['#3c8a4a', '#74b780'],
  biuretPositive: ['#8a4fb5', '#ae82d6'],
  xanthoproteicPositive: ['#e3b51c', '#ecc457'],
  ninhydrinPositive: ['#5b3a9e', '#9d84df'],
  coconutFat: ['#f4f1e6', '#d2cbb8'],
  butter: ['#f2dc8a', '#d6be6f'],
  lard: ['#f3ede0', '#d1c7b6'],
  oliveOil: ['#b8b23a', '#cbc55e'],
  sunflowerOil: ['#e6c84a', '#d9bc4c'],
  linseedOil: ['#c9a032', '#d5ae52'],
} as const;

export function substanceColor(key: keyof typeof SUBSTANCE_COLORS, theme: { dark: boolean }): string {
  return SUBSTANCE_COLORS[key][theme.dark ? 1 : 0];
}

let colorsCache: { key: string; colors: AtomColors } | null = null;

/**
 * Atomfarben für Zeichenfunktionen ohne eigenen Zustand: wird nur neu aus dem CSS gelesen,
 * wenn sich Hell/Dunkel oder die Hintergrundfarbe des Themes ändert.
 */
export function atomColorsFor(theme: { dark: boolean; bg: string }): AtomColors {
  const key = `${theme.dark ? 1 : 0}|${theme.bg}`;
  if (!colorsCache || colorsCache.key !== key) colorsCache = { key, colors: readAtomColors() };
  return colorsCache.colors;
}
