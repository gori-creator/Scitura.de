/**
 * Gemeinsamer Aufbau der Ansichten: Diagrammkarte links (am Handy oben), daneben
 * (darunter) Tabelle, Meldung, ggf. ein Zusatzbild und Fotokacheln.
 */
import type { Rect } from '../../../sim-core';
import { banner, bannerHeight, card, columns, table, type Message, type TableOptions, type View } from './common';
import { photoGrid, type Photo } from './tiles';

export interface Side {
  head: readonly string[];
  rows: readonly (readonly string[])[];
  table?: TableOptions;
  msg: Message;
  photos: readonly Photo[];
  /** Zusätzliche Grafik unter der Meldung (am Handy unter der Tabelle) mit ihrer Höhe. */
  extra?: { h: number; draw: (r: Rect) => void };
}

/** Höhe, die am Handy für zwei Fotokacheln mit Unterschrift frei bleibt. */
export const PHOTO_ROW = 112;

/**
 * Zeichnet Karte, Tabelle, Meldung und Fotos und gibt die Fläche für das Diagramm zurück.
 * Am Handy bestimmt der Platzbedarf darunter die Höhe des Diagramms.
 */
export function frame(v: View, r: Rect, y: number, side: Side): Rect {
  const col = columns(v, r, y);
  const bottom = r.y + r.h - 6;
  const rowH = side.table?.rowH ?? (col.wide ? 24 : 19);
  const extraH = side.extra ? side.extra.h + 8 : 0;
  let diagram: Rect;
  let tx: Rect;
  if (col.wide) {
    diagram = { x: col.left.x, y, w: col.left.w, h: bottom - y };
    tx = { x: col.right.x, y, w: col.right.w, h: bottom - y };
  } else {
    const below = rowH * (side.rows.length + 1) + bannerHeight(v, side.msg, col.left.w) + 8 + extraH + PHOTO_ROW + 14;
    const h = Math.max(230, Math.min(400, bottom - y - below));
    diagram = { x: col.left.x, y, w: col.left.w, h };
    tx = { x: col.left.x, y: y + h + 8, w: col.left.w, h: bottom - y - h - 8 };
  }
  card(v, diagram);
  let ym = tx.y + table(v, tx.x, tx.y, tx.w, side.head, side.rows, { ...side.table, rowH }) + 8;
  ym += banner(v, tx.x, ym, tx.w, side.msg) + 8;
  if (side.extra) {
    side.extra.draw({ x: tx.x, y: ym, w: tx.w, h: side.extra.h });
    ym += side.extra.h + 8;
  }
  photoGrid(v, tx.x, ym, tx.w, bottom, side.photos, col.wide ? 170 : 110);
  return { x: diagram.x + 2, y: diagram.y + 2, w: diagram.w - 4, h: diagram.h - 4 };
}
