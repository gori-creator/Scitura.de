/**
 * Ansicht „Schrittweite“: dieselbe Bewegung mit verschiedenen Δt gegen die
 * genaue Lösung, Fehler über Δt (doppelt logarithmisch) und Rechenaufwand;
 * wahlweise ein Rechner mit nur vier gültigen Ziffern.
 */
import type { Rect } from '../../../sim-core';
import { drawChart, pow10, type Series } from './chart';
import { areas, footer, legend, titleRow, type Message, type View } from './common';
import { bodyK, DIGITS, ERR_BODY, ERR_STEPS, ERR_T, EVALS, fallAccel, fallError, fallExact, fallVelocity, integrate, METHOD_NAMES, order, round, stepCount, type Method } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface ErrorState {
  method: Method;
  dt: number;
  rounded: boolean;
}

const cache = new Map<string, number[]>();
/** Fehler für alle Schrittweiten (einmal gerechnet und gemerkt). */
export function errorList(method: Method, rounded: boolean): number[] {
  const key = `${method}/${rounded}`;
  let e = cache.get(key);
  if (!e) cache.set(key, (e = ERR_STEPS.map((dt) => fallError(method, dt, ERR_T, rounded ? DIGITS : 0))));
  return e;
}

export const exactAtT = (): number => fallExact(ERR_BODY.m, bodyK(ERR_BODY), ERR_T).v;

/** Fehlertext: ab 0,005 als Differenz der angezeigten Zahlen, sonst als Zehnerpotenz. */
export function errorText(v: Pick<View, 'fmt'>, value: number, exact: number): string {
  const d = round(Math.abs(round(value, 3) - round(exact, 3)), 3);
  if (d >= 0.01) return v.fmt.num(d, 3);
  const err = Math.abs(value - exact);
  if (err < 1e-12) return '≈ 0';
  const e = Math.floor(Math.log10(err));
  return `${v.fmt.num(err / 10 ** e, 1)}·${pow10(e)}`;
}

/** Die vier Zeilen der Tabelle rund um das gewählte Δt. */
export function errorRows(s: ErrorState): number[] {
  const i = Math.max(0, ERR_STEPS.indexOf(s.dt));
  const start = Math.max(0, Math.min(ERR_STEPS.length - 4, i - 1));
  return [start, start + 1, start + 2, start + 3];
}

export function errorMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: ErrorState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Schätze: Wie ändert sich der Fehler, wenn Δt halbiert wird?', 'Estimate: how does the error change when Δt is halved?') };
  const errs = errorList(s.method, s.rounded);
  const i = ERR_STEPS.indexOf(s.dt);
  if (s.rounded && errs[errs.length - 1]! > Math.min(...errs) * 1.5) {
    const best = ERR_STEPS[errs.indexOf(Math.min(...errs))]!;
    return { tone: 'no', text: v.say(`Mit nur ${DIGITS} Ziffern wird winziges Δt wieder schlechter: am besten ist hier Δt = ${v.fmt.num(best, 4)} s. Rundungsfehler summieren sich.`, `With only ${DIGITS} digits a tiny Δt gets worse again: best here is Δt = ${v.fmt.num(best, 4)} s. Rounding errors add up.`) };
  }
  const clean = errorList(s.method, false);
  const j = Math.min(ERR_STEPS.length - 2, Math.max(0, i));
  const p = order(ERR_STEPS[j]!, clean[j]!, ERR_STEPS[j + 1]!, clean[j + 1]!);
  return {
    tone: 'info',
    text: v.say(
      `${METHOD_NAMES[s.method]}: Von Δt = ${v.fmt.num(ERR_STEPS[j]!, 3)} s auf ${v.fmt.num(ERR_STEPS[j + 1]!, 3)} s sinkt der Fehler wie Δt hoch ${v.fmt.num(p, 1)} (gemessen).`,
      `${METHOD_NAMES[s.method]}: from Δt = ${v.fmt.num(ERR_STEPS[j]!, 3)} s to ${v.fmt.num(ERR_STEPS[j + 1]!, 3)} s the error falls like Δt to the power ${v.fmt.num(p, 1)} (measured).`,
    ),
  };
}

export function drawError(v: View, r: Rect, s: ErrorState): void {
  titleRow(v, v.say(`Springer nach ${ERR_T} s: Wie genau ist v?`, `Skydiver after ${ERR_T} s: how exact is v?`), r.w, METHOD_NAMES[s.method]);
  const bottom = footer(v, r, errorMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['taschenrechner', s.rounded ? 'sanduhr' : 'notizblock']);
  const th = v.th;
  const k = bodyK(ERR_BODY);
  const n = stepCount(ERR_T, s.dt);
  // Sehr viele Punkte ausdünnen, die Kurve bleibt gleich
  const every = Math.ceil(n / 500);
  const path = integrate(s.method, fallAccel(ERR_BODY.m, k), { x: 0, v: 0 }, s.dt, n).filter((_, i) => i % every === 0 || i === n);
  const exact: [number, number][] = Array.from({ length: 101 }, (_, i) => [(ERR_T * i) / 100, fallExact(ERR_BODY.m, k, (ERR_T * i) / 100).v]);
  const show = Math.max(1, Math.round(path.length * v.progress));
  const pts = path.filter((_, i) => i < show).map((p) => [p.t, p.v] as const);
  const half = v.compact ? main.w : (main.w - 12) / 2;
  const chartH = Math.round(main.h * (v.compact ? 0.37 : 0.5));

  const left: Rect = { x: main.x, y: main.y, w: half, h: chartH };
  const lh = legend(v, left.x, left.y, left.w, [
    { label: v.say('genau', 'exact'), color: th.muted, dash: true },
    { label: `Δt = ${v.fmt.num(s.dt, 3)} s`, color: th.series[0]!, dot: true },
  ]);
  drawChart(v, { x: left.x, y: left.y + lh, w: left.w, h: left.h - lh }, {
    x: [0, ERR_T],
    y: [0, 50],
    xLabel: 't / s',
    yLabel: 'v / (m/s)',
    series: v.veiled
      ? []
      : [
          { pts: exact, color: th.muted, dash: [7, 5] },
          { pts, color: th.series[0]!, width: 2.2, dots: n <= 40 ? 4 : 0 },
        ],
  });

  const right: Rect = v.compact ? { x: main.x, y: left.y + left.h + 4, w: main.w, h: chartH } : { x: main.x + half + 12, y: main.y, w: half, h: chartH };
  const errs = errorList(s.method, false);
  const floor = (e: number) => Math.max(e, 1e-8);
  const series: Series[] = [{ pts: ERR_STEPS.map((dt, i) => [dt, floor(errs[i]!)] as const), color: th.series[0]!, dots: 3.5 }];
  const sel = ERR_STEPS.indexOf(s.dt);
  if (s.rounded) series.push({ pts: ERR_STEPS.map((dt, i) => [dt, floor(errorList(s.method, true)[i]!)] as const), color: th.series[1]!, dots: 3.5, dash: [5, 3] });
  const lh2 = legend(v, right.x, right.y, right.w, [
    { label: v.say('Fehler', 'error'), color: th.series[0]!, dot: true },
    ...(s.rounded ? [{ label: v.say(`${DIGITS} Ziffern`, `${DIGITS} digits`), color: th.series[1]!, dash: true }] : []),
  ]);
  drawChart(v, { x: right.x, y: right.y + lh2, w: right.w, h: right.h - lh2 }, {
    x: [0.001, 3],
    y: [1e-8, 100],
    logX: true,
    logY: true,
    xLabel: 'Δt / s',
    yLabel: v.say('Fehler / (m/s)', 'error / (m/s)'),
    series: v.veiled ? [] : series,
    vline: sel >= 0 ? { x: s.dt, color: th.text } : undefined,
  });

  const y = (v.compact ? right.y + right.h : left.y + left.h) + 6;
  const exactV = exactAtT();
  const rows = errorRows(s).map((i) => {
    const dt = ERR_STEPS[i]!;
    const val = fallVelocity(s.method, dt, ERR_T, s.rounded ? DIGITS : 0);
    const steps = stepCount(ERR_T, dt);
    return [v.fmt.num(dt, 3), v.fmt.num(steps, 0), v.fmt.num(steps * EVALS[s.method], 0), v.veiled ? '?' : v.fmt.fixed(val, 3), v.veiled ? '?' : errorText(v, val, exactV)];
  });
  const h = drawTable(v, { x: main.x, y, w: main.w, h: Math.min(main.y + main.h - y, tableHeight(rows.length)) }, {
    head: ['Δt / s', v.say('Schritte', 'steps'), v.say('Kräfte', 'forces'), v.say('v (m/s)', 'v (m/s)'), v.say('Fehler', 'error')],
    rows,
    active: errorRows(s).indexOf(sel),
    widths: [1, 1, 1, 1.2, 1.2],
  });
  if (y + h + 18 <= main.y + main.h)
    legend(v, main.x, y + h + 2, main.w, [{ label: v.say(`genau: v = ${v.fmt.fixed(exactV, 3)} m/s`, `exact: v = ${v.fmt.fixed(exactV, 3)} m/s`), color: th.muted, dash: true }]);
}
