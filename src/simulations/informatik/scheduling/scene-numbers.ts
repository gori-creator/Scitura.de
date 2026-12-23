/** Ansicht „Kennzahlen“: Tabelle, Formeln mit eingesetzten Zahlen und Balkenvergleich der Strategien. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, card, line, paragraph, procColor, table, text, title, type Tv, type View } from './common';
import { ALG_NAMES, ALG_SHORT } from './data';
import { drawGantt } from './gantt';
import { metrics, simulate, type Alg, type Proc, type Run } from './model';
import { compareRows } from './scene-compare';
import { photos } from './tiles';

export const METRIC_KEYS = ['w', 't', 'r'] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];
export const METRIC_FIELD = { w: 'meanWaiting', t: 'meanTurnaround', r: 'meanResponse' } as const;

export interface NumberState {
  procs: readonly Proc[];
  alg: Alg;
  q: number;
  /** Ausgewählter Prozess (0 …). */
  sel: number;
  metric: MetricKey;
  hidden: boolean;
}

export const runFor = (s: Pick<NumberState, 'procs' | 'alg' | 'q'>): Run => simulate(s.procs, { alg: s.alg, q: s.q });

/** Die drei Rechnungen für den ausgewählten Prozess. */
export function formulaLines(v: Tv, s: NumberState): string[] {
  const run = runFor(s);
  const m = metrics(run);
  const p = s.procs[s.sel]!;
  const q = (x: number) => (s.hidden ? '?' : String(x));
  return [
    v.tr('fTurn', { e: q(run.finish[s.sel]!), a: p.arrival, t: q(m.turnaround[s.sel]!) }),
    v.tr('fWait', { t: q(m.turnaround[s.sel]!), b: p.burst, w: q(m.waiting[s.sel]!) }),
    v.tr('fResp', { s: q(run.first[s.sel]!), a: p.arrival, r: q(m.response[s.sel]!) }),
  ];
}

export function numberMessage(v: Tv, s: NumberState): string {
  if (s.hidden) return v.tr('guess');
  const m = metrics(runFor(s));
  return v.tr('numMean', { n: ALG_NAMES[s.alg]!, w: v.fmt.num(m.meanWaiting, 2), t: v.fmt.num(m.meanTurnaround, 2), r: v.fmt.num(m.meanResponse, 2) });
}

function bars(v: View, r: Rect, s: NumberState): void {
  const rows = compareRows(s.procs, s.q);
  const field = METRIC_FIELD[s.metric];
  const max = Math.max(1, ...rows.map((row) => row.m[field]));
  const labelW = v.compact ? 62 : 70;
  const rowH = Math.min(30, (r.h - 22) / rows.length);
  text(v, v.tr(`m_${s.metric}`), r.x, r.y + 13, { size: 12.5, weight: 700, color: v.th.muted });
  rows.forEach((row, i) => {
    const y = r.y + 20 + i * rowH;
    const on = row.alg === s.alg;
    text(v, ALG_SHORT[row.alg]!, r.x, y + rowH / 2 + 4, { size: 12.5, weight: on ? 700 : 400 });
    const full = r.w - labelW - 44;
    const bw = s.hidden ? 0 : (row.m[field] / max) * full;
    const g = v.g;
    g.save();
    roundRect(g, r.x + labelW, y + 4, Math.max(2, bw), rowH - 8, 4);
    g.fillStyle = withAlpha(v.th.series[0]!, on ? 0.75 : 0.35);
    g.fill();
    g.restore();
    text(v, s.hidden ? '?' : v.fmt.num(row.m[field], 2), r.x + labelW + bw + 6, y + rowH / 2 + 4, { size: 12.5, weight: on ? 700 : 400 });
    v.hit(`alg-${row.alg}`, { x: r.x, y, w: r.w, h: rowH }, `${ALG_NAMES[row.alg]}: ${s.hidden ? '?' : v.fmt.num(row.m[field], 2)}`);
  });
}

export function drawNumbers(v: View, r: Rect, s: NumberState): void {
  title(v, `${v.tr('numTitle')}: ${v.compact ? ALG_SHORT[s.alg] : ALG_NAMES[s.alg]}`, r.w);
  const x = 8;
  const w = r.w - 16;
  let y = 30;
  const run = runFor(s);
  const m = metrics(run);
  const cell = (n: number) => (s.hidden ? '?' : String(n));
  const avg = (n: number) => (s.hidden ? '?' : v.fmt.num(n, 2));
  const head = v.compact ? ['hNameS', 'hArrivalS', 'hBurstS', 'hEndS', 'hTurnS', 'hWaitS', 'hRespS'] : ['hName', 'hArrival', 'hBurst', 'hEnd', 'hTurn', 'hWait', 'hResp'];
  y += table(v, x, y, w, {
    head: head.map((k) => v.tr(k)),
    widths: v.compact ? [0.8, 1, 1, 1, 1.2, 1.2, 1.1] : undefined,
    rows: [...s.procs.map((p, i) => [p.name, String(p.arrival), String(p.burst), cell(run.finish[i]!), cell(m.turnaround[i]!), cell(m.waiting[i]!), cell(m.response[i]!)]), [v.tr('hMean'), '', '', '', avg(m.meanTurnaround), avg(m.meanWaiting), avg(m.meanResponse)]],
    procs: [...s.procs.map((_, i) => i), -1],
    at: s.sel,
    foot: true,
    tap: 'sel',
    rowH: 21,
  }) + 6;
  y += drawGantt(v, x, y, w, run, { end: run.end, barH: 24, focus: s.sel, veil: s.hidden }) + 4;
  const wide = !v.compact;
  const fw = wide ? Math.round(w * 0.55) : w;
  const lines = formulaLines(v, s);
  const startY = y;
  const inner = fw - 20;
  // Höhe der Formelkarte vorab bestimmen
  const measureH = () => {
    const g = v.g;
    g.save();
    g.globalAlpha = 0;
    let h = 0;
    for (const ln of lines) h += paragraph(v, ln, x + 12, startY, inner, { size: 13 }) + 4;
    g.restore();
    return h;
  };
  const fh = measureH() + 30;
  card(v, { x, y, w: fw, h: fh }, procColor(v, s.sel));
  line(v, v.tr('fHead', { p: s.procs[s.sel]!.name }), x + 12, y + 18, inner, { size: 13, weight: 700 });
  let ly = y + 24;
  for (const ln of lines) ly += paragraph(v, ln, x + 12, ly, inner, { size: 13 }) + 4;
  if (wide) {
    bars(v, { x: x + fw + 14, y, w: w - fw - 14, h: Math.max(fh, 170) }, s);
    y += Math.max(fh, 170) + 8;
  } else {
    y += fh + 8;
    bars(v, { x, y, w, h: 150 }, s);
    y += 156;
  }
  if (y + 56 < r.h) y += banner(v, x, y, w, v.tr('numNote')) + 8;
  photos(v, x, y, w, r.h - 6, [
    { key: 'nummer', caption: 'pResp' },
    { key: 'stoppuhr', caption: 'pTurn' },
    { key: 'klemmbrett', caption: 'pList' },
    { key: 'bon', caption: 'pBon' },
  ], 130);
}
