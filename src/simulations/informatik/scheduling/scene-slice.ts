/** Ansicht „Zeitscheibe“: Größe und Umschaltkosten von Round Robin, mit Kurve über die Zeitscheibe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, measure, table, text, title, type Tv, type View } from './common';
import { drawGantt } from './gantt';
import { metrics, simulate, type Metrics, type Proc, type Run } from './model';
import { photos } from './tiles';

export const Q_MAX = 12;

export interface SliceState {
  procs: readonly Proc[];
  q: number;
  cost: number;
  hidden: boolean;
}

export const sliceRun = (s: Pick<SliceState, 'procs' | 'q' | 'cost'>, q = s.q): Run => simulate(s.procs, { alg: 'rr', q, cost: s.cost });
export const sliceSeries = (s: Pick<SliceState, 'procs' | 'cost'>): Metrics[] => Array.from({ length: Q_MAX }, (_, i) => metrics(sliceRun({ ...s, q: i + 1 })));

/** Ab dieser Zeitscheibe läuft Round Robin wie First Come First Served. */
export const likeFcfs = (procs: readonly Proc[]): number => Math.max(...procs.map((p) => p.burst));

export function sliceMessage(v: Tv, s: SliceState): string {
  if (s.hidden) return v.tr('guess');
  const run = sliceRun(s);
  const m = metrics(run);
  const vars = { q: s.q, e: run.end, l: m.lost, n: run.switches, u: v.fmt.num(m.utilisation * 100, 0) };
  const head = v.tr(s.cost > 0 ? 'slCost' : 'slFree', vars);
  const tail = s.q >= likeFcfs(s.procs) ? v.tr('slBig', { b: likeFcfs(s.procs) }) : s.cost > 0 && s.q <= s.cost ? v.tr('slSmall') : '';
  return `${head} ${tail}`.trim();
}

/** Zwei Linien über q: mittlere Wartezeit (durchgezogen) und mittlere Antwortzeit (gestrichelt). */
function curve(v: View, r: Rect, s: SliceState): void {
  const series = sliceSeries(s);
  const g = v.g;
  const th = v.th;
  // Legende über dem Diagramm, nie auf den Linien
  const legend = (x: number, label: string, col: string, dash: number[]) => {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.4;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(x, r.y + 9);
    g.lineTo(x + 20, r.y + 9);
    g.stroke();
    g.restore();
    text(v, label, x + 25, r.y + 13, { size: 12, weight: 600 });
    return x + 25 + measure(v, label, 12, 600) + 14;
  };
  legend(legend(r.x, v.tr('lWait'), th.series[0]!, []), v.tr('lResp'), th.series[3]!, [5, 4]);
  const p: Rect = { x: r.x + 28, y: r.y + 24, w: r.w - 32, h: r.h - 56 };
  const top = Math.max(1, Math.ceil(Math.max(...series.map((m) => Math.max(m.meanWaiting, m.meanResponse)))));
  const cw = p.w / Q_MAX;
  const px = (i: number) => p.x + (i + 0.5) * cw;
  const py = (val: number) => p.y + p.h - (val / top) * p.h;
  g.save();
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.2 : 0.1);
  g.fillRect(p.x + (s.q - 1) * cw, p.y, cw, p.h);
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.beginPath();
  g.moveTo(p.x, p.y);
  g.lineTo(p.x, p.y + p.h);
  g.lineTo(p.x + p.w, p.y + p.h);
  g.stroke();
  if (!s.hidden)
    for (const [field, col, dash] of [
      ['meanWaiting', th.series[0]!, []],
      ['meanResponse', th.series[3]!, [5, 4]],
    ] as const) {
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 2.4;
      g.setLineDash([...dash]);
      g.beginPath();
      series.forEach((m, i) => (i ? g.lineTo(px(i), py(m[field])) : g.moveTo(px(i), py(m[field]))));
      g.stroke();
      g.setLineDash([]);
      series.forEach((m, i) => {
        g.beginPath();
        g.arc(px(i), py(m[field]), i === s.q - 1 ? 4.5 : 2.5, 0, Math.PI * 2);
        g.fill();
      });
    }
  g.restore();
  for (const val of s.hidden ? [0] : [0, top]) text(v, String(val), p.x - 5, py(val) + 4, { size: 12, align: 'right', color: th.muted });
  series.forEach((m, i) => {
    text(v, String(i + 1), px(i), p.y + p.h + 15, { size: 12, align: 'center', weight: i === s.q - 1 ? 700 : 400, color: th.muted });
    v.hit(`q-${i + 1}`, { x: p.x + i * cw, y: p.y, w: cw, h: p.h + 20 }, `${v.tr('slice', { q: i + 1 })}: ${s.hidden ? '?' : v.fmt.num(m.meanWaiting, 2)}`);
  });
  text(v, v.tr('axisQ'), r.x + r.w, r.y + r.h - 3, { size: 12, align: 'right', color: th.muted });
}

export function drawSlice(v: View, r: Rect, s: SliceState): void {
  title(v, `Round Robin, ${v.tr('slice', { q: s.q })}`, r.w, v.tr('cost', { c: s.cost }));
  const x = 8;
  const w = r.w - 16;
  let y = 30;
  y += banner(v, x, y, w, sliceMessage(v, s), !s.hidden && s.cost > 0 && s.q <= s.cost ? 'no' : 'info') + 8;
  const run = sliceRun(s);
  const barH = 28;
  const end = run.end;
  y += drawGantt(v, x, y, w, run, { end, barH, veil: s.hidden });
  text(v, v.tr(s.cost > 0 ? 'legendSwitch' : 'legendNoSwitch'), x, y + 11, { size: 12, color: v.th.muted });
  y += 20;
  const series = sliceSeries(s);
  const m = series[s.q - 1]!;
  const cell = (n: number | string) => (s.hidden ? '?' : String(n));
  const facts = {
    head: [v.tr('hKey'), v.tr('hValue')],
    widths: [2, 1],
    rowH: 22,
    rows: [
      [v.tr('hSwitches'), cell(run.switches)],
      [v.tr('hLost'), cell(m.lost)],
      [v.tr('hUtil'), cell(`${v.fmt.num(m.utilisation * 100, 0)}${v.lang === 'de' ? ' %' : '%'}`)],
      [v.tr('hWaitMean'), cell(v.fmt.num(m.meanWaiting, 2))],
      [v.tr('hRespMean'), cell(v.fmt.num(m.meanResponse, 2))],
    ],
  };
  if (!v.compact) {
    const tw = Math.round(w * 0.46);
    table(v, x, y, tw, facts);
    const ch = Math.max(170, Math.min(240, r.h - y - 8));
    curve(v, { x: x + tw + 14, y, w: w - tw - 14, h: ch }, s);
    y += ch + 8;
  } else {
    y += table(v, x, y, w, facts) + 8;
    curve(v, { x, y, w, h: 180 }, s);
    y += 186;
  }
  photos(v, x, y, w, r.h - 6, [
    { key: 'eieruhr', caption: 'pTimer' },
    { key: 'herd', caption: 'pStove' },
    { key: 'schaukel', caption: 'pSwing' },
    { key: 'sanduhr', caption: 'pSand' },
  ], 130);
}
