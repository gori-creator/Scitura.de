/**
 * Ansicht „Wurf“: Bahn mit und ohne Luft, die Punkte der kleinen Schritte, die
 * Weite in Abhängigkeit vom Abwurfwinkel.
 */
import type { Rect } from '../../../sim-core';
import { drawChart, type Series } from './chart';
import { areas, footer, legend, titleRow, type Message, type View } from './common';
import { airRange, bestAngle, dragOf, flight, rangeOf, THROWS, vacuumBestAngle, vacuumRange, type Pos, type ThrowId } from './model';
import { niceMax } from './scale';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';

export interface ThrowState {
  obj: ThrowId;
  v0: number;
  angle: number;
  h: number;
  dt: number;
}

export const THROW_NAMES: Record<ThrowId, [string, string]> = {
  ball: ['Fußball', 'Football'],
  golf: ['Golfball (ohne Auftrieb)', 'Golf ball (no lift)'],
  kugel: ['Kugelstoßen (7,26 kg)', 'Shot put (7.26 kg)'],
  tt: ['Tischtennisball', 'Table tennis ball'],
};
const TILES: Record<ThrowId, [ImageKey, ImageKey]> = {
  ball: ['fussball', 'fussballtor'],
  golf: ['golfball', 'windkanal'],
  kugel: ['stosskugel', 'zielscheibe'],
  tt: ['tischtennisball', 'fallroehre'],
};

const curveCache = new Map<string, { angle: number; air: number; vac: number }[]>();
const bestCache = new Map<string, { angle: number; range: number }>();
export function best(obj: ThrowId, v0: number, h: number) {
  const key = `${obj}/${v0}/${h}`;
  let b = bestCache.get(key);
  if (!b) bestCache.set(key, (b = bestAngle(THROWS[obj], v0, h)));
  return b;
}
function curve(obj: ThrowId, v0: number, h: number) {
  const key = `${obj}/${v0}/${h}`;
  let c = curveCache.get(key);
  if (!c) {
    c = Array.from({ length: 33 }, (_, i) => {
      const angle = 5 + i * 2.5;
      return { angle, air: airRange(THROWS[obj], v0, angle, h), vac: vacuumRange(v0, angle, h) };
    });
    curveCache.set(key, c);
  }
  return c;
}

export function throwValues(s: ThrowState) {
  const k = dragOf(THROWS[s.obj]);
  const air = flight('rk4', k, s.v0, s.angle, s.h, 0.01);
  const vac = flight('rk4', 0, s.v0, s.angle, s.h, 0.01);
  const steps = flight('euler', k, s.v0, s.angle, s.h, s.dt);
  return { air, vac, steps };
}
export const apex = (p: readonly Pos[]): number => Math.max(...p.map((q) => q.y));

export function throwMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: ThrowState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Schätze: Bei welchem Winkel fliegt der Ball hier am weitesten?', 'Estimate: at which angle does the ball fly farthest here?') };
  // Ist der Widerstandsschritt größer als die Geschwindigkeit selbst, sind die Euler-Punkte sinnlos
  if (dragOf(THROWS[s.obj]) * s.v0 * s.dt > 1)
    return { tone: 'no', text: v.say(`Δt = ${v.fmt.num(s.dt, 2)} s ist hier viel zu groß: Der Widerstand würde die Geschwindigkeit in einem Schritt umdrehen. Die Euler-Punkte sind unbrauchbar.`, `Δt = ${v.fmt.num(s.dt, 2)} s is far too large here: drag would reverse the velocity within one step. The Euler points are useless.`) };
  const b = best(s.obj, s.v0, s.h);
  const vb = vacuumBestAngle(s.v0, s.h);
  const tone = b.angle < 44 ? 'no' : 'info';
  return {
    tone,
    text: v.say(
      `Am weitesten mit Luft: ${v.fmt.num(b.angle, 1)}° (${v.fmt.num(b.range, 1)} m). Ohne Luft wäre es ${v.fmt.num(vb, 1)}°. 45° ist also nicht immer am besten.`,
      `Farthest with air: ${v.fmt.num(b.angle, 1)}° (${v.fmt.num(b.range, 1)} m). Without air it would be ${v.fmt.num(vb, 1)}°. So 45° is not always best.`,
    ),
  };
}

export function drawThrow(v: View, r: Rect, s: ThrowState): void {
  titleRow(v, v.say(...THROW_NAMES[s.obj]), r.w, `v₀ = ${v.fmt.num(s.v0, 1)} m/s, α = ${v.fmt.num(s.angle, 1)}°, h = ${v.fmt.num(s.h, 1)} m`);
  const bottom = footer(v, r, throwMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.obj]);
  const th = v.th;
  const { air, vac, steps } = throwValues(s);
  const xmax = niceMax(Math.max(rangeOf(vac), 1) * 1.05);
  const ymax = niceMax(Math.max(apex(vac), s.h, 1) * 1.15);
  const h1 = Math.round(main.h * (v.compact ? 0.44 : 0.47));
  const lh = legend(v, main.x, main.y, main.w, [
    { label: v.say('mit Luft', 'with air'), color: th.series[0]! },
    { label: v.say('ohne Luft', 'without air'), color: th.muted, dash: true },
    { label: `Δt = ${v.fmt.num(s.dt, 2)} s (Euler)`, color: th.series[3]!, dot: true },
  ]);
  const t = air[air.length - 1]!.t * v.progress;
  const at = air.find((p) => p.t >= t) ?? air[air.length - 1]!;
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: h1 - lh }, {
    x: [0, xmax],
    y: [0, ymax],
    xLabel: 'x / m',
    yLabel: 'y / m',
    equal: true,
    series: v.veiled
      ? []
      : [
          { pts: vac.map((p) => [p.x, p.y] as const), color: th.muted, dash: [7, 5] },
          { pts: air.map((p) => [p.x, p.y] as const), color: th.series[0]!, width: 2.8 },
          { pts: steps.map((p) => [p.x, p.y] as const), color: th.series[3]!, width: 1.2, dots: 3 },
          { pts: [[at.x, at.y]], color: th.series[1]!, dots: 6, noLine: true },
        ],
  });
  // Weite über dem Abwurfwinkel
  const y2 = main.y + h1 + 4;
  const h2 = Math.round(main.h * 0.3);
  const c = curve(s.obj, s.v0, s.h);
  const b = best(s.obj, s.v0, s.h);
  const rmax = niceMax(Math.max(...c.map((p) => p.vac)) * 1.05);
  const series: Series[] = v.veiled
    ? []
    : [
        { pts: c.map((p) => [p.angle, p.vac] as const), color: th.muted, dash: [7, 5] },
        { pts: c.map((p) => [p.angle, p.air] as const), color: th.series[0]!, width: 2.5 },
        { pts: [[b.angle, b.range]], color: th.series[2]!, dots: 5.5, noLine: true },
      ];
  drawChart(v, { x: main.x, y: y2, w: main.w, h: h2 }, { x: [0, 90], y: [0, rmax], xLabel: v.say('Winkel α / °', 'angle α / °'), yLabel: v.say('Weite / m', 'range / m'), series, vline: { x: s.angle, color: th.text } });
  const y3 = y2 + h2 + 4;
  const row = (name: string, p: Pos[]) => [name, v.veiled ? '?' : v.fmt.num(rangeOf(p), 1), v.veiled ? '?' : v.fmt.num(apex(p), 1), v.veiled ? '?' : v.fmt.num(p[p.length - 1]!.t, 2)];
  drawTable(v, { x: main.x, y: y3, w: main.w, h: Math.min(main.y + main.h - y3, tableHeight(3)) }, {
    head: [v.say('Rechnung', 'computation'), v.say('Weite / m', 'range / m'), v.say('Höhe / m', 'height / m'), 't / s'],
    rows: [row(v.say('ohne Luft', 'no air'), vac), row(v.say('mit Luft', 'air'), air), row(`Δt = ${v.fmt.num(s.dt, 2)} s`, steps)],
    active: 1,
    widths: [1.4, 1, 1, 0.8],
  });
}
