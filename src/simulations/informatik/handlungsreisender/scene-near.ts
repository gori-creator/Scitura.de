/** Ansicht „Nearest Neighbour“: immer zur nächsten Stadt, Vergleich mit dem Optimum, Umwege auflösen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { bars, boxes, drawMap, mapRect, roadsOf } from './draw-map';
import { badColor, codeBox, footer, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { codeIn, NEAREST } from './programs';
import { readPath } from './scene-tour';
import { drawTile } from './tiles';
import { bestSwap, bestTour, letter, matrixOf, nearest, openFrom, pathLength, percentMore, tourLength, type City, type Matrix, type Swap } from './tour';

export interface NearView {
  cities: City[];
  m: Matrix;
  start: number;
  path: number[];
  /** Rundreise nach den Verbesserungen (nur wenn alle Städte besucht sind). */
  tour: number[] | null;
  /** Angewandte Verbesserungen. */
  fixes: number;
  /** Nächste mögliche Verbesserung. */
  swap: Swap | null;
  wrong: number | null;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function nearView(cities: City[], startAt: number, raw: string, wanted: number): Omit<NearView, 'wrong' | 'hidden'> {
  const m = matrixOf(cities);
  const start = startAt < cities.length ? startAt : 0;
  const path = readPath(raw, start, cities.length);
  if (path.length < cities.length) return { cities, m, start, path, tour: null, fixes: 0, swap: null };
  let tour = path;
  let fixes = 0;
  let swap = bestSwap(m, tour);
  while (swap && fixes < wanted) {
    tour = swap.tour;
    fixes++;
    swap = bestSwap(m, tour);
  }
  return { cities, m, start, path, tour, fixes, swap };
}
export function nearMessage(v: Tv, s: NearView): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const here = s.path[s.path.length - 1]!;
  if (!s.tour) {
    const next = openFrom(s.m, s.path)[0]!;
    if (s.wrong !== null) {
      const x = letter(s.wrong);
      if (s.path.includes(s.wrong)) return { text: v.tr('bBeen', { x }), tone: 'no' };
      return { text: v.tr('bFar', { x, k: letter(here), d: s.m[here]![s.wrong]!, y: letter(next.k), e: next.d }), tone: 'no' };
    }
    return { text: v.tr(s.path.length === 1 ? 'bStart' : 'bGo', { k: letter(here), d: pathLength(s.m, s.path) }), tone: 'info' };
  }
  const len = tourLength(s.m, s.tour);
  const best = bestTour(s.m).length;
  const more = percentMore(len, best);
  const vars = { d: len, b: best, p: more < 1 ? v.tr('under1') : `${more}`, f: s.fixes, g: s.swap?.gain ?? 0 };
  if (len === best) return { text: v.tr(s.fixes ? 'bFixed' : 'bLucky', vars), tone: 'ok' };
  if (s.swap) return { text: v.tr(s.fixes ? 'bMore' : 'bEnd', vars), tone: 'no' };
  return { text: v.tr('bStuck', vars), tone: 'no' };
}
/** Länge der Rundreise für jeden Startort. */
export const startLengths = (m: Matrix): number[] => m.map((_, k) => tourLength(m, nearest(m, k)));

export function drawNear(v: View, r: Rect, s: NearView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('bTitle'), r.w, wide ? v.tr('scale') : '');
  const bottom = footer(v, r, nearMessage(v, s));
  const path = s.hidden ? [s.start] : s.path;
  const tour = s.hidden ? null : s.tour;
  const here = path[path.length - 1]!;
  const mr = mapRect(v, r.w);
  const drop = (a: number, b: number) => tour && s.swap?.out.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
  drawMap(v, mr, s.cities, {
    roads: roadsOf(tour ?? path, tour !== null, { color: warmColor(v), thick: 3 }, s.m).map((e) => (drop(e.a, e.b) ? { ...e, color: badColor(v), dashed: true } : e)),
    node: (k) => ({ color: s.wrong === k ? badColor(v) : k === s.start ? okColor(v) : path.includes(k) ? warmColor(v) : undefined, full: k === here || s.wrong === k, tap: s.hidden || tour ? undefined : `n-${k}` }),
  });
  const y = mr.y + mr.h + 8;
  heading(v, v.tr('oPath'), 8, y + 8);
  boxes(v, 8, y + 14, mr.w, [...(tour ?? path), ...(tour ? [s.start] : [])].map(letter), s.cities.length + 1);
  const best = bestTour(s.m).length;
  const first = tour ? tourLength(s.m, s.path) : null;
  const compare = (box: Rect) =>
    bars(v, box, v.tr('compare'), [
      { label: 'Nearest Neighbour', value: first, unit: 'km', color: warmColor(v) },
      ...(s.fixes && tour ? [{ label: v.tr('improved'), value: tourLength(s.m, tour), unit: 'km' }] : []),
      { label: v.tr('shortest'), value: tour ? best : null, unit: 'km', color: okColor(v) },
    ]);
  /** Entfernungen von hier zu den Städten, die noch fehlen (alphabetisch). */
  const list = (box: Rect) => {
    heading(v, v.tr('bFrom', { a: letter(here) }), box.x, box.y + 10);
    const open = openFrom(s.m, path).sort((a, b) => a.k - b.k);
    const cols = 4;
    const cw = box.w / cols;
    open.forEach((o, i) => {
      const x = box.x + (i % cols) * cw;
      const ly = box.y + 32 + Math.floor(i / cols) * 24;
      text(v, letter(o.k), x, ly, { size: 13, weight: 700, base: 'middle' });
      text(v, String(o.d), x + 18, ly, { size: 13, mono: true, base: 'middle' });
    });
  };
  if (!wide) {
    if (tour) compare({ x: 8, y: y + 52, w: mr.w, h: 98 });
    else list({ x: 8, y: y + 52, w: mr.w, h: 72 });
    const ty = y + (tour ? 158 : 130);
    drawTile(v, { x: 8, y: ty, w: mr.w, h: bottom - ty }, 'reisekoffer');
    return;
  }
  const x = mr.w + 24;
  const w = r.w - x - 8;
  if (tour) {
    compare({ x, y: 34, w, h: 100 });
    heading(v, v.tr('bStarts'), x, 154);
    const all = startLengths(s.m);
    const low = Math.min(...all);
    all.forEach((d, k) => {
      const cx = x + (k % 3) * (w / 3);
      const cy = 174 + Math.floor(k / 3) * 22;
      text(v, letter(k), cx, cy, { size: 13, weight: 700, base: 'middle', color: k === s.start ? okColor(v) : undefined });
      text(v, `${d} km`, cx + 18, cy, { size: 13, weight: d === low ? 700 : 400, base: 'middle' });
    });
    const ty = 178 + Math.ceil(all.length / 3) * 22;
    drawTile(v, { x, y: ty, w, h: 94 }, 'reisekoffer');
    paragraph(v, v.tr('bStory'), x, ty + 102, w, { size: 13, maxLines: Math.max(1, Math.floor((bottom - ty - 102) / 18)) });
    return;
  }
  stats(v, { x, y: 34, w, h: 50 }, [
    { label: v.tr('oSoFar'), value: s.hidden ? '?' : `${pathLength(s.m, path)} km`, color: warmColor(v) },
    { label: v.tr('left'), value: String(s.cities.length - path.length) },
  ]);
  list({ x, y: 94, w, h: 72 });
  const h = codeBox(v, { x: x - 11, y: 172, w: w + 11, maxH: Math.min(176, bottom - 172 - 62) }, codeIn(NEAREST, v.lang).replace(/ {4}/g, '  ').replace(/^( *)if (.* == -1) or (.*):$/m, '$1if ($2\n$1    or $3):'), 0, '', false);
  const ty = 180 + h;
  paragraph(v, v.tr('bRule'), x, ty, w, { size: 12.5, maxLines: Math.max(1, Math.floor((bottom - ty) / 17)) });
}
