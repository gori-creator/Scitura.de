/** Ansicht „ASCII“: Text, Codes, acht Schalter und die Tabelle. */
import type { Rect } from '../../../sim-core';
import { box, charRow, lamps } from './cells';
import { bits, charOf, encodePoint, fromField, hex, kindOf, points, visible } from './code';
import { chip, heading, text, type View } from './common';
import { footer, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const MAX_ASCII = 12;
export interface AsciiView {
  cps: number[];
  at: number;
  /** Tabelle: 0 für 32–79, 1 für 80–127. */
  page: number;
  /** Schmal: Tabelle statt Schalter zeigen. */
  table: boolean;
  hidden: boolean;
}
export function asciiView(raw: string, at: number, page: string): Omit<AsciiView, 'hidden'> {
  const cps = points(raw).slice(0, MAX_ASCII).map(fromField);
  const i = Math.min(Math.max(0, at), Math.max(0, cps.length - 1));
  const cp = cps[i] ?? 0;
  return { cps, at: i, table: page === '1' || page === '2', page: page === '1' || page === '2' ? Number(page) - 1 : cp >= 80 && cp < 128 ? 1 : 0 };
}
export function asciiMessage(tv: Tv, s: AsciiView): Message {
  const { tr } = tv;
  if (!s.cps.length) return { text: tr('aEmpty'), tone: 'info' };
  const cp = s.cps[s.at]!;
  const c = visible(cp);
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (cp > 127) return { text: tr('aOutside', { c }), tone: 'no' };
  const k = kindOf(cp);
  if (k === 'digit') return { text: tr('aDigit', { c, n: cp, d: cp - 48 }), tone: 'info' };
  if (k === 'upper') return { text: tr('aUpper', { c, n: cp, l: charOf(cp + 32), m: cp + 32 }), tone: 'info' };
  if (k === 'lower') return { text: tr('aLower', { c, n: cp, l: charOf(cp - 32), m: cp - 32 }), tone: 'info' };
  return { text: tr(k === 'control' ? 'aControl' : k === 'space' ? 'aSpace' : 'aSign', { c, n: cp }), tone: 'info' };
}
export function drawAscii(v: View, r: Rect, s: AsciiView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('aTitle'), r.w, s.hidden ? '' : v.tr(s.cps.every((c) => c < 128) ? 'aCount' : 'aCountNo', { n: s.cps.length }));
  const bottom = footer(v, r, asciiMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 34 : 30;
  y +=
    charRow(
      v,
      { x: 8, y, w },
      s.cps.map((cp) => ({ top: visible(cp), sub: s.hidden ? '?' : cp > 127 ? '–' : String(cp) })),
      s.at,
      'c',
    ) + 8;
  if (!wide) {
    const tabs = [v.tr('aSwitches'), '32 – 79', '80 – 127'];
    const tw = (w - 12) / 3;
    tabs.forEach((label, i) => {
      const q: Rect = { x: 8 + i * (tw + 6), y, w: tw, h: 46 };
      chip(v, q, label, { active: i ? s.table && s.page === i - 1 : !s.table });
      v.hit(`s-${i}`, q, i ? v.tr('aPage', { n: label }) : label);
    });
    y += 52;
    if (s.table) {
      drawTable(v, { x: 8, y, w, h: bottom - y }, s);
      return;
    }
  }
  const cp = s.cps[s.at];
  const byte = cp === undefined ? null : encodePoint(cp, 'ascii');
  // Breit: links die Schalter, rechts die Tabelle; schmal untereinander
  const lw = wide ? 372 : w;
  if (byte && cp !== undefined) {
    const b = bits(cp);
    if (wide) {
      heading(v, v.tr('aBits', { c: visible(cp) }), 8, y + 10);
      y += 18;
    }
    if (s.hidden) box(v, { x: 8, y: y + 10, w: lw, h: 46 }, '? ? ? ?  ? ? ? ?', { size: 20 });
    y += s.hidden ? 66 : lamps(v, { x: 8, y, w: lw }, b, { id: 'b', locked: 1 }) + 8;
    if (!s.hidden) {
      const sum = [...b].flatMap((x, i) => (x === '1' ? [2 ** (7 - i)] : []));
      text(v, `${sum.join(' + ') || '0'} = ${cp}`, 8, y + 12, { size: wide ? 16 : 14, weight: 700, color: warmColor(v) });
      if (wide) text(v, v.tr('aHex', { h: hex(cp) }), 8, y + 34, { size: 13.5, color: v.th.muted });
      else text(v, v.tr('aHex', { h: hex(cp) }), r.w - 8, y + 12, { size: 12.5, color: v.th.muted, align: 'right' });
    }
    y += wide ? 44 : 20;
  }
  if (!wide) {
    if (bottom - y > 80) drawTile(v, { x: 8, y: y + 6, w, h: bottom - y - 6 }, 'tastatur');
    return;
  }
  if (bottom - y > 80) drawTile(v, { x: 8, y: y + 6, w: lw, h: bottom - y - 6 }, 'tastatur');
  const half = (r.w - 410) / 2;
  ['32 – 79', '80 – 127'].forEach((label, i) => {
    const q: Rect = { x: 396 + i * (half + 6), y: 94, w: half, h: 32 };
    chip(v, q, label, { active: s.page === i });
    v.hit(`s-${i + 1}`, q, v.tr('aPage', { n: label }));
  });
  drawTable(v, { x: 396, y: 131, w: r.w - 404, h: bottom - 131 }, s);
}
/** Halbe Tabelle: 48 Zeichen. */
function drawTable(v: View, r: Rect, s: AsciiView): void {
  const cols = v.compact ? 7 : 8;
  const cw = r.w / cols;
  const ch = Math.min(52, r.h / Math.ceil(48 / cols));
  for (let i = 0; i < 48; i++) {
    const cp = 32 + s.page * 48 + i;
    const q: Rect = { x: r.x + (i % cols) * cw, y: r.y + Math.floor(i / cols) * ch, w: cw, h: ch };
    const on = cp === s.cps[s.at];
    const inner = { x: q.x + 1.5, y: q.y + 1.5, w: q.w - 3, h: q.h - 3 };
    box(v, inner, '', { active: on && !s.hidden, color: on ? warmColor(v) : undefined });
    text(v, visible(cp), q.x + cw / 2, q.y + ch * 0.36, { size: cp === 127 ? 11 : 16, weight: 700, mono: true, align: 'center', base: 'middle' });
    text(v, s.hidden ? '·' : String(cp), q.x + cw / 2, q.y + ch * 0.78, { size: 11, align: 'center', base: 'middle', color: v.th.muted });
    v.hit(`t-${cp}`, q, v.tr('aCell', { c: visible(cp), n: s.hidden ? '?' : cp }));
  }
}
