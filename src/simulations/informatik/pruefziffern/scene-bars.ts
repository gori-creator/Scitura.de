/** Ansicht „Strichcode“: 95 Streifen, eine Ziffer im Großen und die Tabelle der Zeichensätze. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { FIRST, patternAt, pieces, readPattern, setAt, SETS, type CodeSet } from './barcode';
import { complete } from './check';
import { heading, text, type View } from './common';
import { drawDigits } from './digits';
import { footer, inks, mainColor, stripes, titleRow, warmColor, type Message, type Tv } from './parts';

export interface BarsView {
  digits: number[];
  /** Gewählte Stelle, 0 bis 12. */
  index: number;
  set: CodeSet | null;
  /** Muster der gewählten Ziffer laut Tabelle; leer bei der ersten. */
  original: string;
  /** Angezeigtes, vielleicht verändertes Muster. */
  bits: string;
  hidden: boolean;
}
export function barsView(body: number[], index: number, raw: string): Omit<BarsView, 'hidden'> {
  const digits = complete('ean', body);
  const i = index >= 0 && index <= 12 ? index : 1;
  const original = patternAt(digits, i);
  return { digits, index: i, set: setAt(digits, i), original, bits: original && /^[01]{7}$/.test(raw) ? raw : original };
}
export const toggleBit = (bits: string, k: number): string => [...bits].map((b, i) => (i === k ? (b === '1' ? '0' : '1') : b)).join('');
/** Breiten der Streifen von links nach rechts, etwa 3-2-1-1. */
export const widths = (bits: string): string => (bits.match(/0+|1+/g) ?? []).map((x) => x.length).join('-');
export function barsMessage(tv: Tv, s: BarsView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const d = s.digits[s.index]!;
  if (!s.set) return { text: tr('bFirst', { d, p: FIRST[d]! }), tone: 'info' };
  if (s.bits === s.original) return { text: tr(s.set === 'C' ? 'bRightHalf' : 'bLeftHalf', { d, s: s.set, w: widths(s.bits) }), tone: 'info' };
  const found = readPattern(s.bits);
  if (!found) return { text: tr('bNoDigit'), tone: 'ok' };
  return { text: tr('bOther', { d: found.digit, s: found.set, o: d }), tone: 'no' };
}
export function drawBars(v: View, r: Rect, s: BarsView): void {
  const wide = !v.compact;
  const w = r.w - 16;
  titleRow(v, v.tr('bTitle'), r.w, v.tr('bCount'));
  const bottom = footer(v, r, barsMessage(v, s));
  const g = v.g;
  const ink = inks(v);
  // Der ganze Strichcode auf hellem Grund
  const step = Math.floor(w / 103);
  const top = wide ? 34 : 32;
  const bh = wide ? 86 : 78;
  const x0 = 8 + (w - 95 * step) / 2;
  roundRect(g, 8, top, w, bh, 6);
  g.fillStyle = ink.light;
  g.fill();
  for (const p of pieces(s.digits)) {
    const on = p.index === s.index;
    const x = x0 + p.start * step;
    const long = p.kind === 'guard';
    const bits = on ? s.bits : p.bits;
    g.fillStyle = ink.dark;
    stripes(g, bits, x, top + 6, step, bh - (long ? 8 : 20));
    if (on) {
      g.fillStyle = warmColor(v);
      g.fillRect(x, top + bh - 11, 7 * step, 6);
    }
    if (!long) v.hit(`s-${p.index}`, { x, y: top, w: 7 * step, h: bh });
  }
  // Ziffern mit ihrem Satz
  // Verdeckt bleibt auch die Prüfziffer ein „?“, egal welche Stelle gewählt ist
  const covered = (i: number) => s.hidden && (i === s.index || i === 12);
  const cells = s.digits.map((d, i) => ({
    big: covered(i) ? '?' : String(d),
    small: setAt(s.digits, i) ?? '–',
    id: `s-${i}`,
    label: v.tr('bPick', { n: i + 1, d: covered(i) ? '?' : d }),
    strong: i === s.index,
    color: i === s.index ? warmColor(v) : undefined,
  }));
  let y = drawDigits(v, { x: 8, y: top + bh + 8, w, h: 0 }, cells, 46) + 20;
  if (s.set) {
    heading(v, v.tr('bBig', { s: s.set }), 8, y);
    const mw = wide ? 58 : w / 7;
    [...s.bits].forEach((b, k) => {
      const q: Rect = { x: 8 + k * mw, y: y + 8, w: mw, h: 46 };
      const on = b === '1';
      g.fillStyle = on ? ink.dark : ink.light;
      g.fillRect(q.x, q.y, q.w, q.h);
      g.strokeStyle = withAlpha(v.th.text, 0.45);
      g.lineWidth = 1;
      g.strokeRect(q.x, q.y, q.w, q.h);
      text(v, b, q.x + mw / 2, q.y + 24, { size: 15, weight: 700, align: 'center', base: 'middle', color: on ? ink.light : ink.dark });
      v.hit(`m-${k}`, q, v.tr('bToggle', { n: k + 1 }));
    });
    if (wide) {
      text(v, v.tr('bWidths', { w: widths(s.bits) }), 8 + 7 * mw + 20, y + 26, { size: 14, weight: 600 });
      text(v, v.tr('bHint'), 8 + 7 * mw + 20, y + 46, { size: 12.5, color: v.th.muted });
    }
  } else drawFirst(v, { x: 8, y, w, h: 62 }, s);
  y += 78;
  drawTable(v, { x: 8, y, w, h: bottom - y }, s);
}
/** Die erste Ziffer: Sätze der linken Hälfte. */
function drawFirst(v: View, r: Rect, s: BarsView): void {
  heading(v, v.tr('bOrder'), r.x, r.y);
  const w = v.compact ? r.w / 6 : 58;
  [...FIRST[s.digits[0]!]!].forEach((c, i) => {
    const g = v.g;
    roundRect(g, r.x + i * w + 2, r.y + 8, w - 4, 46, 6);
    g.fillStyle = withAlpha(c === 'A' ? mainColor(v) : warmColor(v), 0.18);
    g.fill();
    text(v, s.hidden ? '?' : c, r.x + (i + 0.5) * w, r.y + 32, { size: 18, weight: 700, align: 'center', base: 'middle' });
  });
}
/** Alle 30 Muster; das gerade gezeigte ist umrandet. */
function drawTable(v: View, r: Rect, s: BarsView): void {
  const g = v.g;
  const ink = inks(v);
  heading(v, v.tr('bTable'), r.x, r.y);
  const left = 20;
  const cw = (r.w - left) / 10;
  const rh = Math.min(v.compact ? 48 : 40, (r.h - 26) / 3);
  const m = Math.floor((cw - 5) / 7);
  for (let d = 0; d < 10; d++) text(v, String(d), r.x + left + (d + 0.5) * cw, r.y + 19, { size: 13, weight: 700, align: 'center' });
  (['A', 'B', 'C'] as const).forEach((set, k) => {
    const y = r.y + 25 + k * rh;
    text(v, set, r.x + 2, y + rh / 2, { size: 13, weight: 700, base: 'middle' });
    SETS[set].forEach((bits, d) => {
      const x = r.x + left + (d + 0.5) * cw - (m * 7) / 2;
      g.fillStyle = ink.light;
      g.fillRect(x - 2, y + 2, m * 7 + 4, rh - 5);
      g.fillStyle = ink.dark;
      stripes(g, bits, x, y + 4, m, rh - 9);
      if (!s.hidden && s.set && s.bits === bits) {
        g.strokeStyle = warmColor(v);
        g.lineWidth = 3;
        g.strokeRect(x - 3, y + 1, m * 7 + 6, rh - 3);
      }
    });
  });
}
