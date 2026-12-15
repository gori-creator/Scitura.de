/**
 * Atome und Ionen als Kugeln im Stil „Glossy 3D“: weiches Licht von oben
 * links, scharfer Glanzpunkt (Fensterreflex), Randlicht unten rechts, feine
 * Kontur und weicher Schlagschatten. Größe aus dem Radius der Elementdaten,
 * Ladung als Abzeichen am Rand; kleine Ionen (r < 8 px) tragen das
 * Vorzeichen mittig und einen feinen Ring in der Ladungsfarbe.
 *
 * Kugeln, Schatten und Abzeichen werden je Farbe, Größe und Theme einmal
 * vorgerendert (`sprite-cache.ts`) und danach nur kopiert.
 */
import { contrastRatio, roundRect, withAlpha } from '../../draw';
import { MINUS } from '../../format';
import type { Theme } from '../../theme';
import { elementBySymbol } from '../elements';
import { ionColor, lightness, mixColor, type AtomColors } from './colors';
import { blitSprite, cachedSprite, quantizeRadius, spriteScale } from './sprite-cache';

/** Nur die Teile des Themes, die die Zeichenbausteine brauchen. */
export type ChemTheme = Pick<Theme, 'dark' | 'bg' | 'text' | 'muted' | 'axis' | 'grid' | 'font' | 'series'>;

export interface SphereOptions {
  /** Dunkelmodus: Glanz schwächer, Rand dunkler. */
  dark: boolean;
  /** Feine Kontur (Standard: an, damit helle Kugeln auf hellem Grund sichtbar bleiben). */
  outline?: boolean;
  /** Deckkraft 0…1 (z. B. für Teilchen im Hintergrund). */
  alpha?: number;
}

const TAU = Math.PI * 2;

/** Unterhalb dieses Radius (px) tragen Ionen das Vorzeichen mittig statt eines Abzeichens. */
export const SMALL_ION_RADIUS = 8;

function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  g.beginPath();
  g.arc(x, y, Math.max(0.1, r), 0, TAU);
}

/**
 * Kugel direkt zeichnen (ohne Zwischenspeicher): radialer Verlauf, breiter
 * weicher Glanz, Randlicht unten rechts, Fensterreflex, feine Kontur.
 * Bleibt ganz innerhalb des Radius. Für eigene vorgerenderte Bilder; sonst `drawSphere`.
 */
export function paintSphere(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, dark: boolean, outline = true): void {
  if (!(r > 0)) return;
  const hi = mixColor(color, '#ffffff', dark ? 0.62 : 0.75);
  // sehr helle Farben (H, Salz) etwas weniger abdunkeln, sonst wirken sie grau
  // Im Dunkelmodus weniger abdunkeln: die Mitte bleibt in der Atomfarbe, damit Symbole lesbar bleiben
  const lo = mixColor(color, '#000000', lightness(color) > 0.8 ? 0.38 : dark ? 0.42 : 0.52);
  const grad = g.createRadialGradient(x - r * 0.32, y - r * 0.38, r * 0.04, x - r * 0.08, y - r * 0.1, r * 1.12);
  grad.addColorStop(0, hi);
  grad.addColorStop(dark ? 0.45 : 0.4, color);
  grad.addColorStop(dark ? 0.88 : 0.84, lo);
  grad.addColorStop(1, mixColor(lo, '#000000', 0.35));
  g.fillStyle = grad;
  disc(g, x, y, r);
  g.fill();
  if (r >= 3) {
    g.save();
    disc(g, x, y, r);
    g.clip();
    // Randlicht unten rechts (Licht aus der Umgebung)
    const rim = g.createLinearGradient(x - r * 0.4, y - r * 0.4, x + r * 0.7, y + r * 0.8);
    rim.addColorStop(0, 'rgba(255,255,255,0)');
    rim.addColorStop(0.7, 'rgba(255,255,255,0)');
    rim.addColorStop(1, withAlpha(mixColor(color, '#ffffff', 0.7), dark ? 0.75 : 0.85));
    g.strokeStyle = rim;
    g.lineWidth = Math.max(1.2, r * 0.26);
    disc(g, x, y, r);
    g.stroke();
    // breiter weicher Glanz
    const soft = g.createRadialGradient(x - r * 0.35, y - r * 0.45, 0, x - r * 0.35, y - r * 0.45, r * 0.75);
    soft.addColorStop(0, `rgba(255,255,255,${dark ? 0.35 : 0.5})`);
    soft.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = soft;
    disc(g, x, y, r);
    g.fill();
    g.restore();
    // scharfer Glanzpunkt (Fensterreflex)
    g.save();
    g.translate(x - r * 0.36, y - r * 0.44);
    g.rotate(-0.7);
    g.scale(1, 0.62);
    const spec = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
    spec.addColorStop(0, 'rgba(255,255,255,0.95)');
    spec.addColorStop(0.45, 'rgba(255,255,255,0.7)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = spec;
    disc(g, 0, 0, r * 0.3);
    g.fill();
    g.restore();
  }
  if (outline) {
    g.strokeStyle = withAlpha(mixColor(color, '#000000', 0.6), dark ? 0.55 : 0.4);
    g.lineWidth = Math.max(0.6, Math.min(1.1, r * 0.05));
    disc(g, x, y, r - g.lineWidth / 2);
    g.stroke();
  }
}

/** Deckkraft für die Dauer von `draw` mit `alpha` multiplizieren. */
function withOpacity(g: CanvasRenderingContext2D, alpha: number | undefined, draw: () => void): void {
  if (alpha === undefined || alpha === 1) {
    draw();
    return;
  }
  const a = g.globalAlpha;
  g.globalAlpha = a * alpha;
  draw();
  g.globalAlpha = a;
}

/** Kugel mit weichem Licht, Glanzpunkt und Randlicht (vorgerendert, wo möglich). */
export function drawSphere(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, o: SphereOptions): void {
  if (!(r > 0)) return;
  const outline = o.outline !== false;
  const scale = spriteScale(g);
  if (scale !== null) {
    const rq = quantizeRadius(r);
    const s = cachedSprite(`sph|${color}|${rq}|${o.dark ? 1 : 0}|${outline ? 1 : 0}`, Math.ceil(rq + 1), scale, (h) => paintSphere(h, 0, 0, rq, color, o.dark, outline));
    if (s) {
      withOpacity(g, o.alpha, () => blitSprite(g, s, x, y, r / rq));
      return;
    }
  }
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  paintSphere(g, x, y, r, color, o.dark, outline);
  g.restore();
}

function paintShadow(g: CanvasRenderingContext2D, x: number, y: number, r: number, dark: boolean): void {
  const cx = x + r * 0.14;
  const cy = y + r * 0.2;
  const grad = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.25);
  grad.addColorStop(0, dark ? 'rgba(0,0,0,0.45)' : 'rgba(15,25,45,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  disc(g, cx, cy, r * 1.25);
  g.fill();
}

/** Weicher Schlagschatten unten rechts unter einer Kugel (vor der Kugel zeichnen). */
export function drawSphereShadow(g: CanvasRenderingContext2D, x: number, y: number, r: number, dark: boolean, alpha?: number): void {
  if (!(r > 0)) return;
  const scale = spriteScale(g);
  if (scale !== null) {
    const rq = quantizeRadius(r);
    const s = cachedSprite(`shd|${rq}|${dark ? 1 : 0}`, Math.ceil(rq * 1.45 + 1), scale, (h) => paintShadow(h, 0, 0, rq, dark));
    if (s) {
      withOpacity(g, alpha, () => blitSprite(g, s, x, y, r / rq));
      return;
    }
  }
  g.save();
  if (alpha !== undefined) g.globalAlpha *= alpha;
  paintShadow(g, x, y, r, dark);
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
 * Beschriftung mittig auf einer Kugel (Elementsymbol o. Ä.). Weiße Schrift
 * bekommt ab 10 px einen leichten Schatten, damit sie auch über dem
 * Glanzpunkt lesbar bleibt.
 */
export function drawSphereLabel(g: CanvasRenderingContext2D, text: string, x: number, y: number, r: number, fill: string, theme: ChemTheme, alpha?: number): void {
  if (!text) return;
  const size = Math.max(8, Math.min(r * 0.8, 26));
  g.save();
  if (alpha !== undefined) g.globalAlpha *= alpha;
  g.font = `600 ${size}px ${theme.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const col = labelColorOn(fill, theme);
  if (col === '#ffffff' && size >= 10) {
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillText(text, x + 0.7, y + size * 0.04 + 0.9);
  }
  g.fillStyle = col;
  g.fillText(text, x, y + size * 0.04);
  g.restore();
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

/** Ladungsfarbe: Kationen blau, Anionen rot (Reihenfarben 1 und 2). */
export function chargeColor(charge: number, theme: Pick<ChemTheme, 'series'>): string {
  return charge > 0 ? theme.series[0]! : theme.series[1]!;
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

/**
 * Abstand der Ladungsabzeichen-Mitte vom Ionenmittelpunkt (diagonal nach oben
 * rechts, je Achse). Große Ionen: 0,72·r (Abzeichen am Rand); kleine Ionen mit
 * zweibuchstabigem Symbol (Br⁻, Cu²⁺ bei r ≈ 10–14 px) schieben es weiter nach
 * außen (bis 0,95·r), damit es das Symbol nicht schneidet.
 */
export function chargeBadgeOffset(r: number): number {
  const f = r <= 14 ? 0.95 : r >= 22 ? 0.72 : 0.95 - ((r - 14) / 8) * 0.23;
  return r * f;
}

/** Atom oder Ion als Kugel; gibt den Radius in px zurück. */
export function drawAtom(g: CanvasRenderingContext2D, o: AtomOptions): number {
  const charge = o.charge ?? 0;
  const pm = particleRadius(o.symbol, charge) ?? particleRadius(o.symbol) ?? 100;
  const r = o.radius ?? pm * o.scale;
  const color = ionColor(o.colors, o.symbol, charge);
  if (o.shadow !== false) drawSphereShadow(g, o.x, o.y, r, o.theme.dark, o.alpha);
  drawSphere(g, o.x, o.y, r, color, { dark: o.theme.dark, alpha: o.alpha });
  // kleine Ionen: Vorzeichen mittig statt Symbol und Abzeichen (außer das Symbol ist ausdrücklich gewünscht)
  const small = charge !== 0 && r < SMALL_ION_RADIUS && o.label !== true;
  if (!small && (o.label ?? r >= 9)) drawSphereLabel(g, o.symbol, o.x, o.y, r, color, o.theme, o.alpha);
  // Ladung wie bisher in voller Deckkraft (Simulationen blenden Ionen mit `alpha` ein und
  // verlassen sich darauf, dass die Ladung lesbar bleibt); `drawIon` blendet sie mit.
  if (charge !== 0) {
    if (small) drawSmallCharge(g, o.x, o.y, r, charge, o.theme);
    else drawChargeBadge(g, o.x + chargeBadgeOffset(r), o.y - chargeBadgeOffset(r), charge, Math.max(7, Math.min(r * 0.42, 14)), o.theme);
  }
  return r;
}

function pill(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  roundRect(g, x, y, w, h, Math.min(h / 2, w / 2));
}

function paintBadge(g: CanvasRenderingContext2D, label: string, radius: number, theme: ChemTheme, fill: string): void {
  g.font = `800 ${radius * 1.2}px ${theme.font}`;
  const w = Math.max(radius * 2, g.measureText(label).width + radius * 0.9);
  // kleiner Schatten
  g.fillStyle = 'rgba(0,0,0,0.25)';
  pill(g, -w / 2 + 0.6, -radius + 1.2, w, radius * 2);
  g.fill();
  const grad = g.createLinearGradient(0, -radius, 0, radius);
  grad.addColorStop(0, mixColor(fill, '#ffffff', 0.25));
  grad.addColorStop(1, mixColor(fill, '#000000', 0.15));
  g.fillStyle = grad;
  pill(g, -w / 2, -radius, w, radius * 2);
  g.fill();
  g.strokeStyle = theme.dark ? mixColor('#ffffff', theme.bg, 0.25) : '#ffffff';
  g.lineWidth = 1.5;
  g.stroke();
  g.fillStyle = labelColorOn(fill, theme);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 0, radius * 0.07);
}

/** Ladungsabzeichen (Verlauf in der Ladungsfarbe, heller Ring, kleiner Schatten), z. B. oben rechts an einem Ion. */
export function drawChargeBadge(g: CanvasRenderingContext2D, x: number, y: number, charge: number, radius: number, theme: ChemTheme): void {
  const label = ionChargeLabel(charge);
  if (!label || !(radius > 0)) return;
  const fill = chargeColor(charge, theme);
  const scale = spriteScale(g);
  if (scale !== null) {
    const rq = Math.round(radius * 4) / 4;
    const half = Math.ceil(rq * (1.6 + 0.5 * label.length) + 3);
    const s = cachedSprite(`bdg|${label}|${rq}|${fill}|${theme.bg}|${theme.dark ? 1 : 0}|${theme.font}`, half, scale, (h) => paintBadge(h, label, rq, theme, fill));
    if (s) {
      blitSprite(g, s, x, y, radius / rq);
      return;
    }
  }
  g.save();
  g.translate(x, y);
  paintBadge(g, label, radius, theme, fill);
  g.restore();
}

function paintSmallCharge(g: CanvasRenderingContext2D, r: number, label: string, theme: ChemTheme, cc: string): void {
  // feiner Ring in Ladungsfarbe, damit Kation/Anion auch winzig unterscheidbar sind
  g.strokeStyle = cc;
  g.lineWidth = 1.4;
  disc(g, 0, 0, r + 1);
  g.stroke();
  const fs = Math.min(15, Math.max(8, r * (label.length > 1 ? 1.05 : 1.45)));
  g.font = `800 ${fs}px ${theme.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.strokeStyle = withAlpha(mixColor(cc, '#000000', 0.45), 0.85);
  g.lineWidth = Math.max(2, fs * 0.28);
  g.strokeText(label, 0, fs * 0.06);
  g.fillStyle = '#ffffff';
  g.fillText(label, 0, fs * 0.06);
}

/**
 * Ladung kleiner Ionen (r < 8 px): Vorzeichen mittig mit Kontur und feiner
 * Ring in der Ladungsfarbe (nach der Kugel zeichnen).
 */
export function drawSmallCharge(g: CanvasRenderingContext2D, x: number, y: number, r: number, charge: number, theme: ChemTheme): void {
  const label = ionChargeLabel(charge);
  if (!label || !(r > 0)) return;
  const cc = chargeColor(charge, theme);
  const scale = spriteScale(g);
  if (scale !== null) {
    const rq = quantizeRadius(r);
    const half = Math.ceil(Math.max(rq + 2.5, 8 * label.length + 2));
    const s = cachedSprite(`chg|${label}|${rq}|${cc}|${theme.font}`, half, scale, (h) => paintSmallCharge(h, rq, label, theme, cc));
    if (s) {
      blitSprite(g, s, x, y, r / rq);
      return;
    }
  }
  g.save();
  g.translate(x, y);
  paintSmallCharge(g, r, label, theme, cc);
  g.restore();
}
