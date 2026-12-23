/** Restlichen Platz unten mit Fotos füllen, damit keine großen leeren Flächen bleiben. */
import type { View } from './common';
import type { Txt } from './model';
import { drawTile, type ImageKey } from './tiles';

export interface Photo {
  key: ImageKey;
  /** Bildunterschrift. */
  caption: Txt;
}

/** Nebeneinander so viele Fotos, wie Platz haben (höchstens alle angegebenen). */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: Photo[]): void {
  const h = Math.min(250, bottom - y);
  if (h < 84) return;
  const count = Math.max(1, Math.min(list.length, Math.floor((w + 10) / Math.max(150, Math.min(230, h)))));
  const each = (w - (count - 1) * 10) / count;
  const tw = Math.min(each, Math.max(150, h * 1.6));
  const left = x + (w - (tw * count + 10 * (count - 1))) / 2;
  list.slice(0, count).forEach((p, i) => drawTile(v, { x: left + i * (tw + 10), y: bottom - h, w: tw, h }, p.key, v.t(p.caption)));
}
