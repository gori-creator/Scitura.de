/**
 * Zwischenspeicher für vorgerenderte Teilchenbilder (Kugeln, Schatten,
 * Ladungsabzeichen, Wassermoleküle). Verläufe werden je Farbe, Größe, Theme
 * und Gerätemaßstab einmal gezeichnet und danach nur noch kopiert; so kosten
 * 200 Teilchen je Bild kaum mehr als 200 `drawImage`-Aufrufe.
 *
 * Ohne DOM (Tests) oder bei gedrehter/gespiegelter Zeichenfläche liefert
 * `spriteScale` `null`; dann zeichnen die Bausteine direkt (gleiches Aussehen).
 */
import { offscreenCanvas } from '../../sprites';

export interface CachedSprite {
  img: HTMLCanvasElement;
  /** Halbe Kantenlänge in CSS-Pixeln (Mittelpunkt = Teilchenmitte) */
  half: number;
  /** Gerätepixel des Bildes (für die Speichergrenze) */
  px: number;
}

const cache = new Map<string, CachedSprite>();
let pixels = 0;
/** Speichergrenze in Gerätepixeln (≈ 100 MB bei 4 Byte je Pixel) */
const PIXEL_BUDGET = 24_000_000;
/** Größere Bilder (halbe Kante in Gerätepixeln) werden direkt gezeichnet. */
const MAX_HALF_DEVICE = 240;

/**
 * Maßstab für ein vorgerendertes Bild: Gerätepixel je CSS-Pixel aus der
 * aktuellen Transformation, auf Viertel aufgerundet. `null`, wenn kein DOM da
 * ist oder die Zeichenfläche gedreht, geschert oder gespiegelt ist (dann würde
 * der Glanzpunkt mitgedreht).
 */
export function spriteScale(g: CanvasRenderingContext2D): number | null {
  if (typeof document === 'undefined' || typeof g.getTransform !== 'function') return null;
  const m = g.getTransform();
  if (Math.abs(m.b) > 1e-9 || Math.abs(m.c) > 1e-9 || !(m.a > 0) || Math.abs(m.d - m.a) > 1e-6 * m.a) return null;
  return Math.max(1, Math.ceil(m.a * 4 - 1e-6) / 4);
}

/** Radius auf ein Raster runden, damit wenige Bilder viele Größen abdecken. */
export function quantizeRadius(r: number): number {
  if (r < 16) return Math.max(0.25, Math.round(r * 4) / 4);
  if (r < 48) return Math.round(r * 2) / 2;
  return Math.round(r);
}

/**
 * Vorgerendertes Bild zum Schlüssel holen oder mit `paint` (Ursprung = Mitte)
 * zeichnen. `null`, wenn das Bild zu groß wäre.
 */
export function cachedSprite(key: string, half: number, scale: number, paint: (g: CanvasRenderingContext2D) => void): CachedSprite | null {
  if (!(half > 0) || half * scale > MAX_HALF_DEVICE) return null;
  const k = `${key}|${scale}`;
  const hit = cache.get(k);
  if (hit) {
    // zuletzt benutzt ans Ende (einfache LRU-Reihenfolge)
    cache.delete(k);
    cache.set(k, hit);
    return hit;
  }
  const { canvas, g } = offscreenCanvas(half * 2, half * 2, scale);
  g.translate(half, half);
  paint(g);
  const entry: CachedSprite = { img: canvas, half, px: canvas.width * canvas.height };
  cache.set(k, entry);
  pixels += entry.px;
  while (pixels > PIXEL_BUDGET && cache.size > 1) {
    const first = cache.keys().next().value as string;
    pixels -= cache.get(first)!.px;
    cache.delete(first);
  }
  return entry;
}

/** Bild mittig bei (x, y) zeichnen, mit Faktor `k` gestreckt. */
export function blitSprite(g: CanvasRenderingContext2D, s: CachedSprite, x: number, y: number, k = 1): void {
  const h = s.half * k;
  g.drawImage(s.img, x - h, y - h, h * 2, h * 2);
}

/** Anzahl der gespeicherten Bilder (für Tests). */
export function spriteCacheSize(): number {
  return cache.size;
}

/** Zwischenspeicher leeren (für Tests). */
export function clearSpriteCache(): void {
  cache.clear();
  pixels = 0;
}
