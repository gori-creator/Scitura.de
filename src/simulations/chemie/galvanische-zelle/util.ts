/**
 * Gemeinsame Hilfen der Zeichenteile: Farben der Elektroden und Lösungen aus
 * dem Theme, Zahlen in wissenschaftlicher Schreibweise, Textkarten.
 */
import { mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import type { ChemTheme as Theme } from '../../../sim-core/chem';
/** Sprache der Seite (wie `ctx.lang`). */
export type Lang = 'de' | 'en';
import { formatNumber, MINUS } from '../../../sim-core';
import type { SolutionTint } from './model';

export type Loc = { de: string; en: string };
export const L = (de: string, en: string): Loc => ({ de, en });

/** Farbe eines Elektrodenmetalls (aus Theme-Farben gemischt, hell und dunkel lesbar). */
export function metalColor(symbol: string, t: Theme): string {
  const grey = mixColor(t.muted, t.bg, t.dark ? 0.1 : 0.25);
  switch (symbol) {
    case 'Cu':
      return mixColor(t.series[3]!, t.series[1]!, 0.25);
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
    case 'Mg':
    case 'Al':
    case 'Sn':
      return mixColor(grey, '#ffffff', 0.4);
    default:
      return grey;
  }
}

/** Farbe der Lösung (Cu²⁺ blau, Ni²⁺ grün, Fe³⁺ gelb …); Stärke 0–1 nach Konzentration. */
export function solutionColor(tint: SolutionTint, strength: number, t: Theme): string {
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

/** Farbstärke aus der Konzentration (logarithmisch, 1 mol/L ≈ kräftig). */
export function tintStrength(c: number): number {
  if (!(c > 0)) return 0;
  return Math.max(0, Math.min(1, (Math.log10(c) + 3) / 3));
}

const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Hochzahl als Unicode („−37“ → „⁻³⁷“). */
export function superscript(n: number): string {
  const s = String(Math.abs(n));
  let out = n < 0 ? '⁻' : '';
  for (const ch of s) out += SUP_DIGITS[Number(ch)] ?? ch;
  return out;
}

/** Zahl in wissenschaftlicher Schreibweise, z. B. „1,5 · 10³⁷“; kleine Exponenten normal. */
export function sci(value: number, lang: Lang, digits = 2): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : value < 0 ? `${MINUS}∞` : '–';
  if (value === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(value)));
  if (e >= -2 && e <= 3) return formatNumber(value, lang, { decimals: Math.max(0, digits - 1 - e), fixed: false });
  const m = value / 10 ** e;
  return `${formatNumber(m, lang, { decimals: digits - 1, fixed: true })} · 10${superscript(e)}`;
}

/** Konzentration mit Einheit, z. B. „0,10 mol/L“ oder „2,3 · 10⁻⁵ mol/L“. */
export function concText(c: number, lang: Lang): string {
  return `${sci(c, lang, 2)} mol/L`;
}

/** Abgerundete Textkarte mit mehreren Zeilen (Teilchen mit Hoch-/Tiefstellung über `subText`). */
export function infoCard(
  g: CanvasRenderingContext2D,
  t: Theme,
  r: { x: number; y: number; w: number; h: number },
  accent?: string,
): void {
  g.save();
  g.shadowColor = t.dark ? 'rgba(0,0,0,0.4)' : 'rgba(16,24,40,0.08)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 2;
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.06) : mixColor(t.bg, '#ffffff', 0.7);
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fill();
  g.restore();
  if (accent) {
    g.save();
    g.fillStyle = accent;
    roundRect(g, r.x, r.y + 8, 4, r.h - 16, 2);
    g.fill();
    g.restore();
  }
}

/** Kleine Plakette (Beschriftung mit farbigem Grund). */
export function pill(g: CanvasRenderingContext2D, t: Theme, label: string, x: number, y: number, color: string, size = 13): { w: number; h: number } {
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

/** Farbe für „Oxidation/Anode“ und „Reduktion/Kathode“ (überall gleich). */
export function roleColors(t: Theme): { ox: string; red: string; electron: string; cation: string; anion: string } {
  return { ox: t.series[1]!, red: t.series[0]!, electron: t.series[3]!, cation: t.series[4]!, anion: t.series[2]! };
}

export function faint(color: string, a: number): string {
  return withAlpha(color, a);
}

/** Deckende Plakette hinter einer oder mehreren Textzeilen (Text auf Fotos bleibt lesbar). */
export function plate(g: CanvasRenderingContext2D, bg: string, cx: number, top: number, w: number, h: number): void {
  g.save();
  g.fillStyle = withAlpha(bg, 0.94);
  roundRect(g, cx - w / 2, top, w, h, 8);
  g.fill();
  g.restore();
}
