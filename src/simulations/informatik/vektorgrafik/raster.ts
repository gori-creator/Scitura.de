/**
 * Rasterisierung: Ein Objekt wird in Pixel umgerechnet. Ohne Kantenglättung
 * entscheidet der Mittelpunkt des Pixels, mit Kantenglättung der Anteil von
 * 4 × 4 Messpunkten.
 */
export const FIGURES = ['kreis', 'dreieck', 'balken'] as const;
export type Figure = (typeof FIGURES)[number];
/** Messpunkte je Richtung bei Kantenglättung. */
export const SUB = 4;

/** Radius des Kreises als Anteil der Bildbreite. */
export const RADIUS = 0.42;
/** Ecken von Dreieck und schrägem Balken auf dem Einheitsquadrat. */
export const CORNERS: Record<Exclude<Figure, 'kreis'>, readonly (readonly [number, number])[]> = {
  dreieck: [
    [0.5, 0.08],
    [0.94, 0.9],
    [0.06, 0.9],
  ],
  balken: [
    [0.06, 0.72],
    [0.86, 0.12],
    [0.94, 0.28],
    [0.14, 0.88],
  ],
};
/** Liegt der Punkt (Einheitsquadrat) in der Figur oder auf dem Rand? */
export function inside(f: Figure, x: number, y: number): boolean {
  if (f === 'kreis') return Math.hypot(x - 0.5, y - 0.5) <= RADIUS + 1e-9;
  const p = CORNERS[f];
  // Alle Ecken laufen im Uhrzeigersinn: Der Punkt liegt an jeder Kante auf derselben Seite
  return p.every(([ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length]!;
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= -1e-9;
  });
}
/** Fläche der Figur als Anteil des Quadrats. */
export function areaOf(f: Figure): number {
  if (f === 'kreis') return Math.PI * RADIUS * RADIUS;
  const p = CORNERS[f];
  return Math.abs(p.reduce((s, [ax, ay], i) => s + ax * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * ay, 0)) / 2;
}

/** Trifft der Mittelpunkt des Pixels (px, py) im n × n-Raster? */
export const centreIn = (f: Figure, n: number, px: number, py: number): boolean => inside(f, (px + 0.5) / n, (py + 0.5) / n);
/** Messpunkte eines Pixels: wahr, wenn der Punkt in der Figur liegt (zeilenweise). */
export function samples(f: Figure, n: number, px: number, py: number): boolean[] {
  return Array.from({ length: SUB * SUB }, (_, k) => inside(f, (px + ((k % SUB) + 0.5) / SUB) / n, (py + (Math.floor(k / SUB) + 0.5) / SUB) / n));
}
/** Anteil der Farbe eines Pixels: ohne Glättung 0 oder 1, mit Glättung in Sechzehnteln. */
export function share(f: Figure, n: number, px: number, py: number, smooth: boolean): number {
  if (!smooth) return centreIn(f, n, px, py) ? 1 : 0;
  return samples(f, n, px, py).filter(Boolean).length / (SUB * SUB);
}

export interface Grid {
  figure: Figure;
  n: number;
  smooth: boolean;
  /** Farbanteil je Pixel, zeilenweise. */
  cells: number[];
  full: number;
  mixed: number;
}
export function rasterize(figure: Figure, n: number, smooth: boolean): Grid {
  const cells = Array.from({ length: n * n }, (_, i) => share(figure, n, i % n, Math.floor(i / n), smooth));
  return { figure, n, smooth, cells, full: cells.filter((c) => c === 1).length, mixed: cells.filter((c) => c > 0 && c < 1).length };
}
