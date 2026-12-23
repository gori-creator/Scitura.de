/**
 * Kleine erfundene Pixelbilder und das Verringern ihrer Farben mit k-Means:
 * Jeder Bildpunkt ist ein Punkt im Raum (Rot, Grün, Blau).
 */
import { seededRandom } from '../../../sim-core';
import { distinctPoints, result, startFromPoints, type Pt, type Result } from './model';

export const WIDTH = 24;
export const HEIGHT = 18;
export const BITS_PER_COLOR = 24;
export type PictureId = 'haus' | 'obst';
export type Color = [number, number, number];

const clamp = (x: number): number => Math.max(0, Math.min(255, Math.round(x)));
const near = (x: number, y: number, cx: number, cy: number, r: number): boolean => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

function house(x: number, y: number): Color {
  if (near(x, y, 19, 3, 2.2)) return [250, 208, 60];
  if (y >= 7 && y < 11 && Math.abs(x - 8) <= (y - 6) * 1.6) return [190, 60, 50];
  if (x >= 4 && x <= 12 && y >= 11 && y <= 15) {
    if (x >= 7 && x <= 8 && y >= 13) return [105, 70, 45];
    if (y === 12 && (x === 5 || x === 11)) return [90, 130, 190];
    return [232, 215, 180];
  }
  if (near(x, y, 18, 11, 3.2)) return [40, 120, 55];
  if (x === 18 && y > 11 && y <= 15) return [120, 85, 50];
  if (y >= 14) return [95, 165, 60];
  return [120 + y * 6, 180 + y * 3, 238];
}

function fruit(x: number, y: number): Color {
  if (near(x, y, 7, 10, 4.2)) return [205, 45, 45];
  if (near(x, y, 15, 9, 4.2)) return [240, 140, 35];
  if (near(x, y, 11, 6, 3)) return [225, 205, 55];
  if (near(x, y, 18, 12, 2.6)) return [110, 170, 60];
  if (y >= 12 && Math.abs(x - 11.5) <= 11 - (y - 12) * 1.3) return [70, 100, 160];
  return y >= 13 ? [150, 105, 70] : [222, 218, 206];
}

/** Zeile für Zeile; leichtes Rauschen und Schatten, damit viele Farbtöne entstehen. */
export function picture(id: PictureId): Color[] {
  const rand = seededRandom(id === 'haus' ? 3 : 9);
  const draw = id === 'haus' ? house : fruit;
  return Array.from({ length: WIDTH * HEIGHT }, (_, i) => {
    const x = i % WIDTH;
    const y = Math.floor(i / WIDTH);
    const shade = (rand() - 0.5) * 22 - (x % 7) * 1.5;
    return draw(x, y).map((c) => clamp(c + shade + (rand() - 0.5) * 8)) as Color;
  });
}

export const colorCount = (pixels: readonly Pt[]): number => distinctPoints(pixels).length;

export interface Quantized {
  palette: Color[];
  /** Nummer der Palettenfarbe je Bildpunkt. */
  labels: number[];
  pixels: Color[];
  counts: number[];
  rounds: number;
  /** Mittlerer Abstand eines Bildpunkts zu seiner neuen Farbe. */
  meanError: number;
}

/** Farben auf höchstens k zusammenfassen: bestes von vier Starts. */
export function quantize(pixels: readonly Color[], k: number): Quantized {
  let best: Result | null = null;
  for (let seed = 1; seed <= 4; seed++) {
    const r = result(pixels, startFromPoints(pixels, k, seed), seed);
    if (!best || r.sse < best.sse) best = r;
  }
  const palette = best!.centers.map((c) => c.map(clamp) as Color);
  const { labels } = best!;
  const out = labels.map((l) => palette[l]!);
  const meanError = pixels.reduce((s, p, i) => s + Math.hypot(p[0] - out[i]![0], p[1] - out[i]![1], p[2] - out[i]![2]), 0) / pixels.length;
  return { palette, labels, pixels: out, counts: palette.map((_, i) => labels.filter((l) => l === i).length), rounds: best!.rounds, meanError };
}

/** Bits, um eine von k Farbnummern zu schreiben. */
export function indexBits(k: number): number {
  let b = 0;
  while (2 ** b < k) b++;
  return b;
}

export interface Storage {
  before: number;
  indexBits: number;
  image: number;
  palette: number;
  after: number;
}
export function storage(pixels: number, k: number): Storage {
  const bits = indexBits(k);
  const image = pixels * bits;
  const palette = k * BITS_PER_COLOR;
  return { before: pixels * BITS_PER_COLOR, indexBits: bits, image, palette, after: image + palette };
}
