/** Kleine Zeichenhilfen der Ansichten (über den Bio-Kern hinaus). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, wrap, type BioView } from '../../../sim-core/bio';

export interface ChipOptions {
  active?: boolean;
  color?: string;
  size?: number;
  /** abweichender Text für Vorlesehilfen */
  aria?: string;
}

/** Antippbarer Knopf im Bild; lange Wörter werden verkleinert, sonst umbrochen. */
export function chip(v: BioView, r: Rect, text: string, id: string, o: ChipOptions = {}): void {
  const g = v.g;
  const color = o.color ?? v.th.series[0]!;
  const on = !!o.active;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(10, r.h / 2));
  g.fillStyle = on ? withAlpha(color, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.18);
  g.lineWidth = on ? 2 : 1;
  g.stroke();
  g.restore();
  const weight = on ? 700 : 500;
  let size = o.size ?? 13;
  while (size > 10 && measure(v, text, size, weight) > r.w - 6) size -= 0.5;
  const lines = wrap(v, text, r.w - 6, size, weight).slice(0, 2);
  lines.forEach((ln, i) => label(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * size * 1.15 + 0.5, { size, align: 'center', weight }));
  v.hit(id, r, o.aria ?? text);
}

/** Farbpunkt mit Text; gibt die Breite zurück. */
export function swatch(v: BioView, x: number, y: number, color: string, text: string, size = 12.5): number {
  v.g.fillStyle = color;
  roundRect(v.g, x, y - 6, 8, 12, 3);
  v.g.fill();
  return 14 + label(v, text, x + 14, y, { size });
}

/** Legende „vom Vater / von der Mutter“; gibt die Höhe zurück. */
export function legend(v: BioView, x: number, y: number, w: number, colors: [string, string], texts: [string, string]): number {
  const a = swatch(v, x, y, colors[0], texts[0]);
  if (a + 140 < w) {
    swatch(v, x + a + 16, y, colors[1], texts[1]);
    return 18;
  }
  swatch(v, x, y + 18, colors[1], texts[1]);
  return 36;
}

/** Innenfläche mit Rand */
export const inset = (r: Rect, pad: number): Rect => ({ x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad });
