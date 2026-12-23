/**
 * Ansicht „Abstand und Skalierung“: Kreis oder Raute gleicher Entfernung und
 * dieselben Daten in Gramm, in Kilogramm und normiert nebeneinander.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, mainColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { pointName, type DataSet } from './data';
import { drawPlot, legend, marker, type Frame } from './parts';
import { neighbours, vote, type Metric, type Query, type Scale } from './model';
import { drawTile } from './tiles';

export const SCALE_IDS: readonly Scale[] = ['g', 'kg', 'n'];

export interface DistanceState {
  set: DataSet;
  q: Query;
  k: number;
  metric: Metric;
  scale: Scale;
  hidden: boolean;
}
/** Nachbarn und Entscheidung je Skalierung. */
export function compare(s: Omit<DistanceState, 'scale' | 'hidden'>) {
  return SCALE_IDS.map((scale) => {
    const near = neighbours(s.set.train, s.q, s.metric, scale);
    return { scale, near, vote: vote(near, s.k) };
  });
}
export function distanceMessage(v: Tv, s: DistanceState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const all = compare(s);
  const winners = all.map((a) => a.vote.winner);
  const names = all.map((a) => `${v.tr(`sc_${a.scale}`)}: ${s.set.classes[a.vote.winner][v.lang]}`).join(', ');
  return new Set(winners).size > 1 ? { text: v.tr('dDiffer', { names }), tone: 'no' } : { text: v.tr('dSame', { c: s.set.classes[winners[0]!][v.lang] }), tone: 'info' };
}

function drawCompare(v: View, r: Rect, s: DistanceState): number {
  const all = compare(s);
  const rows = Math.min(7, Math.max(3, all[0]!.vote.k));
  const rowH = v.compact ? 20 : 24;
  const rank = 22;
  const cw = (r.w - rank) / 3;
  all.forEach((a, c) => {
    const x = r.x + rank + c * cw;
    if (a.scale === s.scale) {
      v.g.save();
      v.g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.2 : 0.1);
      v.g.fillRect(x, r.y, cw - 4, rowH * (rows + 2) + 8);
      v.g.restore();
      v.g.save();
      v.g.strokeStyle = mainColor(v);
      v.g.lineWidth = 2;
      v.g.strokeRect(x, r.y, cw - 4, rowH * (rows + 2) + 8);
      v.g.restore();
    }
    text(v, v.tr(`sc_${a.scale}`), x + (cw - 4) / 2, r.y + 16, { size: 12.5, weight: 700, align: 'center' });
    v.hit(`sc-${a.scale}`, { x, y: r.y, w: cw - 4, h: rowH * (rows + 2) + 8 }, v.tr(`sc_${a.scale}`));
    for (let i = 0; i < rows; i++) {
      const n = a.near[i]!;
      const y = r.y + rowH * (i + 1) + rowH / 2 + 4;
      if (s.hidden) {
        text(v, '?', x + cw / 2, y, { size: 13, align: 'center', base: 'middle', color: v.th.muted });
        continue;
      }
      const used = i < a.vote.k;
      text(v, pointName(n.i), x + 8, y + 0.5, { size: 13, weight: used ? 700 : 400, base: 'middle', color: used ? v.th.text : v.th.muted });
      marker(v, n.c, x + 38, y, 5, { hollow: !used });
    }
    if (!s.hidden) text(v, s.set.classes[a.vote.winner][v.lang], x + (cw - 4) / 2, r.y + rowH * (rows + 1) + rowH / 2 + 8, { size: v.compact ? 12.5 : 13.5, weight: 700, align: 'center', base: 'middle' });
  });
  for (let i = 0; i < rows; i++) text(v, `${i + 1}.`, r.x + 16, r.y + rowH * (i + 1) + rowH / 2 + 4.5, { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  return rowH * (rows + 2) + 8;
}

export function drawDistance(v: View, r: Rect, s: DistanceState): Frame {
  titleRow(v, v.tr(v.compact ? 'dTitleShort' : 'dTitle'), r.w, `k = ${Math.min(s.k, s.set.train.length)}`);
  const m = distanceMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const top = 30;
  const bottom = r.h - bh - 14;
  const near = neighbours(s.set.train, s.q, s.metric, s.scale);
  const res = vote(near, s.k);
  const marked = s.hidden ? [] : near.slice(0, res.k).map((n) => n.i);
  const plotW = v.compact ? r.w - 16 : Math.min(r.w * 0.5, bottom - top);
  const lh = legend(v, s.set, 10, top, plotW - 4, v.tr('newPoint'));
  const plotH = v.compact ? Math.min(plotW + 10, (bottom - top - lh) * 0.6) : bottom - top - lh;
  const frame = drawPlot(v, { x: 8, y: top + lh + 2, w: plotW, h: plotH - 2 }, {
    set: s.set,
    points: s.set.train,
    query: s.q,
    rings: marked,
    names: marked,
    shape: s.hidden ? null : { key: near[res.k - 1]!.key, metric: s.metric, scale: s.scale },
  });
  const side: Rect = v.compact ? { x: 8, y: top + lh + plotH + 6, w: r.w - 16, h: bottom - top - lh - plotH - 6 } : { x: plotW + 22, y: top, w: r.w - plotW - 30, h: bottom - top };
  let y = side.y;
  const shapeKey = s.metric === 'm' ? (s.scale === 'n' ? 'dDiamond' : 'dDiamondRaw') : s.scale === 'n' ? 'dCircle' : 'dCircleRaw';
  if (!v.compact) y += paragraph(v, v.tr(shapeKey), side.x, y, side.w, { size: 13, maxLines: 3 }) + 10;
  y += drawCompare(v, { x: side.x, y, w: side.w, h: side.y + side.h - y }, s) + 8;
  const room = side.y + side.h - y;
  if (!v.compact) {
    const used = paragraph(v, v.tr('dRule'), side.x, y, side.w, { size: 12.5, color: v.th.muted, maxLines: 4 });
    const h = Math.min(140, room - used - 8);
    if (h > 60) {
      const w = (side.w - 10) / 2;
      drawTile(v, { x: side.x, y: y + used + 8, w, h }, s.metric === 'm' ? 'stadtraster' : 'waage', v.tr(s.metric === 'm' ? 'capCity' : 'capUnit'));
      drawTile(v, { x: side.x + w + 10, y: y + used + 8, w, h }, s.metric === 'm' ? 'taxi' : 'messschieber', v.tr(s.metric === 'm' ? 'capTaxi' : 'capCaliper'));
    }
  } else if (room > 40) paragraph(v, v.tr(shapeKey), side.x, y, side.w, { size: 12, color: v.th.muted, maxLines: Math.floor(room / 17) });
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
  return frame;
}
