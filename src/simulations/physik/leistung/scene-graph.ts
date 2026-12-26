/** Ansicht „Zwei Läufer“: Arbeit-Zeit- oder Leistung-Zeit-Diagramm, Balkenvergleich und Tabelle. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, foot, footRect, joules, layout, measure, nf, q, table, text, watts, type Chart, type Params, type View } from './common';
import { power, work } from './physics';
import type { Run } from './scene-stairs';

interface Runner {
  name: string;
  m: number;
  t: number;
  W: number;
  P: number;
  color: string;
}

export function runners(v: View, p: Params): [Runner, Runner] {
  const make = (name: string, m: number, t: number, color: string): Runner => ({ name, m, t, W: work(m, p.h), P: power(m, p.h, t), color });
  return [make(v.tr('dA'), p.ma, p.ta, v.th.series[0]!), make(v.tr('dB'), p.mb, p.tb, v.th.series[1]!)];
}

/** Satz zum Vergleich: gleiche Leistung bzw. wer die größere hat. */
export function compareText(v: View, a: Runner, b: Runner): string {
  if (Math.abs(a.P - b.P) < 0.02 * Math.max(a.P, b.P)) return v.tr('dSame');
  return v.tr('dStronger', { who: a.P > b.P ? a.name : b.name });
}

function workChart(v: View, r: Rect, list: [Runner, Runner], run: Run, chart: Chart): void {
  const tMax = Math.max(list[0].t, list[1].t) * 1.15;
  const wMax = (Math.max(list[0].W, list[1].W) / 1000) * 1.25;
  const tt = run.done ? tMax : Math.min(run.t, tMax);
  chart(r, { x: [0, tMax], y: [0, wMax], xLabel: v.tr('dAxisT'), yLabel: v.tr('dAxisW') }, (plot) => {
    for (const u of list) {
      const Wk = u.W / 1000;
      plot.segment([0, 0], [u.t, Wk], { color: withAlpha(u.color, 0.35), width: 2, dash: [5, 4] });
      plot.segment([u.t, Wk], [tMax, Wk], { color: withAlpha(u.color, 0.35), width: 2, dash: [5, 4] });
      const now = Math.min(tt, u.t);
      plot.segment([0, 0], [now, (Wk * now) / u.t], { color: u.color, width: 3 });
      plot.point(now, (Wk * now) / u.t, { color: u.color, radius: 5 });
      // Steigungsdreieck
      const t1 = u.t * 0.45;
      const t2 = u.t * 0.75;
      plot.polygon(
        [
          [t1, (Wk * t1) / u.t],
          [t2, (Wk * t1) / u.t],
          [t2, (Wk * t2) / u.t],
        ],
        { fill: withAlpha(u.color, 0.12), stroke: withAlpha(u.color, 0.6), width: 1 },
      );
    }
  });
}

/** Leistung über der Zeit: die Rechteckfläche ist die verrichtete Arbeit. */
function powerChart(v: View, r: Rect, list: [Runner, Runner], run: Run, chart: Chart): void {
  const tMax = Math.max(list[0].t, list[1].t) * 1.15;
  const pMax = Math.max(list[0].P, list[1].P) * 1.3;
  const tt = run.done ? tMax : Math.min(run.t, tMax);
  chart(r, { x: [0, tMax], y: [0, pMax], xLabel: v.tr('dAxisT'), yLabel: v.tr('ax_P') }, (plot) => {
    if (v.veiled) return;
    // die längere Fläche zuerst, damit die kürzere sichtbar bleibt
    for (const u of [...list].sort((a, b) => b.t - a.t)) {
      const now = Math.min(tt, u.t);
      plot.polygon(
        [
          [0, 0],
          [now, 0],
          [now, u.P],
          [0, u.P],
        ],
        { fill: withAlpha(u.color, 0.22), stroke: u.color, width: 2.5 },
      );
    }
  });
}

/** Balkenvergleich: wie groß sind Arbeit und Leistung beider Personen? */
function bars(v: View, r: Rect, list: [Runner, Runner]): void {
  box(v, r);
  const groups = [
    { title: v.tr('bar_work'), value: (u: Runner) => u.W, label: (u: Runner) => joules(v, u.W) },
    { title: v.tr('bar_power'), value: (u: Runner) => u.P, label: (u: Runner) => watts(v, u.P) },
  ];
  const gh = (r.h - 10) / 2;
  const nameW = Math.max(...list.map((u) => measure(v, u.name, 12, 700))) + 8;
  groups.forEach((grp, i) => {
    const y0 = r.y + 5 + i * gh;
    text(v, grp.title, r.x + 8, y0 + 13, { size: 12, color: v.th.muted, weight: 600 });
    const max = Math.max(...list.map(grp.value));
    const room = r.w - 24 - nameW - measure(v, grp.label(list[0]), 12, 700) - 10;
    const bh = Math.max(8, Math.min(16, (gh - 22) / 2 - 3));
    list.forEach((u, k) => {
      const y = y0 + 19 + k * (bh + 4);
      text(v, u.name, r.x + 8, y + bh / 2, { size: 12, weight: 700, color: u.color, base: 'middle' });
      const w = v.veiled ? 4 : Math.max(2, (room * grp.value(u)) / max);
      v.g.fillStyle = u.color;
      v.g.fillRect(r.x + 8 + nameW, y, w, bh);
      text(v, grp.label(u), r.x + 14 + nameW + w, y + bh / 2, { size: 12, weight: 700, base: 'middle' });
    });
  });
}

export function drawZwei(v: View, r: Rect, p: Params, run: Run, chart: Chart): void {
  const lay = layout(v, r, v.compact ? { a: 0.3, b: 0.24 } : { a: 0.45 });
  const list = runners(v, p);
  if (p.gd === 'pt') powerChart(v, lay.a, list, run, chart);
  else workChart(v, lay.a, list, run, chart);
  bars(v, lay.b, list);
  const used = table(v, lay.t, {
    head: ['', 'm', 't', 'P'],
    rows: list.map((u) => ({ cells: [u.name, `${nf(v, u.m)}\u00a0kg`, `${nf(v, u.t, 1)}\u00a0s`, q(v, u.P, 'W')], color: u.color })),
  });
  const msg = v.veiled ? v.tr('msg_graph_hidden') : `${compareText(v, list[0], list[1])} ${v.tr(p.gd === 'pt' ? 'msg_area' : 'msg_slope')}`;
  foot(v, footRect(v, lay, used), msg, ['climber', 'stairs', 'stopwatch']);
}
