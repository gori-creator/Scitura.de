/** Ansicht „Bildfarben“: die Farben eines Pixelbildes zu k Gruppen zusammenfassen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, line, title, type Message, type Tv, type View } from './common';
import { colorCount, HEIGHT, picture, quantize, storage, WIDTH, type Color, type PictureId, type Quantized } from './image';
import { lines } from './parts';
import { photos } from './tiles';

export interface ColorState {
  id: PictureId;
  k: number;
  hidden: boolean;
}

const images = new Map<string, Color[]>();
const results = new Map<string, Quantized>();
export function colorData(id: PictureId, k: number): { pixels: Color[]; q: Quantized; original: number } {
  let pixels = images.get(id);
  if (!pixels) images.set(id, (pixels = picture(id)));
  let q = results.get(`${id}-${k}`);
  if (!q) results.set(`${id}-${k}`, (q = quantize(pixels, k)));
  return { pixels, q, original: colorCount(pixels) };
}

export function colorMessage(v: Tv, s: ColorState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const { q, original } = colorData(s.id, s.k);
  const st = storage(WIDTH * HEIGHT, s.k);
  return { text: v.tr('cMsg', { n: v.fmt.num(original), k: s.k, p: Math.round((st.after / st.before) * 100), d: v.fmt.num(q.meanError, 1) }), tone: 'info' };
}

/** Rechnung zum Speicherbedarf, Zeile für Zeile. */
export function storageLines(v: Tv, k: number, hidden: boolean): string[] {
  const px = WIDTH * HEIGHT;
  const st = storage(px, k);
  const q = (x: number) => (hidden ? '?' : v.fmt.num(x));
  return [
    v.tr('cBefore', { px: v.fmt.num(px), a: q(st.before), b: q(st.before / 8) }),
    v.tr('cImage', { px: v.fmt.num(px), i: q(st.indexBits), a: q(st.image) }),
    v.tr('cPalette', { k, a: q(st.palette) }),
    v.tr('cAfter', { a: q(st.after), b: q(Math.ceil(st.after / 8)) }),
  ];
}

const css = (c: readonly number[]): string => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;

function drawPixels(v: View, r: Rect, pixels: readonly Color[]): void {
  const g = v.g;
  const s = Math.min(r.w / WIDTH, r.h / HEIGHT);
  const x0 = r.x + (r.w - s * WIDTH) / 2;
  g.save();
  pixels.forEach((c, i) => {
    g.fillStyle = css(c);
    const x = x0 + (i % WIDTH) * s;
    const y = r.y + Math.floor(i / WIDTH) * s;
    g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(s) + 1, Math.ceil(s) + 1);
  });
  g.restore();
}

export function drawColors(v: View, r: Rect, s: ColorState): void {
  const m = colorMessage(v, s);
  const { pixels, q, original } = colorData(s.id, s.k);
  title(v, v.tr('cTitle'), r.w, `k = ${s.k}`);
  const bw = r.w - 16;
  const bh = bannerHeight(v, m, bw);
  const bottom = r.h - bh - 14;
  banner(v, 8, r.h - bh - 8, bw, m);
  const wide = !v.compact;
  const half = (bw - 10) / 2;
  const ih = Math.min(half * (HEIGHT / WIDTH), wide ? bottom * 0.56 : 170);
  let y = 32;
  line(v, v.tr('cOriginal', { n: v.fmt.num(original) }), 8, y + 13, half, { weight: 700 });
  line(v, v.tr('cReduced', { k: s.k }), 18 + half, y + 13, half, { weight: 700 });
  y += 19;
  drawPixels(v, { x: 8, y, w: half, h: ih }, pixels);
  drawPixels(v, { x: 18 + half, y, w: half, h: ih }, s.hidden ? pixels.map(() => [128, 128, 128] as Color) : q.pixels);
  y += ih + 8;
  const lw = wide ? bw * 0.55 : bw;
  line(v, v.tr('cPaletteHead'), 8, y + 12, lw, { weight: 700 });
  y += 18;
  const cols = Math.max(4, Math.min(8, Math.floor(lw / 44)));
  const sw = Math.min(52, (lw - (cols - 1) * 5) / cols);
  const sh = 24;
  q.palette.forEach((c, i) => {
    const x = 8 + (i % cols) * (sw + 5);
    const top = y + Math.floor(i / cols) * (sh + 22);
    v.g.save();
    v.g.fillStyle = s.hidden ? withAlpha(v.th.text, 0.15) : css(c);
    v.g.fillRect(x, top, sw, sh);
    v.g.strokeStyle = withAlpha(v.th.text, 0.4);
    v.g.strokeRect(x, top, sw, sh);
    v.g.restore();
    line(v, s.hidden ? '?' : v.fmt.num(q.counts[i]!), x + sw / 2, top + sh + 14, sw + 4, { size: 12, align: 'center', color: v.th.muted });
  });
  const after = y + Math.ceil(q.palette.length / cols) * (sh + 22);
  const list = storageLines(v, s.k, s.hidden);
  if (wide) {
    const x = lw + 24;
    const w = r.w - x - 8;
    line(v, v.tr('cStore'), x, y - 6, w, { weight: 700 });
    const h = lines(v, list, x, y, w);
    photos(v, x, y + h + 8, w, bottom, [{ key: 'farbkasten', caption: 'pPaint' }]);
    photos(v, 8, after + 4, lw, bottom, [{ key: 'faecher', caption: 'pSamples' }, { key: 'stifte', caption: 'pPens' }]);
    return;
  }
  line(v, v.tr('cStore'), 8, after + 14, bw, { weight: 700 });
  const h = lines(v, list, 8, after + 20, bw);
  photos(v, 8, after + 26 + h, bw, bottom, [{ key: 'faecher', caption: 'pSamples' }, { key: 'farbkasten', caption: 'pPaint' }], 140);
}
