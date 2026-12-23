/** Ansicht „Speicherbedarf“: Dateigröße als Vektor- und als Rastergrafik, abhängig von Bildbreite und Motiv. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { rasterBytes } from './drawing';
import { bars, bytes, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

/** Speicherbedarf eines Objekts als SVG-Text, gerundet. */
export const PER_SHAPE = 50;
/** Druck in guter Qualität: 300 Pixel je Zoll (2,54 cm). */
export const DPI = 300;
/** Motive: Zahl der Objekte, die man für eine Vektorgrafik bräuchte (Schätzwerte). */
export const MOTIFS = { schild: 10, plan: 2000, foto: 1_000_000 } as const;
export type Motif = keyof typeof MOTIFS;
export const WIDTHS = [200, 500, 1000, 2000, 4000] as const;
const PHOTO: Record<Motif, ImageKey> = { schild: 'schild', plan: 'karte', foto: 'papagei' };

export interface SizeView {
  motif: Motif;
  /** Bildbreite in Pixeln; die Höhe ist drei Viertel davon. */
  width: number;
  height: number;
  shapes: number;
  vector: number;
  raster: number;
  hidden: boolean;
}
export function sizeView(motif: Motif, width: number): Omit<SizeView, 'hidden'> {
  const height = Math.round((width * 3) / 4);
  const shapes = MOTIFS[motif];
  return { motif, width, height, shapes, vector: shapes * PER_SHAPE, raster: rasterBytes(width, height) };
}
/** Druckbreite in cm bei 300 dpi. */
export const printWidth = (width: number): number => (width / DPI) * 2.54;

export function sizeMessage(tv: Tv, s: SizeView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const smaller = s.vector < s.raster;
  const factor = Math.max(s.vector, s.raster) / Math.min(s.vector, s.raster);
  if (factor < 1.05) return { text: tr('gSame'), tone: 'info' };
  return { text: tr(smaller ? 'gVector' : 'gRaster', { x: fmt.num(factor, factor < 10 ? 1 : 0) }), tone: smaller ? 'ok' : 'info' };
}

export function drawSize(v: View, r: Rect, s: SizeView): void {
  const { tr, fmt } = v;
  const wide = !v.compact;
  titleRow(v, tr('gTitle'), r.w, tr('gPixels', { w: fmt.num(s.width, 0), h: fmt.num(s.height, 0) }));
  const bottom = footer(v, r, sizeMessage(v, s));
  const w = wide ? 470 : r.w - 16;
  let y = 38;
  y += paragraph(v, tr('gMotif', { m: tr(`motif_${s.motif}`), n: fmt.num(s.shapes, 0) }), 8, y, w, { size: 13.5, maxLines: 3 }) + 8;
  heading(v, tr('zSizes'), 8, y + 11);
  bars(v, { x: 8, y: y + 18, w, h: 60 }, [
    { name: tr('vectorName'), value: s.hidden ? null : s.vector, label: bytes(v, s.vector), color: okColor(v) },
    { name: tr('rasterName'), value: s.hidden ? null : s.raster, label: bytes(v, s.raster), color: warmColor(v) },
  ]);
  y += 92;
  y += drawTable(v, { x: 8, y, w, h: 0 }, s) + 8;
  y += paragraph(v, tr('gPrint', { c: fmt.num(printWidth(s.width), 1), w: fmt.num(s.width, 0) }), 8, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
  if (wide) {
    const x = w + 32;
    const tw = r.w - 8 - x;
    const h = (bottom - 38 - 14) / 2;
    drawTile(v, { x, y: 38, w: tw, h }, PHOTO[s.motif], s.hidden ? '' : tr(`pic_${s.motif}`));
    drawTile(v, { x, y: 52 + h, w: tw, h }, 'plakat', tr('picPoster'));
    if (bottom - y > 64) drawTile(v, { x: 8, y, w, h: bottom - y }, 'plotter', tr('picPlotter'));
  } else if (bottom - y > 80) drawTile(v, { x: 8, y, w, h: bottom - y }, PHOTO[s.motif]);
}
const wideOr = (v: View, wide: number, compact: number): number => (v.compact ? compact : wide);
/** Dasselbe Motiv bei fünf Bildbreiten: Nur die Rastergrafik wächst. */
function drawTable(v: View, r: Rect, s: SizeView): number {
  const { tr, fmt } = v;
  const cols = [wideOr(v, 0.2, 0.27), 0.63, 1].map((k) => r.x + r.w * k);
  const head = { size: 11.5, weight: 600, color: v.th.muted, align: 'right' } as const;
  [tr('colWidth'), tr('vectorName'), tr('rasterName')].forEach((t, i) => text(v, t, cols[i]!, r.y + 11, head));
  const rowH = v.compact ? 21 : 19;
  WIDTHS.forEach((w, i) => {
    const y = r.y + 18 + i * rowH + rowH / 2;
    const at = sizeView(s.motif, w);
    // Fett ist die kleinere Datei; verdeckt würde das die Lösung verraten
    const weight = (on: boolean) => (on && !s.hidden ? 700 : 400);
    const small = at.vector < at.raster;
    text(v, fmt.num(w, 0), cols[0]!, y, { size: 13, align: 'right', base: 'middle' });
    text(v, s.hidden ? '?' : bytes(v, at.vector), cols[1]!, y, { size: 13, weight: weight(small), align: 'right', base: 'middle' });
    text(v, s.hidden ? '?' : bytes(v, at.raster), cols[2]!, y, { size: 13, weight: weight(!small), align: 'right', base: 'middle' });
  });
  return 18 + WIDTHS.length * rowH;
}
