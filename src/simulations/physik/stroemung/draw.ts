/** Gemeinsame Zeichnungen der Strömungsansichten: Rohr, Teilchen, Wasserflächen. */
import { withAlpha } from '../../../sim-core';
import { waterColor, type View } from './common';
import { areaRatioAt } from './model';

export interface PipeGeo {
  x0: number;
  x1: number;
  /** Höhe der Rohrachse. */
  cy: number;
  /** Halbe Höhe des weiten Rohrs in Pixeln. */
  R: number;
  ratio: number;
}

export const pipeX = (g: PipeGeo, u: number): number => g.x0 + (g.x1 - g.x0) * u;
/** Halbe Rohrhöhe an der Stelle u (Durchmesser ∝ √Fläche). */
export const pipeHalf = (g: PipeGeo, u: number): number => g.R * Math.sqrt(areaRatioAt(u, g.ratio));

/** Wasserfüllung und Wände; `gaps` sind Stellen, an denen oben ein Steigrohr abzweigt. */
export function drawPipe(v: View, geo: PipeGeo, gaps: readonly number[] = [], gapWidth = 0): void {
  const g = v.g;
  const n = 200;
  g.save();
  g.fillStyle = withAlpha(waterColor(v), v.th.dark ? 0.2 : 0.14);
  g.beginPath();
  for (let i = 0; i <= n; i++) g.lineTo(pipeX(geo, i / n), geo.cy - pipeHalf(geo, i / n));
  for (let i = n; i >= 0; i--) g.lineTo(pipeX(geo, i / n), geo.cy + pipeHalf(geo, i / n));
  g.closePath();
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  for (const side of [-1, 1]) {
    g.beginPath();
    let pen = false;
    for (let i = 0; i <= 2 * n; i++) {
      const u = i / (2 * n);
      const x = pipeX(geo, u);
      if (side < 0 && gaps.some((t) => Math.abs(x - pipeX(geo, t)) < gapWidth / 2)) {
        pen = false;
        continue;
      }
      const y = geo.cy + side * pipeHalf(geo, u);
      if (pen) g.lineTo(x, y);
      else g.moveTo(x, y);
      pen = true;
    }
    g.stroke();
  }
  g.restore();
}

/** Fester Zufall je Teilchen (0 … 1), damit Bilder gleich bleiben. */
export const hash = (i: number, salt = 0): number => {
  const x = Math.sin((i + 1) * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Laufzeit-Tabelle: Ein Teilchen braucht für ein Stück du eine Zeit proportional zur
 * Querschnittsfläche (v = Q/A). Daraus ergibt sich die Lage zu jeder Zeit ohne Zustand.
 */
export function travelTable(ratio: number, n = 240): number[] {
  const out = [0];
  for (let i = 1; i <= n; i++) out.push(out[i - 1]! + areaRatioAt((i - 0.5) / n, ratio) / n);
  return out;
}

/** Umkehrung der Laufzeit-Tabelle: Stelle u zur Zeit τ. */
export function positionAt(table: readonly number[], tau: number): number {
  const total = table[table.length - 1]!;
  const t = ((tau % total) + total) % total;
  let lo = 0;
  let hi = table.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (table[mid]! <= t) lo = mid;
    else hi = mid;
  }
  const span = table[hi]! - table[lo]!;
  return (lo + (span > 0 ? (t - table[lo]!) / span : 0)) / (table.length - 1);
}

export function dotAt(v: View, x: number, y: number, r: number, color: string): void {
  v.g.save();
  v.g.fillStyle = color;
  v.g.beginPath();
  v.g.arc(x, y, r, 0, Math.PI * 2);
  v.g.fill();
  v.g.restore();
}
