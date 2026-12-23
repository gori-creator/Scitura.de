/** Ansicht „Paritätsbit“: ein Zeichen senden, Bits kippen und die Einsen zählen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { choose, flip, ones, parityOk, withParity, type Parity } from './parity';
import { badColor, bitTile, footer, okColor, slots, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const DATA_BITS = 7;
export interface BitView {
  data: number[];
  kind: Parity;
  sent: number[];
  /** Gekippte Stellen (ab 0). */
  spots: number[];
  got: number[];
  ones: number;
  ok: boolean;
  hidden: boolean;
}
export function bitView(data: number[], kind: Parity, spots: number[]): Omit<BitView, 'hidden'> {
  const sent = withParity(data, kind);
  const got = flip(sent, spots);
  return { data, kind, sent, spots, got, ones: ones(got), ok: parityOk(got, kind) };
}
/** Zeichen zu sieben Bits (ASCII); Steuerzeichen haben kein Bild. */
export function letter(bits: readonly number[]): string {
  const n = bits.slice(0, DATA_BITS).reduce((s, b) => 2 * s + b, 0);
  return n < 33 || n > 126 ? '–' : String.fromCharCode(n);
}
export function bitMessage(tv: Tv, s: BitView): Message {
  const { tr } = tv;
  const n = s.spots.length;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const vars = { n, k: s.ones, w: tr(s.kind) };
  if (!n) return { text: tr('bStart', vars), tone: 'info' };
  if (!s.ok) return { text: tr('bFound', vars), tone: 'ok' };
  return { text: tr('bMissed', vars), tone: 'no' };
}
export function drawBit(v: View, r: Rect, s: BitView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('bTitle'), r.w, tr('bKind', { w: tr(s.kind) }));
  const bottom = footer(v, r, bitMessage(v, s));
  const picW = wide ? 200 : 0;
  const box = { x: 8, w: r.w - 16 - (picW ? picW + 16 : 0) };
  const per = wide ? 8 : 4;
  const h = wide ? 50 : 46;
  let y = 48;
  const row = (sender: boolean) => {
    const bits = sender ? s.sent : s.got;
    heading(v, tr(sender ? 'bSent' : 'bGot'), box.x, y);
    slots({ ...box, y: y + 8 }, 8, per, h, 90).forEach((q, i) => {
      const check = i === DATA_BITS;
      bitTile(v, q, bits[i]!, { check, flipped: !sender && s.spots.includes(i), sub: check ? tr('bCheck') : undefined });
      if (sender && !check) v.hit(`d-${i}`, q, tr('bTapData', { n: i + 1, b: bits[i]! }));
      if (!sender) v.hit(`e-${i}`, q, tr('bTapFlip', { n: i + 1, b: bits[i]! }));
    });
    y += 8 + (wide ? h : 2 * h + 5) + 20;
  };
  row(true);
  row(false);
  y -= 4;
  text(v, s.hidden ? tr('bOnesHidden') : tr('bOnes', { k: s.ones, w: tr(s.ones % 2 ? 'ungerade' : 'gerade') }), box.x, y + 6, { size: 14.5, weight: 700 });
  text(v, s.hidden ? tr('bLettersHidden', { a: letter(s.sent) }) : tr('bLetters', { a: letter(s.sent), b: letter(s.got) }), wide ? box.x + box.w : box.x, wide ? y + 6 : y + 26, {
    size: 13,
    align: wide ? 'right' : 'left',
    color: v.th.muted,
  });
  y += wide ? 32 : 50;
  drawTable(v, { x: box.x, y, w: box.w, h: bottom - y }, s);
  if (picW) {
    const x = r.w - 8 - picW;
    drawTile(v, { x, y: 40, w: picW, h: 178 }, 'kabel', tr('capKabel'));
    drawTile(v, { x, y: 228, w: picW, h: bottom - 228 }, 'gewitter', tr('capGewitter'));
  }
}
/** Regel nach jedem gekippten Bit, zum Beispiel gerade, ungerade, gerade. */
export const steps = (kind: Parity, n: number): Parity[] => Array.from({ length: n + 1 }, (_, i) => (i % 2 ? (kind === 'gerade' ? 'ungerade' : 'gerade') : kind));

/** Kette der Wechsel: jedes gekippte Bit führt einen Schritt weiter. */
function drawSteps(v: View, x: number, y: number, w: number, s: BitView): void {
  heading(v, v.tr('bSteps'), x, y + 10);
  const list = steps(s.kind, s.spots.length);
  const wide = (p: Parity) => measure(v, v.tr(p), 12.5, 600) + 16;
  const total = (l: readonly Parity[]) => l.reduce((sum, p) => sum + wide(p) + 24, 0);
  // Lange Ketten zeigen nur das Ende
  let shown = list;
  while (shown.length > 1 && total(shown) > w) shown = shown.slice(1);
  let at = x;
  shown.forEach((p, i) => {
    if (i || shown.length < list.length) {
      text(v, '→', at, y + 32, { size: 13, color: v.th.muted });
      at += 18;
    }
    const last = i === shown.length - 1 && list.length > 1;
    chip(v, { x: at, y: y + 17, w: wide(p), h: 22 }, v.tr(p), { size: 12.5, active: last, accent: p === s.kind ? okColor(v) : badColor(v) });
    at += wide(p) + 6;
  });
}
/** Für 1 bis 8 gekippte Bits: wird es bemerkt, und wie viele Möglichkeiten gibt es? */
function drawTable(v: View, r: Rect, s: BitView): void {
  const { tr } = v;
  const wide = !v.compact;
  heading(v, tr('bTable'), r.x, r.y + 10);
  const lab = wide ? 118 : 0;
  const cw = (r.w - lab) / 8;
  const y0 = r.y + 18;
  const rh = wide ? 26 : 25;
  if (wide) {
    text(v, tr('bRowSeen'), r.x, y0 + rh + 18, { size: 12.5 });
    text(v, tr('bRowWays'), r.x, y0 + 2 * rh + 18, { size: 12.5 });
  }
  for (let k = 1; k <= 8; k++) {
    const x = r.x + lab + (k - 1) * cw;
    const seen = k % 2 === 1;
    const now = k === s.spots.length;
    const g = v.g;
    if (now) {
      g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.14 : 0.08);
      g.fillRect(x + 1, y0, cw - 2, 3 * rh);
    }
    const mid = x + cw / 2;
    text(v, String(k), mid, y0 + 18, { size: 13.5, weight: now ? 700 : 400, align: 'center' });
    text(v, s.hidden ? '?' : seen ? '✓' : '✗', mid, y0 + rh + 18, { size: 15, weight: 700, align: 'center', color: s.hidden ? v.th.muted : seen ? okColor(v) : badColor(v) });
    text(v, String(choose(8, k)), mid, y0 + 2 * rh + 18, { size: 12.5, align: 'center', color: v.th.muted });
  }
  let y = y0 + 3 * rh + 6;
  y += paragraph(v, tr(wide ? 'bTableNote' : 'bTableNoteS'), r.x, y, r.w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 10;
  if (!s.hidden && r.y + r.h - y > 38) drawSteps(v, r.x, y, r.w, s);
}
