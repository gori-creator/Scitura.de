/** Ansicht „Lawineneffekt“: ein Bit in Klartext oder Schlüssel kippen und die Unterschiede je Runde verfolgen. */
import type { Rect } from '../../../sim-core';
import { banner, paragraph, text, title, type Message, type Tv, type View } from './common';
import { avalanche, MAX_ROUNDS, meanChange, type Where } from './model';
import { meanChart, strip } from './parts';
import { photos } from './tiles';

export interface AvalancheState {
  block: number;
  key: number;
  rounds: number;
  bit: number;
  where: Where;
  hidden: boolean;
  notice: string;
}

export function avalancheMessage(v: Tv, s: AvalancheState): Message {
  const lead = s.notice ? `${s.notice} ` : '';
  const tone = s.notice ? 'no' : 'info';
  if (s.hidden) return { text: lead + v.tr('aHidden'), tone };
  const a = avalanche(s.block, s.key, s.rounds, s.bit, s.where);
  return { text: lead + v.tr('aMsg', { n: a.counts[a.counts.length - 1]!, r: s.rounds, m: v.fmt.num(meanChange(s.rounds, s.where), 1) }), tone };
}

/** Beschriftung der Zeilen: Start, Runde 1 … r, Schluss. */
export const stageName = (v: Tv, i: number, rounds: number): string => (i === 0 ? v.tr('aStart') : i > rounds ? v.tr('aEnd') : v.tr('jRound', { r: i }));

export function drawAvalanche(v: View, r: Rect, s: AvalancheState): void {
  const w = r.w - 16;
  const narrow = r.w < 620;
  let y = title(v, v.tr('aTitle'), r.w) + 2;
  const left = narrow ? w : Math.round(w * 0.6);
  y += paragraph(v, `${v.tr(s.where === 'text' ? 'aText' : 'aKey', { b: s.bit })} ${v.tr('aTap')}`, 8, y, w, { size: 13 }) + 6;

  const labelW = 58;
  const countW = 46;
  const sw = left - labelW - countW;
  const input = s.where === 'text' ? s.block : s.key;
  const flip = 1 << (16 - s.bit);
  text(v, v.tr('aRow'), 8, y + 19, { size: 12, weight: 700 });
  strip(v, 8 + labelW, y, sw, 28, input ^ flip, { changed: flip, tap: 'fl', tapLabel: (i) => v.tr('mIn', { b: i }) });
  y += 38;

  const a = avalanche(s.block, s.key, s.rounds, s.bit, s.where);
  const rowH = narrow ? 24 : 27;
  a.b.forEach((value, i) => {
    const hidden = s.hidden && i > 0;
    text(v, stageName(v, i, s.rounds), 8, y + rowH / 2 - 1, { size: 12, base: 'middle' });
    strip(v, 8 + labelW, y, sw, rowH - 4, value, { changed: hidden ? 0 : a.diff[i]!, hidden });
    text(v, v.tr('aCount', { n: hidden ? '?' : a.counts[i]! }), 8 + left, y + rowH / 2 - 1, { size: 12.5, weight: 700, align: 'right', base: 'middle' });
    y += rowH;
  });
  y += paragraph(v, v.tr('aLegend'), 8, y + 2, left, { size: 12, color: v.th.muted }) + 8;

  const means = Array.from({ length: MAX_ROUNDS }, (_, i) => (s.hidden ? null : meanChange(i + 1, s.where)));
  const bottom = r.h - 8;
  const pics = [
    { key: 'mixer', caption: 'pMixer' },
    { key: 'teig', caption: 'pDough' },
  ] as const;
  if (narrow) {
    const h = Math.min(190, bottom - y);
    if (h >= 130) {
      meanChart(v, { x: 8, y, w, h }, means, s.rounds, true);
      y += h + 8;
    }
    if (!s.hidden && bottom - y > 60) y += banner(v, 8, y, w, avalancheMessage(v, s)) + 8;
    photos(v, 8, y, w, bottom, pics, 150);
  } else {
    const x = 8 + left + 16;
    const rw = w - left - 16;
    const top = y - a.b.length * rowH - 62;
    meanChart(v, { x, y: top, w: rw, h: Math.min(360, bottom - top) }, means, s.rounds, true);
    if (!s.hidden && bottom - y > 40) y += banner(v, 8, y, left, avalancheMessage(v, s)) + 8;
    photos(v, 8, y, left, bottom, pics, 220);
  }
}
