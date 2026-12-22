/** Ansicht „Selbst codieren“: Wort Buchstabe für Buchstabe in Bits übersetzen oder zurück. */
import type { Rect } from '../../../sim-core';
import { box, lamps } from './cells';
import { bits, charOf, points } from './code';
import { heading, paragraph, text, type View } from './common';
import { footer, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { choices } from './words';

export type Direction = 'hin' | 'zurueck';
export interface SelfView {
  word: string;
  dir: Direction;
  cps: number[];
  /** Fertige Buchstaben. */
  done: number;
  /** Eingestellte Schalter (0–127). */
  now: number;
  /** Zuletzt falsch angetippter Code. */
  tried: number;
  hidden: boolean;
}
export function selfView(word: string, dir: Direction, done: number, now: number, tried = 0): Omit<SelfView, 'hidden'> {
  const cps = points(word);
  return { word, dir, cps, done: Math.min(Math.max(0, done), cps.length), now: Math.min(127, Math.max(0, now)), tried };
}
/** Bits des Codes, die noch falsch stehen. */
export const wrongBits = (now: number, cp: number): number => [...bits(now ^ cp)].filter((b) => b === '1').length;
export function selfMessage(tv: Tv, s: SelfView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.done === s.cps.length) return { text: tr('sDone', { w: s.word }), tone: 'ok' };
  const cp = s.cps[s.done]!;
  const digit = cp < 65;
  const small = cp > 96;
  if (s.dir === 'zurueck') {
    if (s.tried) return { text: tr('sNo', { c: charOf(s.tried), n: s.tried }), tone: 'no' };
    return { text: tr(digit ? 'sAskDigit' : small ? 'sAskSmall' : 'sAskBack'), tone: 'info' };
  }
  if (!s.now) return { text: tr(digit ? 'sHintDigit' : small ? 'sHintSmall' : 'sHint', { c: charOf(cp) }), tone: 'info' };
  return { text: tr('sOff', { n: s.now, k: wrongBits(s.now, cp), d: tr(s.now < cp ? 'sLow' : 'sHigh') }), tone: 'no' };
}
export function drawSelf(v: View, r: Rect, s: SelfView, praise = ''): void {
  const wide = !v.compact;
  titleRow(v, v.tr(`s_${s.dir}`), r.w, v.tr('sCount', { n: s.done, m: s.cps.length }));
  const bottom = footer(v, r, praise && s.done < s.cps.length ? { text: praise, tone: 'ok' } : selfMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 38 : 32;
  const n = s.cps.length;
  const gap = 8;
  const cw = Math.min(130, (w - gap * (n - 1)) / n);
  const back = s.dir === 'zurueck';
  s.cps.forEach((cp, i) => {
    const q: Rect = { x: 8 + i * (cw + gap), y, w: cw, h: 44 };
    const ready = i < s.done;
    box(v, q, back && !ready ? '?' : charOf(cp), { size: 22, active: i === s.done, color: ready ? okColor(v) : undefined });
    const b = bits(cp);
    const show = back || (ready && !s.hidden);
    text(v, show ? b.slice(0, 4) : '····', q.x + cw / 2, y + 60, { size: 13, mono: true, align: 'center', weight: i === s.done ? 700 : 400 });
    text(v, show ? b.slice(4) : '····', q.x + cw / 2, y + 75, { size: 13, mono: true, align: 'center', weight: i === s.done ? 700 : 400 });
  });
  y += 92;
  const cp = s.cps[s.done];
  if (cp !== undefined) {
    if (back) {
      heading(v, v.tr('sByte', { n: s.done + 1 }), 8, y + 8);
      y += 14;
      y += lamps(v, { x: 8, y, w }, bits(cp), { h: 40 }) + 12;
      heading(v, v.tr('sPick'), 8, y + 8);
      y += 14;
      const list = choices(cp);
      const per = wide ? 6 : 3;
      const bw = (w - 6 * (per - 1)) / per;
      list.forEach((c, i) => {
        const q: Rect = { x: 8 + (i % per) * (bw + 6), y: y + Math.floor(i / per) * 52, w: bw, h: 48 };
        box(v, q, charOf(c), { size: 20, dashed: c === s.tried, active: c === s.tried });
        v.hit(`g-${c}`, q, v.tr('sAnswer', { c: charOf(c) }));
      });
      y += Math.ceil(list.length / per) * 52 + 4;
    } else {
      heading(v, v.tr('sSet', { c: charOf(cp) }), 8, y + 8);
      y += 14;
      y += lamps(v, { x: 8, y, w }, bits(s.now), { id: 'q', locked: 1 }) + 10;
      text(v, v.tr('sNow', { n: s.now }), 8, y + 14, { size: 17, weight: 700 });
      y += 26;
    }
  }
  y += paragraph(v, v.tr('sHelp'), 8, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 8;
  if (bottom - y > 60) drawTile(v, { x: 8, y, w, h: Math.min(200, bottom - y) }, back ? 'lupe' : 'schalter');
}
