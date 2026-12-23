/** Titelzeile jeder Ansicht: Überschrift, Kennzahl rechts und kleines Foto. */
import type { Rect } from '../../../sim-core';
import { line, measure, text, type View } from './common';
import { drawTile } from './tiles';

/** Zeichnet die Kopfzeile und gibt die y-Koordinate darunter zurück. */
export function header(v: View, r: Rect, title: string, photo = '', right = ''): number {
  const size = v.compact ? 14.5 : 16;
  const thumb = photo ? (v.compact ? 40 : 52) : 0;
  if (photo) drawTile(v, { x: r.x + r.w - 8 - thumb, y: r.y + 3, w: thumb, h: v.compact ? 30 : 36 }, photo);
  const rightEdge = r.x + r.w - 8 - (thumb ? thumb + 8 : 0);
  const rw = right ? measure(v, right, 12.5, 600) + 10 : 0;
  line(v, title, r.x + 8, r.y + 24, rightEdge - r.x - 8 - rw, { size, weight: 700 });
  if (right) text(v, right, rightEdge, r.y + 24, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  return r.y + (v.compact ? 36 : 42);
}
