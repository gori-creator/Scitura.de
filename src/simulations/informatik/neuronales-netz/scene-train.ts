/** Ansicht „Training“: Aufteilung der Fläche, Netz und Fehlerkurve Epoche für Epoche. */
import type { Rect } from '../../../sim-core';
import { networkSize } from '../../../sim-core/info';
import { text, type View } from './common';
import { hits, netName, sizesOf, STOPS, trainTo, type Course } from './model';
import { banner, drawCurve, drawMap, drawNet, setLegend, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TrainState {
  course: Course;
  epoch: number;
  hidden: boolean;
}
export function trainMessage(v: Tv, s: TrainState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const { config: c } = s.course;
  const net = trainTo(s.course, s.epoch);
  const n = c.set.train.length;
  const k = hits(net, c.set.train);
  const vars = { e: v.fmt.num(s.epoch), k, n, m: hits(net, c.set.test), t: c.set.test.length };
  if (s.epoch === 0) return { text: v.tr('tZero', vars), tone: 'info' };
  const base = v.tr(k === n ? 'tAll' : 'tSome', vars);
  if (k === n) return { text: base, tone: 'ok' };
  const err = s.course.train[s.epoch]!;
  const why = s.epoch < 100 ? '' : c.n1 === 0 ? 'tLine' : c.rate >= 30 && err > 0.05 ? 'tJump' : c.rate <= 0.01 ? 'tSlow' : c.n1 + c.n2 < 3 ? 'tFew' : '';
  return { text: why ? `${base} ${v.tr(why)}` : base, tone: why ? 'no' : 'info' };
}
/** Rechtes Ende der Fehlerkurve: der nächste runde Halt. */
export const axisEnd = (epoch: number): number => STOPS.find((e) => e >= Math.max(30, epoch))!;

export function drawTrain(v: View, r: Rect, s: TrainState): void {
  const { course: c } = s;
  const { set } = c.config;
  const net = trainTo(c, s.epoch);
  const sizes = sizesOf(c.config.n1, c.config.n2);
  titleRow(v, v.tr('tTitle', { s: set.label[v.lang] }), r.w, v.tr('epoch', { n: v.fmt.num(s.epoch) }));
  const m = trainMessage(v, s);
  const map = { rows: set.train, net: s.hidden ? null : net, rings: true };
  const curve = { train: c.train, test: c.test, epoch: s.epoch, end: axisEnd(s.epoch), hidden: s.hidden };
  const label = v.tr('tNet', { s: netName(sizes), n: networkSize(sizes) });
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    const bottom = r.h - bh - 16;
    setLegend(v, set, 8, 40);
    drawMap(v, { x: 8, y: 50, w: 392, h: bottom - 50 }, set, map);
    const x = 416;
    const w = r.w - x - 8;
    text(v, label, x, 44, { size: 12.5, weight: 700, color: v.th.muted });
    drawNet(v, { x, y: 52, w, h: 132 }, sizes, net);
    drawCurve(v, { x, y: 194, w, h: 138 }, curve);
    const tw = (w - 8) / 2;
    drawTile(v, { x, y: 338, w: tw, h: bottom - 338 }, set.image.one, set.one[v.lang]);
    drawTile(v, { x: x + tw + 8, y: 338, w: tw, h: bottom - 338 }, set.image.zero, set.zero[v.lang]);
    return;
  }
  const bh = banner(v, 8, r.h - 78, r.w - 16, m, 70);
  const bottom = r.h - bh - 14;
  setLegend(v, set, 8, 38);
  drawMap(v, { x: 4, y: 48, w: r.w - 8, h: bottom - 48 - 236 }, set, map);
  text(v, label, 8, bottom - 220, { size: 12, weight: 700, color: v.th.muted });
  drawNet(v, { x: 8, y: bottom - 212, w: r.w - 16, h: 98 }, sizes, net);
  drawCurve(v, { x: 8, y: bottom - 108, w: r.w - 16, h: 106 }, curve);
}
