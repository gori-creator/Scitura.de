/** Gemeinsamer Seitenaufbau: breit zwei Spalten, am Handy untereinander mit Platz für zwei Fotos. */
import type { Rect } from '../../../sim-core';
import { banner, columns, type Message, type View } from './common';
import { photoGrid, type ImageKey } from './tiles';

export interface Shot {
  key: ImageKey;
  caption: string;
}

export interface Page {
  wide: boolean;
  /** Linke Spalte (Bild und Diagramm); am Handy die ganze Breite. */
  left: Rect;
  /** Rechte Spalte (Tabelle, Meldung, Fotos); am Handy die ganze Breite. */
  right: Rect;
  /** Unterkante für alles außer den Fotos am Handy. */
  limit: number;
  bottom: number;
}

/** Höhe der Fotoreihe, die am Handy immer frei bleibt. */
export const PHOTO_ROOM = 126;

export function page(v: View, r: Rect, y: number): Page {
  const col = columns(v, r, y, 0.56);
  const bottom = r.y + r.h - 6;
  return { wide: col.wide, left: col.left, right: col.right, bottom, limit: col.wide ? bottom : bottom - PHOTO_ROOM };
}

/** Meldung (falls Platz) und Fotos ab Höhe `y` in der rechten Spalte. */
export function tail(v: View, p: Page, y: number, message: Message, shots: readonly Shot[]): void {
  const rect = p.wide ? p.right : p.left;
  let top = y;
  const room = p.limit - top;
  if (p.wide || room >= 48) top += banner(v, rect.x, top, rect.w, message) + 8;
  const start = p.wide ? top : Math.min(Math.max(top, p.limit), p.bottom - 90);
  if (p.wide) photoGrid(v, rect.x, start, rect.w, p.bottom, shots, 160);
  else photoGrid(v, rect.x, Math.max(start, top), rect.w, p.bottom, shots.slice(0, 3), 150);
}
