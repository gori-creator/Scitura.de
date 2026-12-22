/** Ansicht „Speicher füllen“: Bücher, Lieder, Fotos und Filme auf ein Gerät laden. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, text, type View } from './common';
import { badColor, deepColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { short, sizeText } from './size';
import { LOADS, storeOf, type Thing } from './things';
import { drawTile, type ImageKey } from './tiles';

export interface FillView {
  store: Thing;
  counts: number[];
  used: number;
  free: number;
  hidden: boolean;
}
export const MAX_COUNT = 99999;
export const readCounts = (raw: string): number[] => {
  const parts = raw.split('.');
  return LOADS.map((_, i) => (/^\d{1,5}$/.test(parts[i] ?? '') ? Number(parts[i]) : 0));
};
export const writeCounts = (counts: readonly number[]): string => (counts.some((n) => n > 0) ? counts.join('.') : '');
export const changeCount = (counts: readonly number[], i: number, steps: number): number[] => counts.map((n, k) => (k === i ? Math.min(MAX_COUNT, Math.max(0, n + steps * LOADS[i]!.step)) : n));
export function fillView(store: string, raw: string): Omit<FillView, 'hidden'> {
  const s = storeOf(store);
  const counts = readCounts(raw);
  const used = counts.reduce((sum, n, i) => sum + n * LOADS[i]!.bytes, 0);
  return { store: s, counts, used, free: s.bytes - used };
}
export function fillMessage(tv: Tv, s: FillView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.free < 0) return { text: tr('vOver', { s: sizeText(-s.free, lang) }), tone: 'no' };
  if (s.free === 0) return { text: tr('vFull'), tone: 'ok' };
  const [, , photo, film] = LOADS;
  const f = Math.floor(s.free / film!.bytes);
  if (!s.used) return { text: tr('vEmpty', { s: sizeText(s.store.bytes, lang), p: short(s.store.bytes / photo!.bytes, lang), f: short(s.store.bytes / film!.bytes, lang) }), tone: 'info' };
  return { text: tr(f ? 'vFree' : 'vNoFilm', { s: sizeText(s.free, lang), f }), tone: 'info' };
}
const STORE_TILE: Record<string, ImageKey> = { stick: 'usbstick', karte: 'speicherkarte', handy: 'handy', platte: 'festplatte' };
export function drawFill(v: View, r: Rect, s: FillView): void {
  const wide = !v.compact;
  titleRow(v, `${s.store.name[v.lang]}: ${sizeText(s.store.bytes, v.lang)}`, r.w, s.hidden ? '' : v.tr('vUsed', { s: sizeText(s.used, v.lang) }));
  const bottom = footer(v, r, fillMessage(v, s));
  const w = r.w - 16;
  const colors = [deepColor(v), okColor(v), mainColor(v), warmColor(v)];
  let y = wide ? 38 : 34;
  // Balken für den ganzen Speicher; zu viel ragt nicht heraus, sondern färbt den Rand
  const bh = 40;
  const g = v.g;
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fillRect(8, y, w, bh);
  if (!s.hidden) {
    let x = 8;
    s.counts.forEach((n, i) => {
      const bw = Math.min(8 + w - x, (w * n * LOADS[i]!.bytes) / Math.max(s.store.bytes, s.used));
      g.fillStyle = withAlpha(colors[i]!, 0.75);
      g.fillRect(x, y, bw, bh);
      if (bw > 60) text(v, LOADS[i]!.name[v.lang].split(' ')[0]!, x + bw / 2, y + bh / 2 + 1, { size: 12.5, weight: 700, align: 'center', base: 'middle' });
      x += bw;
    });
    if (s.free < 0) {
      // Grenze des Speichers
      g.fillStyle = badColor(v);
      g.fillRect(8 + (w * s.store.bytes) / s.used - 1.5, y - 5, 3, bh + 10);
    }
  } else text(v, '?', 8 + w / 2, y + bh / 2 + 1, { size: 18, weight: 700, align: 'center', base: 'middle' });
  g.strokeStyle = s.free < 0 && !s.hidden ? badColor(v) : withAlpha(v.th.text, 0.5);
  g.lineWidth = s.free < 0 && !s.hidden ? 2.6 : 1.4;
  g.strokeRect(8, y, w, bh);
  y += bh + 24;
  heading(v, v.tr('vWhat'), 8, y - 6);
  const h = wide ? 50 : 74;
  LOADS.forEach((l, i) => {
    const n = s.counts[i]!;
    g.fillStyle = colors[i]!;
    g.fillRect(8, y + 4, 5, h - 14);
    text(v, l.name[v.lang], 20, y + 19, { size: 14, weight: 600 });
    text(v, v.tr('vEach', { s: sizeText(l.bytes, v.lang) }), wide ? 20 : r.w - 8, y + (wide ? 37 : 19), { size: 12.5, color: v.th.muted, align: wide ? 'left' : 'right' });
    const by = wide ? y : y + 25;
    const bx = wide ? 230 : 20;
    const bwid = 60;
    const room = wide ? 100 : w - 24 - 2 * bwid - 112;
    ([-1, 1] as const).forEach((d) => {
      const q: Rect = { x: d < 0 ? bx : bx + bwid + room, y: by, w: bwid, h: 46 };
      const off = d < 0 ? n === 0 : n >= MAX_COUNT;
      chip(v, q, `${d < 0 ? '−' : '+'}${short(l.step, v.lang)}`, { disabled: off, size: 13 });
      if (!off) v.hit(`v-${i}${d < 0 ? 'm' : 'p'}`, q, v.tr(d < 0 ? 'vLess' : 'vMore', { n: l.step, l: l.name[v.lang] }));
    });
    text(v, short(n, v.lang), bx + bwid + room / 2, by + 24, { size: 17, weight: 700, align: 'center', base: 'middle' });
    text(v, s.hidden ? '?' : sizeText(n * l.bytes, v.lang), r.w - 8, by + 24, { size: 14, weight: 600, align: 'right', base: 'middle' });
    y += h;
  });
  y += 6;
  if (bottom - y > 60) drawTile(v, { x: 8, y, w, h: Math.min(190, bottom - y) }, STORE_TILE[s.store.key]!);
}
