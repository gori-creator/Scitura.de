/**
 * Zahlen an den Pfeilen: Jedes Schild wandert so weit entlang seiner Kurve, bis
 * es weder ein anderes Schild noch einen Knoten oder Knotennamen überdeckt.
 */
import type { Rect } from '../../../sim-core';

export interface LabelSpot {
  x: number;
  y: number;
}

/** Überlappungsfläche zweier Rechtecke. */
const overlap = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Stellen auf der Kurve, in der Reihenfolge der Vorliebe. */
const TS = [0.45, 0.38, 0.55, 0.3, 0.62, 0.24, 0.72, 0.18, 0.8];
const LOOP_TS = [0.5, 0.36, 0.64, 0.26, 0.74];

export function placeLabels(
  items: { width: number; loop: boolean; length: number; at: (t: number) => LabelSpot }[],
  circles: { x: number; y: number; r: number }[],
  names: Rect[],
  bounds: Rect,
): LabelSpot[] {
  const out: LabelSpot[] = items.map(() => ({ x: 0, y: 0 }));
  const placed: Rect[] = [...names];
  // Zuerst die Schleifen und kurzen Pfeile; die langen haben am meisten Ausweichplatz
  const order = items.map((_, i) => i).sort((a, b) => Number(items[b]!.loop) - Number(items[a]!.loop) || items[a]!.length - items[b]!.length);
  for (const i of order) {
    const it = items[i]!;
    let best: { spot: LabelSpot; box: Rect; cost: number } | null = null;
    for (const t of it.loop ? LOOP_TS : TS) {
      const spot = it.at(t);
      const box = { x: spot.x - it.width / 2 - 2, y: spot.y - 11, w: it.width + 4, h: 22 };
      let cost = placed.reduce((s, p) => s + overlap(box, p), 0);
      for (const c of circles) {
        // Abstand vom Kreismittelpunkt zum nächsten Punkt des Schildes
        const dx = c.x - Math.max(box.x, Math.min(c.x, box.x + box.w));
        const dy = c.y - Math.max(box.y, Math.min(c.y, box.y + box.h));
        const gap = c.r - Math.hypot(dx, dy);
        if (gap > 0) cost += gap * it.width;
      }
      cost += (box.w * box.h - overlap(box, bounds)) * 2;
      if (!best || cost < best.cost - 0.5) best = { spot, box, cost };
      if (cost <= 0.5) break;
    }
    out[i] = best!.spot;
    placed.push(best!.box);
  }
  return out;
}
