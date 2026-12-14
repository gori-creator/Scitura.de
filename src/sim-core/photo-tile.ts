/**
 * Kleine Foto-Kacheln für Stoffe und Gegenstände (Info-Spalten, Karten, Auswahlleisten).
 *
 * Ein Foto zeigt nur den Stoff im Alltag und ersetzt nie eine berechnete Größe.
 * Fehlt das Bild, wird nichts gezeichnet (die Ansicht bleibt wie vorher).
 * Farben kommen aus dem übergebenen Theme; im Dunkelmodus liegt ein Schleier in
 * Hintergrundfarbe über dem Foto, damit helle Stoffe nicht blenden.
 */

import { measureSubText, roundRect, subText, withAlpha } from './draw';

export interface PhotoTheme {
  dark: boolean;
  bg: string;
  grid: string;
  text: string;
  muted: string;
  font: string;
}

export interface PhotoTileOptions {
  theme: PhotoTheme;
  /** Unterschrift unter dem Bild (leer: keine) */
  caption?: string;
  /** Schriftgröße der Unterschrift (mindestens 11) */
  captionSize?: number;
  /** Eckenradius */
  radius?: number;
}

export interface PhotoTileBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type ImgLike = CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };

const dims = (img: ImgLike): { w: number; h: number } => ({
  w: Number(img.naturalWidth ?? img.width) || 1,
  h: Number(img.naturalHeight ?? img.height) || 1,
});

/** Text auf die Breite kürzen (mit „…“), damit er nie aus der Kachel läuft. */
function fitCaption(g: CanvasRenderingContext2D, text: string, size: number, font: string, maxW: number): string {
  const style = { size, family: font, weight: 600, color: '#000' };
  if (measureSubText(g, text, style) <= maxW) return text;
  let t = text;
  while (t.length > 1 && measureSubText(g, t + '…', style) > maxW) t = t.slice(0, -1);
  return t + '…';
}

/**
 * Zeichnet ein Foto in einer Kachel (Bild passend eingepasst, Unterschrift unten).
 * Gibt `false` zurück, wenn kein Bild da ist oder die Box zu klein ist.
 */
export function drawPhotoTile(g: CanvasRenderingContext2D, img: ImgLike | null | undefined, box: PhotoTileBox, o: PhotoTileOptions): boolean {
  if (!img || box.w < 24 || box.h < 24) return false;
  const t = o.theme;
  const size = Math.max(11, o.captionSize ?? 11);
  const capH = o.caption ? size + 8 : 0;
  const pad = 4;
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, o.radius ?? 8);
  g.fillStyle = withAlpha(t.bg, t.dark ? 0.55 : 0.7);
  g.fill();
  g.lineWidth = 1;
  g.strokeStyle = t.grid;
  g.stroke();
  const area = { x: box.x + pad, y: box.y + pad, w: box.w - 2 * pad, h: box.h - 2 * pad - capH };
  if (area.w > 8 && area.h > 8) {
    const d = dims(img);
    const s = Math.min(area.w / d.w, area.h / d.h);
    const w = d.w * s;
    const h = d.h * s;
    const x = area.x + (area.w - w) / 2;
    const y = area.y + (area.h - h) / 2;
    g.drawImage(img, x, y, w, h);
    if (t.dark) {
      g.fillStyle = withAlpha(t.bg, 0.3);
      g.fillRect(x, y, w, h);
    }
  }
  if (o.caption) {
    const text = fitCaption(g, o.caption, size, t.font, box.w - 8);
    subText(g, text, box.x + box.w / 2, box.y + box.h - capH / 2 - 1, { size, family: t.font, weight: 600, color: t.muted, align: 'center' });
  }
  g.restore();
  return true;
}

export interface PhotoRowItem {
  img: ImgLike | null | undefined;
  caption?: string;
}

/**
 * Mehrere Kacheln nebeneinander in einer Box (gleich breit, höchstens `maxTile` breit,
 * Abstand `gap`). Kacheln ohne Bild werden übersprungen. Gibt die Zahl gezeichneter Kacheln zurück.
 */
export function drawPhotoRow(g: CanvasRenderingContext2D, items: readonly PhotoRowItem[], box: PhotoTileBox, o: Omit<PhotoTileOptions, 'caption'> & { gap?: number; maxTile?: number }): number {
  const list = items.filter((i) => i.img);
  if (!list.length) return 0;
  const gap = o.gap ?? 6;
  const tileW = Math.min(o.maxTile ?? box.h * 1.3, (box.w - gap * (list.length - 1)) / list.length);
  const total = tileW * list.length + gap * (list.length - 1);
  let x = box.x + (box.w - total) / 2;
  let n = 0;
  for (const it of list) {
    if (drawPhotoTile(g, it.img, { x, y: box.y, w: tileW, h: box.h }, { ...o, caption: it.caption })) n++;
    x += tileW + gap;
  }
  return n;
}
