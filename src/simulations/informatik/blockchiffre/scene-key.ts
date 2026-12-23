/** Ansicht „Schlüssellänge“: Zahl der Schlüssel und Dauer des Durchprobierens unter einer Annahme. */
import type { Rect } from '../../../sim-core';
import { banner, box, line, paragraph, text, title, type Message, type Tv, type View } from './common';
import { duration, group3, keyCount, KEY_LENGTHS, meanSeconds, type Duration } from './model';
import { table, tableHeight } from './parts';
import { photos } from './tiles';

export interface KeyState {
  bits: number;
  /** Versuche je Sekunde = 10^speed. */
  speed: number;
  hidden: boolean;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number): string => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Schlüsselzahl: bis 32 Bit ausgeschrieben, darüber als Zehnerpotenz. */
export function countText(v: Tv, bits: number): string {
  const n = keyCount(bits);
  if (bits <= 32) return group3(n, v.lang === 'de' ? '.' : ',');
  const s = n.toString();
  let exp = s.length - 1;
  let m = Math.round(Number(s.slice(0, 3)) / 10) / 10;
  if (m >= 10) {
    m /= 10;
    exp++;
  }
  return `≈ ${v.fmt.num(m, 1)} · 10${sup(exp)}`;
}

export function durationText(v: Tv, d: Duration): string {
  const value = d.unit === 'yexp' || d.value < 10 ? v.fmt.num(Math.round(d.value * 10) / 10, 1).replace(/[,.]0$/, '') : v.fmt.num(Math.round(d.value), 0);
  const key = { instant: 'uInstant', ms: 'uMs', s: 'uS', min: 'uMin', h: 'uH', d: 'uD', y: 'uY', yexp: 'uYexp' }[d.unit];
  return v.tr(key, { v: value, e: sup(d.exp) });
}

export const timeText = (v: Tv, bits: number, speed: number): string => durationText(v, duration(meanSeconds(bits, speed)));

export function keyMessage(v: Tv, s: KeyState): Message {
  return { text: s.hidden ? v.tr('kHidden') : v.tr('kMsg', { n: s.bits, t: timeText(v, s.bits, s.speed) }), tone: 'info' };
}

export function drawKeys(v: View, r: Rect, s: KeyState): void {
  const w = r.w - 16;
  const narrow = r.w < 620;
  let y = title(v, v.tr('kTitle'), r.w) + 2;
  y += paragraph(v, v.tr('kAssume', { s: `10${sup(s.speed)}` }), 8, y, w, { size: 13, weight: 600 }) + 4;
  box(v, { x: 8, y, w, h: 58 });
  line(v, v.tr('kChosen', { n: s.bits, k: countText(v, s.bits) }), 8 + w / 2, y + 23, w - 16, { size: narrow ? 14 : 17, weight: 700, align: 'center' });
  line(v, `${v.tr('kTime')}: ${s.hidden ? '?' : timeText(v, s.bits, s.speed)}`, 8 + w / 2, y + 46, w - 16, { size: narrow ? 14 : 16, align: 'center' });
  y += 66;
  const rowH = narrow ? 24 : 26;
  table(
    v,
    8,
    y,
    w,
    [v.tr('kBits'), v.tr('kKeys'), v.tr('kTime')],
    KEY_LENGTHS.map((n) => [String(n), countText(v, n), s.hidden ? '?' : timeText(v, n, s.speed)]),
    {
      rowH,
      widths: narrow ? [0.4, 1.2, 1.5] : [0.5, 1.2, 1.4],
      highlight: (k) => KEY_LENGTHS[k] === s.bits,
      tap: (k) => ({ id: `n-${KEY_LENGTHS[k]}`, label: v.tr('i3Bits', { n: KEY_LENGTHS[k]! }) }),
    },
  );
  y += tableHeight(KEY_LENGTHS.length, rowH) + 8;
  y += paragraph(v, v.tr('kEach'), 8, y, w, { size: 13, weight: 600 }) + 4;
  y += banner(v, 8, y, w, { text: v.tr('kModel'), tone: 'no' }) + 6;
  y += paragraph(v, v.tr('kReal'), 8, y, w, { size: 12.5, color: v.th.muted }) + 8;
  photos(
    v,
    8,
    y,
    w,
    r.h - 8,
    [
      { key: 'zahlenschloss', caption: 'pCombo' },
      { key: 'tresor', caption: 'pSafe' },
      { key: 'stick', caption: 'pStick' },
      { key: 'festplatte', caption: 'pDisk' },
      { key: 'laptop', caption: 'pLaptop' },
      { key: 'uhr', caption: 'pClock' },
    ],
    150,
  );
}
