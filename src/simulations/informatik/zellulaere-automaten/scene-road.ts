/** Ansicht „Stau“: Autos auf einer Ringstraße nach Regel 184. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawChart } from './chart';
import { heading, text, type View } from './common';
import { canMove, carsFor, flowAt, MAX_ROAD, moving, ROAD, roadStart, runLine, TRAFFIC } from './model';
import { badColor, drawCells, footer, mainColor, okColor, stepper, titleRow, warmColor, type Message, type Tv } from './parts';
import { toGrid } from './scene-line';
import { drawTile } from './tiles';

export interface RoadState {
  density: number;
  cars: number;
  n: number;
  rows: readonly (readonly number[])[];
  /** Fahrende Autos in diesem Takt. */
  go: number;
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ oder „Abspielen“ versucht. */
  held?: boolean;
}
export const DENSITIES = [10, 20, 30, 40, 50, 60, 70, 80, 90] as const;
export function roadState(density: number, n: number, hidden = false): RoadState {
  const k = Math.min(MAX_ROAD, Math.max(0, n));
  const rows = runLine(roadStart(density), TRAFFIC, MAX_ROAD);
  return { density, cars: carsFor(density), n: k, rows, go: moving(rows[k]!), hidden };
}
const stops = (v: Tv, n: number): string => v.tr(n === 1 ? 'vStop1' : 'vStop', { n });
/** „12 von 20 Autos fahren“ */
export const roadResult = (v: Tv, s: RoadState): string => v.tr(s.go === 1 ? 'resStau1' : 'resStau', { g: s.go, c: s.cars });
export function roadMessage(v: Tv, s: RoadState): Message {
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden || s.n === 0) return { text: v.tr('vAsk', { c: s.cars, f: ROAD }), tone: 'info' };
  const head = v.tr('vLine', { n: s.n, go: roadResult(v, s), stop: stops(v, s.cars - s.go) });
  if (s.go === s.cars) return { text: `${head} ${v.tr('vFree')}`, tone: 'ok' };
  const most = Math.min(s.cars, ROAD - s.cars);
  return { text: `${head} ${v.tr(s.go === most ? 'vJam' : 'vMix')}`, tone: s.go === most ? 'no' : 'info' };
}
/** Straße mit Autos: fahrende Autos mit Pfeil, stehende mit Querstrich. */
function drawRoad(v: View, r: Rect, row: readonly number[], plain: boolean): void {
  const g = v.g;
  const c = r.w / ROAD;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.strokeStyle = withAlpha(v.th.text, 0.2);
  g.beginPath();
  for (let i = 1; i < ROAD; i++) {
    g.moveTo(r.x + i * c, r.y);
    g.lineTo(r.x + i * c, r.y + r.h);
  }
  g.stroke();
  row.forEach((on, i) => {
    if (!on) return;
    const go = canMove(row, i);
    g.fillStyle = plain ? mainColor(v) : go ? okColor(v) : badColor(v);
    roundRect(g, r.x + i * c + 1, r.y + r.h * 0.18, c - 2, r.h * 0.64, 3);
    g.fill();
    if (plain) return;
    g.fillStyle = v.th.bg;
    const [mx, my] = [r.x + (i + 0.5) * c, r.y + r.h / 2];
    const d = Math.min(5, c * 0.28);
    if (go) {
      g.beginPath();
      g.moveTo(mx + d, my);
      g.lineTo(mx - d * 0.7, my - d);
      g.lineTo(mx - d * 0.7, my + d);
      g.closePath();
      g.fill();
    } else g.fillRect(mx - d * 0.5, my - d, Math.max(2, d * 0.8), d * 2);
  });
  g.restore();
}
export function drawRoadView(v: View, r: Rect, s: RoadState): void {
  const wide = !v.compact;
  const n = s.hidden ? 0 : s.n;
  const go = moving(s.rows[n]!);
  titleRow(v, v.tr('vTitle'), r.w, s.hidden ? '' : v.tr('vTick', { n }));
  const end = footer(v, r, roadMessage(v, s));
  stepper(v, { x: 8, y: 30, w: wide ? 190 : 150, h: 44 }, v.tr('vDensity'), `${s.density}${v.lang === 'de' ? ' %' : '%'}`, 'd');
  const tx = wide ? 212 : 168;
  text(v, v.tr('vCars', { c: s.cars, f: ROAD }), tx, 48, { size: 13, weight: 600 });
  if (!s.hidden) {
    text(v, `▶ ${v.tr(go === 1 ? 'vGo1' : 'vGo', { n: go })}`, tx, 68, { size: 13, color: okColor(v), weight: 600 });
    text(v, `❙ ${stops(v, s.cars - go)}`, wide ? 330 : tx + 76, 68, { size: 13, color: badColor(v), weight: 600 });
  }
  drawRoad(v, { x: 8, y: 84, w: r.w - 16, h: wide ? 30 : 24 }, s.rows[n]!, s.hidden);
  let y = wide ? 126 : 118;
  heading(v, v.tr('vTime'), 8, y + 10);
  y += 17;
  const side = wide ? end - y : Math.min(r.w - 16, (end - y) * 0.52);
  const pic = drawCells(v, { x: 8, y, w: side, h: side }, toGrid(s.rows, n, MAX_ROAD + 1), { lines: false });
  const points = DENSITIES.map((d) => [d, flowAt(d)] as const);
  const series = [
    { points: s.hidden ? [] : points, color: mainColor(v), label: v.tr('vFlow'), dots: true },
    { points: s.hidden ? [] : [[s.density, flowAt(s.density)] as const], color: warmColor(v), label: v.tr('vHere'), dots: 'only' as const },
  ];
  const chart: Rect = wide ? { x: pic.r.x + pic.r.w + 24, y: 126, w: r.w - pic.r.w - 40, h: 210 } : { x: 8, y: pic.r.y + pic.r.h + 10, w: r.w - 16, h: end - pic.r.y - pic.r.h - 12 };
  drawChart(v, chart, series, { x: v.tr('vDensityAxis'), y: '', xMax: 100 });
  if (wide) drawTile(v, { x: chart.x, y: chart.y + chart.h + 6, w: chart.w, h: end - chart.y - chart.h - 6 }, 'stau');
  else if (pic.r.w < r.w - 90) drawTile(v, { x: pic.r.x + pic.r.w + 10, y, w: r.w - pic.r.w - 26, h: pic.r.h }, 'stau');
}
