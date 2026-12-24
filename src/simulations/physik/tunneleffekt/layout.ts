/** Gemeinsamer Seitenaufbau: breit zwei Spalten, am Handy untereinander mit Platz für die Fotos. */
import type { Rect } from '../../../sim-core';
import { banner, bannerHeight, type Message, type View } from './common';
import { photoGrid, type Shot } from './tiles';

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
export const PHOTO_ROOM = 122;

export function page(v: View, r: Rect, y: number, share = 0.58): Page {
  const wide = !v.compact && r.w >= 620;
  const w = r.w - 16;
  const h = r.y + r.h - 8 - y;
  const bottom = r.y + r.h - 6;
  if (!wide) {
    const all = { x: r.x + 8, y, w, h };
    return { wide, left: all, right: all, bottom, limit: bottom - PHOTO_ROOM };
  }
  const lw = Math.round((w - 12) * share);
  return { wide, left: { x: r.x + 8, y, w: lw, h }, right: { x: r.x + 20 + lw, y, w: w - lw - 12, h }, bottom, limit: bottom };
}

/** Meldung (falls Platz) und Fotos ab Höhe `y`. */
export function tail(v: View, p: Page, y: number, message: Message, shots: readonly Shot[]): void {
  const rect = p.wide ? p.right : p.left;
  let top = y;
  if (p.wide) {
    top += banner(v, rect.x, top, rect.w, message) + 8;
    photoGrid(v, rect.x, top, rect.w, p.bottom, shots, 170);
    return;
  }
  if (p.limit - top >= bannerHeight(v, message, rect.w)) top += banner(v, rect.x, top, rect.w, message) + 8;
  top = Math.min(Math.max(top, p.limit - 40), p.bottom - 92);
  photoGrid(v, rect.x, Math.max(top, y), rect.w, p.bottom, shots, 150);
}
