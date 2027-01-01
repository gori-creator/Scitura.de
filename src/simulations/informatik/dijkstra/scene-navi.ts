/** Ansicht „Navigation“: eigenen Weg suchen, mit dem besten vergleichen; Kilometer, Minuten oder Kanten; Staus. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { boxes, drawGraph } from './draw-graph';
import { dijkstra, edgeBetween, letter, naviGraph, names, neighbours, parseJams, parsePath, pathSum, pathTo, STREETS, type Goal, type Graph } from './graph';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface NaviView {
  goal: Goal;
  target: number;
  jams: number[];
  graph: Graph;
  /** Eigener Weg ab A. */
  path: number[];
  best: number[];
  wrong: number | null;
  hidden: boolean;
}
export function naviView(goal: Goal, target: number, jamText: string, raw: string): Omit<NaviView, 'wrong' | 'hidden'> {
  const jams = parseJams(jamText);
  const graph = naviGraph(goal, jams);
  const full = parsePath(graph, 0, raw);
  const end = full.indexOf(target);
  return { goal, target, jams, graph, path: end < 0 ? full : full.slice(0, end + 1), best: pathTo(dijkstra(graph, 0).prev, target) };
}
export const arrived = (s: Pick<NaviView, 'path' | 'target'>): boolean => s.path[s.path.length - 1] === s.target;
/** Länge, Dauer und Kanten eines Wegs. */
export const measures = (path: readonly number[], jams: readonly number[]): Record<Goal, number> => ({
  km: pathSum(naviGraph('km', jams), path),
  min: pathSum(naviGraph('min', jams), path),
  kanten: path.length - 1,
});
const TILE: Readonly<Record<Goal, ImageKey>> = { km: 'navigationsgeraet', min: 'tacho', kanten: 'wegweiser' };

export function naviMessage(v: Tv, s: NaviView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const last = s.path[s.path.length - 1]!;
  const unit = (x: number) => v.tr(`u_${s.goal}`, { k: x });
  if (s.wrong !== null) {
    const x = s.wrong;
    return { text: v.tr(s.path.includes(x) ? 'nNoTwice' : 'nNoEdge', { a: letter(last), b: letter(x) }), tone: 'no' };
  }
  if (arrived(s)) {
    const mine = pathSum(s.graph, s.path);
    const best = pathSum(s.graph, s.best);
    if (mine === best) return { text: v.tr(`nBest_${s.goal}`, { m: unit(mine) }), tone: 'ok' };
    return { text: v.tr(`nWorse_${s.goal}`, { m: unit(mine), b: unit(best), a: names(s.best, '–') }), tone: 'no' };
  }
  if (!neighbours(s.graph, last).some((x) => !s.path.includes(x))) return { text: v.tr('nStuck', { a: letter(last) }), tone: 'no' };
  if (s.path.length === 1) return { text: v.tr(`nStart_${s.goal}`, { z: letter(s.target) }), tone: 'info' };
  return { text: v.tr('nNext', { a: letter(last), m: unit(pathSum(s.graph, s.path)) }), tone: 'info' };
}
export function drawNavi(v: View, r: Rect, s: NaviView): void {
  const wide = !v.compact;
  const { graph, goal, path } = s;
  titleRow(v, v.tr(`nTitle_${goal}`, { z: letter(s.target) }), r.w);
  const bottom = footer(v, r, naviMessage(v, s));
  const there = arrived(s) && !s.hidden;
  const live = !s.hidden && !there;
  const last = path[path.length - 1]!;
  const gw = wide ? 462 : r.w - 16;
  const gh = wide ? Math.min(318, bottom - 108) : 250;
  const on = (way: readonly number[], a: number, b: number) => way.some((k, i) => i > 0 && ((k === a && way[i - 1] === b) || (k === b && way[i - 1] === a)));
  drawGraph(v, { x: 8, y: 30, w: gw, h: gh }, graph, {
    node: (k) => ({
      color: s.wrong === k ? badColor(v) : live && k === last ? warmColor(v) : path.includes(k) && !s.hidden ? warmColor(v) : k === 0 || k === s.target ? okColor(v) : undefined,
      thick: s.wrong === k || k === last || k === s.target,
      note: k === 0 ? v.tr('nFrom') : k === s.target ? v.tr('nTo') : undefined,
      tap: live ? { id: `n-${k}`, label: v.tr('node', { a: letter(k) }) } : undefined,
    }),
    edge: (i) => {
      const st = STREETS[i]!;
      const mine = !s.hidden && on(path, st.a, st.b);
      const best = there && on(s.best, st.a, st.b);
      const jam = goal === 'min' && s.jams.includes(i);
      return {
        color: mine ? warmColor(v) : best ? okColor(v) : jam ? badColor(v) : st.road === 'autobahn' ? mainColor(v) : undefined,
        thick: mine || best || st.road === 'autobahn',
        dashed: st.road === 'stadt',
        mark: jam ? '!' : '',
        label: goal === 'kanten' ? String(st.km) : undefined,
        tap: live && goal === 'min' ? { id: `j-${i}`, label: v.tr('nJam', { e: `${letter(st.a)}–${letter(st.b)}` }) } : undefined,
      };
    },
  });
  const y = 30 + gh + 10;
  heading(v, v.tr('nPath'), 8, y + 4);
  boxes(
    v,
    8,
    y + 10,
    gw,
    (s.hidden ? [] : path).map((k) => ({ label: letter(k), color: warmColor(v) })),
    8,
  );
  const mine = measures(path, s.jams);
  const nums = (['km', 'min', 'kanten'] as const).map((k) => ({ label: v.tr(`l_${k}`), value: s.hidden ? '?' : v.fmt.num(mine[k], 1), color: k === goal ? warmColor(v) : undefined }));
  /** Legende der Straßenarten. */
  const legend = (x: number, ly: number, w: number) =>
    (['autobahn', 'land', 'stadt'] as const).forEach((road, i) => {
      const lx = x + (i * w) / 3;
      const g = v.g;
      g.save();
      g.strokeStyle = road === 'autobahn' ? mainColor(v) : withAlpha(v.th.text, 0.55);
      g.lineWidth = road === 'autobahn' ? 4.5 : 2;
      g.setLineDash(road === 'stadt' ? [5, 4] : []);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx + 18, ly);
      g.stroke();
      g.restore();
      text(v, v.tr(`road_${road}`), lx + 23, ly, { size: 11.5, base: 'middle', color: v.th.muted });
    });
  if (!wide) {
    stats(v, { x: 8, y: y + 48, w: gw, h: 48 }, nums);
    legend(8, y + 110, gw);
    drawTile(v, { x: 8, y: y + 124, w: gw, h: bottom - y - 124 }, TILE[goal]);
    return;
  }
  legend(8, y + 58, gw);
  const x = gw + 24;
  const w = r.w - x - 8;
  stats(v, { x, y: 34, w, h: 54 }, nums);
  drawTile(v, { x, y: 98, w, h: 150 }, TILE[goal]);
  let ty = 258;
  ty += paragraph(v, v.tr(`nStory_${goal}`), x, ty, w, { size: 13, maxLines: 6 }) + 6;
  paragraph(v, v.tr('nSpeeds'), x, ty, w, { size: 12.5, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - ty) / 17)) });
}
