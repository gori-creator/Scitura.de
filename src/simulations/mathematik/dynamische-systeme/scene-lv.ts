/** Ansicht „Räuber und Beute“: Zeitverlauf, Phasendiagramm und Werte zum Zeitpunkt t. */
import type { Rect } from '../../../sim-core';
import { areas, footer, legend, stack, text, titleRow, type Message, type View } from './common';
import { drawChart, niceStep, type Pt } from './chart';
import { LV_DT, LV_T, lotkaVolterra, lvCycle, lvEquilibrium, lvParams, type Cycle, type Orbit } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface LvState {
  a: number;
  c: number;
  x0: number;
  y0: number;
  t: number;
  /** Mittelwerte über einen Umlauf einzeichnen */
  mean: boolean;
}

let memoKey = '';
let memo: { orbit: Orbit; cycle: Cycle | null };
export function lvData(s: Pick<LvState, 'a' | 'c' | 'x0' | 'y0'>): typeof memo {
  const key = `${s.a}|${s.c}|${s.x0}|${s.y0}`;
  if (key !== memoKey) {
    const p = lvParams(s.a, s.c);
    memo = { orbit: lotkaVolterra(p, s.x0, s.y0, LV_T), cycle: lvCycle(p, s.x0, s.y0) };
    memoKey = key;
  }
  return memo;
}

const at = (s: LvState): [number, number] => {
  const { orbit } = lvData(s);
  const i = Math.max(0, Math.min(orbit.t.length - 1, Math.round(s.t / LV_DT)));
  return [orbit.x[i]!, orbit.y[i]!];
};

export const thin = (pts: Pt[], max = 900): Pt[] => {
  const step = Math.max(1, Math.floor(pts.length / max));
  return pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
};

export function lvMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: LvState): Message {
  const { cycle } = lvData(s);
  if (v.veiled) return { tone: 'info', text: v.say('Lies die Schwingungen ab und überlege, um welchen Punkt die Bahn läuft.', 'Read the oscillations and think about which point the orbit goes around.') };
  if (!cycle) return { tone: 'ok', text: v.say('Im Gleichgewicht sind beide Änderungsraten 0: Die Bestände bleiben gleich.', 'At the equilibrium both rates of change are 0: the populations stay the same.') };
  const [x, y] = at(s);
  const eq = lvEquilibrium(lvParams(s.a, s.c))!;
  const prey = y < eq[1] ? v.say('Beute nimmt zu', 'prey increasing') : v.say('Beute nimmt ab', 'prey decreasing');
  const pred = x > eq[0] ? v.say('Räuber nehmen zu', 'predators increasing') : v.say('Räuber nehmen ab', 'predators decreasing');
  return { tone: 'info', text: v.say(`Jetzt: ${prey}, ${pred}. Erst kommt die Beute, dann folgen die Räuber.`, `Now: ${prey}, ${pred}. First the prey rises, then the predators follow.`) };
}

export function lvResult(v: Pick<View, 'say' | 'fmt'>, s: LvState): string {
  const eq = lvEquilibrium(lvParams(s.a, s.c))!;
  const { cycle } = lvData(s);
  const g = v.say(`Gleichgewicht (${v.fmt.num(eq[0], 2)} | ${v.fmt.num(eq[1], 2)})`, `equilibrium (${v.fmt.num(eq[0], 2)} | ${v.fmt.num(eq[1], 2)})`);
  return cycle ? `${g}, ${v.say('Periode', 'period')} ≈ ${v.fmt.num(cycle.period, 2)}` : g;
}

export function drawLv(v: View, r: Rect, s: LvState): void {
  titleRow(v, v.say('Räuber und Beute', 'Predator and prey'), r.w, `t = ${v.fmt.fixed(s.t, 1)}`);
  const bottom = footer(v, r, lvMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['schneeschuhhase', 'luchs']);

  const { orbit, cycle } = lvData(s);
  const [x, y] = at(s);
  const eq = lvEquilibrium(lvParams(s.a, s.c))!;
  const prey = v.th.series[2]!;
  const pred = v.th.series[1]!;
  const showMean = s.mean && cycle && !v.veiled;
  const topY = Math.max(...orbit.x, ...orbit.y) * 1.08;

  const timeH = Math.round(main.h * (v.compact ? 0.37 : 0.52));
  const lh = legend(v, main.x, main.y, main.w, [
    { label: v.say('Beute x', 'prey x'), color: prey },
    { label: v.say('Räuber y', 'predators y'), color: pred, dash: true },
    ...(showMean ? [{ label: v.say('Mittelwerte', 'means'), color: v.th.muted, dash: true }] : []),
  ]);
  const line = (ys: number[]): Pt[] => thin(orbit.t.map((t, i) => [t, ys[i]!]));
  const sc = drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: timeH - lh }, {
    x: [0, LV_T],
    y: [0, topY],
    xLabel: v.say('Zeit t', 'time t'),
    yLabel: v.say('Bestand', 'population'),
    series: [
      { pts: line(orbit.x), color: prey, width: 2.2 },
      { pts: line(orbit.y), color: pred, width: 2.2, dash: [7, 4] },
    ],
    hlines: showMean ? [{ y: cycle.meanX, color: prey }, { y: cycle.meanY, color: pred }] : [],
    vlines: [{ x: s.t, color: v.th.text }],
  });
  dot(v, sc.px(s.t), sc.py(x), prey);
  dot(v, sc.px(s.t), sc.py(y), pred);

  const rest: Rect = { x: main.x, y: main.y + timeH + 6, w: main.w, h: main.h - timeH - 6 };
  let phase: Rect;
  let table: Rect;
  if (v.compact) [phase, table] = stack(rest, tableHeight(5), 0.45);
  else {
    const w = Math.round(rest.w * 0.56);
    phase = { x: rest.x, y: rest.y, w, h: rest.h };
    table = { x: rest.x + w + 8, y: rest.y + 8, w: rest.w - w - 8, h: rest.h - 8 };
  }
  const xMax = Math.max(...orbit.x, eq[0]) * 1.1;
  const yMax = Math.max(...orbit.y, eq[1]) * 1.1;
  const ph = drawChart(v, phase, {
    x: [0, Math.ceil(xMax / niceStep(xMax / 4)) * niceStep(xMax / 4)],
    y: [0, yMax],
    xLabel: v.say('Beute x', 'prey x'),
    yLabel: v.say('Räuber y (Phasendiagramm)', 'predators y (phase diagram)'),
    series: [{ pts: thin(orbit.x.map((a, i) => [a, orbit.y[i]!]), 1400), color: v.th.series[0]!, width: 2 }],
  });
  if (!v.veiled) diamond(v, ph.px(eq[0]), ph.py(eq[1]), v.th.series[3]!);
  dot(v, ph.px(x), ph.py(y), v.th.series[0]!);

  const n = (a: number, d = 1) => v.fmt.fixed(a, d);
  const rows: [string, string][] = [
    [v.say('Beute x', 'prey x'), n(x)],
    [v.say('Räuber y', 'predators y'), n(y)],
    [v.say('Gleichgewicht ◆', 'equilibrium ◆'), v.veiled ? '?' : `(${n(eq[0])} | ${n(eq[1])})`],
    [v.say('Periode', 'period'), v.veiled ? '?' : cycle ? n(cycle.period, 2) : '–'],
    [v.say('Mittelwert Beute', 'mean prey'), v.veiled ? '?' : cycle ? n(cycle.meanX) : n(eq[0])],
    [v.say('Mittelwert Räuber', 'mean predators'), v.veiled ? '?' : cycle ? n(cycle.meanY) : n(eq[1])],
  ];
  const used = drawTable(v, table, { head: [v.say('Größe', 'quantity'), v.say('Wert', 'value')], rows, widths: [1.35, 1] });
  if (!v.compact && table.h - used > 40) text(v, v.say('Fressrate b = 0,1 · d = 0,075', 'predation b = 0.1 · d = 0.075'), table.x + table.w / 2, table.y + used + 20, { size: 12, color: v.th.muted, align: 'center' });
}

export function dot(v: View, x: number, y: number, color: string, r = 5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

export function diamond(v: View, x: number, y: number, color: string, r = 7): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + r, y);
  g.lineTo(x, y + r);
  g.lineTo(x - r, y);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}
