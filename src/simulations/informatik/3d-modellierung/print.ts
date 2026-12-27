/** Schichten für den 3D-Druck: Schnitt, Zahl der Schichten, Stützen, Material und Zeit. */
import { castRay, measureModel, volumeOf, supports, type Body, type Measured } from './solids';

/** Schichthöhen in mm: echte (bis 0,3) und grobe, an denen man die Stufen sieht. */
export const HEIGHTS = [0.1, 0.2, 0.3, 1, 2, 4] as const;
export const FILLS = [20, 50, 100] as const;
/** Angenommene Werte: Breite der Bahn in mm und Tempo in mm je Sekunde. */
export const LINE = 0.4;
export const SPEED = 50;
/** Stützen sind locker gefüllt. */
export const SUPPORT_FILL = 20;

export interface PrintJob {
  height: number;
  fill: number;
  layers: number;
  model: Measured;
  /** Kunststoff in cm³. */
  plastic: number;
  support: number;
  /** Druckzeit in Minuten. */
  minutes: number;
}
export const layerCount = (size: number, height: number): number => Math.max(0, Math.ceil(size / height - 1e-6));
/** Zeit in Minuten, um `mm3` Kunststoff in Bahnen zu legen. */
export const printMinutes = (mm3: number, height: number): number => mm3 / (LINE * height * SPEED) / 60;
export function printJob(list: readonly Body[], height: number, fill: number): PrintJob {
  const h = (HEIGHTS as readonly number[]).includes(height) ? height : 0.2;
  const f = (FILLS as readonly number[]).includes(fill) ? fill : 20;
  const model = measureModel(list);
  const plastic = (volumeOf(list) * f) / 100;
  const support = (model.support * SUPPORT_FILL) / 100;
  return { height: h, fill: f, layers: layerCount(model.hi, h), model, plastic: plastic / 1000, support: support / 1000, minutes: printMinutes(plastic + support, h) };
}
/** Höhe, in der Schicht Nr. `n` das Modell schneidet (Mitte der Schicht). */
export const layerZ = (n: number, height: number): number => (n - 0.5) * height;

export interface Slice {
  z: number;
  /** Zeilen des Schnitts: Material und Stützen als Abschnitte in x. */
  rows: { y: number; solid: [number, number][]; support: [number, number][] }[];
  /** Fläche in mm². */
  area: number;
  supportArea: number;
}
/** Waagerechter Schnitt in der Höhe z, Zeile für Zeile. */
export function sliceAt(list: readonly Body[], m: Measured, z: number, lines = 120): Slice {
  const first = m.columns[0]!;
  const y0 = first.y - m.cell[1] / 2;
  const depth = m.cell[1] * m.n;
  const step = depth / lines;
  const out: Slice = { z, rows: [], area: 0, supportArea: 0 };
  for (let j = 0; j < lines; j++) {
    const y = y0 + (j + 0.5) * step;
    const solid = castRay(list, [0, y, z], [1, 0, 0]).map((s): [number, number] => [s.t0, s.t1]);
    out.area += solid.reduce((a, [p, q]) => a + (q - p) * step, 0);
    out.rows.push({ y, solid, support: [] });
  }
  // Stützen aus den Säulen des Rasters
  for (const col of m.columns) {
    if (!supports(list, col).some(([a, b]) => z > a && z < b)) continue;
    out.supportArea += m.cell[0] * m.cell[1];
    const row = out.rows[Math.min(lines - 1, Math.floor((col.y - y0) / step))]!;
    const [a, b] = [col.x - m.cell[0] / 2, col.x + m.cell[0] / 2];
    const last = row.support[row.support.length - 1];
    if (last && Math.abs(last[1] - a) < 1e-6) last[1] = b;
    else row.support.push([a, b]);
  }
  return out;
}
/** Stützen im selben Schnitt: je Säule des Rasters [x von, x bis, z von, z bis]. */
export function profileSupports(list: readonly Body[], m: Measured): [number, number, number, number][] {
  const near = m.columns.reduce((a, c) => (Math.abs(c.y) < Math.abs(a) ? c.y : a), Infinity);
  return m.columns.filter((c) => c.y === near).flatMap((c) => supports(list, c).map(([a, b]): [number, number, number, number] => [c.x - m.cell[0] / 2, c.x + m.cell[0] / 2, a, b]));
}
/** Senkrechter Schnitt durch die Mitte (y = 0), Schicht für Schicht mit ihrer Treppe. */
export function profile(list: readonly Body[], height: number, layers: number): { n: number; spans: [number, number][] }[] {
  return Array.from({ length: layers }, (_, i) => ({ n: i + 1, spans: castRay(list, [0, 0.01, layerZ(i + 1, height)], [1, 0, 0]).map((s): [number, number] => [s.t0, s.t1]) }));
}
