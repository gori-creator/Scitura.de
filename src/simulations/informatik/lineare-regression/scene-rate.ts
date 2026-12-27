/** Ansicht „Lernrate“: dieselben Daten, derselbe Start, drei Lernraten nebeneinander. */
import type { Rect } from '../../../sim-core';
import { banner, box, errorColor, big, line, paragraph, bestColor, text, type Message, type Tv, type View } from './common';
import type { DataSet } from './data';
import { judge, stepsToNear, type Verdict, type Weights } from './model';
import { descentData, drawLossCurve, drawMap, type DescentData } from './scene-descent';
import { header } from './header';

export interface RateState {
  set: DataSet;
  centred: boolean;
  start: Weights;
  rates: readonly number[];
  /** Bis zu diesem Schritt gezeichnet. */
  at: number;
  hidden: boolean;
}

export interface RateRun {
  rate: number;
  data: DescentData;
  verdict: Verdict;
  near: number | null;
}

export function rateRuns(s: Pick<RateState, 'set' | 'centred' | 'start' | 'rates'>): RateRun[] {
  return s.rates.map((rate) => {
    const data = descentData(s.set, s.centred, s.start, rate);
    return { rate, data, verdict: judge(data.trace, data.best), near: stepsToNear(data.trace, data.best) };
  });
}

export const VERDICT_KEY: Record<Verdict, string> = { slow: 'rateSlow', good: 'rateGood', zigzag: 'rateZig', diverge: 'rateDiv' };

export function rateMessage(v: Tv, s: RateState, runs: readonly RateRun[]): Message {
  if (s.hidden) return { text: v.tr('rateHidden'), tone: 'info' };
  const arrived = runs.filter((r) => r.near !== null).sort((a, b) => a.near! - b.near!);
  const fastest = arrived[0];
  const biggest = runs.reduce((a, b) => (b.rate > a.rate ? b : a));
  if (fastest && biggest !== fastest && (biggest.near === null || biggest.near > fastest.near!)) {
    const tail = biggest.near === null ? v.tr(biggest.verdict === 'diverge' ? 'rateMsgNever' : 'rateMsgNotYet', { n: biggest.data.trace.length - 1 }) : v.tr('rateMsgLater', { k: biggest.near });
    return { text: v.tr('rateMsg', { f: v.fmt.num(fastest.rate, 2), k: fastest.near!, b: v.fmt.num(biggest.rate, 2), t: tail }), tone: 'info' };
  }
  return { text: v.tr('rateMsgPlain', { c: v.fmt.num(runs[0]!.data.crit, 2) }), tone: 'info' };
}

function caption(v: Tv, run: RateRun): string[] {
  const t = run.data.trace;
  const n = t.length - 1;
  return [
    v.tr(VERDICT_KEY[run.verdict]),
    run.near === null ? v.tr('rateNever', { n }) : v.tr('rateNear', { k: run.near }),
    v.tr('rateEnd', { n, e: big(v, t[n]!.loss) }),
  ];
}

export function drawRate(v: View, r: Rect, s: RateState, runs: readonly RateRun[]): void {
  let y = header(v, r, v.tr('tRate'), 'kompass', '');
  y += banner(v, r.x + 8, y, r.w - 16, rateMessage(v, s, runs)) + 6;
  const bottom = r.y + r.h - 4;
  const col = (run: RateRun) => (s.hidden ? v.th.muted : run.verdict === 'diverge' ? errorColor(v) : run.verdict === 'good' ? bestColor(v) : v.th.series[3]!);
  if (!v.compact) {
    const w = (r.w - 32) / 3;
    runs.forEach((run, i) => {
      const x = r.x + 8 + i * (w + 8);
      box(v, { x, y, w, h: bottom - y }, { stroke: col(run), width: s.hidden ? 1 : 2 });
      text(v, v.tr('rateHead', { r: v.fmt.num(run.rate, 2) }), x + w / 2, y + 18, { size: 15, weight: 700, align: 'center' });
      const captionH = 76;
      const rest = bottom - y - 26 - captionH;
      const mh = Math.min(w, rest * 0.62);
      drawMap(v, { x: x + 4, y: y + 24, w: w - 8, h: mh }, s.set, run.data, { k: s.at, rate: run.rate, hidden: s.hidden });
      drawLossCurve(v, { x: x + 4, y: y + 28 + mh, w: w - 8, h: rest - mh - 6 }, run.data, s.at, s.hidden);
      if (!s.hidden) {
        let cy = bottom - captionH + 4;
        for (const [k, c] of caption(v, run).entries()) cy += paragraph(v, c, x + 8, cy, w - 16, { size: 12.5, weight: k ? 400 : 700, color: k ? v.th.muted : col(run) }) + 1;
      }
    });
    return;
  }
  const h = (bottom - y - 12) / 3;
  runs.forEach((run, i) => {
    const cy = y + i * (h + 6);
    box(v, { x: r.x + 4, y: cy, w: r.w - 8, h }, { stroke: col(run), width: s.hidden ? 1 : 2 });
    line(v, v.tr('rateHead', { r: v.fmt.num(run.rate, 2) }) + (s.hidden ? '' : `: ${v.tr(VERDICT_KEY[run.verdict])}`), r.x + 12, cy + 15, r.w - 24, { size: 13, weight: 700, color: col(run) });
    const chartH = h - 37;
    const w = (r.w - 24) / 2;
    drawMap(v, { x: r.x + 8, y: cy + 19, w, h: chartH }, s.set, run.data, { k: s.at, rate: run.rate, hidden: s.hidden, names: false });
    drawLossCurve(v, { x: r.x + 14 + w, y: cy + 19, w, h: chartH }, run.data, s.at, s.hidden, false);
    if (!s.hidden) line(v, caption(v, run)[1]!, r.x + 12, cy + h - 5, r.w - 24, { size: 12, color: v.th.muted });
  });
}
