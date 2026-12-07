/**
 * Einheitliches Aussehen der Redox- und Elektrochemie-Simulationen:
 * Rollenfarben (Oxidation, Reduktion, Elektronen, Kationen, Anionen),
 * Farben von Metalloberflächen und Lösungen, Plaketten und Zahlen in
 * wissenschaftlicher Schreibweise. Alle Farben aus dem Theme gemischt,
 * damit sie hell und dunkel lesbar bleiben.
 */
import type { Lang } from '../../../i18n/config';
import { roundRect, subText } from '../../draw';
import { formatNumber, MINUS } from '../../format';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';


/** Rollenfarben, überall gleich: Oxidation rosa, Reduktion blau, Elektronen orange, Kationen violett, Anionen grün. */
export interface RedoxRoleColors {
  ox: string;
  red: string;
  electron: string;
  cation: string;
  anion: string;
}

export function redoxRoleColors(t: ChemTheme): RedoxRoleColors {
  return { ox: t.series[1]!, red: t.series[0]!, electron: t.series[3]!, cation: t.series[4]!, anion: t.series[2]! };
}

/** Farbe einer Metalloberfläche (Elektrode, Streifen, Belag) zum Elementsymbol. */
export function metalSurfaceColor(symbol: string, t: ChemTheme): string {
  const grey = mixColor(t.muted, t.bg, t.dark ? 0.1 : 0.25);
  switch (symbol) {
    case 'Cu':
      return mixColor(t.series[3]!, t.series[1]!, 0.25);
    case 'Au':
      return mixColor(t.series[3]!, '#ffd700', 0.55);
    case 'Ag':
      return mixColor(grey, '#ffffff', 0.55);
    case 'Pt':
      return mixColor(grey, '#ffffff', 0.25);
    case 'Zn':
      return mixColor(grey, t.series[0]!, 0.18);
    case 'Pb':
      return mixColor(grey, t.series[4]!, 0.15);
    case 'Fe':
      return mixColor(grey, '#000000', 0.25);
    case 'Ni':
      return mixColor(grey, t.series[3]!, 0.12);
    default:
      // Mg, Al, Sn und unbekannte: hell silbrig
      return mixColor(grey, '#ffffff', 0.4);
  }
}

/** Farbton gelöster Teilchen (Schulfarben): Cu²⁺ blau, Ni²⁺ grün, Fe²⁺ blassgrün, Fe³⁺ gelb. */
export type AqueousTint = 'none' | 'blue' | 'green' | 'paleGreen' | 'yellow';

/** Farbe einer wässrigen Lösung; Stärke 0–1 (0 = Wasser). */
export function aqueousColor(tint: AqueousTint, strength: number, t: ChemTheme): string {
  const water = mixColor(t.series[5]!, t.bg, t.dark ? 0.72 : 0.86);
  const s = Math.max(0, Math.min(1, strength));
  const target =
    tint === 'blue'
      ? mixColor(t.series[0]!, t.series[5]!, 0.35)
      : tint === 'green'
        ? t.series[2]!
        : tint === 'paleGreen'
          ? mixColor(t.series[2]!, t.bg, 0.45)
          : tint === 'yellow'
            ? mixColor(t.series[3]!, '#ffff00', 0.35)
            : water;
  return mixColor(water, target, tint === 'none' ? 0 : 0.15 + 0.7 * s);
}

const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Ganze Zahl hochgestellt („−37“ → „⁻³⁷“). */
export function superscriptInt(n: number): string {
  const s = String(Math.abs(Math.trunc(n)));
  let out = n < 0 ? '⁻' : '';
  for (const ch of s) out += SUP_DIGITS[Number(ch)] ?? ch;
  return out;
}

/**
 * Zahl in wissenschaftlicher Schreibweise mit `digits` gültigen Ziffern,
 * z. B. „1,5 · 10³⁷“; zwischen 0,01 und 9999 normal geschrieben.
 */
export function formatSci(value: number, lang: Lang, digits = 2): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : value < 0 ? `${MINUS}∞` : '–';
  if (value === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(value)));
  if (e >= -2 && e <= 3) return formatNumber(value, lang, { decimals: Math.max(0, digits - 1 - e), fixed: false });
  let m = value / 10 ** e;
  // Rundung kann die Mantisse auf 10 heben (9,96 → 10,0)
  if (Math.abs(Number(m.toFixed(digits - 1))) >= 10) {
    e += 1;
    m = value / 10 ** e;
  }
  return `${formatNumber(m, lang, { decimals: digits - 1, fixed: true })} · 10${superscriptInt(e)}`;
}

/** Plakette (Beschriftung auf farbigem Grund), gibt Breite und Höhe zurück. */
export function drawLabelPill(g: CanvasRenderingContext2D, t: ChemTheme, label: string, x: number, y: number, color: string, size = 13): { w: number; h: number } {
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const w = g.measureText(label).width + size * 1.1;
  const h = size * 1.7;
  g.fillStyle = color;
  roundRect(g, x - w / 2, y - h / 2, w, h, h / 2);
  g.fill();
  g.restore();
  subText(g, label, x, y, { size, family: t.font, weight: 700, color: t.dark ? t.bg : '#ffffff', baseline: 'middle' });
  return { w, h };
}
