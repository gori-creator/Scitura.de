/** Kleine Zeichenhilfen der Ansichten (über den Bio-Kern hinaus). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, wrap, type BioView } from '../../../sim-core/bio';

export interface ChipOptions {
  active?: boolean;
  color?: string;
  size?: number;
  /** richtig/falsch markieren */
  mark?: 'ok' | 'wrong';
}

/** Antippbarer Knopf im Bild; lange Wörter werden verkleinert, sonst umbrochen. */
export function chip(v: BioView, r: Rect, text: string, id: string, o: ChipOptions = {}): void {
  const g = v.g;
  const color = o.mark === 'ok' ? v.th.series[2]! : o.mark === 'wrong' ? v.th.series[1]! : (o.color ?? v.th.series[0]!);
  const on = o.active || !!o.mark;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(10, r.h / 2));
  g.fillStyle = on ? withAlpha(color, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.18);
  g.lineWidth = on ? 2 : 1;
  g.stroke();
  g.restore();
  let size = o.size ?? 13;
  while (size > 11 && measure(v, text, size, on ? 700 : 500) > r.w - 6) size -= 0.5;
  const lines = wrap(v, text, r.w - 6, size, on ? 700 : 500).slice(0, 2);
  lines.forEach((ln, i) => label(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * size * 1.15 + 0.5, { size, align: 'center', weight: on ? 700 : 500 }));
  v.hit(id, r, text);
}

/** Farbpunkt mit Text; gibt die Breite zurück. */
export function swatch(v: BioView, x: number, y: number, color: string, text: string, size = 12.5): number {
  v.g.fillStyle = color;
  roundRect(v.g, x, y - 6, 8, 12, 3);
  v.g.fill();
  return 14 + label(v, text, x + 14, y, { size });
}
