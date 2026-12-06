/**
 * Atome und Ionen als Kugeln mit weichem Licht (Glanzpunkt oben links,
 * dunklerer Rand, Kontaktschatten). Größe aus dem Radius der Elementdaten,
 * Ladung als Zeichen am Rand.
 */
import { contrastRatio, roundRect, withAlpha } from '../../draw';
import { MINUS } from '../../format';
import type { Theme } from '../../theme';
import { elementBySymbol } from '../elements';
import { atomColor, lightness, mixColor, type AtomColors } from './colors';

/** Nur die Teile des Themes, die die Zeichenbausteine brauchen. */
export type ChemTheme = Pick<Theme, 'dark' | 'bg' | 'text' | 'muted' | 'axis' | 'grid' | 'font' | 'series'>;

export interface SphereOptions {
  /** Dunkelmodus: Glanz schwächer, Rand heller. */
  dark: boolean;
  /** Feine Kontur (Standard: an, damit helle Kugeln auf hellem Grund sichtbar bleiben). */
  outline?: boolean;
  /** Deckkraft 0…1 (z. B. für Teilchen im Hintergrund). */
  alpha?: number;
}

/** Kugel mit radialem Verlauf und Glanzpunkt. */
export function drawSphere(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, o: SphereOptions): void {
  if (!(r > 0)) return;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  const hi = mixColor(color, '#ffffff', o.dark ? 0.45 : 0.6);
  const lo = mixColor(color, '#000000', lightness(color) > 0.8 ? 0.32 : 0.45);
  const grad = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
  grad.addColorStop(0, hi);
  grad.addColorStop(0.45, color);
  grad.addColorStop(1, lo);
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  // Glanzpunkt
  if (r > 4) {
    const spec = g.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x - r * 0.4, y - r * 0.45, r * 0.45);
    spec.addColorStop(0, `rgba(255,255,255,${o.dark ? 0.45 : 0.7})`);
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = spec;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  if (o.outline !== false) {
    g.strokeStyle = withAlpha(mixColor(color, '#000000', 0.55), o.dark ? 0.5 : 0.45);
    g.lineWidth = Math.max(0.6, Math.min(1.2, r * 0.06));
    g.beginPath();
    g.arc(x, y, r - g.lineWidth / 2, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/** Weicher Schatten unter einer Kugel (vor der Kugel zeichnen). */
export function drawSphereShadow(g: CanvasRenderingContext2D, x: number, y: number, r: number, dark: boolean): void {
  g.save();
  const grad = g.createRadialGradient(x + r * 0.15, y + r * 0.92, 0, x + r * 0.15, y + r * 0.92, r * 0.95);
  grad.addColorStop(0, dark ? 'rgba(0,0,0,0.5)' : 'rgba(20,28,40,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.ellipse(x + r * 0.15, y + r * 0.92, r * 0.95, r * 0.32, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Gut lesbare Schriftfarbe auf einer Fläche: Weiß oder die dunkle Schrift-/Grundfarbe des Themes. */
export function labelColorOn(fill: string, theme: Pick<ChemTheme, 'dark' | 'bg' | 'text'>): string {
  const darkText = theme.dark ? theme.bg : theme.text;
  const white = '#ffffff';
  const a = contrastRatio(white, fill) ?? 0;
  const b = contrastRatio(darkText, fill) ?? 0;
  return a >= b ? white : darkText;
}

/**
 * Radius eines Teilchens in Pikometern: Atome mit dem Kovalenzradius, Ionen mit
 * dem Ionenradius (Shannon, KZ 6) aus den Elementdaten. `null`, wenn unbekannt.
 */
export function particleRadius(symbol: string, charge = 0): number | null {
  const element = elementBySymbol(symbol);
  if (!element) return null;
  if (charge === 0) return element.radius;
  const ion = element.ions.find((i) => i.charge === charge);
  return ion?.radius ?? null;
}

/** Ladung als Text: 1 → „+“, −2 → „2−“, 0 → „“ (Schreibweise wie in Ionenformeln). */
export function ionChargeLabel(charge: number): string {
  if (charge === 0) return '';
  const sign = charge > 0 ? '+' : MINUS;
  const n = Math.abs(charge);
  return n === 1 ? sign : `${n}${sign}`;
}

export interface AtomOptions {
  /** Elementsymbol, z. B. „Na“. */
  symbol: string;
  x: number;
  y: number;
  /** Ladung (0 = Atom). */
  charge?: number;
  /** Pixel je Pikometer (z. B. 0,25 → Na⁺ mit 102 pm ≈ 25 px). */
  scale: number;
  /** Fester Radius in px statt aus den Elementdaten. */
  radius?: number;
  colors: AtomColors;
  theme: ChemTheme;
  /** Symbol auf die Kugel schreiben (Standard: ja, wenn Radius ≥ 9 px). */
  label?: boolean;
  /** Schatten darunter (Standard: ja). */
  shadow?: boolean;
  alpha?: number;
}

/** Atom oder Ion als Kugel; gibt den Radius in px zurück. */
export function drawAtom(g: CanvasRenderingContext2D, o: AtomOptions): number {
  const charge = o.charge ?? 0;
  const pm = particleRadius(o.symbol, charge) ?? particleRadius(o.symbol) ?? 100;
  const r = o.radius ?? pm * o.scale;
  const color = atomColor(o.colors, o.symbol);
  if (o.shadow !== false) drawSphereShadow(g, o.x, o.y, r, o.theme.dark);
  drawSphere(g, o.x, o.y, r, color, { dark: o.theme.dark, alpha: o.alpha });
  if (o.label ?? r >= 9) {
    const size = Math.max(8, Math.min(r * 0.8, 26));
    g.save();
    if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
    g.font = `600 ${size}px ${o.theme.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = labelColorOn(color, o.theme);
    g.fillText(o.symbol, o.x, o.y + size * 0.04);
    g.restore();
  }
  if (charge !== 0) drawChargeBadge(g, o.x + r * 0.72, o.y - r * 0.72, charge, Math.max(7, Math.min(r * 0.42, 14)), o.theme);
  return r;
}

/** Ladungszeichen in einem kleinen Kreis (z. B. oben rechts an einem Ion). */
export function drawChargeBadge(g: CanvasRenderingContext2D, x: number, y: number, charge: number, radius: number, theme: ChemTheme): void {
  const label = ionChargeLabel(charge);
  if (!label) return;
  // Kationen blau, Anionen rot (Reihenfarben 1 und 2)
  const fill = charge > 0 ? theme.series[0]! : theme.series[1]!;
  g.save();
  g.font = `700 ${radius * 1.25}px ${theme.font}`;
  const w = Math.max(radius * 2, g.measureText(label).width + radius * 0.9);
  g.fillStyle = fill;
  g.strokeStyle = theme.bg;
  g.lineWidth = 1.5;
  roundRect(g, x - w / 2, y - radius, w, radius * 2, radius);
  g.fill();
  g.stroke();
  g.fillStyle = labelColorOn(fill, theme);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, x, y + radius * 0.06);
  g.restore();
}
