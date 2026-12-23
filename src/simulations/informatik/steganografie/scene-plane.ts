/** Ansicht „Bitebenen“: ein Bit aller Pixel als Schwarz-Weiß-Bild, mit und ohne Nachricht. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { FILLS, filled, type Fill } from './data';
import { bitPlane, bits, IMAGE_IDS, smoothness, type ImageId, type Pixels } from './model';
import { drawBits, drawPixels, fitImage, footer, titleRow, warmColor, type Message, type Tv } from './parts';

export interface PlaneState {
  image: ImageId;
  /** Bit Nr. 1 (letztes) bis 8 (erstes). */
  plane: number;
  fill: Fill;
  pixels: Pixels;
  map: number[];
  hidden: boolean;
}
export function planeState(image: ImageId, plane: number, fill: Fill): Omit<PlaneState, 'hidden'> {
  const pixels = filled(image, fill);
  return { image, plane, fill, pixels, map: bitPlane(pixels, plane) };
}
/** Anteil gleicher Nachbarn in den oberen Zeilen, in denen eine lange Nachricht steht (0–1). */
export const topSmooth = (s: Pick<PlaneState, 'map'>): number => smoothness(s.map, 16);
export function planeMessage(v: Tv, s: PlaneState): Message {
  if (s.hidden) return { text: v.tr('pAsk'), tone: 'info' };
  const vars = { v: 2 ** (s.plane - 1), p: v.fmt.num(topSmooth(s) * 100, 0) };
  if (s.plane > 1) return { text: v.tr(s.plane >= 6 ? 'pHigh' : 'pMiddle', vars), tone: 'info' };
  if (s.fill === 'ohne') return { text: v.tr(s.image === 'himmel' ? 'pCleanSmooth' : 'pCleanNoisy', vars), tone: 'info' };
  if (s.fill === 'kurz') return { text: v.tr('pShort', vars), tone: 'info' };
  return s.image === 'himmel' ? { text: v.tr('pLongSmooth', vars), tone: 'no' } : { text: v.tr('pLongNoisy', vars), tone: 'ok' };
}
export function drawPlane(v: View, r: Rect, s: PlaneState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('pTitle'), r.w);
  const end = footer(v, r, planeMessage(v, s));
  const gap = wide ? 16 : 8;
  const w = (r.w - 16 - gap) / 2;
  const a = fitImage({ x: 8, y: 48, w, h: wide ? 236 : 240 });
  const b = { ...a, x: 8 + w + gap };
  heading(v, v.tr('pPicture'), a.x, 42);
  heading(v, v.tr('pPlane', { n: s.plane, v: 2 ** (s.plane - 1) }), b.x, 42);
  drawPixels(v, a, s.pixels);
  drawBits(v, b, s.map);
  let y = a.y + a.h + 12;
  // Bit wählen: Knöpfe in der Reihenfolge der Dualzahl, das letzte Bit rechts
  heading(v, v.tr('pPick'), 8, y + 11);
  y += 18;
  const cols = wide ? 8 : 4;
  const bw = (r.w - 16 - 6 * (cols - 1)) / cols;
  for (let i = 0; i < 8; i++) {
    const n = 8 - i;
    const q: Rect = { x: 8 + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * 50, w: bw, h: 44 };
    chip(v, q, String(2 ** (n - 1)), { active: n === s.plane, accent: n === 1 ? warmColor(v) : undefined });
    v.hit(`p${n}`, q, v.tr('pPlane', { n, v: 2 ** (n - 1) }));
  }
  y += wide ? 54 : 104;
  if (wide) {
    const half = (r.w - 32) / 2;
    drawChoices(v, { x: 8, y, w: half, h: 44 }, IMAGE_IDS, s.image, 'im', 'm');
    drawChoices(v, { x: 24 + half, y, w: half, h: 44 }, FILLS, s.fill, 'fill', 'n', s.hidden);
    return;
  }
  drawChoices(v, { x: 8, y, w: r.w - 16, h: 44 }, IMAGE_IDS, s.image, 'im', 'm');
  drawChoices(v, { x: 8, y: y + 50, w: r.w - 16, h: 44 }, FILLS, s.fill, 'fill', 'n', s.hidden);
  y += 108;
  if (end - y < 60) return;
  y += drawExample(v, { x: 8, y, w: r.w - 16, h: end - y }, s);
  if (end - y > 40) paragraph(v, v.tr('pHow'), 8, y, r.w - 16, { size: 12.5, color: v.th.muted, maxLines: 4 });
}
function drawChoices(v: View, r: Rect, list: readonly string[], now: string, key: string, id: string, secret = false): void {
  const w = (r.w - 6 * (list.length - 1)) / list.length;
  list.forEach((item, i) => {
    const q: Rect = { x: r.x + i * (w + 6), y: r.y, w, h: r.h };
    const label = v.tr(`${key}_${item}`);
    chip(v, q, label, { active: item === now && !secret, size: 12.5 });
    v.hit(`${id}${i}`, q, label);
  });
}
/** Grünwert des ersten Pixels mit dem gezeigten Bit. */
function drawExample(v: View, r: Rect, s: PlaneState): number {
  const value = s.pixels[1]!;
  heading(v, v.tr('pExample', { n: value }), r.x, r.y + 12);
  [...bits(value)].forEach((b, i) => {
    const on = 8 - i === s.plane;
    text(v, b, r.x + 6 + i * 20, r.y + 38, { size: 18, weight: on ? 700 : 400, mono: true, color: on ? v.th.text : v.th.muted });
    if (on) {
      v.g.fillStyle = warmColor(v);
      v.g.fillRect(r.x + 4 + i * 20, r.y + 43, 15, 3);
    }
  });
  return 56;
}
