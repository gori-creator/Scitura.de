/** Ansicht „Verstecken“: Original und verändertes Bild, darunter ein Pixel mit seinen Bits vorher und nachher. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { bits, difference, embed, extract, IMG_H, IMG_W, messageBits, picture, pixelsFor, type Diff, type ImageId, type Pixels } from './model';
import { badColor, drawByte, drawMessage, drawPixels, fitImage, footer, markPixel, rgb, swatch, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface HideState {
  message: string;
  k: number;
  pixel: number;
  before: Pixels;
  after: Pixels;
  /** Pixel, die Bits der Nachricht (mit Endezeichen) tragen. */
  used: number;
  diff: Diff;
  hidden: boolean;
}
export function hideState(message: string, image: ImageId, k: number, pixel: number): Omit<HideState, 'hidden'> {
  const before = picture(image);
  const stream = messageBits(message);
  const after = embed(before, stream, k);
  return { message, k, pixel: Math.min(before.length / 3 - 1, Math.max(0, pixel)), before, after, used: pixelsFor(message.length, k), diff: difference(before, after, Math.ceil(stream.length / k)) };
}
/** Zeichen der Nachricht, zu dem das erste Bit des Pixels gehört (Ende = Länge der Nachricht). */
export const charAt = (s: Pick<HideState, 'pixel' | 'k'>): number => Math.floor((s.pixel * 3 * s.k) / 8);
/** Zahl der geänderten Farbwerte im gewählten Pixel. */
export const changedIn = (s: Pick<HideState, 'before' | 'after' | 'pixel'>): number => [0, 1, 2].filter((c) => s.before[s.pixel * 3 + c] !== s.after[s.pixel * 3 + c]).length;
export function hideMessage(v: Tv, s: HideState): Message {
  if (s.pixel >= s.used) return { text: v.tr('hOutside', { n: s.pixel + 1, u: s.used }), tone: 'info' };
  if (s.hidden) return { text: v.tr('hAsk', { n: s.pixel + 1 }), tone: 'info' };
  const n = changedIn(s);
  const vars = { n: s.pixel + 1, c: n, m: 2 ** s.k - 1, s: v.tr(s.k <= 2 ? 'hUnseen' : 'hHardly') };
  if (s.k >= 5) return { text: v.tr('hVisible', vars), tone: 'no' };
  return { text: v.tr(n === 0 ? 'hNone' : n === 1 ? 'hOne' : 'hSome', vars), tone: 'ok' };
}
export function drawHide(v: View, r: Rect, s: HideState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('hTitle'), r.w, v.tr('hUsed', { u: s.used }));
  const end = footer(v, r, hideMessage(v, s));
  const w = wide ? 270 : (r.w - 24) / 2;
  const a = fitImage({ x: 8, y: 48, w, h: 200 });
  const b = { ...a, x: 8 + w + (wide ? 16 : 8) };
  heading(v, v.tr('hBefore'), a.x, 42);
  heading(v, v.tr('hAfter'), b.x, 42);
  drawPixels(v, a, s.before);
  drawPixels(v, b, s.after);
  for (const [q, id] of [
    [a, 'i'],
    [b, 'j'],
  ] as const) {
    markPixel(v, q, s.pixel);
    v.hit(id, q);
  }
  const y = a.y + a.h + 14;
  if (wide) {
    drawPixel(v, { x: 8, y, w: 556, h: end - y }, s);
    drawText(v, { x: b.x + b.w + 20, y: 30, w: r.w - b.x - b.w - 28, h: end - 30 }, s);
  } else {
    const h = drawPixel(v, { x: 8, y, w: r.w - 16, h: 0 }, s);
    drawText(v, { x: 8, y: y + h + 4, w: r.w - 16, h: end - y - h - 4 }, s);
  }
}
/** Tabelle eines Pixels: je Farbe Wert und Bits vorher und nachher. */
function drawPixel(v: View, r: Rect, s: HideState): number {
  const wide = !v.compact;
  const at = s.pixel * 3;
  const secret = s.hidden && s.pixel < s.used;
  heading(v, v.tr('hPixel', { n: s.pixel + 1, x: (s.pixel % IMG_W) + 1, y: Math.floor(s.pixel / IMG_W) + 1 }), r.x, r.y + 12);
  const nav = 46;
  const right = r.x + r.w;
  for (const [id, x, sign] of [
    ['prev', right - nav * 2 - 6, '‹'],
    ['next', right - nav, '›'],
  ] as const) {
    const q: Rect = { x, y: r.y - 6, w: nav, h: 44 };
    chip(v, { ...q, h: 34 }, sign, { size: 20 });
    v.hit(id, q, v.tr(id === 'prev' ? 'hPrev' : 'hNext'));
  }
  const size = wide ? 22 : 17;
  const rowH = wide ? 34 : 50;
  const top = r.y + (wide ? 34 : 38);
  const x1 = r.x + (wide ? 58 : 40);
  const x2 = wide ? r.x + 306 : x1;
  for (let c = 0; c < 3; c++) {
    const [p, q] = [s.before[at + c]!, s.after[at + c]!];
    const y = top + c * rowH;
    text(v, v.tr(`${wide ? 'color' : 'colorS'}${c}`), r.x, y + size / 2 + 1, { size: wide ? 13 : 12, weight: 700, base: 'middle' });
    const bw = drawByte(v, x1, y, size, p, s.k);
    text(v, String(p), x1 + bw + 6, y + size / 2 + 1, { size: 14, base: 'middle' });
    const y2 = wide ? y : y + size + 4;
    if (wide) text(v, '→', x2 - 16, y + size / 2 + 1, { size: 16, align: 'center', base: 'middle', color: v.th.muted });
    drawByte(v, x2, y2, size, q, s.k, { hidden: secret, flips: p ^ q });
    const d = q - p;
    const label = secret ? '?' : `${q}${d ? ` (${d > 0 ? '+' : '−'}${Math.abs(d)})` : ` (${wide ? v.tr('hSame') : '='})`}`;
    text(v, label, x2 + bw + 6, y2 + size / 2 + 1, { size: 14, weight: d && !secret ? 700 : 400, base: 'middle', color: d && !secret ? badColor(v) : v.th.text });
  }
  const sw: Rect = wide ? { x: x1, y: top + rowH * 3 + 2, w: 160, h: 26 } : { x: right - 84, y: top, w: 84, h: 62 };
  if (wide) {
    if (r.y + r.h - sw.y > 26) {
      swatch(v, sw, rgb(s.before, s.pixel));
      swatch(v, { ...sw, x: x2 }, secret ? v.th.bg : rgb(s.after, s.pixel));
      if (secret) text(v, '?', x2 + 80, sw.y + 14, { size: 14, align: 'center', base: 'middle' });
    }
  } else {
    swatch(v, sw, rgb(s.before, s.pixel));
    swatch(v, { ...sw, y: sw.y + 72 }, secret ? v.th.bg : rgb(s.after, s.pixel));
  }
  return (wide ? 34 : 38) + rowH * 3;
}
/** Nachricht mit dem Zeichen, das gerade in diesem Pixel steckt, und seinen acht Bits. */
function drawText(v: View, r: Rect, s: HideState): void {
  const wide = !v.compact;
  heading(v, v.tr('hMessage'), r.x, r.y + 12);
  const list = [...s.message, '∎'];
  const at = s.pixel < s.used ? Math.min(list.length - 1, charAt(s)) : -1;
  const from = Math.max(0, Math.min(list.length - 28, at - 13));
  const shown = wide ? list : list.slice(from, from + 28);
  let y = r.y + 20 + drawMessage(v, r.x, r.y + 20, r.w, shown, wide ? at : at - from, wide ? 24 : 22);
  const c = list[at];
  if (c !== undefined) {
    const code = c === '∎' ? 0 : c.charCodeAt(0);
    const used = paragraph(v, v.tr(code ? 'hChar' : 'hEnd', { c: c === ' ' ? '␣' : c, n: code }), r.x, y + 4, r.w, { size: 12.5, weight: 700, maxLines: 3 });
    text(v, bits(code), r.x, y + used + 16, { size: 15, weight: 700, mono: true });
    y += used + 26;
  }
  if (r.y + r.h - y > 90) drawTile(v, { x: r.x, y: y + 6, w: r.w, h: Math.min(170, r.y + r.h - y - 8) }, 'kamera');
}
/** Pixel unter einem Punkt des Bilds. */
export function pixelAt(r: Rect, x: number, y: number): number {
  const cx = Math.min(IMG_W - 1, Math.max(0, Math.floor(((x - r.x) / r.w) * IMG_W)));
  const cy = Math.min(IMG_H - 1, Math.max(0, Math.floor(((y - r.y) / r.h) * IMG_H)));
  return cy * IMG_W + cx;
}
export const roundTrip = (s: Pick<HideState, 'after' | 'k'>): string | null => extract(s.after, s.k);
