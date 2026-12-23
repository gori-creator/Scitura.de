/**
 * Ansicht „Verfahren“: Federschwingung mit Euler, Euler-Cromer, Heun und
 * Runge-Kutta 4. Oben der Ort, darunter die Energie im Verhältnis zum Start.
 */
import type { Rect } from '../../../sim-core';
import { drawChart, pow10, type Series } from './chart';
import { areas, footer, legend, titleRow, type Message, type View } from './common';
import { EVALS, METHOD_NAMES, METHODS, PERIOD, SPRING, springEnergy, springRun, energyFactor, type Method, type Point } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface MethodsState {
  focus: Method | 'alle';
  dt: number;
  periods: number;
}

const cache = new Map<string, Point[]>();
export function run(method: Method, dt: number, periods: number): Point[] {
  const key = `${method}/${dt}/${periods}`;
  let p = cache.get(key);
  if (!p) cache.set(key, (p = springRun(method, dt, periods)));
  return p;
}

/** Energie am Ende im Verhältnis zum Start. */
export function energyRatio(path: readonly Point[]): number {
  return springEnergy(path[path.length - 1]!) / springEnergy(path[0]!);
}

/** Verhältnis lesbar: 1,00 – 3,4 – 1,2·10⁵ */
export function ratioText(v: Pick<View, 'fmt'>, q: number): string {
  if (q >= 1000 || (q > 0 && q < 0.001)) {
    const e = Math.floor(Math.log10(q));
    return `${v.fmt.num(q / 10 ** e, 1)}·${pow10(e)}`;
  }
  return v.fmt.fixed(q, q >= 10 ? 1 : 3);
}

export function methodsMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: MethodsState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Schätze: Bei welchem Verfahren wächst die Energie, bei welchem nicht?', 'Estimate: with which method does the energy grow, with which not?') };
  const q = (OMEGA_DT(s.dt));
  const m: Method = s.focus === 'alle' ? 'euler' : s.focus;
  const text: Record<Method, [string, string]> = {
    euler: [`Euler: Die Energie wächst mit jedem Schritt um den Faktor 1 + (ω·Δt)² = ${v.fmt.num(1 + q * q, 3)} und schaukelt die Schwingung auf.`, `Euler: each step multiplies the energy by 1 + (ω·Δt)² = ${v.fmt.num(1 + q * q, 3)}, so the oscillation blows up.`],
    cromer: ['Euler-Cromer: Die Energie schwankt, bleibt aber beschränkt. Gleicher Aufwand wie Euler, nur die Reihenfolge ist anders.', 'Euler-Cromer: the energy wobbles but stays bounded. Same effort as Euler, only the order differs.'],
    heun: [`Heun: Zwei Kraftauswertungen je Schritt. Die Energie wächst nur um 1 + (ω·Δt)⁴/4 = ${v.fmt.num(energyFactor('heun', s.dt)!, 5)}.`, `Heun: two force evaluations per step. The energy grows only by 1 + (ω·Δt)⁴/4 = ${v.fmt.num(energyFactor('heun', s.dt)!, 5)}.`],
    rk4: ['Runge-Kutta 4: Vier Auswertungen je Schritt, dafür sehr genau. Die Energie nimmt ganz leicht ab, exakt ist auch das nicht.', 'Runge-Kutta 4: four evaluations per step, very accurate. The energy drops very slightly, so it is not exact either.'],
  };
  return { tone: s.focus === 'euler' ? 'no' : 'info', text: v.say(...text[m]) };
}
const OMEGA_DT = (dt: number) => Math.sqrt(SPRING.D / SPRING.m) * dt;

export function drawMethods(v: View, r: Rect, s: MethodsState): void {
  titleRow(v, v.say('Federschwingung: vier Verfahren', 'Spring oscillation: four methods'), r.w, `Δt = ${v.fmt.num(s.dt, 2)} s`);
  const bottom = footer(v, r, methodsMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['gewicht', 'stativ']);
  const th = v.th;
  const colors: Record<Method, string> = { euler: th.series[1]!, cromer: th.series[2]!, heun: th.series[3]!, rk4: th.series[0]! };
  const T = s.periods * PERIOD;
  const until = T * v.progress;
  const exact: [number, number][] = Array.from({ length: 401 }, (_, i) => [(T * i) / 400, SPRING.x0 * Math.cos((2 * Math.PI * ((T * i) / 400)) / PERIOD)]);
  const list = METHODS.filter((m) => s.focus === 'alle' || s.focus === m);
  const data = (f: (p: Point) => number) =>
    list.map((m): Series => ({ pts: run(m, s.dt, s.periods).filter((p) => p.t <= until + 1e-9).map((p) => [p.t, f(p)] as const), color: colors[m], width: s.focus === m ? 2.8 : 1.8, dots: s.focus === m && run(m, s.dt, s.periods).length < 80 ? 3 : 0 }));
  const h1 = Math.round(main.h * (v.compact ? 0.35 : 0.38));
  const lh = legend(v, main.x, main.y, main.w, [{ label: v.say('genau', 'exact'), color: th.muted, dash: true }, ...list.map((m) => ({ label: METHOD_NAMES[m], color: colors[m] }))]);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: h1 }, {
    x: [0, T],
    y: [-3, 3],
    xLabel: 't / s',
    yLabel: 'x / m',
    series: v.veiled ? [] : [{ pts: exact, color: th.muted, dash: [6, 4] }, ...data((p) => p.x)],
  });
  const y2 = main.y + lh + h1 + 4;
  const h2 = Math.round(main.h * (v.compact ? 0.28 : 0.3));
  drawChart(v, { x: main.x, y: y2, w: main.w, h: h2 }, {
    x: [0, T],
    y: [0.1, 1000],
    logY: true,
    xLabel: 't / s',
    yLabel: 'E / E₀',
    series: v.veiled ? [] : data((p) => springEnergy(p) / springEnergy({ x: SPRING.x0, v: 0 })),
    hline: { y: 1, color: th.muted },
  });
  const y3 = y2 + h2 + 4;
  const rows = METHODS.map((m) => [v.compact && m === 'rk4' ? 'RK4' : METHOD_NAMES[m], `${EVALS[m]}`, v.veiled ? '?' : ratioText(v, energyRatio(run(m, s.dt, s.periods)))]);
  drawTable(v, { x: main.x, y: y3, w: main.w, h: Math.min(main.y + main.h - y3, tableHeight(4)) }, {
    head: [v.say('Verfahren', 'method'), v.compact ? v.say('Kräfte', 'forces') : v.say('Kräfte/Schritt', 'forces/step'), v.say('E/E₀ am Ende', 'E/E₀ at end')],
    rows,
    active: s.focus === 'alle' ? undefined : METHODS.indexOf(s.focus),
    widths: [1.5, 1, 1.1],
  });
}
