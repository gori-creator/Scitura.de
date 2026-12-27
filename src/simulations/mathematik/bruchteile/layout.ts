/** Aufteilen der Bühne und gleich große Kacheln für mehrere Ganze. */
import type { Rect } from '../../../sim-core';

/** Szene und Textkarte: nebeneinander oder (hochkant) untereinander. */
export function regions(w: number, h: number, sceneShare = 0.6): { visual: Rect; panel: Rect } {
  if (w >= 640 || w >= h * 1.3) {
    const vw = Math.round(w * 0.65);
    return { visual: { x: 6, y: 6, w: vw - 9, h: h - 12 }, panel: { x: vw + 3, y: 6, w: w - vw - 9, h: h - 12 } };
  }
  const vh = Math.round(h * sceneShare);
  return { visual: { x: 6, y: 6, w: w - 12, h: vh - 9 }, panel: { x: 6, y: vh + 3, w: w - 12, h: h - vh - 9 } };
}

export const inset = (r: Rect, d: number): Rect => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });

/** `count` Kacheln mit Seitenverhältnis Breite/Höhe = `ar`, so groß wie möglich, mittig. */
export function tiles(area: Rect, count: number, ar: number, gap = 14): Rect[] {
  let best = { w: 0, cols: 1 };
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const w = Math.min((area.w - gap * (cols - 1)) / cols, ((area.h - gap * (rows - 1)) / rows) * ar);
    if (w > best.w + 0.5) best = { w, cols };
  }
  const { w, cols } = best;
  const h = w / ar;
  const rows = Math.ceil(count / cols);
  const y0 = area.y + (area.h - rows * h - (rows - 1) * gap) / 2;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, count - row * cols);
    const x0 = area.x + (area.w - inRow * w - (inRow - 1) * gap) / 2;
    return { x: x0 + (i % cols) * (w + gap), y: y0 + row * (h + gap), w, h };
  });
}
