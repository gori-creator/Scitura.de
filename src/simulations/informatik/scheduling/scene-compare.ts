/** Ansicht „Strategien“: dieselben Prozesse unter fünf Strategien, Zeitstrahlen untereinander. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, table, text, title, type Tv, type View } from './common';
import { ALG_NAMES } from './data';
import { drawGantt, ganttHeight } from './gantt';
import { ALGS, metrics, simulate, type Alg, type Metrics, type Proc, type Run } from './model';
import { photos } from './tiles';

export interface CompareState {
  procs: readonly Proc[];
  q: number;
  alg: Alg;
  hidden: boolean;
}

export interface Row {
  alg: Alg;
  run: Run;
  m: Metrics;
}

export const compareRows = (procs: readonly Proc[], q: number, cost = 0): Row[] =>
  ALGS.map((alg) => {
    const run = simulate(procs, { alg, q, cost });
    return { alg, run, m: metrics(run) };
  });

/** Strategien mit dem kleinsten Wert (mehrere bei Gleichstand). */
export function bestAlgs(rows: readonly Row[], value: (m: Metrics) => number): Alg[] {
  const min = Math.min(...rows.map((r) => value(r.m)));
  return rows.filter((r) => value(r.m) - min < 1e-9).map((r) => r.alg);
}

export const compareLabel = (v: Tv, alg: Alg, q: number): string => (alg === 'rr' ? `${ALG_NAMES[alg]}, ${v.tr('slice', { q })}` : ALG_NAMES[alg]!);

export function compareMessage(v: Tv, s: CompareState): string {
  if (s.hidden) return v.tr('guess');
  const rows = compareRows(s.procs, s.q);
  const names = (list: Alg[]) => list.map((a) => ALG_NAMES[a]).join(', ');
  const w = bestAlgs(rows, (m) => m.meanWaiting);
  const resp = bestAlgs(rows, (m) => m.meanResponse);
  return v.tr('cmpBest', { w: names(w), x: v.fmt.num(rows.find((r) => r.alg === w[0])!.m.meanWaiting, 2), a: names(resp), y: v.fmt.num(rows.find((r) => r.alg === resp[0])!.m.meanResponse, 2) });
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  title(v, v.tr('cmpTitle'), r.w);
  const x = 8;
  const w = r.w - 16;
  let y = 30;
  const procs = {
    head: [v.tr('hName'), ...s.procs.map((p) => p.name)],
    widths: [2, ...s.procs.map(() => 1)],
    rows: [
      [v.tr('hArrival'), ...s.procs.map((p) => String(p.arrival))],
      [v.tr('hBurst'), ...s.procs.map((p) => String(p.burst))],
      [v.tr('hPrio'), ...s.procs.map((p) => String(p.prio))],
    ],
    rowH: 19,
  };
  y += table(v, x, y, w, procs) + 8;
  const rows = compareRows(s.procs, s.q);
  const end = Math.max(...rows.map((row) => row.run.end));
  const barH = v.compact ? 22 : 24;
  const gh = ganttHeight(w, end, barH);
  for (const row of rows) {
    const on = row.alg === s.alg;
    const h = 20 + (s.hidden ? barH + 18 : gh);
    if (on) box(v, { x: x - 4, y: y - 3, w: w + 8, h: h + 4 }, { stroke: v.th.series[0]!, width: 2, fill: withAlpha(v.th.series[0]!, 0.06) });
    const value = s.hidden ? '?' : v.fmt.num(row.m.meanWaiting, 2);
    const right = v.tr(v.compact ? 'meanWShort' : 'meanW', { w: value });
    text(v, v.compact && row.alg === 'rr' ? `Round Robin, q = ${s.q}` : v.compact && row.alg === 'srtf' ? 'Shortest Remaining Time' : compareLabel(v, row.alg, s.q), x, y + 13, { size: 12.5, weight: 700 });
    text(v, right, x + w, y + 13, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
    drawGantt(v, x, y + 18, w, row.run, { end, barH, veil: s.hidden });
    v.hit(`alg-${row.alg}`, { x, y, w, h }, `${compareLabel(v, row.alg, s.q)}: ${right}`);
    y += h + 5;
  }
  if (y + 60 < r.h) y += banner(v, x, y, w, compareMessage(v, s)) + 8;
  photos(v, x, y, w, r.h - 6, [
    { key: 'kasse', caption: 'pFcfs' },
    { key: 'einkaufswagen', caption: 'pSjf' },
    { key: 'sanduhr', caption: 'pRr' },
    { key: 'krankenwagen', caption: 'pPrio' },
  ], 140);
}
