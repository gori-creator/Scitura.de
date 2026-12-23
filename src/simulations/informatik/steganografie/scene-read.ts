/** Ansicht „Auslesen“: Farbwert für Farbwert das letzte Bit sammeln, je acht Bits ein Zeichen. */
import type { Rect } from '../../../sim-core';
import { chip, heading, text, type View } from './common';
import { FOUND, foundPixels, type Found } from './data';
import { bits, lowBits, type Pixels } from './model';
import { drawMessage, drawPixels, fitImage, footer, mainColor, markPixel, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface ReadState {
  found: Found;
  pixels: Pixels;
  /** Gelesene Bits; am Ende steht das Endezeichen. */
  read: number;
  total: number;
  stream: string;
  /** Fertig gelesene Zeichen. */
  text: string;
  hidden: boolean;
}
export function readState(id: unknown, read: number, lang: 'de' | 'en'): Omit<ReadState, 'hidden'> {
  const found = FOUND.find((f) => f.id === id) ?? FOUND[0]!;
  const pixels = foundPixels(found, lang);
  const total = (found.message[lang].length + 1) * 8;
  const n = Math.min(total, Math.max(0, Math.floor(read)));
  const stream = lowBits(pixels, 1, n);
  let out = '';
  for (let i = 0; i + 8 <= Math.min(n, total - 8); i += 8) out += String.fromCharCode(parseInt(stream.slice(i, i + 8), 2));
  return { found, pixels, read: n, total, stream, text: out };
}
export function readMessage(v: Tv, s: ReadState): Message {
  if (s.read === 0) return { text: v.tr('rStart'), tone: 'info' };
  if (s.hidden) return { text: v.tr(s.read >= s.total ? 'rAskAll' : 'rAsk'), tone: 'info' };
  if (s.read >= s.total) return { text: v.tr(s.found.id === 'd' ? 'rSecret' : 'rDone', { t: s.text }), tone: 'ok' };
  const part = s.read % 8;
  if (part === 0) {
    const byte = s.stream.slice(-8);
    return { text: v.tr('rChar', { b: byte, n: parseInt(byte, 2), c: s.text.slice(-1) === ' ' ? '␣' : s.text.slice(-1) }), tone: 'ok' };
  }
  const i = s.read - 1;
  return { text: v.tr('rBit', { c: v.tr(`color${i % 3}`), p: Math.floor(i / 3) + 1, n: s.pixels[i]!, b: s.stream[i]!, k: 8 - part }), tone: 'info' };
}
export function drawRead(v: View, r: Rect, s: ReadState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('rTitle'), r.w, v.tr('rCount', { n: s.read, t: s.hidden ? '?' : s.total }));
  const end = footer(v, r, readMessage(v, s));
  const w = wide ? 300 : r.w - 16;
  const bw = (w - 18) / 4;
  FOUND.forEach((f, i) => {
    const q: Rect = { x: 8 + i * (bw + 6), y: 32, w: bw, h: 44 };
    chip(v, q, f.name[v.lang], { active: f.id === s.found.id, size: 12.5 });
    v.hit(`f${i}`, q, f.name[v.lang]);
  });
  const img = fitImage({ x: 8, y: 84, w: wide ? w : 200, h: 220 });
  drawPixels(v, img, s.pixels);
  if (s.read) markPixel(v, img, Math.floor((s.read - 1) / 3));
  if (wide) {
    drawValues(v, { x: 326, y: 32, w: r.w - 334, h: 190 }, s);
    drawResult(v, { x: 326, y: 236, w: r.w - 334, h: end - 236 }, s);
    const y = img.y + img.h + 10;
    if (end - y > 70) drawTile(v, { x: 8, y, w, h: end - y }, 'lupe');
  } else {
    if (r.w - 224 > 60) drawTile(v, { x: 216, y: 84, w: r.w - 224, h: img.h }, 'lupe');
    let y = img.y + img.h + 10;
    drawValues(v, { x: 8, y, w, h: 232 }, s);
    y += 240;
    drawResult(v, { x: 8, y, w, h: end - y }, s);
  }
}
/** Die acht Farbwerte des aktuellen Zeichens, letztes Bit hervorgehoben. */
function drawValues(v: View, r: Rect, s: ReadState): void {
  const wide = !v.compact;
  panel(v, r);
  const start = Math.floor(Math.max(0, s.read - 1) / 8) * 8;
  heading(v, v.tr('rValues', { n: start / 8 + 1 }), r.x + 10, r.y + 18);
  const cols = wide ? 2 : 1;
  const rowH = (r.h - 30) / (8 / cols);
  const cw = (r.w - 20) / cols;
  for (let i = 0; i < 8; i++) {
    const k = start + i;
    const x = r.x + 10 + Math.floor(i / (8 / cols)) * cw;
    const y = r.y + 26 + ((i % (8 / cols)) + 0.5) * rowH;
    const value = s.pixels[k]!;
    const done = k < s.read;
    const now = k === s.read - 1;
    const color = done ? v.th.text : v.th.muted;
    if (now) text(v, '▸', x - 2, y, { size: 13, base: 'middle', color: mainColor(v) });
    text(v, `${Math.floor(k / 3) + 1} ${v.tr(`color${k % 3}`)}`, x + 10, y, { size: 12.5, base: 'middle', color });
    text(v, String(value), x + (wide ? 100 : 116), y, { size: 13, align: 'right', base: 'middle', color });
    const b = bits(value);
    const bx = x + (wide ? 108 : 128);
    text(v, b.slice(0, 7), bx, y, { size: 13.5, mono: true, base: 'middle', color: v.th.muted });
    const lx = bx + 7 * 8.1 + 6;
    const g = v.g;
    if (done) {
      g.fillStyle = warmColor(v);
      g.fillRect(lx - 2, y + 9, 12, 2.5);
    }
    text(v, b[7]!, lx, y, { size: 14.5, mono: true, weight: done ? 700 : 400, base: 'middle', color });
  }
}
/** Gesammelte Bits des Zeichens und bisher gelesener Text. */
function drawResult(v: View, r: Rect, s: ReadState): void {
  const part = s.read ? s.stream.slice(Math.floor((s.read - 1) / 8) * 8) : '';
  heading(v, v.tr('rBits'), r.x, r.y + 12);
  text(v, `${part}${'_'.repeat(8 - part.length)}`, r.x, r.y + 36, { size: 20, weight: 700, mono: true });
  heading(v, v.tr('rText'), r.x, r.y + 62);
  const chars = s.read >= s.total && !s.hidden ? [...s.text, '∎'] : [...s.text];
  if (chars.length) drawMessage(v, r.x, r.y + 70, r.w, s.hidden ? chars.map(() => '?') : chars, -1, 26);
  else text(v, '–', r.x, r.y + 88, { size: 16, color: v.th.muted });
}
