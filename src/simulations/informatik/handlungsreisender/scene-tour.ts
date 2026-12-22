/** Ansicht „Rundreise“: Städte ziehen, Reihenfolge antippen, mit der kürzesten Rundreise vergleichen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { bars, boxes, drawMap, mapRect, roadsOf } from './draw-map';
import { footer, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { bestTour, indexOf, letter, matrixOf, pathLength, percentMore, roundName, tourLength, type City, type Matrix } from './tour';

export interface TourView {
  cities: City[];
  m: Matrix;
  /** Gewählte Städte ab A. */
  path: number[];
  /** Kürzeste Rundreise einzeichnen. */
  show: boolean;
  /** Stadt, die gerade gezogen wird. */
  held: number | null;
  hidden: boolean;
}
/** Liest die Reihenfolge aus dem Link; ungültige und doppelte Buchstaben fallen weg. */
export function readPath(raw: string, start: number, n: number): number[] {
  const path = [start];
  for (const c of raw) {
    const k = indexOf(c);
    if (k >= 0 && k < n && !path.includes(k)) path.push(k);
  }
  return path;
}
export const tourView = (cities: City[], raw: string, show: boolean): Omit<TourView, 'held' | 'hidden'> => ({ cities, m: matrixOf(cities), path: readPath(raw, 0, cities.length), show });
/** Kreuzen sich zwei Strecken der Rundreise? */
export function crosses(cities: readonly City[], tour: readonly number[]): boolean {
  const n = tour.length;
  const side = (a: City, b: City, c: City) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, d] = [tour[i]!, tour[i + 1]!, tour[j]!, tour[(j + 1) % n]!].map((k) => cities[k]!) as [City, City, City, City];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
    }
  return false;
}
export function tourMessage(v: Tv, s: TourView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const n = s.cities.length;
  const here = s.path[s.path.length - 1]!;
  if (s.path.length === 1) return { text: v.tr('oStart', { n }), tone: 'info' };
  if (s.path.length < n) return { text: v.tr('oGo', { a: letter(here), d: v.fmt.num(pathLength(s.m, s.path), 0), k: n - s.path.length }), tone: 'info' };
  const len = tourLength(s.m, s.path);
  const best = bestTour(s.m).length;
  if (len === best) return { text: v.tr('oBest', { d: len }), tone: 'ok' };
  const more = percentMore(len, best);
  return { text: v.tr(crosses(s.cities, s.path) ? 'oCross' : 'oMore', { d: len, b: best, p: more < 1 ? v.tr('under1') : `${more}` }), tone: 'no' };
}
export function drawTour(v: View, r: Rect, s: TourView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('oTitle'), r.w, wide ? v.tr('scale') : '');
  const bottom = footer(v, r, tourMessage(v, s));
  const n = s.cities.length;
  const path = s.hidden ? [0] : s.path;
  const done = path.length === n;
  const best = bestTour(s.m);
  const show = s.show && !s.hidden;
  const mr = mapRect(v, r.w);
  const here = path[path.length - 1]!;
  drawMap(v, mr, s.cities, {
    roads: [...(show ? roadsOf(best.tour, true, { color: withAlpha(okColor(v), 0.55), thick: 10 }) : []), ...roadsOf(path, done, { color: warmColor(v), thick: 3 }, s.m)],
    node: (k) => ({ color: s.held === k ? okColor(v) : path.includes(k) ? warmColor(v) : undefined, full: k === here || s.held === k, tap: s.hidden ? undefined : `n-${k}` }),
  });
  const y = mr.y + mr.h + 8;
  heading(v, v.tr('oPath'), 8, y + 8);
  boxes(v, 8, y + 14, mr.w, [...path, ...(done ? [0] : [])].map(letter), n + 1);
  const len = done ? tourLength(s.m, path) : pathLength(s.m, path);
  const nums = [
    { label: v.tr(done ? 'oMine' : 'oSoFar'), value: s.hidden ? '?' : `${v.fmt.num(len, 0)} km`, color: warmColor(v) },
    { label: v.tr('shortest'), value: done || show ? `${v.fmt.num(best.length, 0)} km` : '?', color: okColor(v) },
  ];
  if (!wide) {
    stats(v, { x: 8, y: y + 50, w: mr.w, h: 48 }, nums);
    drawTile(v, { x: 8, y: y + 106, w: mr.w, h: bottom - y - 106 }, 'nadelkarte');
    return;
  }
  const x = mr.w + 24;
  const w = r.w - x - 8;
  stats(v, { x, y: 34, w, h: 54 }, nums);
  drawTile(v, { x, y: 98, w, h: 140 }, 'nadelkarte');
  let ty = 246;
  ty += paragraph(v, v.tr('oStory'), x, ty, w, { size: 13, maxLines: 5 }) + 8;
  if (done || show)
    bars(v, { x, y: ty, w, h: 70 }, v.tr('compare'), [
      { label: v.tr('mine'), value: done ? len : null, unit: 'km', color: warmColor(v) },
      { label: v.tr('shortest'), value: best.length, unit: 'km', color: okColor(v) },
    ]);
  if (show) paragraph(v, `${v.tr('shortest')}: ${roundName(best.tour)}`, x, ty + 76, w, { size: 13, weight: 600, maxLines: 2 });
}
