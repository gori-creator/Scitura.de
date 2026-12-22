/** Ansicht „Überanpassung“: kleines und großes Netz an fehlerhaften Daten, Trainings- und Testfehler. */
import { withAlpha, type Rect } from '../../../sim-core';
import { networkSize } from '../../../sim-core/info';
import { chip, text, type View } from './common';
import { FLIPPED, NOISY } from './data';
import { bestEpoch, hits, MAX_EPOCH, netName, sizesOf, STOPS, trainTo, type Course } from './model';
import { banner, drawCurve, drawMap, setLegend, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface OverState {
  small: Course;
  big: Course;
  epoch: number;
  hidden: boolean;
}
export function overMessage(v: Tv, s: OverState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const net = trainTo(s.big, s.epoch);
  const k = hits(net, NOISY.train);
  const best = bestEpoch(s.big, s.epoch);
  const vars = { e: v.fmt.num(s.epoch), k, m: hits(net, NOISY.test), b: best, h: hits(s.big.nets[best]!, NOISY.test) };
  if (s.epoch === 0) return { text: v.tr('oZero'), tone: 'info' };
  // Überanpassung: Testfehler deutlich über dem Tiefpunkt
  return s.big.test[s.epoch]! > s.big.test[best]! + 0.02 ? { text: v.tr('oOver', vars), tone: 'no' } : { text: v.tr('oFine', vars), tone: 'info' };
}

export function drawOver(v: View, r: Rect, s: OverState): void {
  titleRow(v, v.tr(v.compact ? 'oTitleShort' : 'oTitle'), r.w, v.tr('epoch', { n: v.fmt.num(s.epoch) }));
  const bh = banner(v, 8, r.h - (v.compact ? 78 : 58), r.w - 16, overMessage(v, s), v.compact ? 70 : 50);
  const bottom = r.h - bh - 14;
  const lw = setLegend(v, NOISY, 8, 40);
  // Kennzeichen der falsch beschrifteten Punkte
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.9);
  g.lineWidth = 1.6;
  g.strokeRect(12 + lw, 34, 12, 12);
  g.restore();
  text(v, v.tr('oFlip'), 30 + lw, 40.5, { size: 12, weight: 500, base: 'middle' });
  const nets = [
    { c: s.small, key: 'oSmall' },
    { c: s.big, key: 'oBig' },
  ] as const;
  const cols = nets.map((q) => {
    const sizes = sizesOf(q.c.config.n1, q.c.config.n2);
    return { c: q.c, net: trainTo(q.c, s.epoch), name: v.tr(q.key, { s: netName(sizes), n: networkSize(sizes) }) };
  });
  const curve = (c: Course) => ({ train: c.train, test: c.test, epoch: s.epoch, end: MAX_EPOCH, stops: true, hidden: s.hidden, best: s.epoch && !s.hidden ? bestEpoch(c, s.epoch) : null });
  const score = (q: (typeof cols)[number]) => (s.hidden ? '?' : v.tr('oScore', { k: hits(q.net, NOISY.train), n: NOISY.train.length, m: hits(q.net, NOISY.test), t: NOISY.test.length }));
  if (!v.compact) {
    const w = (r.w - 32) / 2;
    cols.forEach((q, i) => {
      const x = 8 + i * (w + 16);
      const side = 186;
      text(v, q.name, x, 68, { size: 13.5, weight: 700 });
      drawMap(v, { x, y: 78, w: side, h: side }, NOISY, { rows: NOISY.train, net: s.hidden ? null : q.net, mini: true, flipped: FLIPPED });
      const tx = x + side + 12;
      text(v, v.tr('oRight'), tx, 90, { size: 12, color: v.th.muted });
      score(q)
        .split(' · ')
        .forEach((t, k) => text(v, t, tx, 108 + k * 19, { size: 13.5, weight: 700 }));
      drawTile(v, { x: tx, y: 142, w: w - side - 12, h: side + 78 - 142 }, i ? 'heft' : 'keks', s.hidden || s.epoch < 300 ? '' : v.tr(i ? 'oNoteBig' : 'oNoteSmall'));
      drawCurve(v, { x, y: 276, w, h: bottom - 276 }, curve(q.c));
    });
    return;
  }
  const h = (bottom - 54 - 52) / 2;
  const cw = (r.w - 16 - 5 * (STOPS.length - 1)) / STOPS.length;
  STOPS.forEach((e, i) => {
    const box: Rect = { x: 8 + i * (cw + 5), y: bottom - 47, w: cw, h: 47 };
    chip(v, box, v.fmt.num(e), { active: e === s.epoch });
    v.hit(`stop-${e}`, box, v.tr('epoch', { n: v.fmt.num(e) }));
  });
  cols.forEach((q, i) => {
    const y = 54 + i * h;
    text(v, q.name, 8, y + 12, { size: 13, weight: 700 });
    text(v, score(q), 8, y + 29, { size: 12, color: v.th.muted });
    const side = Math.min(112, h - 42);
    drawMap(v, { x: 8, y: y + 40, w: side, h: side }, NOISY, { rows: NOISY.train, net: s.hidden ? null : q.net, mini: true, flipped: FLIPPED });
    drawCurve(v, { x: side + 14, y: y + 34, w: r.w - side - 20, h: h - 38 }, curve(q.c));
  });
}
