/** Ansicht „Bitstrom“: Bits ohne Lücken müssen richtig zerschnitten werden. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box } from './cells';
import { bits, points, visible } from './code';
import { chip, heading, text, type View } from './common';
import { badColor, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const MAX_STREAM = 8;
export interface Block {
  from: number;
  bits: string;
  /** Gelesener Code; `null` beim unvollständigen Rest. */
  cp: number | null;
}
export interface StreamView {
  cps: number[];
  /** Alle Bits hintereinander, je Zeichen acht. */
  all: string;
  skip: number;
  length: number;
  blocks: Block[];
  hidden: boolean;
}
/** Bits ab `skip` in Stücke zu `length` schneiden. */
export function cutBits(all: string, skip: number, length: number): Block[] {
  const out: Block[] = [];
  for (let i = skip; i < all.length; i += length) {
    const part = all.slice(i, i + length);
    out.push({ from: i, bits: part, cp: part.length === length ? parseInt(part, 2) : null });
  }
  return out;
}
export function streamView(raw: string, skip: number, length: number): Omit<StreamView, 'hidden'> {
  // Nur ASCII: Umlaute gehören in die Ansicht „Unicode“
  const cps = points(raw)
    .filter((c) => c < 128)
    .slice(0, MAX_STREAM);
  const all = cps.map((c) => bits(c)).join('');
  const len = length === 7 ? 7 : 8;
  const from = Math.min(Math.max(0, skip), len - 1);
  return { cps, all, skip: from, length: len, blocks: cutBits(all, from, len) };
}
export const streamText = (s: Pick<StreamView, 'blocks'>): string => s.blocks.map((b) => (b.cp === null ? '' : visible(b.cp))).join(' ');
export const cutRight = (s: Pick<StreamView, 'skip' | 'length'>): boolean => s.skip === 0 && s.length === 8;
export function streamMessage(tv: Tv, s: StreamView): Message {
  const { tr } = tv;
  if (!s.cps.length) return { text: tr('tEmpty'), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (cutRight(s)) return { text: tr('tOk'), tone: 'ok' };
  if (s.length === 7) return { text: tr('tLength'), tone: 'no' };
  return { text: tr('tShift', { n: s.skip }), tone: 'no' };
}
export function drawStream(v: View, r: Rect, s: StreamView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('tTitle'), r.w, v.tr('tCount', { n: s.all.length }));
  const bottom = footer(v, r, streamMessage(v, s));
  const w = r.w - 16;
  if (!s.cps.length) {
    drawTile(v, { x: 8, y: 40, w, h: Math.min(260, bottom - 40) }, 'lochstreifen');
    return;
  }
  heading(v, v.tr('tStream'), 8, 44);
  let y = drawBits(v, 8, 52, w, s) + 6;
  // Schnitt verschieben, ohne zum Regler zu wechseln
  const cw = Math.min(180, (w - 8) / 2);
  (['tLeft', 'tRight'] as const).forEach((key, i) => {
    const q: Rect = { x: 8 + i * (cw + 8), y, w: cw, h: v.compact ? 47 : 34 };
    const next = s.skip + (i ? 1 : -1);
    const off = next < 0 || next >= s.length;
    chip(v, q, v.tr(key), { disabled: off });
    if (!off) v.hit(`k-${next}`, q, v.tr(key));
  });
  y += (v.compact ? 47 : 34) + 18;
  heading(v, v.tr('tBlocks', { n: s.length }), 8, y);
  const per = wide ? 5 : 3;
  const gap = 8;
  const bw = (w - gap * (per - 1)) / per;
  const color = s.hidden ? undefined : cutRight(s) ? okColor(v) : badColor(v);
  s.blocks.forEach((b, i) => {
    const q: Rect = { x: 8 + (i % per) * (bw + gap), y: y + 8 + Math.floor(i / per) * 72, w: bw, h: 64 };
    const rest = b.cp === null;
    box(v, q, '', { color: rest ? v.th.muted : color, dashed: rest });
    text(v, b.bits, q.x + bw / 2, q.y + 18, { size: 14, mono: true, weight: 700, align: 'center' });
    if (rest) text(v, v.tr('tRest'), q.x + bw / 2, q.y + 46, { size: 13, align: 'center', color: v.th.muted });
    else {
      text(v, s.hidden ? '?' : visible(b.cp!), q.x + bw / 2 - (s.hidden ? 0 : 18), q.y + 48, { size: 20, weight: 700, align: 'center' });
      text(v, s.hidden ? '' : String(b.cp), q.x + bw / 2 + 24, q.y + 46, { size: 13, align: 'center', color: v.th.muted });
    }
  });
  const y2 = y + 8 + Math.ceil(s.blocks.length / per) * 72;
  if (bottom - y2 > 70) drawTile(v, { x: 8, y: y2, w, h: Math.min(200, bottom - y2) }, 'lochstreifen');
}
/** Bits ohne Lücken; die Farbe wechselt mit jedem Stück, übersprungene sind blass. Gibt die Unterkante zurück. */
function drawBits(v: View, x0: number, y0: number, w: number, s: StreamView): number {
  const cols = v.compact ? 16 : 32;
  const cw = w / cols;
  const h = v.compact ? 27 : 32;
  const g = v.g;
  [...s.all].forEach((b, i) => {
    const x = x0 + (i % cols) * cw;
    const y = y0 + Math.floor(i / cols) * (h + 6);
    const block = Math.floor((i - s.skip) / s.length);
    const used = i >= s.skip;
    if (used) {
      g.fillStyle = withAlpha(warmColor(v), block % 2 ? 0.12 : 0.3);
      g.fillRect(x, y, cw + 0.5, h);
    }
    // Schnitt vor jedem neuen Stück
    if (used && (i - s.skip) % s.length === 0) {
      g.fillStyle = v.th.text;
      g.fillRect(x - 1, y - 2, 2, h + 4);
    }
    text(v, b, x + cw / 2, y + h / 2 + 1, { size: 15, mono: true, weight: 700, align: 'center', base: 'middle', color: used ? v.th.text : v.th.muted });
  });
  return y0 + Math.ceil(s.all.length / cols) * (h + 6);
}
