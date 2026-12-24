/**
 * Ansicht „Anwendungen“: Wartezeit zwischen Impulsen (Exponentialverteilung),
 * Arbeit zum Verlassen eines Himmelskörpers (Fluchtenergie) und die Fläche
 * unter einer Konzentrationskurve.
 */
import type { Rect } from '../../../sim-core';
import { areas, column, footer, legend, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, sample } from './chart';
import { areaLimit, areaUnder, BODIES, C0, concentration, DOSE_MG, escapeSpeed, liftLimit, liftWork, R_LIST, T_LIST, TAU, VOLUME_L, waitDensity, waitMean, waitProbability, type AppId, type BodyId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';

export interface AppState {
  app: AppId;
  /** Index der gewählten Zeit bzw. Entfernung */
  k: number;
  body: BodyId;
  half: number;
}

export const WAIT_T: readonly number[] = [0.5, 1, 2, 4, 6, 10, 20];
export const BODY_NAMES: Record<BodyId, [string, string]> = { erde: ['Erde', 'Earth'], mond: ['Mond', 'Moon'], mars: ['Mars', 'Mars'] };
const pick = <T>(list: readonly T[], k: number): T => list[Math.max(0, Math.min(list.length - 1, k))]!;
export const appLength = (app: AppId): number => (app === 'warte' ? WAIT_T.length : app === 'flucht' ? R_LIST.length : T_LIST.length);
export const appArg = (s: AppState): number => (s.app === 'warte' ? pick(WAIT_T, s.k) : s.app === 'flucht' ? pick(R_LIST, s.k) : pick(T_LIST, s.k));
const mj = (j: number) => j / 1e6;

export function appMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: AppState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Schreibe die gesuchte Größe als uneigentliches Integral und berechne den Grenzwert.', 'Write the wanted quantity as an improper integral and compute the limit.') };
  if (s.app === 'warte') return { tone: 'ok', text: v.say(`Die ganze Fläche unter der Dichte ist 1: Irgendwann kommt sicher der nächste Impuls. Die mittlere Wartezeit $\\i{0}{∞} t·f(t) \\t{d}t$ ist τ = ${v.fmt.num(TAU, 1)} s.`, `The whole area under the density is 1: the next pulse will surely come. The mean waiting time $\\i{0}{∞} t·f(t) \\t{d}t$ is τ = ${v.fmt.num(TAU, 1)} s.`) };
  if (s.app === 'flucht') return { tone: 'ok', text: v.say(`Endlich viel Arbeit reicht für unendlich weit: ${v.fmt.num(mj(liftLimit(s.body)), 2)} MJ je kg, also v = ${v.fmt.num(escapeSpeed(s.body) / 1000, 2)} km/s (ohne Luft und Drehung).`, `A finite amount of work reaches infinitely far: ${v.fmt.num(mj(liftLimit(s.body)), 2)} MJ per kg, so v = ${v.fmt.num(escapeSpeed(s.body) / 1000, 2)} km/s (without air or rotation).`) };
  return { tone: 'ok', text: v.say(`Fläche bis ∞: $\\f{c_{0}·T_{½}}{ln 2}$ = ${v.fmt.num(areaLimit(s.half), 2)} mg·h/L. Die Kurve wird nie ganz 0, die Fläche bleibt trotzdem endlich.`, `Area up to ∞: $\\f{c_{0}·T_{½}}{ln 2}$ = ${v.fmt.num(areaLimit(s.half), 2)} mg·h/L. The curve never becomes exactly 0, yet the area stays finite.`) };
}

export function appResult(v: Pick<View, 'fmt' | 'say'>, s: AppState): string {
  const a = appArg(s);
  if (s.app === 'warte') return v.say(`P(Wartezeit ≤ ${v.fmt.num(a, 1)} s) ≈ ${v.fmt.num(100 * waitProbability(a), 2)} %; bis ∞: 100 %`, `P(wait ≤ ${v.fmt.num(a, 1)} s) ≈ ${v.fmt.num(100 * waitProbability(a), 2)} %; up to ∞: 100 %`);
  if (s.app === 'flucht') return v.say(`Arbeit je kg bis ${v.fmt.num(a, 1)} R ≈ ${v.fmt.num(mj(liftWork(s.body, a)), 2)} MJ; bis ∞ ≈ ${v.fmt.num(mj(liftLimit(s.body)), 2)} MJ`, `work per kg up to ${v.fmt.num(a, 1)} R ≈ ${v.fmt.num(mj(liftWork(s.body, a)), 2)} MJ; up to ∞ ≈ ${v.fmt.num(mj(liftLimit(s.body)), 2)} MJ`);
  return v.say(`Fläche bis ${v.fmt.num(a, 0)} h ≈ ${v.fmt.num(areaUnder(a, s.half), 2)} mg·h/L; bis ∞ ≈ ${v.fmt.num(areaLimit(s.half), 2)} mg·h/L`, `area up to ${v.fmt.num(a, 0)} h ≈ ${v.fmt.num(areaUnder(a, s.half), 2)} mg·h/L; up to ∞ ≈ ${v.fmt.num(areaLimit(s.half), 2)} mg·h/L`);
}

interface Plan {
  title: string;
  right: string;
  tiles: [ImageKey, ImageKey];
  /** Graph des Integranden */
  x: [number, number];
  y: [number, number];
  xLabel: string;
  yLabel: string;
  f: (x: number) => number;
  from: number;
  to: number;
  /** Teilintegral als Funktion der oberen Grenze */
  partial: (x: number) => number;
  limit: number;
  partialLabel: string;
  head: [string, string];
  rows: string[][];
  active: number;
  xMax: number;
}

/** Spalten zu Zeilen; die letzte Zeile ist der Grenzwert. */
function zip(names: readonly string[], ...cols: string[][]): string[][] {
  return [...names, '∞'].map((name, i) => [name, ...cols.map((col) => col[i]!)]);
}

function plan(v: View, s: AppState): Plan {
  const a = appArg(s);
  if (s.app === 'warte') {
    const list = [1, 2, 4, 10, 20];
    return {
      title: v.say('Wartezeit auf den nächsten Impuls', 'Waiting time for the next pulse'),
      right: v.say(`τ = ${v.fmt.num(TAU, 1)} s (Beispielwert)`, `τ = ${v.fmt.num(TAU, 1)} s (example)`),
      tiles: ['zaehlrohr', 'zaehlgeraet'],
      x: [0, 10],
      y: [0, 0.55],
      xLabel: 't / s',
      yLabel: v.say('Dichte f(t) in 1/s', 'density f(t) in 1/s'),
      f: (t) => waitDensity(t),
      from: 0,
      to: a,
      partial: (t) => 100 * waitProbability(t),
      limit: 100,
      partialLabel: v.say('P(Wartezeit ≤ t) in %', 'P(wait ≤ t) in %'),
      head: ['t / s', 'P / %'],
      rows: zip(list.map((t) => v.fmt.num(t, 0)), column(v, [...list.map((t) => 100 * waitProbability(t)), 100], 2), column(v, [...list.map((t) => waitMean(t)), TAU], 3)),
      active: list.indexOf(a),
      xMax: 20,
    };
  }
  if (s.app === 'flucht') {
    const g0 = BODIES[s.body].gm / (BODIES[s.body].r * BODIES[s.body].r);
    const list = [2, 5, 10, 100, 1000];
    return {
      title: v.say(s.body === 'erde' ? 'Weg von der Erde' : s.body === 'mond' ? 'Weg vom Mond' : 'Weg vom Mars', `Leaving ${s.body === 'erde' ? 'the Earth' : s.body === 'mond' ? 'the Moon' : 'Mars'}`),
      right: `R = ${v.fmt.num(BODIES[s.body].r / 1000, 1)} km, g = ${v.fmt.num(g0, 2)} m/s²`,
      tiles: [s.body === 'erde' ? 'erde' : s.body === 'mond' ? 'mond' : 'mars', s.body === 'mond' ? 'rakete' : s.body === 'mars' ? 'satellit' : 'station'],
      x: [0, 10],
      y: [0, g0 * 1.15],
      xLabel: v.say('Abstand r in Radien R', 'distance r in radii R'),
      yLabel: v.say('Kraft je kg in N/kg', 'force per kg in N/kg'),
      f: (k) => g0 / (k * k),
      from: 1,
      to: a,
      partial: (k) => mj(liftWork(s.body, k)),
      limit: mj(liftLimit(s.body)),
      partialLabel: v.say('Arbeit je kg in MJ', 'work per kg in MJ'),
      head: ['r / R', 'W / MJ'],
      rows: zip(list.map((k) => v.fmt.num(k, 0)), column(v, [...list.map((k) => mj(liftWork(s.body, k))), mj(liftLimit(s.body))], 2)),
      active: list.indexOf(a),
      xMax: 100,
    };
  }
  const list = [2, 4, 8, 24, 48];
  return {
    title: v.say('Konzentration nach einer Gabe', 'Concentration after one dose'),
    right: v.say(`${DOSE_MG} mg in ${VOLUME_L} L, T½ = ${s.half} h`, `${DOSE_MG} mg in ${VOLUME_L} L, T½ = ${s.half} h`),
    tiles: ['tablette', s.half === 2 ? 'infusion' : s.half === 4 ? 'blutprobe' : 'tabletten'],
    x: [0, 24],
    y: [0, C0 * 1.15],
    xLabel: 't / h',
    yLabel: v.say('c(t) in mg/L', 'c(t) in mg/L'),
    f: (t) => concentration(t, s.half),
    from: 0,
    to: a,
    partial: (t) => areaUnder(t, s.half),
    limit: areaLimit(s.half),
    partialLabel: v.say('Fläche in mg·h/L', 'area in mg·h/L'),
    head: ['t / h', v.say('Fläche', 'area')],
    rows: zip(list.map((t) => v.fmt.num(t, 0)), column(v, [...list.map((t) => areaUnder(t, s.half)), areaLimit(s.half)], 2)),
    active: list.indexOf(a),
    xMax: 48,
  };
}

export function drawApp(v: View, r: Rect, s: AppState): void {
  const p = plan(v, s);
  titleRow(v, p.title, r.w, p.right);
  const bottom = footer(v, r, appMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, p.tiles);
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;
  const graphH = Math.round(main.h * (v.compact ? 0.38 : 0.5));
  const unit = s.app === 'warte' ? `t = ${v.fmt.num(p.to, 1)} s` : s.app === 'flucht' ? `r = ${v.fmt.num(p.to, 1)} R` : `t = ${v.fmt.num(p.to, 0)} h`;
  const keys: Key[] = [{ label: v.say(`Fläche bis ${unit}`, `area up to ${unit}`), color: c1, dot: true }];
  if (p.to > p.x[1]) keys.push({ label: v.say('läuft rechts weiter', 'continues to the right'), color: v.th.muted, dash: true });
  const lh = legend(v, main.x, main.y, main.w, keys);
  const to = Math.min(p.to, p.x[1]);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: graphH - lh }, {
    x: p.x,
    y: p.y,
    xLabel: p.xLabel,
    yLabel: p.yLabel,
    fills: [{ pts: sample(p.f, p.from, to, 200), color: c1 }],
    series: [{ pts: sample(p.f, s.app === 'flucht' ? 1 : 0, p.x[1], 240), color: c1, width: 2.6 }],
    vlines: p.to <= p.x[1] ? [{ x: p.to, color: c2 }] : [],
  });

  const restY = main.y + graphH + 8;
  const restH = main.h - graphH - 8;
  if (v.veiled) return veilCard(v, { x: main.x, y: restY, w: main.w, h: restH });
  const side = v.compact ? main.w : Math.min(s.app === 'warte' ? 230 : 190, main.w * 0.42);
  const rows = p.rows;
  const tableH = tableHeight(rows.length - 1, 0) + 19 + (s.app === 'warte' ? 13 : 0);
  const chartBox: Rect = v.compact ? { x: main.x, y: restY, w: main.w, h: restH - tableH - 8 } : { x: main.x, y: restY, w: main.w - side - 10, h: restH };
  const tableBox: Rect = v.compact ? { x: main.x, y: restY + restH - tableH, w: main.w, h: tableH } : { x: main.x + main.w - side, y: restY, w: side, h: restH };
  const lk: Key[] = [{ label: p.partialLabel, color: c2 }];
  lk.push({ label: v.say('Grenzwert', 'limit'), color: c3, dash: true });
  const lh2 = legend(v, chartBox.x, chartBox.y, chartBox.w, lk);
  const lo = s.app === 'flucht' ? 1 : 0;
  drawChart(v, { x: chartBox.x, y: chartBox.y + lh2, w: chartBox.w, h: chartBox.h - lh2 }, {
    x: [lo, p.xMax],
    y: [0, p.limit * 1.15],
    xLabel: p.xLabel,
    yLabel: s.app === 'warte' ? 'P / %' : s.app === 'flucht' ? 'W / MJ' : v.say('Fläche', 'area'),
    series: [
      { pts: sample(p.partial, lo, p.xMax, 240), color: c2, width: 2.6 },
      ...(p.to <= p.xMax ? [{ pts: [[p.to, p.partial(p.to)] as const], color: c2, dots: 5, noLine: true }] : []),
    ],
    hlines: [{ y: p.limit, color: c3 }],
  });
  const head = s.app === 'warte' ? [p.head[0], p.head[1], '$\\i{0}{t} t·f$ / s'] : [...p.head];
  drawTable(v, { x: tableBox.x, y: tableBox.y, w: tableBox.w, h: tableBox.h }, { head, rows, active: p.active });
}
